import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { digits10, firstName, normalizeAddressKey, buildCanceledIndex, isCanceledEntry } from './review-requests.mjs';

const HOUR_MS = 3600000;
const DAY_MS = 86400000;
export const REALTOR_INITIAL_DELAY_MS = 24 * HOUR_MS;
export const REALTOR_MAX_AGE_MS = 365 * DAY_MS;
export const REALTOR_CROSS_OUTREACH_COOLDOWN_MS = 7 * DAY_MS;

const IGNORED_EMAILS = new Set([
  'inspect@foresightcmi.com',
  'christopher@fhinspectionsatl.com',
  'info@fhinspectionsatl.com',
  'plsinspectnow@gmail.com',
  'support@homegauge.com',
  'noreply@homegauge.com',
  'no-reply@homegauge.com'
]);

const BLOCKED_DOMAIN_RX = /@(ansleyre\.com|ansleyatlanta\.com|metrobrokers\.com|cbcmetrobrokers\.com|peachtreetc\.com)$/i;
const BLOCKED_BROKER_RX = /ansley|chapman\s+group|amy\s+fuchs|joe\s+chapman/i;

export function extractBuyerRealtorFromHr5Xml(xml = '', reportId = '', fallbackMtimeMs = Date.now()) {
  const prop = (n) => (xml.match(new RegExp(`<prop\\s+name="${n}"[^>]*>([\\s\\S]*?)</prop>`, 'i'))?.[1] || '').trim();
  if (prop('RIUploaded') !== '1' || !/<Pic|<Comment/i.test(xml)) return null;

  const service = (xml.match(/<SName>([\s\S]*?)<\/SName>/i)?.[1] || 'home inspection').trim();
  const isSellerService = /pre-?\s*listing|seller/i.test(service);
  const clientEmail = prop('CEmail').toLowerCase().trim();
  const clientName = `${prop('CFName1')} ${prop('CLName1')}`.trim();

  const tagVal = (blk, t) => (blk.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`, 'i'))?.[1] || '').trim();
  const candidates = [
    ...[...xml.matchAll(/<Person>([\s\S]*?)<\/Person>/gi)].map((m) => ({ blk: m[1], isRefRep: false })),
    ...[...xml.matchAll(/<RIRefRep>([\s\S]*?)<\/RIRefRep>/gi)].map((m) => ({ blk: m[1], isRefRep: true }))
  ];

  let picked = null;
  for (const { blk, isRefRep } of candidates) {
    const role = tagVal(blk, 'PRole');
    const isBuyerRole = /^buyer(?:'?s)?\s+agent$/i.test(role) || (isRefRep && !role);
    const isAllowedSellerRole = isSellerService && /^(?:listing|seller(?:'?s)?)\s+agent$/i.test(role);
    if (!isBuyerRole && !isAllowedSellerRole) continue;

    const em = tagVal(blk, 'PEmail').toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) || IGNORED_EMAILS.has(em) || em === clientEmail) continue;
    picked = {
      agentName: `${tagVal(blk, 'PFName')} ${tagVal(blk, 'PLName')}`.trim(),
      agentEmail: em,
      agentPhone: digits10(tagVal(blk, 'PMobilePhone') || tagVal(blk, 'PWorkPhone') || tagVal(blk, 'PHomePhone')),
      agentBrokerage: tagVal(blk, 'PCompany'),
      agentRole: role || 'Buyer Agent'
    };
    break;
  }
  if (!picked || !picked.agentName) return null;

  const rawDate = prop('RIDate').replace(/\//g, '-');
  const inspMs = rawDate && !isNaN(Date.parse(rawDate)) ? Date.parse(rawDate) : fallbackMtimeMs;
  return {
    reportId,
    address: prop('RIAddress1'),
    city: prop('RICity'),
    zip: prop('RIZip'),
    service,
    clientName,
    clientEmail,
    ...picked,
    completionVerified: true,
    completedAt: new Date(inspMs).toISOString(),
    source: 'homegauge_hr5_realtor'
  };
}

export function scanCompletedHr5BuyerRealtors(reportsDir = path.join(os.homedir(), 'Documents', 'HomeGauge', 'Reports')) {
  if (!fs.existsSync(reportsDir)) return [];
  const out = [];
  for (const folder of fs.readdirSync(reportsDir)) {
    const fp = path.join(reportsDir, folder, 'report.hr5');
    if (!fs.existsSync(fp)) continue;
    try {
      const st = fs.statSync(fp);
      const rec = extractBuyerRealtorFromHr5Xml(fs.readFileSync(fp, 'utf8'), folder, st.mtimeMs);
      if (rec) out.push(rec);
    } catch { /* skip unreadable report */ }
  }
  return out.sort((a, b) => Date.parse(b.completedAt || '') - Date.parse(a.completedAt || ''));
}

export function selectEligibleRealtorReviewBatch({
  records = [],
  cancellations = [],
  suppressedSet = new Set(),
  sentAgentEmails = new Set(),
  recentOutreachByEmail = new Map(),
  now = new Date(),
  limit = 4
} = {}) {
  const canceledIdx = buildCanceledIndex(cancellations);
  const nowMs = now.getTime();
  const seenEmails = new Set();
  const sorted = [...records].sort((a, b) => Date.parse(b?.completedAt || '') - Date.parse(a?.completedAt || ''));
  const out = [];

  for (const r of sorted) {
    if (out.length >= limit) break;
    if (!r || r.completionVerified === false) continue;
    const em = String(r.agentEmail || '').toLowerCase().trim();
    const ph = digits10(r.agentPhone);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) || IGNORED_EMAILS.has(em) || BLOCKED_DOMAIN_RX.test(em)) continue;
    if (BLOCKED_BROKER_RX.test(`${r.agentName || ''} ${em} ${r.agentBrokerage || ''}`)) continue;
    if (suppressedSet.has(em) || (ph.length === 10 && suppressedSet.has(ph))) continue;
    if (sentAgentEmails.has(em) || seenEmails.has(em)) continue;
    if (isCanceledEntry({ email: em, phone: ph, address: r.address, reportId: r.reportId, completionVerified: r.completionVerified }, canceledIdx)) continue;

    const inspMs = Date.parse(r.completedAt || '');
    if (isNaN(inspMs)) continue;
    const ageMs = nowMs - inspMs;
    if (ageMs < REALTOR_INITIAL_DELAY_MS || ageMs > REALTOR_MAX_AGE_MS) continue;

    const lastOutreachMs = recentOutreachByEmail.get(em) || 0;
    if (lastOutreachMs && Math.abs(nowMs - lastOutreachMs) < REALTOR_CROSS_OUTREACH_COOLDOWN_MS) continue;

    seenEmails.add(em);
    out.push({ ...r, agentEmail: em, agentPhone: ph, addressKey: normalizeAddressKey(r.address) });
  }
  return out;
}

export function buildRealtorReviewEmail(rec = {}, reviewLink = 'https://g.page/r/CaK5MZOz_FBtEBM/review') {
  const f = firstName(rec.agentName);
  const whereLabel = rec.city ? `${rec.city}, GA` : 'Metro Atlanta';
  const subject = `Thank you for partnering on the ${whereLabel} inspection, ${f}`;
  const prompts = [
    `SUPRA and Scheduling: Smooth lockbox access and on-time arrival in ${whereLabel}`,
    'Client Communication: How our two-inspector team walked through findings calmly without alarming your buyer',
    'Same-Day Reporting: Clear interactive digital report delivery during the Georgia due diligence window'
  ];
  const text = `Hi ${f},\n\nThank you for trusting Foresight Home Inspections to take care of your client on our ${whereLabel} inspection. Working alongside sharp Georgia agents makes every transaction smoother, and I am always a phone call away at (678) 480-2110 if you or your buyer ever need a finding clarified.\n\nCompletely optional and zero pressure: if our two-inspector team and same-day interactive digital report served your client well, a brief 1-sentence Google review from an active Metro Atlanta Realtor carries tremendous weight for local homebuyers:\n${reviewLink}\n\nOptional ideas if helpful:\n- ${prompts[0]}\n- ${prompts[1]}\n- ${prompts[2]}\n\nThis is a single courtesy note and I will not send follow-ups. Reply STOP anytime to opt out.\n\nWarm regards,\n\nChristopher Boykin, CMI (#MICB-1082)\nForesight Home Inspections, LLC • Lithonia, GA 30058\n(678) 480-2110`;
  const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const bodyHtml = esc(text).split('\n\n').map((p) => `<p style="margin:0 0 14px;line-height:1.6">${p.replace(/\n/g, '<br>')}</p>`).join('').replace(esc(reviewLink), `<a href="${reviewLink}" style="color:#9b2c2c;font-weight:700">${esc(reviewLink)}</a>`);
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1e293b;max-width:580px;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;background:#ffffff"><div style="background-color:#ffffff;border-bottom:3px solid #d4af37;padding:16px 22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle" style="padding-right:12px;"><img src="https://www.fhinspectionsatl.com/images/Logopng.png" alt="Foresight Home Inspections" height="64" style="display:block;height:64px;width:auto;border:0;" /><div style="font-size:11px;font-weight:700;color:#0f172a;letter-spacing:0.5px;margin-top:6px;">CERTIFIED MASTER INSPECTOR (#MICB-1082) &bull; INTER-NACHI CPI &bull; TWO-INSPECTOR TEAM</div></td><td valign="middle" align="right" style="white-space:nowrap;"><img src="https://www.fhinspectionsatl.com/images/cmi_logo.png" alt="Certified Master Inspector (CMI)" height="78" width="78" style="display:inline-block;height:78px;width:78px;border:0;vertical-align:middle;margin-right:8px;" /><img src="https://www.fhinspectionsatl.com/images/cpi_logo.png" alt="InterNACHI Certified Professional Inspector (CPI)" height="78" width="78" style="display:inline-block;height:78px;width:78px;border:0;vertical-align:middle;" /></td></tr></table></div><div style="padding:22px 24px">${bodyHtml}<p style="margin:18px 0"><a href="${reviewLink}" style="background:#0f172a;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:700;display:inline-block">Share a 1-Sentence Partner Review</a></p></div></div>`;
  return { subject, text, html };
}
