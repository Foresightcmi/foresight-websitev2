#!/usr/bin/env node
/**
 * County Records Outreach Pulse (GitHub Actions cloud runner)
 * Foresight Home Inspections (https://www.fhinspectionsatl.com)
 *
 * Sends up to COUNTY_OUTREACH_LIMIT (default 12) emails per run from data/county-records-outreach-queue.json.
 * Priority 1 and 2 residential leads dispatch first; Priority 3 and 4 only after P1/P2 are exhausted.
 * Flags: --dry-run (no IMAP, no SMTP), --force (ignore weekday and 9-6 ET window),
 *        --refresh-on-monday (run harvester on Mon ET when live), --refresh (always run harvester).
 */
import fs from 'node:fs';
import path from 'node:path';
import tls from 'node:tls';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import nodemailer from 'nodemailer';
import { syncNetworkClock, readGovernorCeiling, FORESIGHT_DAILY_EMAIL_CEILING } from './lib/network-clock.mjs';
import { normEmail, cleanContactName, isSuppressedContact, loadOutreachGuardContext } from './lib/county-outreach-guard.mjs';
import { buildCountyOutreachEmail } from './lib/county-outreach-templates.mjs';

export const COOLDOWN_MS = 14 * 86400000;
const EMAIL_RE = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;

/** Remaining sends allowed this run: min(limit, shared 24h ceiling headroom). Zero when the Governor blocks cold send. */
export function computeCapacity({ sentTodayCount = 0, governor = {}, limit = 12 }) {
  if (governor.allowSend === false) return 0;
  const cap = Math.min(FORESIGHT_DAILY_EMAIL_CEILING, Number.isFinite(Number(governor.max24h)) ? Number(governor.max24h) : FORESIGHT_DAILY_EMAIL_CEILING);
  return Math.max(0, Math.min(Number(limit), cap - Number(sentTodayCount)));
}

/** Combine guard suppression (unsubscribes, trades, Ansley, named exclusions) with ownership by other queues. */
export function buildSuppressionCheck(ctx) {
  return (item) => {
    const email = normEmail(item.email);
    if (!email) return true;
    if (ctx.ownedByOtherQueues?.has(email) || ctx.prSent?.has(email)) return true;
    const name = cleanContactName(item.full_name || item.first_name || '');
    return Boolean(isSuppressedContact(
      { email, name, org: item.company || '', phone: item.phone || '' },
      ctx.suppressedEmails, ctx.suppressedPhones
    ));
  };
}

/**
 * Pick the batch. Sort is STRICTLY by (priority || 9) ascending; Array.sort is stable, so queue order
 * survives inside a tier. P3/P4 only reach the batch once every eligible P1/P2 lead is already in it.
 */
export function selectBatch({ queue, state = {}, recentTo = new Set(), lastSentMap = new Map(), isSuppressed, limit = 12, nowMs = Date.now() }) {
  const skipped = { invalid: 0, duplicate: 0, suppressed: 0, cooldown: 0 };
  const ordered = [...queue].sort((a, b) => (a.priority || 9) - (b.priority || 9));
  const seen = new Set();
  const batch = [];
  for (const item of ordered) {
    if (batch.length >= limit) break;
    const email = String(item.email || '').trim().toLowerCase();
    if (!EMAIL_RE.test(email)) { skipped.invalid++; continue; }
    if (seen.has(email)) { skipped.duplicate++; continue; }
    seen.add(email);
    if (isSuppressed({ ...item, email })) { skipped.suppressed++; continue; }
    const stateTs = state.lastSentByEmail?.[email] ? Date.parse(state.lastSentByEmail[email]) : 0;
    const lastTs = Math.max(stateTs || 0, Number(lastSentMap.get?.(email)) || 0);
    if (recentTo.has(email) || nowMs - lastTs < COOLDOWN_MS) { skipped.cooldown++; continue; }
    batch.push({ ...item, email });
  }
  return { batch, skipped };
}

// ---------------- IMAP: Sent Mail stats ----------------
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const imapDate = (daysAgo) => {
  const d = new Date(Date.now() - daysAgo * 86400000);
  return `${String(d.getUTCDate()).padStart(2, '0')}-${MONTHS[d.getUTCMonth()]}-${d.getUTCFullYear()}`;
};
const quoteImap = (s) => `"${String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

function openImap(user, pass, timeoutMs = 25000) {
  return new Promise((resolve, reject) => {
    const sock = tls.connect(993, 'imap.gmail.com', { servername: 'imap.gmail.com' });
    let buf = '';
    let pending = null;
    let tagN = 0;
    let greeted = false;
    const fail = (e) => { try { sock.destroy(); } catch {} reject(e); };
    sock.setTimeout(timeoutMs, () => fail(new Error('imap timeout')));
    sock.on('error', fail);
    const cmd = (line) => new Promise((res, rej) => {
      const tag = `A${++tagN}`;
      pending = { tag, res, rej };
      sock.write(`${tag} ${line}\r\n`);
    });
    sock.on('data', async (chunk) => {
      buf += chunk.toString('utf8');
      if (!greeted && buf.includes('* OK')) {
        greeted = true; buf = '';
        resolve({ cmd, close: () => { try { sock.end(); } catch {} } });
        return;
      }
      if (!pending) return;
      const m = buf.match(new RegExp(`(?:^|\\r\\n)${pending.tag} (OK|NO|BAD)[^\\r\\n]*\\r\\n`));
      if (!m) return;
      const out = buf; buf = '';
      const p = pending; pending = null;
      if (m[1] === 'OK') p.res(out); else p.rej(new Error(`imap ${m[1]}`));
    });
  }).then(async (s) => { await s.cmd(`LOGIN ${quoteImap(user)} ${quoteImap(pass)}`); return s; });
}

const searchIds = (out) => {
  const m = out.match(/\* SEARCH([0-9 ]*)/);
  return m && m[1].trim() ? m[1].trim().split(/\s+/) : [];
};

/** Returns { ok, sentTodayCount, recentTo:Set } from [Gmail]/Sent Mail. ok=false means fail closed. */
export async function inspectImapSentMail(user, pass) {
  const recentTo = new Set();
  let session;
  try {
    session = await openImap(user, pass);
    await session.cmd('SELECT "[Gmail]/Sent Mail"');
    const sentTodayCount = searchIds(await session.cmd(`SEARCH SINCE ${imapDate(0)}`)).length;
    const ids = searchIds(await session.cmd(`SEARCH SINCE ${imapDate(14)}`)).slice(-3000);
    for (let i = 0; i < ids.length; i += 300) {
      const out = await session.cmd(`FETCH ${ids.slice(i, i + 300).join(',')} (BODY.PEEK[HEADER.FIELDS (TO)])`);
      for (const m of out.matchAll(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi)) recentTo.add(m[0].toLowerCase());
    }
    try { await session.cmd('LOGOUT'); } catch {}
    return { ok: true, sentTodayCount, recentTo };
  } catch (err) {
    console.warn(`  IMAP unavailable: ${err.message}`);
    return { ok: false, sentTodayCount: 0, recentTo };
  } finally {
    session?.close();
  }
}

function getCredentials(root) {
  let user = process.env.EMAIL_USER || 'inspect@foresightcmi.com'; // ggignore
  let pass = process.env.EMAIL_PASSWORD || ''; // ggignore
  const envLocal = path.join(root, '.env.local');
  if (!pass && fs.existsSync(envLocal)) {
    const raw = fs.readFileSync(envLocal, 'utf8');
    const pm = raw.match(/EMAIL_PASSWORD=(.+)/); // ggignore
    const um = raw.match(/EMAIL_USER=(.+)/);
    if (pm) pass = pm[1].trim().replace(/^["']|["']$/g, '');
    if (um) user = um[1].trim().replace(/^["']|["']$/g, '');
  }
  return { user, pass };
}

const readJson = (file, fallback) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
};

// ---------------- Main ----------------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const maskEmail = (e) => e.replace(/^(.{2}).*(@.*)$/, '$1***$2');

function runHarvester(root) {
  console.log('  Refreshing county records queue (harvest-county-records-outreach.mjs)...');
  const res = spawnSync(process.execPath, [path.join(root, 'scripts', 'harvest-county-records-outreach.mjs')], {
    cwd: root, stdio: 'inherit', timeout: 8 * 60 * 1000
  });
  if (res.status !== 0) console.warn(`  Harvester exit ${res.status}; continuing with the existing queue.`);
}

export async function main(argv = process.argv.slice(2)) {
  const flag = (f) => argv.includes(f);
  const dryRun = flag('--dry-run');
  const force = flag('--force');
  const ROOT = process.cwd();
  const queueFile = path.join(ROOT, 'data', 'county-records-outreach-queue.json');
  const stateFile = path.join(ROOT, 'data', 'county-records-outreach-state.json');
  const limit = Number(process.env.COUNTY_OUTREACH_LIMIT || 12);
  console.log(`[COUNTY RECORDS OUTREACH PULSE] ${dryRun ? 'DRY RUN' : 'LIVE'} limit=${limit}`);

  const clock = await syncNetworkClock();
  if (!clock.ok && !dryRun && !force) {
    console.log('  Network clock unavailable. Failing closed: no emails sent.');
    return { sent: 0, reason: 'clock_unavailable' };
  }
  if (clock.ok && !force && !dryRun) {
    const weekday = clock.easternWeekdayNum >= 1 && clock.easternWeekdayNum <= 5;
    if (!weekday || !clock.isDaytimeWindow) {
      console.log(`  Outside the Mon-Fri 9:00 AM to 6:00 PM ET window (${clock.isoNow}). Standing down.`);
      return { sent: 0, reason: 'outside_window' };
    }
  } else if (!clock.ok) console.log('  Clock unavailable: window not enforced (dry-run or --force).');
  else if (dryRun) console.log(`  Dry run: window not enforced (ET weekday ${clock.easternWeekdayNum}, hour ${clock.easternHour}).`);

  const monday = clock.ok && clock.easternWeekdayNum === 1;
  if (flag('--refresh') || (flag('--refresh-on-monday') && !dryRun && monday)) runHarvester(ROOT);

  const rawQueue = readJson(queueFile, null);
  const queue = Array.isArray(rawQueue) ? rawQueue : (rawQueue?.items || rawQueue?.queue || []);
  if (!queue.length) { console.log('  Queue is empty or missing. Nothing to send.'); return { sent: 0, reason: 'empty_queue' }; }

  const sheetQueue = path.join(ROOT, 'data', 'sheet-outreach-queue.json');
  const extraQueueFiles = fs.existsSync(sheetQueue) ? [sheetQueue] : [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--extra-queue' && argv[i + 1]) extraQueueFiles.push(argv[++i]);
    else if (argv[i].startsWith('--extra-queue=')) extraQueueFiles.push(argv[i].slice('--extra-queue='.length));
  }
  const guardCtx = loadOutreachGuardContext(ROOT, { extraQueueFiles });
  const governor = readGovernorCeiling(ROOT);
  const state = readJson(stateFile, {});
  state.lastSentByEmail ||= {};
  state.bySegment ||= {};

  const { user, pass } = getCredentials(ROOT);
  let imap = { ok: true, sentTodayCount: 0, recentTo: new Set() };
  if (!dryRun) {
    if (!pass) { console.log('  EMAIL_PASSWORD not set; skipping live send.'); return { sent: 0, reason: 'no_password' }; }
    imap = await inspectImapSentMail(user, pass);
    if (!imap.ok) { console.log('  Sent Mail unreadable. Failing closed: no emails sent.'); return { sent: 0, reason: 'imap_unavailable' }; }
  }

  const capacity = computeCapacity({ sentTodayCount: imap.sentTodayCount, governor, limit });
  console.log(`  Queue ${queue.length} | sent today ${imap.sentTodayCount} | ceiling ${Math.min(FORESIGHT_DAILY_EMAIL_CEILING, governor.max24h)} | governor ${governor.reason} allowSend=${governor.allowSend} | capacity ${capacity}`);
  const common = { queue, state, recentTo: imap.recentTo, lastSentMap: guardCtx.lastSentMap, isSuppressed: buildSuppressionCheck(guardCtx) };
  const { batch, skipped } = selectBatch({ ...common, limit: capacity });
  const eligible = selectBatch({ ...common, limit: Infinity }).batch;
  const tally = (list) => list.reduce((a, i) => ({ ...a, [`P${i.priority || 9}`]: (a[`P${i.priority || 9}`] || 0) + 1 }), {});
  console.log(`  Eligible by priority: ${JSON.stringify(tally(eligible))} | skipped: ${JSON.stringify(skipped)}`);
  console.log(`  Batch by priority: ${JSON.stringify(tally(batch))}`);

  if (dryRun) {
    batch.forEach((b, i) => console.log(`   ${String(i + 1).padStart(2)}. P${b.priority} ${b.segment} ${maskEmail(b.email)} | ${buildCountyOutreachEmail(b).subject}`));
    console.log('  Dry run complete. No IMAP, SMTP, or state writes.');
    return { sent: 0, batch, dryRun: true };
  }
  return sendBatch({ batch, state, stateFile, user, pass });
}

async function sendBatch({ batch, state, stateFile, user, pass }) {
  // Shared Workspace base daily 24h SMTP quota cap reference: 1200 (governor-enforced)
  const transporter = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass } });
  let sent = 0;
  for (const item of batch) {
    const msg = buildCountyOutreachEmail(item);
    try {
      await transporter.sendMail({ from: `"Christopher Boykin | Foresight Home Inspections" <${user}>`, to: item.email, subject: msg.subject, text: msg.text, html: msg.html });
      state.lastSentByEmail[item.email] = new Date().toISOString();
      state.bySegment[item.segment] = (state.bySegment[item.segment] || 0) + 1;
      state.totalSent = (state.totalSent || 0) + 1;
      state.lastRunAt = new Date().toISOString();
      fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), 'utf8');
      sent++;
      console.log(`  Sent ${sent}/${batch.length} P${item.priority} -> ${maskEmail(item.email)}`);
      if (sent < batch.length) await sleep(20000);
    } catch (err) {
      console.warn(`  SMTP error on ${maskEmail(item.email)}: ${err.message}`);
      if (/550|454|421|Daily user sending limit/i.test(err.message)) break;
    }
  }
  console.log(`[COUNTY RECORDS OUTREACH PULSE] Sent ${sent}. Total all-time: ${state.totalSent || 0}`);
  return { sent };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => { console.error(err); process.exit(1); });
}
