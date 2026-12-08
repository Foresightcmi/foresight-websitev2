// Past-Agent FMLS Trigger Watch — pure helpers for matching all past buyer agents (1+ jobs) to live deals.
import { rankRepeatAgents, respaViolations, bannedWordHits, POSTAL_FOOTER } from './repeat-agent-track.mjs';

const COOLDOWN_MS = 14 * 86400000;
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const normAddr = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();

export function collectAllPastBuyerAgents(records = [], { suppressedSet = new Set(), hardBounceSet = new Set(), now = new Date() } = {}) {
  const { ranked } = rankRepeatAgents(records, { now, suppressedSet, hardBounceSet, minJobs: 1 });
  return new Map(ranked.map((a) => [a.email, a]));
}

export function matchPastAgentsToLiveDeals({
  pastAgents = new Map(), underContract = [], priceDrops = [], microTriggers = [], warranty11m = [],
  watchLog = [], crossTouchLog = [], dueDiligenceLog = [], nowMs = Date.now(), maxMatches = 5
} = {}) {
  const seenDeals = new Set(watchLog.map((w) => w?.dealKey).filter(Boolean));
  const seenEmailAddr = new Set();
  const lastSent = new Map();
  const noteTouch = (rawEm, rawAt, rawAddr) => {
    const em = String(rawEm || '').toLowerCase().trim();
    const ms = Date.parse(rawAt || '');
    if (em && Number.isFinite(ms) && ms > (lastSent.get(em) || 0)) lastSent.set(em, ms);
    const na = normAddr(rawAddr);
    if (em && na) seenEmailAddr.add(`${em}::${na}`);
  };
  for (const w of watchLog) noteTouch(w?.email, w?.at, w?.address);
  for (const c of crossTouchLog) noteTouch(c?.email, c?.at, c?.address);
  for (const d of dueDiligenceLog) noteTouch(d?.email, d?.timestamp || d?.at, d?.address);
  const matches = [];
  const push = (dealKey, rawEmail, dealType, serviceParam, address, city) => {
    if (matches.length >= maxMatches) return;
    const em = String(rawEmail || '').toLowerCase().trim();
    const cleanAddr = String(address || '').trim();
    if (!em || !pastAgents.has(em) || seenDeals.has(dealKey) || !cleanAddr) return;
    if (seenEmailAddr.has(`${em}::${normAddr(cleanAddr)}`)) return;
    if (lastSent.get(em) && nowMs - lastSent.get(em) < COOLDOWN_MS) return;
    const ag = pastAgents.get(em);
    matches.push({ dealKey, dealType, serviceParam, email: em, name: ag.name, brokerage: ag.brokerage, jobCount: ag.jobCount, address: cleanAddr, city: String(city || 'Metro Atlanta').trim() });
    seenDeals.add(dealKey);
    seenEmailAddr.add(`${em}::${normAddr(cleanAddr)}`);
    lastSent.set(em, nowMs);
  };
  for (const r of underContract) {
    if (!r || r.closed || r.close_date) continue;
    const ageDays = (nowMs - Date.parse(r.pending_timestamp || r.date || '')) / 86400000;
    if (!Number.isFinite(ageDays) || ageDays < 0 || ageDays > 3) continue;
    push(`UC_${r.id}_${String(r.email || '').toLowerCase().trim()}`, r.email, 'UNDER_CONTRACT', 'buyer', r.address, r.city);
  }
  for (const p of priceDrops) push(`PD_${p?.id}_${String(p?.email || '').toLowerCase().trim()}`, p?.email, 'PRICE_DROP', p?.is_new_construction ? 'new-construction' : 'seller', p?.address, p?.city);
  for (const m of microTriggers) push(`MT_${m?.id}_${String(m?.email || '').toLowerCase().trim()}`, m?.email, m?.trigger_type || 'MICRO_TRIGGER', 'buyer', m?.address, m?.city);
  for (const w of warranty11m) {
    if (w?.cohort === 'URGENT_10_TO_12_MONTHS') push(`W11_${w.id}_${String(w.buyerAgentEmail || '').toLowerCase().trim()}`, w.buyerAgentEmail, 'WARRANTY_11M', '11-month-warranty', w.address, w.city);
  }
  return matches;
}

export function buildPastAgentDealEmail(match = {}, { fromEmail = 'inspect@foresightcmi.com' } = {}) {
  const first = (String(match.name || '').trim().split(/\s+/)[0] || 'there').replace(/^./, (c) => c.toUpperCase());
  const quoteUrl = `https://www.fhinspectionsatl.com/quote?prop=${encodeURIComponent(match.address || '')}&service=${encodeURIComponent(match.serviceParam || 'buyer')}`;
  const historyNote = match.jobCount === 1 ? 'a past inspection together' : `${match.jobCount} past inspections together`;
  const subject = match.dealType === 'WARRANTY_11M' ? `11-month builder warranty check for ${match.address}, ${first}` : `Quick booking link for ${match.address}, ${first}`;
  const intro = match.dealType === 'WARRANTY_11M'
    ? `I noticed ${match.address} in ${match.city} is nearing its 1-year builder warranty cutoff.`
    : match.dealType === 'PRICE_DROP'
      ? `I saw your listing at ${match.address} in ${match.city} and wanted to share a 1-click booking link in case your sellers want a pre-listing check or your next buyer side needs a fast slot.`
      : `Congrats on ${match.address} in ${match.city}. Here is a 1-click booking link in case your buyers need a due diligence slot.`;
  const body = [
    `Hi ${first},`,
    `Thank you again for working with our team on ${historyNote}. ${intro}`,
    'Our Two Certified Master Inspectors cover Metro Atlanta with active SUPRA eKEY access, so no agent trip is needed to unlock the home. Single-Family Homes start From $345 (Condos From $295, 11-Month Warranty From $345, Pre-Drywall From $275, Final New Construction From $400) with same-day digital reports and $35,000 in combined protection.',
    `Book online in 60 seconds with the property address pre-loaded: ${quoteUrl}`,
    'No phone call needed. Reply here or text my desk at (678) 480-2110 anytime.',
    'Warm regards,',
    'Christopher Boykin, CMI (#MICB-1082)\nForesight Home Inspections, LLC\n(678) 480-2110 | https://www.fhinspectionsatl.com'
  ];
  const footer = `You are receiving this because we worked together on past inspections. Reply STOP or unsubscribe anytime.\n${POSTAL_FOOTER}`;
  const text = `${body.join('\n\n')}\n\n---\n${footer}`;
  const linkify = (h) => h.replace(esc(quoteUrl), `<a href="${quoteUrl}" style="color:#0f52ba;font-weight:700">${esc(quoteUrl)}</a>`);
  const bodyHtml = body.map((p) => `<p style="margin:0 0 14px;line-height:1.6">${linkify(esc(p)).replace(/\n/g, '<br>')}</p>`).join('');
  const logo = (file, alt, h, w) => `<img src="https://www.fhinspectionsatl.com/images/${file}" alt="${alt}" height="${h}"${w ? ` width="${w}"` : ''} style="display:inline-block;height:${h}px;width:${w ? `${w}px` : 'auto'};border:0;vertical-align:middle;margin-right:8px;" />`;
  const header = `<div style="background-color:#ffffff;border-bottom:3px solid #d4af37;padding:16px 22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle">${logo('Logopng.png', 'Foresight Home Inspections', 70)}</td><td valign="middle" align="right" style="white-space:nowrap;">${logo('cmi_logo.png', 'Certified Master Inspector (CMI)', 78, 78)}${logo('cpi_logo.png', 'InterNACHI Certified Professional Inspector (CPI)', 70, 70)}</td></tr></table></div>`;
  const foot = `<p style="margin:18px 0 0;font-size:12px;line-height:1.5;color:#64748b">${esc(footer).replace(/\n/g, '<br>')}<br><a href="mailto:${fromEmail}?subject=unsubscribe" style="color:#64748b">Unsubscribe</a></p>`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1e293b;max-width:580px;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;background:#ffffff">${header}<div style="padding:22px 24px">${bodyHtml}${foot}</div></div>`;
  const problems = [...respaViolations(`${subject}\n${text}`), ...bannedWordHits(`${subject}\n${text}`)];
  if (problems.length || /\*/.test(text + html)) throw new Error(`Past-agent FMLS watch guard failed: ${problems.join(', ') || 'asterisk'}`);
  return { subject, text, html };
}
