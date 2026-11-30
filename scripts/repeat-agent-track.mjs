#!/usr/bin/env node
// Repeat-Agent Relationship Track CLI. Default and ONLY mode today: --shadow (drafts, zero sends).
// Usage: node scripts/repeat-agent-track.mjs [--shadow] [--top=20]
import fs from 'node:fs';
import path from 'node:path';
import { syncNetworkClock } from './lib/network-clock.mjs';
import { scanCompletedHr5BuyerRealtors } from './lib/realtor-review-track.mjs';
import { rankRepeatAgents, selectRepeatAgentBatch, buildRepeatAgentEmail, TOUCH_COOLDOWN_MS, MAX_TOUCHES_PER_WEEKDAY } from './lib/repeat-agent-track.mjs';

const ROOT = process.cwd();
const PRIV = path.join(ROOT, 'data', 'private');
const ENGINE = path.resolve(ROOT, '..', 'email-campaign-engine');
const DRAFTS = path.join(PRIV, 'repeat-agent-drafts.json');
const PREVIEW = path.join(PRIV, 'repeat-agent-preview.md');
const TOUCH_LOG = path.join(PRIV, 'repeat-agent-touch-log.json');
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const writeFile = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s, 'utf8'); };
const norm = (v) => String(typeof v === 'string' ? v : v?.email || '').toLowerCase().replace(/^%20/, '').trim();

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
  if (args.includes('--live') || args.includes('--send')) {
    console.error('[Repeat-Agent Track] LIVE LOCKED: owner has not approved copy. Shadow mode only.');
    process.exit(3);
  }
  const top = Math.max(1, parseInt(args.find((a) => a.startsWith('--top='))?.split('=')[1] || '20', 10));
  const clock = await syncNetworkClock();
  if (!clock.ok) { console.error('[Repeat-Agent Track] Network clock unavailable. Fail-closed, no drafts written.'); process.exit(2); }
  const now = clock.nowDate;
  const { suppressed, hardBounce } = loadSuppression();
  const records = scanCompletedHr5BuyerRealtors();
  const { ranked, excluded } = rankRepeatAgents(records, { now, suppressedSet: suppressed, hardBounceSet: hardBounce });
  const crossTouchLog = loadCrossTouches();
  const touchLog = readJson(TOUCH_LOG, []);
  const lastTouch = new Map();
  for (const t of [...touchLog, ...crossTouchLog]) { const ms = Date.parse(t.at); if (ms > (lastTouch.get(t.email) || 0)) lastTouch.set(t.email, ms); }
  const ready = ranked.filter((a) => !(lastTouch.get(a.email) && now.getTime() - lastTouch.get(a.email) < TOUCH_COOLDOWN_MS));
  const today = selectRepeatAgentBatch({ ranked, touchLog, crossTouchLog, now, clock });
  const dates = planDates(ready.length, clock.easternDateStr);

  const drafts = ready.map((a, i) => {
    const plannedFor = dates[Math.floor(i / MAX_TOUCHES_PER_WEEKDAY)];
    const mail = buildRepeatAgentEmail(a, { now: new Date(`${plannedFor}T16:00:00Z`) });
    return { rank: i + 1, mode: 'shadow', plannedFor, email: a.email, name: a.name, brokerage: a.brokerage, jobCount: a.jobCount, lastJobMonth: a.lastJobMonth, score: a.score, newBuildCount: a.newBuildCount, usefulItem: mail.usefulItem, subject: mail.subject, text: mail.text, html: mail.html };
  });
  const reasons = excluded.reduce((m, e) => ({ ...m, [e.reason]: (m[e.reason] || 0) + 1 }), {});
  writeFile(DRAFTS, JSON.stringify({ generatedAt: clock.isoNow, clockSource: clock.sourceUrl, mode: 'shadow', liveLocked: true, completedBuyerAgentJobs: records.length, rankedRepeatAgents: ranked.length, readyAfterCooldown: ready.length, excludedByReason: reasons, todayWouldSend: { reason: today.reason, count: today.batch.length }, drafts }, null, 2));

  const samples = [];
  for (const key of ['builder_warranty', 'repair_credit_calculator', 'winter_atlanta_note']) { const d = drafts.find((x) => x.usefulItem === key); if (d) samples.push(d); }
  for (const d of drafts) { if (samples.length >= 3) break; if (!samples.includes(d)) samples.push(d); }
  const md = [
    '# Repeat-Agent Relationship Track: Shadow Preview (NOT SENT)',
    '',
    `Generated ${clock.isoNow} (network clock via ${clock.sourceUrl}). Mode: shadow. Live sends are locked until the owner approves this copy.`,
    '',
    `- Completed .hr5 jobs with a buyer agent: ${records.length}`,
    `- Repeat agents (2+ jobs) after exclusions: ${ranked.length}; ready after 30-day cooldown: ${ready.length}`,
    `- Excluded: ${Object.entries(reasons).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}`,
    `- Cadence: max 1 touch per agent per 30 days, ${MAX_TOUCHES_PER_WEEKDAY} per weekday, 9 AM to 6 PM ET. Today's live gate: ${today.reason} (${today.batch.length} would qualify).`,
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
  console.log(`[Repeat-Agent Track Shadow] jobs=${records.length} ranked=${ranked.length} ready=${ready.length} excluded=${excluded.length} todayGate=${today.reason}`);
  console.log(`Drafts: ${DRAFTS}\nPreview: ${PREVIEW}`);
}

main().catch((e) => { console.error('[Repeat-Agent Track] Failed:', e.message); process.exit(1); });
