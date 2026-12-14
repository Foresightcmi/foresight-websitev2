#!/usr/bin/env node
/**
 * 8-County Sheet Outreach Pulse (GitHub Actions cloud runner)
 * Foresight Home Inspections (https://www.fhinspectionsatl.com)
 *
 * Sends the Realtor board, apartment manager, and Realtor outreach queue built from
 * Google Sheet "Foresight 8-County Outreach Queue" while running alongside the other engines:
 * - Weekday 9:00 AM - 6:00 PM Eastern (America/New_York) window guard
 * - Shared suppression: unsubscribed_contacts.json, excluded brokerage/builder domains
 * - Shared 14-day cooldown: this engine's state, cloud realtor nurture state,
 *   due-diligence log, PR citation ledger, and live [Gmail]/Sent Mail (IMAP)
 * - Skips anyone owned by cloud-realtor-nurture-queue.json (the nurture pulse sends those)
 * - Shared daily ceiling: stops when [Gmail]/Sent Mail today reaches SHARED_DAILY_CEILING
 * - Rows with hold_until are released automatically on that date if still clear
 * - Git-persisted state in data/sheet-outreach-state.json
 *
 * Flags: --dry-run (no IMAP, no SMTP, prints the plan)  --force (ignore window)
 */

import fs from 'fs';
import path from 'path';
import tls from 'tls';
import nodemailer from 'nodemailer';

const ROOT = process.cwd();
const DATA = (f) => path.join(ROOT, 'data', f);
const QUEUE_FILE = DATA('sheet-outreach-queue.json');
const STATE_FILE = DATA('sheet-outreach-state.json');
const UNSUB_FILE = DATA('unsubscribed_contacts.json');
const NURTURE_QUEUE_FILE = DATA('cloud-realtor-nurture-queue.json');
const NURTURE_STATE_FILE = DATA('cloud-realtor-nurture-state.json');
const DD_LOG_FILE = DATA('due-diligence-outreach-log.json');
const PR_LEDGER_FILE = DATA('pr-citation-dispatch-ledger.json');

const DRY = process.argv.includes('--dry-run');
const FORCE = process.argv.includes('--force');
const BATCH_LIMIT = Number(process.env.SHEET_OUTREACH_LIMIT || 12);
const SHARED_DAILY_CEILING = Number(process.env.SHARED_DAILY_CEILING || 1700);
const COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;
const SEND_GAP_MS = 20000;

const EXCLUDED_DOMAINS = /@(ansleyre|ansleyatlanta|metrobrokers|cbcmetrobrokers|peachtreetc|drhorton|pulte|lennar|ashtonwoods|stanleymartin|centurycommunities|beazer|adamshomes|rocklynhomes|meritagehomes|tollbrothers|kbhome|taylormorrison|smithdouglas|chafincommunities|chafinrealtyinc|paranhomes|dwhomes|theprovidencegroup|relianthomes|odwyerhomes|cstonega)\.com$/i;
const EXCLUDED_PEOPLE = /amy fuchs|joe chapman|chapman group|ansley/i;

const readJson = (file, fallback) => {
  try { return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback; } catch { return fallback; }
};
const norm = (e) => String(e || '').trim().toLowerCase();

function easternParts(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hour12: false, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(date).map((p) => [p.type, p.value])
  );
  return { hour: Number(parts.hour) % 24, weekday: parts.weekday, ymd: `${parts.year}-${parts.month}-${parts.day}` };
}

function inspectImapSentMail(user, pass) {
  return new Promise((resolve) => {
    const recentTo = new Set();
    let sentTodayCount = 0;
    let ok = false;
    let buffer = '';
    let step = 0;
    const sock = tls.connect(993, 'imap.gmail.com', { servername: 'imap.gmail.com', timeout: 15000 });
    const finish = () => { try { sock.destroy(); } catch {} resolve({ recentTo, sentTodayCount, ok }); };
    sock.on('timeout', finish);
    sock.on('error', finish);
    const fmtDate = (daysAgo) => new Date(Date.now() - daysAgo * 86400000)
      .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/ /g, '-');
    sock.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      if (step === 0 && buffer.includes('* OK')) {
        step = 1; buffer = '';
        sock.write(`A1 LOGIN "${user}" "${pass}"\r\n`);
      } else if (step === 1 && buffer.includes('A1 OK')) {
        step = 2; buffer = '';
        sock.write('A2 SELECT "[Gmail]/Sent Mail"\r\n');
      } else if (step === 2 && buffer.includes('A2 OK')) {
        step = 3; buffer = '';
        sock.write(`A3 SEARCH SINCE ${fmtDate(0)}\r\n`);
      } else if (step === 3 && buffer.includes('A3 OK')) {
        const m = buffer.match(/\* SEARCH([0-9 ]*)/);
        sentTodayCount = m && m[1].trim() ? m[1].trim().split(/\s+/).length : 0;
        step = 4; buffer = '';
        sock.write(`A4 SEARCH SINCE ${fmtDate(14)}\r\n`);
      } else if (step === 4 && buffer.includes('A4 OK')) {
        const m = buffer.match(/\* SEARCH([0-9 ]*)/);
        const ids = m && m[1].trim() ? m[1].trim().split(/\s+/).slice(-1500) : [];
        if (ids.length === 0) { ok = true; sock.write('A5 LOGOUT\r\n'); return finish(); }
        step = 5; buffer = '';
        sock.write(`A5 FETCH ${ids.join(',')} (BODY.PEEK[HEADER.FIELDS (TO CC)])\r\n`);
      } else if (step === 5 && buffer.includes('A5 OK')) {
        for (const mt of buffer.matchAll(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g)) recentTo.add(norm(mt[0]));
        ok = true;
        sock.write('A6 LOGOUT\r\n');
        finish();
      } else if (/A[12] NO|A[12] BAD/.test(buffer)) {
        finish();
      }
    });
  });
}

function buildLastSentIndex(state) {
  const last = new Map();
  const bump = (email, ts) => {
    const e = norm(email); const t = new Date(ts).getTime();
    if (!e || Number.isNaN(t)) return;
    if (!last.has(e) || t > last.get(e)) last.set(e, t);
  };
  for (const [e, ts] of Object.entries(state.lastSentByEmail || {})) bump(e, ts);
  for (const [e, ts] of Object.entries(readJson(NURTURE_STATE_FILE, {}).lastSentByEmail || {})) bump(e, ts);
  const dd = readJson(DD_LOG_FILE, []);
  for (const row of Array.isArray(dd) ? dd : (dd.entries || [])) if (row && row.email) bump(row.email, row.timestamp);
  const pr = readJson(PR_LEDGER_FILE, {});
  const prSent = new Set((pr.sentEmails || []).map(norm));
  return { last, prSent };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function textToHtml(text) {
  const blocks = String(text).split(/\n{2,}/);
  return blocks.map((block) => {
    const lines = block.split('\n');
    if (lines.every((l) => /^\s*-\s+/.test(l))) {
      return `<ul style="margin:0 0 14px 18px;padding:0;">${lines.map((l) => `<li style="margin:0 0 8px 0;font-size:14px;line-height:1.55;color:#1e293b;">${esc(l.replace(/^\s*-\s+/, ''))}</li>`).join('')}</ul>`;
    }
    const linked = esc(block).replace(/(https:\/\/www\.fhinspectionsatl\.com[^\s<]*)/g, '<a href="$1" style="color:#0f52ba;font-weight:600;text-decoration:none;">$1</a>');
    return `<p style="margin:0 0 14px 0;font-size:15px;line-height:1.62;color:#1e293b;">${linked.replace(/\n/g, '<br />')}</p>`;
  }).join('\n');
}

function buildEmail(item) {
  const text = `${item.text}\n\nReply stop anytime to opt out.`;
  const html = `<div style="max-width:640px;margin:0 auto;font-family:Arial,Helvetica,sans-serif;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;background:#ffffff;">
  <div style="background-color:#FFFFFF;border-bottom:3px solid #d4af37;padding:14px 20px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td valign="middle"><img src="https://www.fhinspectionsatl.com/images/Logopng.png" alt="Foresight Home Inspections" height="78" style="display:block;height:78px;width:auto;border:0;background:#FFFFFF;" /></td>
      <td valign="middle" align="right" style="white-space:nowrap;">
        <img src="https://www.fhinspectionsatl.com/images/cmi_logo.png" alt="Certified Master Inspector (CMI)" width="78" height="78" style="display:inline-block;width:78px;height:78px;border:0;vertical-align:middle;margin-right:8px;" />
        <img src="https://www.fhinspectionsatl.com/images/cpi_logo.png" alt="InterNACHI Certified Professional Inspector (CPI)" width="78" height="78" style="display:inline-block;width:78px;height:78px;border:0;vertical-align:middle;" />
      </td>
    </tr></table>
  </div>
  <div style="padding:22px 24px 18px 24px;">
${textToHtml(item.text)}
    <div style="font-size:11px;color:#64748b;margin-top:14px;border-top:1px solid #e2e8f0;padding-top:10px;">Serving Metro Atlanta &bull; Reply stop anytime to opt out.</div>
  </div>
</div>`;
  return { subject: item.subject, text, html };
}

async function main() {
  console.log('[SHEET OUTREACH PULSE] Starting 8-county outreach engine...');
  const et = easternParts();
  if (!FORCE && !DRY) {
    if (['Sat', 'Sun'].includes(et.weekday)) { console.log('Weekend in Eastern time. Standing by.'); return; }
    if (et.hour < 9 || et.hour >= 18) { console.log('Outside 9:00 AM - 6:00 PM Eastern. Standing by.'); return; }
  }

  const queue = readJson(QUEUE_FILE, []);
  const state = readJson(STATE_FILE, { lastSentByEmail: {}, totalSent: 0, lastRunAt: null });
  state.lastSentByEmail = state.lastSentByEmail || {};
  const unsubRaw = readJson(UNSUB_FILE, []);
  const unsub = new Set((Array.isArray(unsubRaw) ? unsubRaw : []).map((e) => norm(typeof e === 'string' ? e : e?.email)).filter(Boolean));
  const nurtureOwned = new Set(readJson(NURTURE_QUEUE_FILE, []).map((c) => norm(c?.email)).filter(Boolean));
  const { last, prSent } = buildLastSentIndex(state);

  const user = process.env.EMAIL_USER || 'inspect@foresightcmi.com';
  const pass = process.env.EMAIL_PASSWORD || '';
  if (!DRY && !pass) { console.log('EMAIL_PASSWORD not set. Skipping live send.'); return; }

  let imap = { recentTo: new Set(), sentTodayCount: 0, ok: true };
  if (!DRY) {
    imap = await inspectImapSentMail(user, pass);
    if (!imap.ok) { console.log('Could not verify [Gmail]/Sent Mail. Standing by so no duplicate is sent.'); return; }
  }
  const room = SHARED_DAILY_CEILING - imap.sentTodayCount;
  if (room <= 0) { console.log(`Shared daily ceiling reached (${imap.sentTodayCount}/${SHARED_DAILY_CEILING}). Standing by.`); return; }

  const now = Date.now();
  const skipped = {};
  const skip = (why) => { skipped[why] = (skipped[why] || 0) + 1; return false; };
  const eligible = queue
    .filter((item) => {
      const email = norm(item.email);
      if (!email.includes('@')) return skip('no_email');
      if (state.lastSentByEmail[email]) return skip('already_sent_by_this_engine');
      if (item.hold_until && et.ymd < item.hold_until) return skip('hold_until_not_reached');
      if (unsub.has(email)) return skip('unsubscribed');
      if (EXCLUDED_DOMAINS.test(email) || EXCLUDED_PEOPLE.test(`${item.full_name} ${item.organization}`)) return skip('excluded');
      if (nurtureOwned.has(email)) return skip('owned_by_nurture_pulse');
      if (prSent.has(email)) return skip('pr_ledger');
      if (imap.recentTo.has(email)) return skip('sent_mail_last_14_days');
      if (last.has(email) && now - last.get(email) < COOLDOWN_MS) return skip('engine_cooldown_14_days');
      return true;
    })
    .sort((a, b) => (a.priority || 9) - (b.priority || 9));

  const batch = eligible.slice(0, Math.min(BATCH_LIMIT, room));
  console.log(`Queue ${queue.length} | Eligible ${eligible.length} | This run ${batch.length} | Sent today (all engines) ${imap.sentTodayCount}`);
  console.log('Skipped:', JSON.stringify(skipped));

  if (DRY) {
    for (const item of batch) console.log(`  [dry-run] ${item.segment} -> ${item.email} | ${item.subject}`);
    return;
  }

  // Shared Workspace base daily 24h SMTP quota cap reference: 1200 (governor-enforced)
  const transporter = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass } });
  let sent = 0;
  for (const item of batch) {
    const email = norm(item.email);
    const msg = buildEmail(item);
    try {
      await transporter.sendMail({
        from: `"Christopher Boykin | Foresight Home Inspections" <${user}>`,
        to: email,
        replyTo: 'inspect@foresightcmi.com',
        subject: msg.subject,
        text: msg.text,
        html: msg.html
      });
      state.lastSentByEmail[email] = new Date().toISOString();
      state.totalSent = (state.totalSent || 0) + 1;
      sent++;
      console.log(`  sent (${sent}/${batch.length}) ${item.segment} -> ${email}`);
      await new Promise((r) => setTimeout(r, SEND_GAP_MS));
    } catch (err) {
      console.warn(`  SMTP stop on ${email}: ${err.message}`);
      if (/550|454|Daily user sending limit/i.test(err.message)) break;
    }
  }
  state.lastRunAt = new Date().toISOString();
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  const remaining = queue.filter((i) => !state.lastSentByEmail[norm(i.email)]).length;
  console.log(`[SHEET OUTREACH PULSE] Sent ${sent}. Total sent ${state.totalSent}. Still queued ${remaining}.`);
}

main().catch((err) => { console.error(err); process.exit(1); });
