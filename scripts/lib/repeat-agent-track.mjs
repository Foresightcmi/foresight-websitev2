// Repeat-Agent Relationship Track — pure helpers (no I/O). Owner-approved copy unlocked 2026-11-30.
// RESPA Section 8 (12 U.S.C. 2607): no gifts, incentives, kickbacks, referral fees, or anything of value for referrals.
// Cadence: max 1 touch per agent per 30 days, <= 5 per weekday, 9:00 AM - 6:00 PM ET on the network clock.

const DAY_MS = 86400000;
export const MIN_JOBS_FOR_REPEAT = 2;
export const TOUCH_COOLDOWN_MS = 30 * DAY_MS;
export const MAX_TOUCHES_PER_WEEKDAY = 5;
export const WINDOW_START_MIN = 9 * 60;
export const WINDOW_END_MIN = 18 * 60;
export const CALCULATOR_URL = 'https://www.fhinspectionsatl.com/repair-credit-calculator';
export const POSTAL_FOOTER = 'Foresight Home Inspections, LLC, 1816 S Deshon Rd, Lithonia, GA 30058';
export const HOLIDAYS = new Set(['2026-11-26', '2026-11-27', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-31', '2027-01-01']);

const EMAIL_RX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const BLOCKED_DOMAIN_RX = /@(ansleyre\.com|ansleyatlanta\.com|metrobrokers\.com|cbcmetrobrokers\.com|peachtreetc\.com)$/i;
const BLOCKED_BROKER_RX = /ansley|chapman\s+group|amy\s+fuchs|joe\s+chapman/i;
const LISTING_ROLE_RX = /listing|seller/i;
const NON_AGENT_RX = /\b(county|city of|program|cdbg|rehab\w*|housing authority|naca)\b/i;
const NEW_BUILD_RX = /new\s*construction|pre-?\s*drywall|framing|11[\s-]*month|builder/i;
const IGNORED = new Set(['inspect@foresightcmi.com', 'christopher@fhinspectionsatl.com', 'info@fhinspectionsatl.com', 'plsinspectnow@gmail.com']);

export const RESPA_BANNED_RX = /\b(gift(?:s| cards?)?|incentives?|kickbacks?|referral (?:fees?|payments?|bonus(?:es)?|rewards?)|commissions?|rewards?|bonus(?:es)?|prizes?|raffles?|giveaways?|cash back|free inspections?|on us|thank-you gifts?|spiffs?|comp(?:ed|limentary)|gift baskets?|tickets)\b|\$\d[\d,]*\s*(?:off|credit|back)|-\$\d/i;
export const BANNED_WORDS = [
  'best', 'premier', 'unmatched', 'elite', 'world-class', 'unrivaled', 'second-to-none', 'white-glove',
  'catch every issue', 'worry-free', '100% guaranteed', 'dig', 'mix', 'major advantage', 'important', 'proof',
  'standard', "in today's fast-paced world", 'delve', 'tapestry', 'game-changer', 'pivotal', 'testament',
  'seamless', 'beacon', 'leverage', 'unpack', 'truly', 'vivid', 'anchoring', 'anchors', 'instantly',
  'breathtaking', 'boundless', 'unshakable', 'HomeGauge', 'CRL', 'FLIR', 'F404', 'F201', 'RSMeans'
];

/** Returns list of RESPA problems in a piece of copy (empty = compliant). */
export function respaViolations(text = '') {
  const m = String(text).match(new RegExp(RESPA_BANNED_RX.source, 'gi'));
  return m ? [...new Set(m.map((s) => s.toLowerCase()))] : [];
}

/** Returns banned hype/AI-slop/brand tokens found (word-boundary, case-insensitive). */
export function bannedWordHits(text = '') {
  const s = String(text);
  return BANNED_WORDS.filter((w) => new RegExp(`(^|[^A-Za-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^A-Za-z0-9])`, 'i').test(s));
}

export function seasonOf(iso) {
  const d = new Date(iso);
  const m = d.getUTCMonth();
  const season = m === 11 || m <= 1 ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'fall';
  return { season, year: m === 11 ? d.getUTCFullYear() + 1 : d.getUTCFullYear() };
}

/** Why an agent record must never be contacted (or '' if allowed). */
export function exclusionReason(rec = {}, { suppressedSet = new Set(), hardBounceSet = new Set() } = {}) {
  const em = String(rec.agentEmail || '').toLowerCase().trim();
  if (!EMAIL_RX.test(em) || IGNORED.has(em)) return 'invalid_or_internal_email';
  if (LISTING_ROLE_RX.test(String(rec.agentRole || ''))) return 'listing_agent';
  if (BLOCKED_DOMAIN_RX.test(em) || BLOCKED_BROKER_RX.test(`${rec.agentName || ''} ${em} ${rec.agentBrokerage || ''}`)) return 'ansley_or_permanent_block';
  if (suppressedSet.has(em)) return 'unsubscribed';
  if (hardBounceSet.has(em)) return 'hard_bounce';
  if (NON_AGENT_RX.test(`${rec.agentName || ''} ${rec.agentBrokerage || ''} ${rec.service || ''}`)) return 'non_agent_entity';
  return '';
}

const etDate = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));

const decodeEntities = (s = '') => String(s || '')
  .replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
  .replace(/\s+/g, ' ').trim();

const cleanPersonName = (raw = '') => {
  const s = decodeEntities(raw);
  if (!s || !/[A-Z]/.test(s) || s !== s.toUpperCase()) return s;
  return s.toLowerCase().replace(/\b([a-z])/g, (_, c) => c.toUpperCase());
};

/** Recency factor: last job <= 12 months = 1, <= 24 = 0.75, <= 36 = 0.5, older = 0.25. */
export function recencyFactor(lastMs, nowMs) {
  const months = (nowMs - lastMs) / (30.44 * DAY_MS);
  return months <= 12 ? 1 : months <= 24 ? 0.75 : months <= 36 ? 0.5 : 0.25;
}

/** Aggregate .hr5 buyer-agent jobs per agent email; rank by job count weighted by recency. */
export function rankRepeatAgents(records = [], { now = new Date(), suppressedSet = new Set(), hardBounceSet = new Set(), minJobs = MIN_JOBS_FOR_REPEAT } = {}) {
  const nowMs = now.getTime();
  const byEmail = new Map();
  const excluded = new Map();
  for (const r of records) {
    const em = String(r?.agentEmail || '').toLowerCase().trim();
    const t = Date.parse(r?.completedAt || '');
    if (!em || Number.isNaN(t) || t > nowMs) continue;
    const why = exclusionReason(r, { suppressedSet, hardBounceSet });
    const cleanName = cleanPersonName(r.agentName || '');
    const cleanBroker = decodeEntities(r.agentBrokerage || '');
    if (why) { if (why !== 'listing_agent' && !excluded.has(em)) excluded.set(em, { email: em, name: cleanName, reason: why }); continue; }
    const a = byEmail.get(em) || { email: em, name: cleanName, brokerage: cleanBroker, jobCount: 0, firstJobAt: r.completedAt, lastJobAt: r.completedAt, newBuildCount: 0 };
    a.jobCount += 1;
    if (t < Date.parse(a.firstJobAt)) a.firstJobAt = r.completedAt;
    if (t >= Date.parse(a.lastJobAt)) { a.lastJobAt = r.completedAt; a.name = cleanName || a.name; a.brokerage = cleanBroker || a.brokerage; }
    if (NEW_BUILD_RX.test(String(r.service || ''))) a.newBuildCount += 1;
    byEmail.set(em, a);
  }
  for (const em of excluded.keys()) byEmail.delete(em); // one blocked record blocks the agent everywhere
  const ranked = [...byEmail.values()]
    .filter((a) => a.jobCount >= minJobs)
    .map((a) => ({ ...a, lastJobMonth: a.lastJobAt.slice(0, 7), score: +(a.jobCount * recencyFactor(Date.parse(a.lastJobAt), nowMs)).toFixed(2) }))
    .sort((x, y) => y.score - x.score || y.jobCount - x.jobCount || Date.parse(y.lastJobAt) - Date.parse(x.lastJobAt));
  return { ranked, excluded: [...excluded.values()] };
}

/** Pick today's touches: fail closed without network clock; weekday 9-6 ET; holiday blackout; <=5/weekday; 30-day per-agent cooldown. */
export function selectRepeatAgentBatch({ ranked = [], touchLog = [], crossTouchLog = [], now = new Date(), clock = null, maxPerDay = MAX_TOUCHES_PER_WEEKDAY } = {}) {
  if (!clock?.ok) return { batch: [], reason: 'network_clock_unavailable' };
  if (HOLIDAYS.has(clock.easternDateStr)) return { batch: [], reason: 'holiday_blackout' };
  if (clock.easternWeekdayNum < 1 || clock.easternWeekdayNum > 5) return { batch: [], reason: 'weekend' };
  if (clock.easternMinutes < WINDOW_START_MIN || clock.easternMinutes >= WINDOW_END_MIN) return { batch: [], reason: 'outside_9_to_6_et' };
  const nowMs = now.getTime();
  const lastByEmail = new Map();
  let sentToday = 0;
  const note = (t, countsToday) => {
    const ms = Date.parse(t?.at || '');
    if (Number.isNaN(ms)) return;
    const em = String(t.email || '').toLowerCase().trim();
    if (ms > (lastByEmail.get(em) || 0)) lastByEmail.set(em, ms);
    if (countsToday && etDate(ms) === clock.easternDateStr) sentToday += 1;
  };
  for (const t of touchLog) note(t, true);
  for (const t of crossTouchLog) note(t, false);
  const room = Math.max(0, maxPerDay - sentToday);
  const batch = [];
  for (const a of ranked) {
    if (batch.length >= room) break;
    const last = lastByEmail.get(a.email) || 0;
    if (last && nowMs - last < TOUCH_COOLDOWN_MS) continue;
    batch.push(a);
  }
  return { batch, reason: room === 0 ? 'daily_cap_reached' : 'ok', sentToday };
}

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const firstOf = (n) => (String(n || '').trim().split(/\s+/)[0] || 'there').replace(/^./, (c) => c.toUpperCase());

/** One genuinely useful item: new-build warranty reminder > winter Atlanta note > repair credit calculator. */
export function pickUsefulItem(agent = {}, now = new Date()) {
  if ((agent.newBuildCount || 0) > 0) return {
    key: 'builder_warranty',
    text: 'One thing that may help your new-build buyers: most builder warranties last one year. Month 11 is a smart time for a second look, while there is still time to hand the builder a repair list. If any of your past new-build buyers are getting close to that one-year mark, they can book online anytime or text us.'
  };
  if (seasonOf(now.toISOString()).season === 'winter') return {
    key: 'winter_atlanta_note',
    text: 'A quick winter note for your buyers: Atlanta freezes are short, but they find weak spots. Pipes in crawlspaces and along outside walls are where we see the most trouble. Unhooking garden hoses and letting faucets on outside walls drip on freezing nights goes a long way.'
  };
  return {
    key: 'repair_credit_calculator',
    text: `One tool your buyers may find useful: when it is time to ask for repairs, our free repair credit calculator shows typical Metro Atlanta repair ranges, so the request stays fair and grounded in real numbers. ${CALCULATOR_URL}`
  };
}

const prevSeasonOf = ({ season, year }) => (
  season === 'winter' ? { season: 'fall', year: year - 1 }
    : season === 'spring' ? { season: 'winter', year }
    : season === 'summer' ? { season: 'spring', year }
    : { season: 'summer', year }
);

/** Relationship phrase from real job history (count + seasons only, never client names or addresses). */
export function historyPhrase(agent = {}, now = new Date()) {
  const n = agent.jobCount || 0;
  const first = seasonOf(agent.firstJobAt || agent.lastJobAt);
  const last = seasonOf(agent.lastJobAt);
  const cur = seasonOf(now.toISOString());
  const prev = prevSeasonOf(cur);
  const lastBit = last.season === cur.season && last.year === cur.year ? `this ${last.season}`
    : (last.season === prev.season && last.year === prev.year ? `this past ${last.season}` : `in the ${last.season} of ${last.year}`);
  if (first.season === last.season && first.year === last.year) return `${n} times ${lastBit}`;
  return `${n} times since the ${first.season} of ${first.year}, most recently ${lastBit}`;
}

export function buildRepeatAgentEmail(agent = {}, { now = new Date(), fromEmail = 'inspect@foresightcmi.com' } = {}) {
  const f = firstOf(agent.name);
  const item = pickUsefulItem(agent, now);
  const subject = `Thank you for ${agent.jobCount} inspections together, ${f}`;
  const body = [
    `Hi ${f},`,
    `Your buyers lean on you during one of the biggest decisions of their lives. You have trusted us to help with that ${historyPhrase(agent, now)}. Thank you. That means a lot to our small team.`,
    item.text,
    'No need to reply. Whenever a buyer needs an inspection slot, you can book online in 60 seconds at https://www.fhinspectionsatl.com/quote or text me at (678) 480-2110.',
    'Warm regards,',
    'Christopher Boykin, CMI (#MICB-1082)\nForesight Home Inspections, LLC\n(678) 480-2110 | https://www.fhinspectionsatl.com'
  ];
  const footer = `You are getting this note because we have worked together on past inspections. I send a short note like this at most once a month. Reply STOP or unsubscribe and you will not hear from us again.\n${POSTAL_FOOTER}`;
  const text = `${body.join('\n\n')}\n\n---\n${footer}`;
  const QUOTE_URL = 'https://www.fhinspectionsatl.com/quote';
  const linkify = (h) => h
    .replace(esc(CALCULATOR_URL), `<a href="${CALCULATOR_URL}" style="color:#9b2c2c;font-weight:700">${esc(CALCULATOR_URL)}</a>`)
    .replace(esc(QUOTE_URL), `<a href="${QUOTE_URL}" style="color:#9b2c2c;font-weight:700">${esc(QUOTE_URL)}</a>`);
  const bodyHtml = body.map((p) => `<p style="margin:0 0 14px;line-height:1.6">${linkify(esc(p)).replace(/\n/g, '<br>')}</p>`).join('');
  const logo = (file, alt, h, w) => `<img src="https://www.fhinspectionsatl.com/images/${file}" alt="${alt}" height="${h}"${w ? ` width="${w}"` : ''} style="display:inline-block;height:${h}px;width:${w ? `${w}px` : 'auto'};border:0;vertical-align:middle;margin-right:8px;" />`;
  const header = `<div style="background-color:#ffffff;border-bottom:3px solid #d4af37;padding:16px 22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle">${logo('Logopng.png', 'Foresight Home Inspections', 64)}</td><td valign="middle" align="right" style="white-space:nowrap;">${logo('cmi_logo.png', 'Certified Master Inspector (CMI)', 78, 78)}${logo('cpi_logo.png', 'InterNACHI Certified Professional Inspector (CPI)', 78, 78)}</td></tr></table></div>`;
  const foot = `<p style="margin:18px 0 0;font-size:12px;line-height:1.5;color:#64748b">${esc(footer).replace(/\n/g, '<br>')}<br><a href="mailto:${fromEmail}?subject=unsubscribe" style="color:#64748b">Unsubscribe</a></p>`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1e293b;max-width:580px;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;background:#ffffff">${header}<div style="padding:22px 24px">${bodyHtml}${foot}</div></div>`;
  const problems = [...respaViolations(`${subject}\n${text}`), ...bannedWordHits(`${subject}\n${text}`)];
  if (problems.length || /\*/.test(text + html)) throw new Error(`Repeat-agent copy guard failed: ${problems.join(', ') || 'asterisk'}`);
  return { subject, text, html, usefulItem: item.key };
}

/** Dispatch an eligible repeat-agent batch within remaining 24h quota, persisting each touch immediately. */
export async function dispatchRepeatAgentBatch({
  batch = [], now = new Date(), fromEmail = 'inspect@foresightcmi.com',
  remainingQuota24h = Infinity, sleepMs = 6000, sendFn, onSent = () => {}
} = {}) {
  let sentCount = 0;
  const sentEmails = [];
  for (const agent of batch) {
    if (sentCount >= remainingQuota24h) break;
    const mail = buildRepeatAgentEmail(agent, { now, fromEmail });
    await sendFn({
      from: `"Christopher Boykin, CMI" <${fromEmail}>`,
      to: agent.email,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      headers: { 'List-Unsubscribe': `<mailto:${fromEmail}?subject=unsubscribe>` }
    });
    const sentIso = now.toISOString();
    onSent({ email: agent.email, name: agent.name || '', brokerage: agent.brokerage || '', jobCount: agent.jobCount, usefulItem: mail.usefulItem, at: sentIso });
    sentEmails.push(agent.email);
    sentCount += 1;
    if (sleepMs > 0 && sentCount < batch.length && sentCount < remainingQuota24h) {
      await new Promise((r) => setTimeout(r, sleepMs));
    }
  }
  return { sentCount, sentEmails };
}
