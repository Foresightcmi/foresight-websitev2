#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import {
  nextTouch,
  isSequenceStopped,
  loadSequenceStopSignals,
  countGlobalFollowUpsToday,
  readBounceMetrics7d,
  GLOBAL_FOLLOWUP_DAILY_CAP,
} from './lib/nurture-sequences.mjs';
import { withUtm } from './lib/campaign-links.mjs';
import { syncNetworkClock, readGovernorCeiling } from './lib/network-clock.mjs';
import { HOLIDAYS } from './lib/repeat-agent-track.mjs';
import { LIST_UNSUBSCRIBE_HEADER } from './permit-email-templates.mjs';
import {
  buildRecentlyContactedEmails14d,
  getSharedCooldown,
  setSharedCooldown,
  SMTP_COOLDOWN_ERROR_RX,
} from './new-construction-outreach.mjs';
import { loadSuppressedSet, BUILDER_EXCLUSIONS } from './build-new-build-vip-agents.mjs';
import { isHighBounceRisk } from './lib/bounce-risk-filter.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const PRIVATE_DIR = path.join(DATA_DIR, 'private');

export const VIP_DAILY_CAP = 10;
export const VIP_MAX_BOUNCE_RATE_FOR_TOUCH1 = 0.05;
const VIP_AGENTS_FILE = path.join(PRIVATE_DIR, 'vip-new-build-agents.json');
const VIP_NURTURE_LOG_FILE = path.join(PRIVATE_DIR, 'vip-nurture-log.json');
const VIP_CALL_LIST_CSV = path.join(PRIVATE_DIR, 'vip-call-list.csv');
const DUE_DILIGENCE_LOG_FILE = path.join(DATA_DIR, 'due-diligence-outreach-log.json');
const MASTER_REALTOR_DB_FILE = path.resolve(ROOT_DIR, '..', 'email-campaign-engine', 'master_realtor_database.json');
const ENV_LOCAL_FILE = path.join(ROOT_DIR, '.env.local');
const SITE = 'https://www.fhinspectionsatl.com';
const PHONE = '(678) 480-2110';
const FROM_EMAIL = 'inspect@foresightcmi.com';
const POSTAL = 'Foresight Home Inspections, LLC | 1816 S Deshon Rd, Lithonia, GA 30058';

function readJsonSafe(fp, fallback) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, 'utf8'));
  } catch {
    return fallback;
  }
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function csvEscape(value) {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function firstNameFromFull(name = '') {
  const raw = String(name || '').trim();
  if (!raw || /\b(llc|inc|team|group|realty|properties|homes|listings)\b/i.test(raw)) return 'Hello';
  const first = raw.replace(/^(mr|mrs|ms|dr)\.?\s+/i, '').split(/\s+/)[0];
  if (!first || first.length < 2) return 'Hello';
  return `Hi ${first.charAt(0).toUpperCase()}${first.slice(1).toLowerCase()}`;
}

function isDomainExcluded(email = '') {
  const em = String(email || '').toLowerCase();
  const domain = em.includes('@') ? em.split('@')[1] : '';
  return BUILDER_EXCLUSIONS.some((tok) => domain.includes(tok) || em.includes(tok));
}

function formatCityCountsSummary(agent = {}) {
  const entries = agent.cityCounts && typeof agent.cityCounts === 'object'
    ? Object.entries(agent.cityCounts).filter(([, n]) => Number(n) > 0).sort((a, b) => b[1] - a[1])
    : [];
  if (entries.length > 0) {
    return entries.slice(0, 4).map(([city, count]) => `${city}: ${count}`).join(', ');
  }
  const cities = Array.isArray(agent.cities) ? agent.cities.filter(Boolean) : [];
  if (cities.length > 0) return cities.slice(0, 4).join(', ');
  return 'Metro Atlanta';
}

function topCitiesLabel(agent = {}, limit = 3) {
  const entries = agent.cityCounts && typeof agent.cityCounts === 'object'
    ? Object.entries(agent.cityCounts).filter(([, n]) => Number(n) > 0).sort((a, b) => b[1] - a[1])
    : [];
  if (entries.length > 0) {
    return entries.slice(0, limit).map(([city, count]) => `${city} (${count})`).join('; ');
  }
  return Array.isArray(agent.cities) ? agent.cities.slice(0, limit).join('; ') : '';
}

export const ROLE_INBOX_RX = /^(info|sales|admin|office|team|hello|contact|support|listings|leads|marketing|closings|noreply|no-reply)@/i;

export function writeVipCallListCsv(agents = [], outPath = VIP_CALL_LIST_CSV) {
  const rows = (Array.isArray(agents) ? agents : [])
    .filter((a) => a && a.vipTier === 'PLATINUM' && !a.builderSideFlag && !isDomainExcluded(a.email) && !ROLE_INBOX_RX.test(String(a.email || '')))
    .sort((a, b) => {
      if ((b.dealsCount || 0) !== (a.dealsCount || 0)) return (b.dealsCount || 0) - (a.dealsCount || 0);
      const ra = a.closestRing ?? 99;
      const rb = b.closestRing ?? 99;
      return ra - rb;
    });

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const lines = ['name,phone,office,deals,closest_ring,top_cities'];
  for (const a of rows) {
    lines.push([
      a.name || '',
      a.phone || '',
      a.office || '',
      a.dealsCount || 0,
      a.closestRing ?? '',
      topCitiesLabel(a, 4),
    ].map(csvEscape).join(','));
  }
  fs.writeFileSync(outPath, lines.join('\n') + '\n', 'utf8');
  return { count: rows.length, outPath };
}

export function isVipTouch1PausedByBounce(bounceRate7d) {
  return Number.isFinite(bounceRate7d) && bounceRate7d >= VIP_MAX_BOUNCE_RATE_FOR_TOUCH1;
}

export function selectEligibleVipAgents({
  agents = [],
  nurtureLog = [],
  recentlyContacted14d = new Set(),
  suppressedSet = new Set(),
  stopSignals = { replies: new Set(), unsubscribes: new Set(), bounces: new Set(), bookings: new Set() },
  nowMs = Date.now(),
  dailyCap = VIP_DAILY_CAP,
  bounceRate7d = null,
} = {}) {
  const pauseTouch1 = isVipTouch1PausedByBounce(bounceRate7d);
  const historyByEmail = new Map();
  for (const row of Array.isArray(nurtureLog) ? nurtureLog : []) {
    const em = String(row?.email || '').trim().toLowerCase();
    if (!em) continue;
    if (!historyByEmail.has(em)) historyByEmail.set(em, []);
    historyByEmail.get(em).push(row);
  }

  const eligible = [];
  for (const agent of Array.isArray(agents) ? agents : []) {
    if (!agent || typeof agent !== 'object') continue;
    if (agent.vipTier !== 'PLATINUM' && agent.vipTier !== 'GOLD') continue;
    if (agent.builderSideFlag) continue;

    const email = String(agent.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) continue;
    if (isDomainExcluded(email)) continue;
    if (ROLE_INBOX_RX.test(email)) continue;
    if (isHighBounceRisk(email, { source: 'vip' })) continue;
    if (suppressedSet.has(email)) continue;
    if (isSequenceStopped(email, {
      replies: stopSignals.replies || new Set(),
      unsubscribes: stopSignals.unsubscribes || suppressedSet,
      bounces: stopSignals.bounces || new Set(),
      bookings: stopSignals.bookings || new Set(),
    })) {
      continue;
    }

    const history = historyByEmail.get(email) || [];
    if (history.length === 0) {
      if (pauseTouch1) continue;
      if (recentlyContacted14d.has(email)) continue;
      eligible.push({ agent, touch: 1, stage: 'VIP_AGENT', templateKey: 'vip_touch_1' });
    } else {
      const next = nextTouch(agent, history, nowMs, { stage: 'VIP_AGENT' });
      if (next && (next.touch === 2 || next.touch === 3)) {
        eligible.push({ agent, touch: next.touch, stage: 'VIP_AGENT', templateKey: next.templateKey });
      }
    }
  }

  eligible.sort((a, b) => {
    // Prioritize Platinum, then higher touch follow-ups, then deal count
    const ta = a.agent.vipTier === 'PLATINUM' ? 0 : 1;
    const tb = b.agent.vipTier === 'PLATINUM' ? 0 : 1;
    if (ta !== tb) return ta - tb;
    if (b.touch !== a.touch) return b.touch - a.touch;
    return (b.agent.dealsCount || 0) - (a.agent.dealsCount || 0);
  });

  return eligible.slice(0, dailyCap);
}

function wrapVipHtml(bodyParagraphs, quoteUrl) {
  const parasHtml = bodyParagraphs
    .map((p) => `<p style="margin:0 0 14px;line-height:1.6;color:#0f172a;">${p}</p>`)
    .join('\n    ');

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:24px;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;font-size:15px;">
  <div style="max-width:600px;margin:0 auto;background-color:#ffffff;">
    <div style="background-color:#ffffff;border-bottom:3px solid #D4AF37;padding:16px 20px;text-align:center;margin-bottom:22px;">
      <img src="https://www.fhinspectionsatl.com/images/Logopng.png" alt="Foresight Home Inspections" height="70" style="height:70px;width:auto;vertical-align:middle;margin:0 10px;border:0;" />
      <img src="https://www.fhinspectionsatl.com/images/cmi_logo.png" alt="Certified Master Inspector (CMI)" height="78" style="height:78px;width:auto;vertical-align:middle;margin:0 10px;border:0;" />
      <img src="https://www.fhinspectionsatl.com/images/cpi_logo.png" alt="InterNACHI Certified Professional Inspector (CPI)" height="70" style="height:70px;width:auto;vertical-align:middle;margin:0 10px;border:0;" />
    </div>
    ${parasHtml}
    <p style="margin:20px 0;">
      <a href="${esc(quoteUrl)}" style="background:#0f172a;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:700;display:inline-block;">Book a New-Build Slot Online</a>
    </p>
    <p style="margin:22px 0 0;font-size:14px;color:#0f172a;">
      Best,<br><br>
      Christopher Boykin, CMI<br>
      Lead Inspector, Foresight Home Inspections, LLC<br>
      <a href="tel:6784802110" style="color:#0f172a;text-decoration:none;font-weight:600;">${PHONE}</a> &middot; <a href="mailto:${FROM_EMAIL}" style="color:#0f172a;text-decoration:none;">${FROM_EMAIL}</a>
    </p>
    <hr style="border:none;border-top:1px solid #e2e8f0;margin:26px 0 14px;">
    <p style="font-size:12px;color:#64748b;margin:0 0 6px;">Foresight Home Inspections, LLC is an independent inspection firm based in Lithonia, GA.</p>
    <p style="font-size:12px;color:#64748b;margin:0 0 6px;">To stop future notes, reply "unsubscribe" or email <a href="mailto:${FROM_EMAIL}?subject=unsubscribe" style="color:#64748b;">${FROM_EMAIL}</a> with "unsubscribe" in the subject line.</p>
    <p style="font-size:12px;color:#64748b;margin:0;">${POSTAL}</p>
  </div>
</body>
</html>`;
}

export function buildVipTouchEmail(agent = {}, touch = 1) {
  const greeting = firstNameFromFull(agent.name);
  const citySummary = formatCityCountsSummary(agent);
  const dealsCount = Number(agent.dealsCount) || 1;
  const campaign = `vip_agent-t${touch}`;
  const quoteUrl = withUtm(`${SITE}/quote`, {
    source: 'vip',
    medium: 'email',
    campaign,
    content: String(agent.vipTier || 'vip').toLowerCase(),
  });
  const warrantyChecklistUrl = withUtm(`${SITE}/quote?service=11-month-warranty`, {
    source: 'vip',
    medium: 'email',
    campaign,
    content: 'forward-11m',
  });

  if (touch === 2) {
    const subject = `Quick follow-up on new-build inspection slots (${dealsCount} recent builds)`;
    const lines = [
      `${greeting},`,
      `I wanted to bubble up my note from earlier this week about supporting your new-construction buyers (${citySummary}).`,
      `My partner and I inspect together as a two-inspector CMI team with Pre-Drywall starting From $275 and Final New Construction starting From $345.`,
      `If you have a framing walkthrough or blue-tape slot coming up, reply with the target week or check times here: ${quoteUrl}`,
    ];
    const text = `${lines.join('\n\n')}\n\nBest,\nChristopher Boykin, CMI\nForesight Home Inspections, LLC\n${PHONE}\nReply "unsubscribe" to opt out.\n${POSTAL}`;
    const html = wrapVipHtml(
      lines.map((l) => esc(l).replace(esc(quoteUrl), `<a href="${esc(quoteUrl)}" style="color:#9b2c2c;font-weight:700;">${esc(quoteUrl)}</a>`)),
      quoteUrl
    );
    return { subject, text, html, quoteUrl };
  }

  if (touch === 3) {
    const subject = `Ready-to-forward 11-month warranty note for your past buyers`;
    const lines = [
      `${greeting},`,
      `One last practical note for your new-build clients (${citySummary}).`,
      `For past buyers approaching month 11, feel free to share this booking link: ${warrantyChecklistUrl}. It covers our 11-Month Builder Warranty Inspection (From $345) with two Certified Master Inspectors, calibrated thermal imaging, and $35,000 combined protection.`,
      `Or if you need a same-week Pre-Drywall slot (From $275), reply with the day that works and I will hold it on our calendar.`,
    ];
    const text = `${lines.join('\n\n')}\n\nBest,\nChristopher Boykin, CMI\nForesight Home Inspections, LLC\n${PHONE}\nReply "unsubscribe" to opt out.\n${POSTAL}`;
    const html = wrapVipHtml(
      lines.map((l) => esc(l).replace(esc(warrantyChecklistUrl), `<a href="${esc(warrantyChecklistUrl)}" style="color:#9b2c2c;font-weight:700;">${esc(warrantyChecklistUrl)}</a>`)),
      warrantyChecklistUrl
    );
    return { subject, text, html, quoteUrl: warrantyChecklistUrl };
  }

  const subject = `New-build inspection support for your active buyers (${dealsCount} recent closings)`;
  const forwardNote = `"Quick reminder as you approach your one-year builder warranty deadline. Foresight Home Inspections (two Certified Master Inspectors, 4.8-star Google rating from 54 reviews) offers an 11-Month Builder Warranty Inspection From $345 with calibrated infrared thermal imaging and $35,000 combined protection. You can pick a morning slot here: ${warrantyChecklistUrl}"`;
  const lines = [
    `${greeting},`,
    `Tight new-build walkthroughs and 11-month builder warranty deadlines pile up fast when you're juggling multiple closings (${citySummary}).`,
    `We hold morning and 24-hour turnaround slots for repeat buyer's agents with two certified inspectors on every property: Pre-Drywall From $275, Final New Construction From $345, and 11-Month Builder Warranty From $345. Every full inspection includes calibrated infrared thermal scans, $35,000 combined protection, and our 4.8-star Google rating (54 reviews).`,
    `Feel free to forward this short note to any past buyer nearing month 11:`,
    forwardNote,
    `Whenever your next buyer hits framing or final walkthrough, you can book online here: ${quoteUrl}`,
  ];
  const text = `${lines.join('\n\n')}\n\nBest,\nChristopher Boykin, CMI\nForesight Home Inspections, LLC\n${PHONE}\nReply "unsubscribe" to opt out.\n${POSTAL}`;
  const html = wrapVipHtml(
    [
      esc(lines[0]),
      esc(lines[1]),
      esc(lines[2]),
      esc(lines[3]),
      `<span style="display:block;border-left:3px solid #D4AF37;padding:10px 14px;background:#f8fafc;color:#334155;font-size:14px;">${esc(forwardNote).replace(esc(warrantyChecklistUrl), `<a href="${esc(warrantyChecklistUrl)}" style="color:#9b2c2c;font-weight:700;">${esc(warrantyChecklistUrl)}</a>`)}</span>`,
      esc(lines[5]).replace(esc(quoteUrl), `<a href="${esc(quoteUrl)}" style="color:#9b2c2c;font-weight:700;">${esc(quoteUrl)}</a>`),
    ],
    quoteUrl
  );
  return { subject, text, html, quoteUrl };
}

function loadEnvLocal() {
  if (!fs.existsSync(ENV_LOCAL_FILE)) return {};
  const out = {};
  for (const line of fs.readFileSync(ENV_LOCAL_FILE, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
  }
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  const isDryRun = !args.includes('--send') || args.includes('--dry-run');

  const vipPayload = readJsonSafe(VIP_AGENTS_FILE, { agents: [] });
  const agents = Array.isArray(vipPayload) ? vipPayload : (vipPayload.agents || []);
  const nurtureLog = readJsonSafe(VIP_NURTURE_LOG_FILE, []);
  const suppressedSet = loadSuppressedSet();
  const ddLog = readJsonSafe(DUE_DILIGENCE_LOG_FILE, []);
  const masterDb = readJsonSafe(MASTER_REALTOR_DB_FILE, null);
  const stopSignals = await loadSequenceStopSignals({ rootDir: ROOT_DIR });
  for (const em of suppressedSet) stopSignals.unsubscribes.add(em);

  const callList = writeVipCallListCsv(agents, VIP_CALL_LIST_CSV);

  const netClock = await syncNetworkClock();
  const nowMs = netClock.ok ? netClock.nowMs : Date.now();
  const bounceMetrics = await readBounceMetrics7d(undefined, nowMs);
  const pauseTouch1 = isVipTouch1PausedByBounce(bounceMetrics.bounceRate7d);
  const recentlyContacted14d = buildRecentlyContactedEmails14d({
    dueDiligenceLog: ddLog,
    masterRealtorDb: masterDb,
    nowMs,
    cooldownDays: 14,
  });

  const eligible = selectEligibleVipAgents({
    agents,
    nurtureLog,
    recentlyContacted14d,
    suppressedSet,
    stopSignals,
    nowMs,
    dailyCap: VIP_DAILY_CAP,
    bounceRate7d: bounceMetrics.bounceRate7d,
  });

  const platinumCount = agents.filter((a) => a.vipTier === 'PLATINUM').length;
  const goldCount = agents.filter((a) => a.vipTier === 'GOLD').length;
  const flaggedCount = agents.filter((a) => a.builderSideFlag).length;
  const bouncePct = Number.isFinite(bounceMetrics.bounceRate7d)
    ? `${(bounceMetrics.bounceRate7d * 100).toFixed(2)}% (${bounceMetrics.bounces7d}/${bounceMetrics.dispatches7d})`
    : 'unavailable';

  console.log(`VIP Agents: total=${agents.length}, PLATINUM=${platinumCount}, GOLD=${goldCount}, builderSideFlag=${flaggedCount}`);
  console.log(`VIP Call List CSV: ${callList.count} rows -> ${callList.outPath}`);
  console.log(`7d Bounce Rate: ${bouncePct} | Touch 1 Paused (>=5%): ${pauseTouch1}`);
  console.log(`VIP Nurture Eligible (${isDryRun ? 'DRY-RUN' : 'LIVE'}, cap=${VIP_DAILY_CAP}): ${eligible.length}`);

  if (eligible.length > 0) {
    const sample = buildVipTouchEmail(eligible[0].agent, eligible[0].touch);
    console.log(`Sample subject: ${sample.subject}`);
    console.log(`Sample link: ${sample.quoteUrl}`);
  }

  if (isDryRun) {
    console.log('[DRY-RUN] No emails sent and vip-nurture-log.json unchanged.');
    return;
  }

  if (!netClock.ok) {
    console.log('Network clock unavailable; aborting live send.');
    return;
  }
  if (HOLIDAYS.has(netClock.easternDateStr) || !netClock.isDaytimeWindow) {
    console.log(`Outside 9 AM-6 PM ET window or holiday (${netClock.easternDateStr}, ET hour=${netClock.easternHour}). Skipping live send.`);
    return;
  }
  const govCap = readGovernorCeiling(ROOT_DIR);
  if (!govCap.allowSend) {
    console.log(`Governor blocked sends (${govCap.reason}). Skipping live send.`);
    return;
  }
  const cooldown = getSharedCooldown(nowMs);
  if (cooldown.active) {
    console.log(`Shared SMTP cooldown active until ${cooldown.cooldownUntil}. Skipping live send.`);
    return;
  }

  const env = { ...loadEnvLocal(), ...process.env };
  const user = env.SMTP_USER || FROM_EMAIL;
  const pass = env.SMTP_PASS || env.GOOGLE_APP_PASSWORD || '';
  if (!pass) {
    console.log('Missing SMTP credentials; aborting live send.');
    return;
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });

  const updatedLog = Array.isArray(nurtureLog) ? [...nurtureLog] : [];
  let followUpsRemaining = Math.max(
    0,
    GLOBAL_FOLLOWUP_DAILY_CAP - countGlobalFollowUpsToday({ rootDir: ROOT_DIR, easternDateStr: netClock.easternDateStr })
  );
  let sent = 0;

  for (const item of eligible) {
    const { agent, touch, stage } = item;
    if (touch >= 2) {
      if (followUpsRemaining <= 0) {
        console.log(`Global follow-up cap (${GLOBAL_FOLLOWUP_DAILY_CAP}/day) reached; skipping ${agent.email} touch ${touch}.`);
        continue;
      }
      followUpsRemaining -= 1;
    }
    const { subject, text, html } = buildVipTouchEmail(agent, touch);
    try {
      await transporter.sendMail({
        from: `"Christopher Boykin | Foresight Home Inspections" <${user}>`,
        to: agent.email,
        subject,
        text,
        html,
        headers: { 'List-Unsubscribe': LIST_UNSUBSCRIBE_HEADER },
      });
      updatedLog.push({
        email: agent.email,
        name: agent.name,
        vipTier: agent.vipTier,
        stage,
        touch,
        subject,
        sentAt: new Date(nowMs).toISOString(),
      });
      sent += 1;
      console.log(`Sent VIP touch ${touch} to ${agent.email}`);
    } catch (err) {
      console.error(`Failed VIP send to ${agent.email}: ${err.message}`);
      if (SMTP_COOLDOWN_ERROR_RX.test(String(err?.message || err))) {
        setSharedCooldown(`VIP Nurture SMTP Error: ${err.message}`, nowMs);
        break;
      }
    }
  }

  fs.mkdirSync(PRIVATE_DIR, { recursive: true });
  fs.writeFileSync(VIP_NURTURE_LOG_FILE, JSON.stringify(updatedLog, null, 2), 'utf8');
  console.log(`VIP Nurture complete: ${sent} sent, log=${VIP_NURTURE_LOG_FILE}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
