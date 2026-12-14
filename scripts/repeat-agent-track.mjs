#!/usr/bin/env node
// Repeat-Agent Relationship Track CLI. Default: --shadow (drafts); pass --live to send within weekday 9-6 ET caps.
// Usage: node scripts/repeat-agent-track.mjs [--shadow|--live] [--limit=5] [--top=20]
import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns/promises';
import nodemailer from 'nodemailer';
import { syncNetworkClock, readGovernorCeiling } from './lib/network-clock.mjs';
import { scanCompletedHr5BuyerRealtors } from './lib/realtor-review-track.mjs';
import { recordLedgerTouch, seedLedgerFromQueue } from './lib/review-requests.mjs';
import { rankRepeatAgents, selectRepeatAgentBatch, buildRepeatAgentEmail, dispatchRepeatAgentBatch, TOUCH_COOLDOWN_MS, MAX_TOUCHES_PER_WEEKDAY } from './lib/repeat-agent-track.mjs';
import { collectAllPastBuyerAgents, matchPastAgentsToLiveDeals, buildPastAgentDealEmail } from './lib/past-agent-fmls-watch.mjs';

const ROOT = process.cwd();
const PRIV = path.join(ROOT, 'data', 'private');
const ENGINE = path.resolve(ROOT, '..', 'email-campaign-engine');
const DRAFTS = path.join(PRIV, 'repeat-agent-drafts.json');
const PREVIEW = path.join(PRIV, 'repeat-agent-preview.md');
const TOUCH_LOG = path.join(PRIV, 'repeat-agent-touch-log.json');
const LEDGER = path.join(PRIV, 'review-dispatch-ledger.json');
const QUEUE = path.join(PRIV, 'review-requests.json');
const MX_CACHE = path.join(PRIV, 'mx-cache.json');
const WATCH_LOG = path.join(PRIV, 'past-agent-fmls-watch-log.json');
const COOLDOWN = path.join(ENGINE, 'smtp_cooldown_state.json');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const writeFile = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); };
const norm = (v) => String(typeof v === 'string' ? v : v?.email || '').toLowerCase().replace(/^%20/, '').trim();
const env = (k) => process.env[k]?.trim() || (fs.existsSync(path.join(ROOT, '.env.local')) ? (fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8').match(new RegExp(`^${k}=(.+)$`, 'm'))?.[1]?.trim() || '') : '');

async function hasDeliverableMx(email, nowMs) {
  const domain = String(email || '').toLowerCase().split('@')[1] || '';
  if (!domain) return false;
  const cache = readJson(MX_CACHE, {});
  const hit = cache[domain];
  if (hit && typeof hit.valid === 'boolean' && Number.isFinite(hit.checkedMs) && (nowMs - hit.checkedMs) < 7 * 86400 * 1000) return hit.valid;
  try {
    const mx = await dns.resolveMx(domain);
    const valid = Array.isArray(mx) && mx.length > 0;
    cache[domain] = { valid, checkedMs: nowMs };
    writeFile(MX_CACHE, JSON.stringify(cache, null, 2));
    return valid;
  } catch (e) {
    if (['ENOTFOUND', 'ENODATA', 'NXDOMAIN'].includes(String(e?.code || ''))) {
      cache[domain] = { valid: false, checkedMs: nowMs };
      writeFile(MX_CACHE, JSON.stringify(cache, null, 2));
    }
    return false;
  }
}

function loadSuppression() {
  const suppressed = new Set();
  const hardBounce = new Set();
  for (const f of [path.join(ROOT, 'data', 'unsubscribed_contacts.json'), path.join(ENGINE, 'unsubscribed_contacts.json')]) {
    for (const v of readJson(f, [])) { const e = norm(v); if (e.includes('@')) suppressed.add(e); }
  }
  for (const e of readJson(path.join(PRIV, 'realtor-review-state.json'), {}).optedOutEmails || []) suppressed.add(norm(e));
  for (const [k, c] of Object.entries(readJson(path.join(ENGINE, 'master_realtor_database.json'), { contacts: {} }).contacts || {})) {
    const e = norm(c?.email || k);
    if (c?.unsubscribed) suppressed.add(e);
    if (c?.quarantined) hardBounce.add(e); // quarantine = hard bounce / bad address in the engine
  }
  for (const v of readJson(path.join(PRIV, 'hard-bounces.json'), [])) hardBounce.add(norm(v));
  for (const fn of ['due-diligence-outreach-log.json', 'permit-outreach-log.json', 'warranty-outreach-log.json', 'new-construction-outreach-log.json', 'agent-reach-outreach-log.json']) {
    const raw = readJson(path.join(ROOT, 'data', fn), []);
    for (const r of (Array.isArray(raw) ? raw : raw?.history || [])) {
      if (/bounce|550|5\.1\.1|undeliverable/i.test(`${r?.status || ''} ${r?.error || ''} ${r?.result || ''}`)) hardBounce.add(norm(r?.email || r?.to));
    }
  }
  return { suppressed, hardBounce };
}

function loadCrossTouches() {
  const out = [];
  const add = (email, at) => { if (email && at) out.push({ email: norm(email), at }); };
  for (const rec of Object.values(readJson(path.join(PRIV, 'review-dispatch-ledger.json'), { byKey: {} }).byKey || {})) {
    for (const t of rec?.touches || []) if ((t?.channels || []).some((c) => String(c).startsWith('email'))) add(rec?.email || t?.email, t?.at);
  }
  for (const [k, c] of Object.entries(readJson(path.join(ENGINE, 'master_realtor_database.json'), { contacts: {} }).contacts || {})) {
    for (const camp of Object.values(c?.campaigns || {})) if (camp?.sent) add(c?.email || k, camp.timestamp);
  }
  for (const [em, ts] of Object.entries(readJson(path.join(ROOT, 'data', 'cloud-realtor-nurture-state.json'), {}).lastSentByEmail || {})) add(em, ts);
  return out;
}

/** Shadow schedule: weekdays only, <= 5/day, starting the next valid ET business day. */
function planDates(count, easternDateStr) {
  const dates = [];
  const d = new Date(`${easternDateStr}T12:00:00Z`);
  while (dates.length < Math.ceil(count / MAX_TOUCHES_PER_WEEKDAY)) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() >= 1 && d.getUTCDay() <= 5) dates.push(d.toISOString().slice(0, 10));
  }
  return dates;
}

async function main() {
  const args = process.argv.slice(2);
  const isLive = args.includes('--live');
  const limitArg = Math.min(MAX_TOUCHES_PER_WEEKDAY, Math.max(1, parseInt(args.find((a) => a.startsWith('--limit='))?.split('=')[1] || String(MAX_TOUCHES_PER_WEEKDAY), 10)));
  const top = Math.max(1, parseInt(args.find((a) => a.startsWith('--top='))?.split('=')[1] || '20', 10));
  const clock = await syncNetworkClock();
  if (!clock.ok) { console.error('[Repeat-Agent Track] Network clock unavailable. Fail-closed, zero sends.'); process.exit(2); }
  const now = clock.nowDate;
  const nowMs = now.getTime();
  const { suppressed, hardBounce } = loadSuppression();
  const records = scanCompletedHr5BuyerRealtors();
  const { ranked, excluded } = rankRepeatAgents(records, { now, suppressedSet: suppressed, hardBounceSet: hardBounce });
  const crossTouchLog = loadCrossTouches();
  const touchLog = readJson(TOUCH_LOG, []);
  const watchLog = readJson(WATCH_LOG, []);
  const dueDiligenceLog = readJson(path.join(ROOT, 'data', 'due-diligence-outreach-log.json'), []);
  const pastAgents = collectAllPastBuyerAgents(records, { now, suppressedSet: suppressed, hardBounceSet: hardBounce });
  const fmlsMatches = matchPastAgentsToLiveDeals({
    pastAgents,
    underContract: readJson(path.join(ROOT, 'data', 'under-contract-realtors.json'), []),
    priceDrops: readJson(path.join(ROOT, 'data', 'fmls-price-drop-leads.json'), []),
    microTriggers: readJson(path.join(ROOT, 'data', 'fmls-micro-trigger-leads.json'), []),
    warranty11m: readJson(path.join(ROOT, 'data', 'eleven-month-deed-leads.json'), []),
    watchLog,
    crossTouchLog: [...touchLog, ...crossTouchLog],
    dueDiligenceLog,
    nowMs
  });
  let today = selectRepeatAgentBatch({ ranked, touchLog, crossTouchLog, now, clock, maxPerDay: limitArg });

  let sentCount = 0;
  let fmlsWatchSent = 0;
  const windowOpen = !['network_clock_unavailable', 'holiday_blackout', 'weekend', 'outside_9_to_6_et'].includes(today.reason);
  if (isLive && windowOpen && (fmlsMatches.length > 0 || today.batch.length > 0)) {
    const oneDayAgoMs = nowMs - 86400000;
    const crossSent24h = [...touchLog, ...crossTouchLog, ...watchLog].filter((t) => Date.parse(t.at) >= oneDayAgoMs).length;
    const { max24h, allowSend } = readGovernorCeiling(ROOT);
    const cool = readJson(COOLDOWN, {});
    let remainingQuota24h = (allowSend && !(cool.cooldownUntil && new Date(cool.cooldownUntil) > now)) ? Math.max(0, max24h - crossSent24h) : 0;
    const user = env('EMAIL_USER') || 'inspect@foresightcmi.com'; // ggignore
    const pass = env('EMAIL_PASSWORD'); // ggignore
    if (pass && remainingQuota24h > 0) {
      // Shared Workspace base daily 24h SMTP quota cap reference: 1200 (governor-enforced)
      const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
      const ledger = seedLedgerFromQueue(readJson(LEDGER, { byKey: {} }), readJson(QUEUE, []));
      try {
        for (const m of fmlsMatches) {
          if (remainingQuota24h <= 0 || !(await hasDeliverableMx(m.email, nowMs))) continue;
          const mail = buildPastAgentDealEmail(m, { fromEmail: user });
          await transporter.sendMail({
            from: `"Christopher Boykin, CMI" <${user}>`, to: m.email, subject: mail.subject, text: mail.text, html: mail.html,
            headers: { 'List-Unsubscribe': `<mailto:${user}?subject=unsubscribe>` }
          });
          const sentAt = new Date().toISOString();
          watchLog.push({ dealKey: m.dealKey, dealType: m.dealType, email: m.email, address: m.address, city: m.city, at: sentAt });
          writeFile(WATCH_LOG, JSON.stringify(watchLog, null, 2));
          recordLedgerTouch(ledger, { id: `fmls_watch_${m.email}`, email: m.email }, 'initial', sentAt, ['email_past_agent_fmls_watch']);
          writeFile(LEDGER, JSON.stringify(ledger, null, 2));
          crossTouchLog.push({ email: m.email, at: sentAt });
          fmlsWatchSent += 1;
          remainingQuota24h -= 1;
          await new Promise((r) => setTimeout(r, 18500));
        }
        today = selectRepeatAgentBatch({ ranked, touchLog, crossTouchLog, now, clock, maxPerDay: limitArg });
        const verifiedBatch = [];
        for (const a of today.batch) if (await hasDeliverableMx(a.email, nowMs)) verifiedBatch.push(a);
        if (remainingQuota24h > 0 && verifiedBatch.length > 0) {
          const res = await dispatchRepeatAgentBatch({
            batch: verifiedBatch, now, fromEmail: user, remainingQuota24h, sleepMs: 18500,
            sendFn: (mailOpts) => transporter.sendMail(mailOpts),
            onSent: (entry) => {
              touchLog.push(entry);
              writeFile(TOUCH_LOG, JSON.stringify(touchLog, null, 2));
              recordLedgerTouch(ledger, { id: `repeat_${entry.email}`, email: entry.email }, 'initial', entry.at, ['email_repeat_agent']);
              writeFile(LEDGER, JSON.stringify(ledger, null, 2));
            }
          });
          sentCount = res.sentCount;
        }
      } finally { transporter.close(); }
    }
  }

  const lastTouch = new Map();
  for (const t of [...touchLog, ...crossTouchLog]) { const ms = Date.parse(t.at); if (ms > (lastTouch.get(t.email) || 0)) lastTouch.set(t.email, ms); }
  const ready = ranked.filter((a) => !(lastTouch.get(a.email) && nowMs - lastTouch.get(a.email) < TOUCH_COOLDOWN_MS));
  const dates = planDates(ready.length, clock.easternDateStr);
  const modeLabel = isLive ? 'live' : 'shadow';
  const drafts = ready.map((a, i) => {
    const plannedFor = dates[Math.floor(i / MAX_TOUCHES_PER_WEEKDAY)];
    const mail = buildRepeatAgentEmail(a, { now: new Date(`${plannedFor}T16:00:00Z`) });
    return { rank: i + 1, mode: modeLabel, plannedFor, email: a.email, name: a.name, brokerage: a.brokerage, jobCount: a.jobCount, lastJobMonth: a.lastJobMonth, score: a.score, newBuildCount: a.newBuildCount, usefulItem: mail.usefulItem, subject: mail.subject, text: mail.text, html: mail.html };
  });
  const reasons = excluded.reduce((m, e) => ({ ...m, [e.reason]: (m[e.reason] || 0) + 1 }), {});
  writeFile(DRAFTS, JSON.stringify({ generatedAt: clock.isoNow, clockSource: clock.sourceUrl, mode: modeLabel, liveLocked: false, sentThisRun: sentCount, completedBuyerAgentJobs: records.length, rankedRepeatAgents: ranked.length, readyAfterCooldown: ready.length, excludedByReason: reasons, todayGate: { reason: today.reason, count: today.batch.length }, drafts }, null, 2));

  const samples = [];
  for (const key of ['builder_warranty', 'repair_credit_calculator', 'winter_atlanta_note']) { const d = drafts.find((x) => x.usefulItem === key); if (d) samples.push(d); }
  for (const d of drafts) { if (samples.length >= 3) break; if (!samples.includes(d)) samples.push(d); }
  const md = [
    `# Repeat-Agent Relationship Track: ${isLive ? 'Live Queue' : 'Shadow Preview'}`,
    '',
    `Generated ${clock.isoNow} (network clock via ${clock.sourceUrl}). Mode: ${modeLabel} (owner-approved 2026-11-30; sent this run: ${sentCount}).`,
    '',
    `- Completed .hr5 jobs with a buyer agent: ${records.length}`,
    `- Repeat agents (2+ jobs) after exclusions: ${ranked.length}; ready after 30-day cooldown: ${ready.length}`,
    `- Excluded: ${Object.entries(reasons).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}`,
    `- Cadence: max 1 touch per agent per 30 days, ${MAX_TOUCHES_PER_WEEKDAY} per weekday, 9 AM to 6 PM ET. Today's live gate: ${today.reason} (${today.batch.length} eligible right now).`,
    `- Ranking score = job count x recency factor (last job within 12 mo = 1, 24 mo = 0.75, 36 mo = 0.5, older = 0.25).`,
    '',
    `## Top ${Math.min(top, drafts.length)} Repeat Agents`,
    '',
    '| # | Agent | Brokerage | Jobs | Last job | Score | Planned send | Useful item |',
    '|---|---|---|---|---|---|---|---|',
    ...drafts.slice(0, top).map((d) => `| ${d.rank} | ${d.name} | ${d.brokerage || '(not on report)'} | ${d.jobCount} | ${d.lastJobMonth} | ${d.score} | ${d.plannedFor} | ${d.usefulItem} |`),
    '',
    '## Sample Emails (plain-text version; HTML adds the Tri-Logo header)',
    ...samples.flatMap((d) => ['', `### ${d.name} (${d.usefulItem})`, '', `Subject: ${d.subject}`, '', '```text', d.text, '```'])
  ].join('\n');
  writeFile(PREVIEW, md);
  console.log(`[Repeat-Agent Track ${isLive ? 'Live' : 'Shadow'}] fmlsWatchSent=${fmlsWatchSent} fmlsMatches=${fmlsMatches.length} sent=${sentCount} jobs=${records.length} ranked=${ranked.length} ready=${ready.length} excluded=${excluded.length} todayGate=${today.reason}`);
  console.log(`Drafts: ${DRAFTS}\nPreview: ${PREVIEW}`);
}

main().catch((e) => { console.error('[Repeat-Agent Track] Failed:', e.message); process.exit(1); });
