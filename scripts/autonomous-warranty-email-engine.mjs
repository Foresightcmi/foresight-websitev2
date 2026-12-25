import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { syncNetworkClock, readGovernorCeiling } from './lib/network-clock.mjs';
import { LIST_UNSUBSCRIBE_HEADER, buildFollowUpEmail } from './permit-email-templates.mjs';
import { withUtm } from './lib/campaign-links.mjs';
import { isHighBounceRisk } from './lib/bounce-risk-filter.mjs';
import {
  nextTouch,
  loadSequenceStopSignals,
  countGlobalFollowUpsToday,
  GLOBAL_FOLLOWUP_DAILY_CAP,
  HOLIDAY_BLACKOUT_DATES
} from './lib/nurture-sequences.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CRM_FILE = path.join(ROOT_DIR, 'data', 'warranty-tracker-crm.json');
const LOG_FILE = path.join(ROOT_DIR, 'data', 'warranty-outreach-log.json');
const MAIL_QUEUE_CSV = path.join(ROOT_DIR, 'data', 'private', 'warranty-homeowner-mail-queue.csv');
const DATA_UNSUB_FILE = path.join(ROOT_DIR, 'data', 'unsubscribed_contacts.json');
const ENGINE_UNSUB_FILE = path.resolve(ROOT_DIR, '..', 'email-campaign-engine', 'unsubscribed_contacts.json');
const PERMIT_SUPP_FILE = path.join(ROOT_DIR, 'data', 'permit-suppression.json');
const SHARED_COOLDOWN_FILE = path.resolve(ROOT_DIR, '..', 'email-campaign-engine', 'smtp_cooldown_state.json');
const ENV_LOCAL_FILE = path.join(ROOT_DIR, '.env.local');
const NTFY_TOPIC = 'fores-antigravity-alerts-77';

const SITE = 'https://www.fhinspectionsatl.com';
const PHONE = '(678) 480-2110';
const EMAIL = 'inspect@foresightcmi.com';
const POSTAL_ADDRESS = 'Foresight Home Inspections, LLC | 1816 S Deshon Rd, Lithonia, GA 30058';

export const EXCLUDED_WARRANTY_DOMAINS = new Set([
  'drhorton.com',
  'pulte.com',
  'lennar.com',
  'ashtonwoods.com',
  'stanleymartin.com',
  'centurycommunities.com',
  'beazer.com',
  'adamshomes.com',
  'rocklynhomes.com',
  'meritagehomes.com',
  'tollbrothers.com',
  'kbhome.com',
  'taylormorrison.com',
  'smithdouglas.com',
  'chafincommunities.com',
  'paranhomes.com',
  'dwhomes.com',
  'ansleyre.com',
  'ansleyatlanta.com'
]);

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) return digits.slice(1);
  return digits.length === 10 ? digits : '';
}

function normalizeAddrKey(addr) {
  return String(addr || '')
    .split(',')[0]
    .toLowerCase()
    .replace(/\b(street|st|drive|dr|lane|ln|road|rd|court|ct|circle|cir|way|place|pl|parkway|pkwy|boulevard|blvd|trail|trl|avenue|ave|terrace|ter)\b/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isExcludedDomain(email) {
  const em = String(email || '').toLowerCase().trim();
  const atIdx = em.indexOf('@');
  if (atIdx === -1) return false;
  const domain = em.slice(atIdx + 1);
  for (const blocked of EXCLUDED_WARRANTY_DOMAINS) {
    if (domain === blocked || domain.endsWith(`.${blocked}`)) return true;
  }
  return false;
}

export function loadSuppressionSets(files = [DATA_UNSUB_FILE, ENGINE_UNSUB_FILE, PERMIT_SUPP_FILE]) {
  const emails = new Set();
  const phones = new Set(['6788780215', '0000000000', '6784802110']);
  const addresses = new Set();

  for (const file of files) {
    if (!fs.existsSync(file)) continue;
    try {
      const items = JSON.parse(fs.readFileSync(file, 'utf8'));
      for (const item of (Array.isArray(items) ? items : [])) {
        if (typeof item === 'string') {
          const emailMatch = item.match(/email=([^;\s}]+)/i);
          const em = (emailMatch ? emailMatch[1] : item).toLowerCase().trim().replace(/^%20/, '');
          if (em.includes('@')) emails.add(em);
          const phoneMatch = item.match(/phone=([^;\s}]+)/i);
          if (phoneMatch) {
            const cp = cleanPhone(phoneMatch[1]);
            if (cp) phones.add(cp);
          }
        } else if (item && typeof item === 'object') {
          if (item.email) emails.add(String(item.email).toLowerCase().trim());
          const cp = cleanPhone(item.phone);
          if (cp) phones.add(cp);
          if (item.address) {
            const ak = normalizeAddrKey(item.address);
            if (ak) addresses.add(ak);
          }
        }
      }
    } catch {}
  }

  return { emails, phones, addresses };
}

export function isSuppressedWarrantyLead(lead, suppressionSets) {
  const em = String(lead?.email || '').toLowerCase().trim();
  if (em && (em.includes('foresightcmi.com') || isExcludedDomain(em) || suppressionSets?.emails?.has(em))) {
    return true;
  }
  const cp = cleanPhone(lead?.cleanPhone || lead?.phone || '');
  if (cp && suppressionSets?.phones?.has(cp)) return true;
  const ak = normalizeAddrKey(lead?.address || '');
  if (ak && suppressionSets?.addresses?.has(ak)) return true;
  return false;
}

export function classifyWarrantyChannel(lead, { allowConsumerColdEmail = false } = {}) {
  if (allowConsumerColdEmail === true) return 'email';
  if (lead?.isWarmClient === true || lead?.isBuyerAgent === true) return 'email';
  return 'mail_queue';
}

function getEmailCredentials() {
  let pass = process.env.EMAIL_PASSWORD; // ggignore
  let user = process.env.EMAIL_USER || EMAIL; // ggignore

  if (!pass && fs.existsSync(ENV_LOCAL_FILE)) {
    const content = fs.readFileSync(ENV_LOCAL_FILE, 'utf8');
    const passMatch = content.match(/EMAIL_PASSWORD=(.+)/); // ggignore
    const userMatch = content.match(/EMAIL_USER=(.+)/); // ggignore
    if (passMatch) pass = passMatch[1].trim();
    if (userMatch) user = userMatch[1].trim();
  }

  return { user, pass };
}

function cleanHeader(str) {
  if (!str) return '';
  return String(str).replace(/[^\x00-\x7F]/g, '').trim();
}

async function sendPushNotification(title, message, priority = 'default') {
  try {
    await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
      method: 'POST',
      headers: {
        'Title': cleanHeader(title),
        'Priority': priority,
        'Tags': 'shield,envelope,zap'
      },
      body: message
    });
    console.log(`📱 [Push Alert] Sent to ntfy.sh/${NTFY_TOPIC}: "${title}"`);
  } catch (err) {
    console.warn('⚠️ [Push Alert] Failed to send ntfy alert:', err.message);
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function greetingForLead(lead) {
  if (lead?.isBuyerAgent === true) {
    const first = String(lead.firstName || lead.name || '').trim().split(/\s+/)[0];
    return first && first.length >= 2 ? `Hi ${first}` : 'Hello';
  }
  const raw = String(lead?.firstName || lead?.name || '').trim();
  if (!raw || /\d|llc|inc|homes|builders|corp|company|lot\s*\d|trust|properties|holdings|owner|homeowner|buyer/i.test(raw)) {
    return 'Hello';
  }
  const first = raw.replace(/^(mr|mrs|ms|dr)\.?\s+/i, '').split(/\s+/)[0];
  if (!first || first.length < 2) return 'Hello';
  return `Hi ${first.charAt(0).toUpperCase()}${first.slice(1).toLowerCase()}`;
}

export function buildWarrantyEmailHtml(lead = {}, { touch = 1, stage = 'ELEVEN_MONTH_WARRANTY' } = {}) {
  const greeting = greetingForLead(lead);
  const safeAddress = String(lead.address || 'your new home').replace(/\*/g, '').trim();
  const safeCity = String(lead.city || 'Metro Atlanta').replace(/\*/g, '').trim();
  const deadlineStr = String(lead.metrics?.deadlineStr || '').replace(/\*/g, '').trim();
  const daysRemaining = Number(lead.metrics?.daysUntilDeadline);
  const isBuyerAgent = lead.isBuyerAgent === true;
  const campaign = `${String(stage || 'ELEVEN_MONTH_WARRANTY').toLowerCase()}-t${touch}`;

  const rawDossierUrl = lead.dossierUrl
    ? String(lead.dossierUrl).replace(/\*/g, '')
    : `${SITE}/dossiers/warranty-${encodeURIComponent(String(lead.id || 'property'))}.html`;
  const dossierUrl = withUtm(rawDossierUrl, { source: 'warranty', medium: 'email', campaign, content: 'dossier' });
  const bookingUrl = withUtm(
    `${SITE}/quote?prop=${encodeURIComponent(`${safeAddress}, ${safeCity}, GA`)}&service=11-month-warranty`,
    { source: 'warranty', medium: 'email', campaign, content: 'quote' }
  );

  let timingPhrase = 'your 365-day builder warranty deadline is coming up soon';
  if (deadlineStr) {
    if (Number.isFinite(daysRemaining) && daysRemaining <= 0) {
      timingPhrase = `your 365-day builder warranty cutoff (${deadlineStr}) is right here`;
    } else if (Number.isFinite(daysRemaining) && daysRemaining <= 30) {
      timingPhrase = `your 365-day builder warranty deadline is about ${daysRemaining} days away (${deadlineStr})`;
    } else if (Number.isFinite(daysRemaining)) {
      timingPhrase = `your 365-day builder warranty deadline is about ${Math.max(1, Math.round(daysRemaining / 7))} weeks away (${deadlineStr})`;
    } else {
      timingPhrase = `your 365-day builder warranty deadline falls around ${deadlineStr}`;
    }
  }

  const openingLine = isBuyerAgent
    ? `Your buyers at ${safeAddress} (${safeCity}) are coming up on their 365-day builder warranty deadline${deadlineStr ? ` around ${deadlineStr}` : ''}. Sharing a quick heads-up now gives them time to submit a documented punch list before the builder's one-year window closes.`
    : `Checking in ahead of your 365-day builder warranty deadline at ${safeAddress} (${safeCity}): ${timingPhrase}. Once day 365 passes, most builders close the door on one-year workmanship and settling items, leaving future repairs on the homeowner.`;

  const subject = isBuyerAgent
    ? `Your buyers' 365-day builder warranty deadline at ${safeAddress}, ${safeCity}`
    : `Your 365-day builder warranty deadline at ${safeAddress}, ${safeCity}`;

  const text = `${greeting},

${openingLine}

I'm Christopher Boykin, CMI, with Foresight Home Inspections here in Metro Atlanta. Over the first year of a new build, wood dries out, soil settles around the foundation, and small HVAC or plumbing issues start showing up. Getting those items documented before day 365 lets you hand your builder a clear list with photos while they are still responsible for fixing them.

You can view the property timeline and checklist we put together here:
${dossierUrl}

What's included in our 11-Month Builder Warranty inspection (From $345):
- Two Certified Master Inspectors walking the home together, with dedicated structural/exterior and mechanical/interior focus and zero solo-inspector fatigue.
- Calibrated infrared thermal camera scan to spot hidden moisture, missing insulation, and attic duct leaks.
- Same-day interactive digital report with clear photos and our Digital Repair Request Builder ready to share with your builder.
- Backed by $35,000 combined protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee).
- 4.8-star Google rating (53 reviews) from Metro Atlanta homeowners and buyers.

If you've already had an 11-month walkthrough done, you're in good shape and can ignore this note. If you'd like to grab a spot before day 365, book online at ${bookingUrl} or call/text me at ${PHONE}.

Warm regards,

Christopher Boykin, CMI
Foresight Home Inspections, LLC
${PHONE} | ${EMAIL}
${SITE}

---
Foresight Home Inspections, LLC is an independent, privately owned firm and is not affiliated with, endorsed by, or representing any government agency.
To opt out of future emails, reply "unsubscribe" or email ${EMAIL} with "unsubscribe" in the subject line.
${POSTAL_ADDRESS}`;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
</head>
<body style="margin:0;padding:24px;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;line-height:1.65;font-size:15px;">
  <div style="max-width:620px;margin:0 auto;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
    <div style="background-color:#FFFFFF;border-bottom:3px solid #D4AF37;padding:18px 20px;text-align:center;">
      <img src="https://www.fhinspectionsatl.com/images/Logopng.png" alt="Foresight Home Inspections" height="70" style="height:70px;width:auto;vertical-align:middle;margin:0 10px;border:0;" />
      <img src="https://www.fhinspectionsatl.com/images/cmi_logo.png" alt="Certified Master Inspector (CMI)" height="78" style="height:78px;width:auto;vertical-align:middle;margin:0 10px;border:0;" />
      <img src="https://www.fhinspectionsatl.com/images/cpi_logo.png" alt="InterNACHI Certified Professional Inspector (CPI)" height="70" style="height:70px;width:auto;vertical-align:middle;margin:0 10px;border:0;" />
    </div>
    <div style="padding:28px 28px 24px;color:#0f172a;">
      <p style="margin:0 0 14px;">${esc(greeting)},</p>
      <p style="margin:0 0 14px;">${esc(openingLine)}</p>
      <p style="margin:0 0 14px;">I'm Christopher Boykin, CMI, with Foresight Home Inspections here in Metro Atlanta. During a new home's first year, framing dries out, soil settles along the perimeter, and small HVAC or plumbing issues start showing up. Documenting them before day 365 gives you a clear, photo-backed list to hand your builder while they are still responsible for taking care of those repairs.</p>
      <div style="margin:18px 0;padding:14px 16px;background-color:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #D4AF37;border-radius:6px;">
        <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:4px;">11-Month Warranty Property Summary</div>
        <a href="${esc(dossierUrl)}" style="color:#0f52ba;font-weight:600;text-decoration:underline;word-break:break-all;">${esc(dossierUrl)}</a>
      </div>
      <p style="margin:0 0 8px;"><strong>What's included in our 11-Month Builder Warranty inspection (From $345):</strong></p>
      <ul style="margin:0 0 16px;padding-left:20px;color:#1e293b;">
        <li style="margin-bottom:6px;"><strong>Two Certified Master Inspectors</strong> walking the home together, split between structural/exterior and mechanical/interior systems with zero solo-inspector fatigue.</li>
        <li style="margin-bottom:6px;"><strong>Calibrated infrared thermal camera</strong> scan to check for hidden moisture, missing insulation, and attic duct leaks.</li>
        <li style="margin-bottom:6px;">Same-day interactive digital report with HD photos and our <strong>Digital Repair Request Builder</strong> ready to send to your builder.</li>
        <li style="margin-bottom:6px;"><strong>$35,000 combined protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee)</strong>.</li>
        <li style="margin-bottom:0;"><strong>4.8-star Google rating (53 reviews)</strong> from Metro Atlanta homeowners and buyers.</li>
      </ul>
      <div style="text-align:center;margin:22px 0;">
        <a href="${esc(bookingUrl)}" style="display:inline-block;background-color:#D4AF37;color:#0f172a;font-weight:700;font-size:14px;padding:12px 24px;text-decoration:none;border-radius:6px;">Schedule an 11-Month Walkthrough</a>
      </div>
      <p style="margin:0 0 14px;font-size:14px;color:#334155;">If you've already had your 11-month walkthrough completed, you're all set and can disregard this note. Otherwise, reply here or call/text me directly at <a href="tel:+16784802110" style="color:#0f172a;font-weight:600;text-decoration:none;">${PHONE}</a> with a day that works.</p>
      <p style="margin:22px 0 0;font-size:14px;color:#0f172a;">
        Warm regards,<br><br>
        <strong>Christopher Boykin, CMI</strong><br>
        Foresight Home Inspections, LLC<br>
        <a href="tel:+16784802110" style="color:#0f172a;text-decoration:none;font-weight:600;">${PHONE}</a> &middot; <a href="mailto:${EMAIL}" style="color:#0f172a;text-decoration:none;">${EMAIL}</a><br>
        <a href="${SITE}" style="color:#0f172a;text-decoration:none;">www.fhinspectionsatl.com</a>
      </p>
    </div>
    <div style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 28px;font-size:12px;color:#64748b;line-height:1.55;">
      <p style="margin:0 0 8px;">Foresight Home Inspections, LLC is an independent, privately owned firm and is <strong>not affiliated with, endorsed by, or representing any government agency</strong>.</p>
      <p style="margin:0 0 8px;">To opt out of future emails, reply "unsubscribe" or email <a href="mailto:${EMAIL}?subject=unsubscribe" style="color:#64748b;">${EMAIL}</a> with "unsubscribe" in the subject line.</p>
      <p style="margin:0;">${POSTAL_ADDRESS}</p>
    </div>
  </div>
</body>
</html>`;

  return { subject, html, text };
}

function csvCell(val) {
  return `"${String(val ?? '').replace(/"/g, '""')}"`;
}

function parseCsvLine(line) {
  const out = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function appendMailQueueCsv(leads, csvPath = MAIL_QUEUE_CSV) {
  if (!leads.length) return { added: 0, total: 0 };
  const headers = ['leadId', 'name', 'address', 'city', 'deadlineStr', 'daysUntilDeadline', 'dossierUrl', 'source', 'channel'];
  const seenAddresses = new Set();
  const existingLines = [];

  if (fs.existsSync(csvPath)) {
    const raw = fs.readFileSync(csvPath, 'utf8').split(/\r?\n/).filter(Boolean);
    for (let i = 1; i < raw.length; i++) {
      const cols = parseCsvLine(raw[i]);
      const addrKey = normalizeAddrKey(cols[2] || '');
      if (addrKey) seenAddresses.add(addrKey);
      existingLines.push(raw[i]);
    }
  }

  let added = 0;
  for (const lead of leads) {
    const addrKey = normalizeAddrKey(lead.address || '');
    if (!addrKey || seenAddresses.has(addrKey)) continue;
    seenAddresses.add(addrKey);
    const row = [
      lead.id || '',
      lead.name || '',
      lead.address || '',
      lead.city || '',
      lead.metrics?.deadlineStr || '',
      lead.metrics?.daysUntilDeadline ?? '',
      lead.dossierUrl || '',
      lead.source || '',
      'mail_queue'
    ].map(csvCell).join(',');
    existingLines.push(row);
    added++;
  }

  fs.mkdirSync(path.dirname(csvPath), { recursive: true });
  fs.writeFileSync(csvPath, [headers.join(','), ...existingLines].join('\n') + '\n', 'utf8');
  return { added, total: existingLines.length };
}

async function main() {
  const allowConsumerColdEmail = process.argv.includes('--allow-consumer-email');
  console.log(`🚀 [Warranty Email Engine] Initializing (allowConsumerColdEmail=${allowConsumerColdEmail})...`);

  const netClock = await syncNetworkClock();
  const localStartMs = performance.now();
  const liveIso = () => (netClock.ok ? new Date(netClock.nowMs + Math.round(performance.now() - localStartMs)).toISOString() : null);

  const suppressionSets = loadSuppressionSets();
  console.log(`🛡️ [Suppression] Loaded ${suppressionSets.emails.size} emails, ${suppressionSets.phones.size} phones, ${suppressionSets.addresses.size} addresses (+ ${EXCLUDED_WARRANTY_DOMAINS.size} blocked builder/broker domains).`);

  const { user, pass } = getEmailCredentials();
  let transporter = null;
  let canSendEmail = false;
  const govCap = readGovernorCeiling(ROOT_DIR);
  const liveNowMs = () => (netClock.ok ? netClock.nowMs + Math.round(performance.now() - localStartMs) : Date.now());
  let smtpCooldownActive = false;
  try {
    if (fs.existsSync(SHARED_COOLDOWN_FILE)) {
      const cd = JSON.parse(fs.readFileSync(SHARED_COOLDOWN_FILE, 'utf8'));
      if (cd?.cooldownUntil && new Date(cd.cooldownUntil).getTime() > liveNowMs()) {
        smtpCooldownActive = true;
        console.log(`🛡️ [Warranty Email Engine] Shared SMTP Circuit Breaker active until ${cd.cooldownUntil}. Skipping SMTP.`);
      }
    }
  } catch {}

  if (!netClock.ok) {
    console.log('🛡️ [Warranty Email Engine] Network clock unavailable. Fail-closed: skipping SMTP.');
  } else if (!netClock.isDaytimeWindow) {
    console.log(`🛡️ [Warranty Email Engine] Outside 9:00 AM - 6:00 PM ET window (Real ET Hour: ${netClock.easternHour}). Skipping SMTP.`);
  } else if (HOLIDAY_BLACKOUT_DATES.has(netClock.easternDateStr)) {
    console.log(`🛡️ [Warranty Email Engine] Zero-Holiday blackout active (${netClock.easternDateStr}). Skipping SMTP.`);
  } else if (smtpCooldownActive) {
    // already logged above
  } else if (!govCap.allowSend) {
    console.log(`🛡️ [Warranty Email Engine] Governor Safety Gate blocked sends (${govCap.reason}). Skipping SMTP.`);
  } else if (!pass) {
    console.warn('⚠️ [Warranty Email Engine] EMAIL_PASSWORD not found in environment/secrets.'); // ggignore
    console.log('ℹ️ [Warranty Email Engine] Running in CRM Cohort Verification mode (email dispatch handled by authenticated local daemon).');
  } else {
    try {
      const testTransporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass }
      });
      await testTransporter.verify();
      transporter = testTransporter;
      canSendEmail = true;
      console.log(`✅ [Warranty Email Engine] SMTP connection verified for ${user}`);
    } catch (err) {
      console.warn(`⚠️ [Warranty Email Engine] SMTP connection failed (${err.message}).`);
      console.log('ℹ️ [Warranty Email Engine] Running in CRM Cohort Verification mode.');
    }
  }

  if (!fs.existsSync(CRM_FILE)) {
    console.warn(`⚠️ CRM file not found: ${CRM_FILE}`);
    return;
  }

  const crm = JSON.parse(fs.readFileSync(CRM_FILE, 'utf8'));
  const allLeads = [
    ...(crm.cohorts?.urgent || []),
    ...(crm.cohorts?.upcoming || []),
    ...(crm.cohorts?.pipeline || [])
  ];

  let outreachLog = [];
  if (fs.existsSync(LOG_FILE)) {
    try {
      outreachLog = JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'));
    } catch {
      outreachLog = [];
    }
  }
  const contactedEmails = new Set(outreachLog.map(o => String(o.email || '').toLowerCase()).filter(Boolean));
  const contactedLeadIds = new Set(outreachLog.map(o => o.leadId).filter(Boolean));

  const mailQueueLeads = [];
  const eligibleEmailLeads = [];
  let suppressedCount = 0;

  for (const lead of allLeads) {
    if (isSuppressedWarrantyLead(lead, suppressionSets)) {
      suppressedCount++;
      continue;
    }
    if (contactedLeadIds.has(lead.id)) continue;

    const channel = classifyWarrantyChannel(lead, { allowConsumerColdEmail });
    if (channel === 'mail_queue') {
      mailQueueLeads.push(lead);
      continue;
    }

    const cleanEmail = String(lead.email || '').toLowerCase().trim();
    if (!cleanEmail || !cleanEmail.includes('@')) continue;
    if (isHighBounceRisk(cleanEmail, { source: lead.isWarmClient ? 'warm_client' : 'warranty' })) continue;
    if (contactedEmails.has(cleanEmail)) continue;
    eligibleEmailLeads.push(lead);
  }

  if (mailQueueLeads.length > 0) {
    const mqStats = appendMailQueueCsv(mailQueueLeads);
    console.log(`📬 [Mail Queue] Cold homeowners routed to ${MAIL_QUEUE_CSV}: +${mqStats.added} added (${mqStats.total} unique addresses total).`);
  }

  console.log(`📋 Total leads: ${allLeads.length} | Suppressed: ${suppressedCount} | Mail queue: ${mailQueueLeads.length} | Eligible email: ${eligibleEmailLeads.length}`);

  if (eligibleEmailLeads.length === 0) {
    console.log('✨ No eligible email leads queued for dispatch right now.');
    return;
  }

  let sentCount = 0;
  const BATCH_LIMIT = 5;
  const stopSignals = await loadSequenceStopSignals({ rootDir: ROOT_DIR });
  const followUpsAlreadyToday = countGlobalFollowUpsToday({ rootDir: ROOT_DIR, easternDateStr: netClock.easternDateStr || undefined });
  const followUpBudget = Math.max(0, GLOBAL_FOLLOWUP_DAILY_CAP - followUpsAlreadyToday);

  if (canSendEmail && transporter) {
    let cooldownTripped = false;
    for (const lead of eligibleEmailLeads) {
      const targetEmail = lead.email.trim();
      const stage = 'ELEVEN_MONTH_WARRANTY';
      const { subject, html, text } = buildWarrantyEmailHtml(lead, { touch: 1, stage });

      console.log(`📤 Dispatching touch 1 (11-Month Warranty) to: ${lead.name} <${targetEmail}> at ${lead.address}...`);

      try {
        await transporter.sendMail({
          from: `"Christopher Boykin, CMI - Foresight Home Inspections" <${user}>`,
          to: targetEmail,
          subject,
          text,
          html,
          headers: {
            'List-Unsubscribe': LIST_UNSUBSCRIBE_HEADER,
            'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
          }
        });

        contactedEmails.add(targetEmail.toLowerCase());
        contactedLeadIds.add(lead.id);
        outreachLog.push({
          leadId: lead.id,
          name: lead.name,
          address: lead.address,
          city: lead.city,
          email: targetEmail,
          dossierUrl: lead.dossierUrl,
          type: lead.isBuyerAgent === true ? 'buyer_agent' : (lead.isWarmClient === true ? 'warm_client' : 'permit_homeowner'),
          stage,
          touch: 1,
          timestamp: liveIso()
        });

        lead.emailAutomatedSent = true;
        lead.status = 'email_sent';
        sentCount++;
        console.log(`  ✓ Transmitted successfully to ${targetEmail}`);
        await sleep(2500);
      } catch (e) {
        console.error(`  ❌ Failed to send email to ${targetEmail}:`, e.message);
        if (/454|550|534|Daily user sending limit/i.test(String(e?.message || ''))) {
          try {
            fs.writeFileSync(SHARED_COOLDOWN_FILE, JSON.stringify({
              triggeredAt: new Date(liveNowMs()).toISOString(),
              cooldownUntil: new Date(liveNowMs() + 24.25 * 3600 * 1000).toISOString(),
              reason: `Warranty Engine SMTP Error (${targetEmail}): ${e.message}`
            }, null, 2), 'utf8');
          } catch {}
          cooldownTripped = true;
          break;
        }
      }

      if (sentCount >= BATCH_LIMIT) {
        console.log(`🛑 Batch limit of ${BATCH_LIMIT} reached for this execution cycle.`);
        break;
      }
    }

    // Send due touch 2/3 follow-ups for eligible warm/agent leads within global 20/day cap (stops at warranty day 350)
    if (!cooldownTripped && followUpBudget > 0) {
      const leadById = new Map(allLeads.map((l) => [l.id, l]));
      const seenFu = new Set();
      let fuSent = 0;
      for (const row of [...outreachLog]) {
        if (fuSent >= followUpBudget) break;
        const em = String(row.email || '').toLowerCase().trim();
        if (!em || seenFu.has(em)) continue;
        const lead = leadById.get(row.leadId) || {
          id: row.leadId,
          name: row.name,
          address: row.address,
          city: row.city,
          email: em,
          dossierUrl: row.dossierUrl,
          isBuyerAgent: row.type === 'buyer_agent',
          isWarmClient: row.type === 'warm_client'
        };
        if (isSuppressedWarrantyLead(lead, suppressionSets)) continue;
        if (isHighBounceRisk(em, { source: lead.isWarmClient ? 'warm_client' : 'warranty' })) continue;
        if (classifyWarrantyChannel(lead, { allowConsumerColdEmail }) !== 'email') continue;
        const daysLeft = Number(lead.metrics?.daysUntilDeadline);
        const warrantyDay = Number.isFinite(daysLeft) ? Math.round(365 - daysLeft) : null;
        const stage = row.stage || 'ELEVEN_MONTH_WARRANTY';
        const plan = nextTouch({ ...lead, email: em }, outreachLog, liveNowMs(), { stage, warrantyDay, stopSignals });
        if (!plan) continue;
        seenFu.add(em);
        const emailData = buildFollowUpEmail({ ...lead, ownerEmail: em, ownerName: lead.name }, { touch: plan.touch, stage, utmSource: 'warranty' });
        try {
          await transporter.sendMail({
            from: `"Christopher Boykin, CMI - Foresight Home Inspections" <${user}>`,
            to: em,
            subject: emailData.subject,
            text: emailData.bodyText,
            html: emailData.html,
            headers: {
              'List-Unsubscribe': LIST_UNSUBSCRIBE_HEADER,
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
            }
          });
          outreachLog.push({
            leadId: lead.id,
            name: lead.name,
            address: lead.address,
            city: lead.city,
            email: em,
            dossierUrl: lead.dossierUrl,
            type: row.type || (lead.isBuyerAgent === true ? 'buyer_agent' : 'warm_client'),
            stage,
            touch: plan.touch,
            timestamp: liveIso()
          });
          fuSent++;
          sentCount++;
          await sleep(2500);
        } catch (e) {
          console.error(`  ❌ Follow-up failed for ${em}:`, e.message);
          if (/454|550|534|Daily user sending limit/i.test(String(e?.message || ''))) {
            try {
              fs.writeFileSync(SHARED_COOLDOWN_FILE, JSON.stringify({
                triggeredAt: new Date(liveNowMs()).toISOString(),
                cooldownUntil: new Date(liveNowMs() + 24.25 * 3600 * 1000).toISOString(),
                reason: `Warranty Follow-up SMTP Error (${em}): ${e.message}`
              }, null, 2), 'utf8');
            } catch {}
            break;
          }
        }
      }
      if (fuSent > 0) console.log(`🔁 [Warranty Email Engine] Sent ${fuSent} follow-up touch(es).`);
    }
  } else {
    console.log('  ℹ️ Email dispatch inactive; cohorts verified.');
  }

  fs.writeFileSync(LOG_FILE, JSON.stringify(outreachLog, null, 2), 'utf8');
  console.log(`💾 Saved updated outreach log to: ${LOG_FILE}`);

  if (sentCount > 0) {
    for (const cohortKey of Object.keys(crm.cohorts || {})) {
      for (const item of (crm.cohorts[cohortKey] || [])) {
        if (item.email && contactedEmails.has(item.email.toLowerCase().trim())) {
          item.emailAutomatedSent = true;
          item.status = 'email_sent';
        }
      }
    }
    fs.writeFileSync(CRM_FILE, JSON.stringify(crm, null, 2), 'utf8');
    console.log(`💾 Saved updated CRM to: ${CRM_FILE}`);
  }

  if (canSendEmail && sentCount > 0) {
    const pushTitle = `📧 11-Month Warranty Emails Dispatched: ${sentCount}`;
    const pushMsg = `Autonomous Email Engine sent ${sentCount} 11-Month Warranty emails via ${user}.\n\nRemaining email queue: ${eligibleEmailLeads.length - sentCount}`;
    await sendPushNotification(pushTitle, pushMsg, 'default');
  } else if (!canSendEmail && process.argv.includes('--push')) {
    const pushTitle = `🛡️ Warranty Engine: Cohorts Verified`;
    const pushMsg = `Verified ${eligibleEmailLeads.length} email-eligible and ${mailQueueLeads.length} mail-queue leads.`;
    await sendPushNotification(pushTitle, pushMsg, 'default');
  }

  console.log(`🏁 [Warranty Email Engine] Cycle complete: ${sentCount} emails sent.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch(async (err) => {
    console.error('⚠️ [Warranty Email Engine] Engine completed with warning:', err.message);
    process.exit(0);
  });
}
