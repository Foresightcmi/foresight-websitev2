import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns/promises';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { buildConstructionEmail, LIST_UNSUBSCRIBE_HEADER } from './permit-email-templates.mjs';
import { syncNetworkClock, readGovernorCeiling } from './lib/network-clock.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const LEADS_FILE = path.join(ROOT_DIR, 'data', 'new-construction-leads.json');
const OUTREACH_FILE = path.join(ROOT_DIR, 'data', 'new-construction-outreach-log.json');
const DUE_DILIGENCE_LOG_FILE = path.join(ROOT_DIR, 'data', 'due-diligence-outreach-log.json');
const MASTER_REALTOR_DB_FILE = path.resolve(ROOT_DIR, '..', 'email-campaign-engine', 'master_realtor_database.json');
const SHARED_COOLDOWN_FILE = path.resolve(ROOT_DIR, '..', 'email-campaign-engine', 'smtp_cooldown_state.json');
const MX_CACHE_FILE = path.join(ROOT_DIR, 'data', 'private', 'mx-cache.json');
const HOT_SHEET_CSV = path.join(ROOT_DIR, 'data', 'new-construction-hot-sheet.csv');
const ENV_LOCAL_FILE = path.join(ROOT_DIR, '.env.local');
const LOCAL_UNSUB_FILE = path.join(ROOT_DIR, 'data', 'unsubscribed_contacts.json');
const LEGACY_UNSUB_FILE = path.resolve(ROOT_DIR, '..', 'email-campaign-engine', 'unsubscribed_contacts.json');
const UNSUBSCRIBED_FILE = fs.existsSync(LOCAL_UNSUB_FILE) ? LOCAL_UNSUB_FILE : LEGACY_UNSUB_FILE;
const PERMIT_SUPPRESSION_FILE = path.join(ROOT_DIR, 'data', 'permit-suppression.json');
const NTFY_TOPIC = 'fores-antigravity-alerts-77';
const FIVE_HOURS_MS = 5 * 3600 * 1000;
const MX_TTL_MS = 7 * 86400 * 1000;
const EMAIL_SYNTAX_RX = /^([a-zA-Z0-9._%+-]+)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/;
export const SMTP_COOLDOWN_ERROR_RX = /454|550|534|WebLoginRequired|Daily user sending limit/i;

const EXCLUDED_BUILDER_DOMAINS = new Set([
  'ansleyre.com', 'ansleyatlanta.com', 'mckinleyhomes.com', 'drhorton.com', 'pulte.com',
  'lennar.com', 'ashtonwoods.com', 'stanleymartin.com', 'centurycommunities.com', 'beazer.com',
  'adamshomes.com', 'rocklynhomes.com', 'meritagehomes.com', 'tollbrothers.com', 'kbhome.com',
  'taylormorrison.com', 'smithdouglas.com', 'chafincommunities.com', 'paranhomes.com', 'dwhomes.com'
]);

let ncMxCache = null;

export function isLocalPcActiveWithin5h({
  isGithubActions = process.env.GITHUB_ACTIONS === 'true',
  ncOutreachLog = [],
  ddOutreachLog = [],
  nowMs = Date.now(),
  windowMs = FIVE_HOURS_MS
} = {}) {
  if (!isGithubActions) return false;
  let latestMs = 0;
  for (const r of (Array.isArray(ncOutreachLog) ? ncOutreachLog : [])) {
    const t = Date.parse(r?.sentAt || '');
    if (Number.isFinite(t) && t > latestMs) latestMs = t;
  }
  for (const r of (Array.isArray(ddOutreachLog) ? ddOutreachLog : [])) {
    const t = Date.parse(r?.timestamp || '');
    if (Number.isFinite(t) && t > latestMs) latestMs = t;
  }
  return latestMs > 0 && (nowMs - latestMs) < windowMs;
}

export function getSharedCooldown(nowMs = Date.now(), cooldownFile = SHARED_COOLDOWN_FILE) {
  try {
    if (!fs.existsSync(cooldownFile)) return { active: false };
    const d = JSON.parse(fs.readFileSync(cooldownFile, 'utf8'));
    if (d && d.cooldownUntil && new Date(d.cooldownUntil).getTime() > nowMs) {
      return { active: true, cooldownUntil: d.cooldownUntil, reason: d.reason || '' };
    }
  } catch {}
  return { active: false };
}

export function setSharedCooldown(reason, nowMs = Date.now(), cooldownFile = SHARED_COOLDOWN_FILE) {
  try {
    fs.mkdirSync(path.dirname(cooldownFile), { recursive: true });
    const payload = {
      triggeredAt: new Date(nowMs).toISOString(),
      cooldownUntil: new Date(nowMs + 24.25 * 3600 * 1000).toISOString(),
      reason
    };
    fs.writeFileSync(cooldownFile, JSON.stringify(payload, null, 2), 'utf8');
    return payload;
  } catch {
    return null;
  }
}

export function buildRecentlyContactedEmails14d({
  dueDiligenceLog = [],
  masterRealtorDb = null,
  nowMs = Date.now(),
  cooldownDays = 14
} = {}) {
  const cutoffMs = nowMs - cooldownDays * 24 * 3600 * 1000;
  const recent = new Set();
  for (const r of (Array.isArray(dueDiligenceLog) ? dueDiligenceLog : [])) {
    const tMs = Date.parse(r?.timestamp || r?.sentAt || r?.dispatchedAt || '');
    const em = String(r?.email || r?.recipientEmail || r?.recipient || '').trim().toLowerCase();
    if (em && Number.isFinite(tMs) && tMs >= cutoffMs) recent.add(em);
  }
  const contacts = masterRealtorDb?.contacts;
  if (contacts && typeof contacts === 'object') {
    for (const [key, c] of Object.entries(contacts)) {
      const cEmail = String(c?.email || key || '').trim().toLowerCase();
      if (!cEmail) continue;
      const lastMs = Date.parse(c?.last_contacted || '');
      if (Number.isFinite(lastMs) && lastMs >= cutoffMs) {
        recent.add(cEmail);
        continue;
      }
      for (const camp of Object.values(c?.campaigns || {})) {
        if (camp?.sent && camp.timestamp) {
          const tMs = Date.parse(camp.timestamp);
          if (Number.isFinite(tMs) && tMs >= cutoffMs) {
            recent.add(cEmail);
            break;
          }
        }
      }
    }
  }
  return recent;
}

export function selectActionableNewConstructionLeads({
  leads = [],
  outreachLog = [],
  suppressedEmails = new Set(),
  recentlyContactedEmails14d = null,
  dueDiligenceLog = [],
  masterRealtorDb = null,
  nowMs = Date.now(),
  cooldownDays = 14
} = {}) {
  const recent14d = new Set(recentlyContactedEmails14d || []);
  for (const em of buildRecentlyContactedEmails14d({ dueDiligenceLog, masterRealtorDb, nowMs, cooldownDays })) {
    recent14d.add(em);
  }
  const contactedIds = new Set((Array.isArray(outreachLog) ? outreachLog : []).map((o) => o?.recordId).filter(Boolean));
  const contactedEmails = new Set(
    (Array.isArray(outreachLog) ? outreachLog : [])
      .map((o) => String(o?.recipient || o?.recipientEmail || '').toLowerCase().trim())
      .filter(Boolean)
  );
  const seenEmailsInBatch = new Set();
  return (Array.isArray(leads) ? leads : []).filter((l) => {
    if (!l || !l.ownerEmail) return false;
    if (contactedIds.has(l.recordId)) return false;
    const em = String(l.ownerEmail).toLowerCase().trim();
    const dom = em.split('@')[1] || '';
    if (EXCLUDED_BUILDER_DOMAINS.has(dom)) return false;
    if (suppressedEmails.has(em) || contactedEmails.has(em) || recent14d.has(em) || seenEmailsInBatch.has(em)) return false;
    seenEmailsInBatch.add(em);
    return true;
  });
}

const DOH_FALLBACK_DNS_CODES = new Set(['EREFUSED', 'ETIMEOUT', 'ETIMEDOUT', 'ECONNREFUSED', 'ESERVFAIL']);

export async function resolveMxViaDoH(domain, fetchImpl = globalThis.fetch) {
  if (typeof fetchImpl !== 'function') return { status: 'TRANSIENT', valid: false, code: 'NO_FETCH' };
  const endpoints = [
    `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`,
    `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`
  ];
  let lastCode = 'DOH_ERROR';
  for (const url of endpoints) {
    try {
      const res = await fetchImpl(url, {
        headers: { Accept: 'application/dns-json' },
        signal: AbortSignal.timeout(4000)
      });
      if (!res || !res.ok) { lastCode = `DOH_HTTP_${res?.status || 0}`; continue; }
      const data = await res.json();
      if (data?.Status === 3) return { status: 'NXDOMAIN', valid: false, code: 'NXDOMAIN' };
      if (data?.Status === 0) {
        const valid = Array.isArray(data.Answer) && data.Answer.some((a) => a && a.type === 15);
        return { status: 'OK', valid, code: valid ? 'OK_DOH_MX' : 'ENODATA' };
      }
      lastCode = `DOH_STATUS_${data?.Status}`;
    } catch (err) {
      lastCode = err?.name === 'TimeoutError' || err?.name === 'AbortError' ? 'DOH_TIMEOUT' : String(err?.code || 'DOH_ERROR');
    }
  }
  return { status: 'TRANSIENT', valid: false, code: lastCode };
}

export async function isDeliverableRecipient(rawEmail, nowMs = Date.now(), {
  cacheFile = MX_CACHE_FILE,
  resolveMx = dns.resolveMx,
  cacheMap = null,
  fetchImpl = globalThis.fetch
} = {}) {
  const m = String(rawEmail || '').trim().toLowerCase().match(EMAIL_SYNTAX_RX);
  if (!m) return false;
  const domain = m[2];
  let cache = cacheMap;
  if (!cache) {
    if (cacheFile === MX_CACHE_FILE) {
      if (!ncMxCache) {
        try { ncMxCache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {}; } catch { ncMxCache = {}; }
      }
      cache = ncMxCache;
    } else {
      try { cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {}; } catch { cache = {}; }
    }
  }
  const hit = cache[domain];
  if (hit && typeof hit.valid === 'boolean' && Number.isFinite(hit.checkedMs) && (nowMs - hit.checkedMs) < MX_TTL_MS) {
    return hit.valid;
  }
  const persist = (entry) => {
    cache[domain] = entry;
    try {
      fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
      fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 2), 'utf8');
    } catch {}
  };
  try {
    const recs = await resolveMx(domain);
    const valid = Array.isArray(recs) && recs.length > 0;
    persist({ valid, checkedMs: nowMs });
    return valid;
  } catch (err) {
    const code = String(err?.code || '');
    if (DOH_FALLBACK_DNS_CODES.has(code)) {
      const doh = await resolveMxViaDoH(domain, fetchImpl);
      if (doh.status === 'OK') {
        persist({ valid: doh.valid, checkedMs: nowMs, via: 'doh' });
        return doh.valid;
      }
      if (doh.status === 'NXDOMAIN') {
        persist({ valid: false, checkedMs: nowMs, code: 'NXDOMAIN', via: 'doh' });
        return false;
      }
      return false;
    }
    if (['ENOTFOUND', 'ENODATA', 'NXDOMAIN'].includes(code)) {
      persist({ valid: false, checkedMs: nowMs, code });
    }
    return false;
  }
}

function cleanHeader(str) {
  if (!str) return '';
  return String(str).replace(/[^\x00-\x7F]/g, '').trim();
}

function loadSuppressedEmails() {
  const set = new Set();
  for (const file of [UNSUBSCRIBED_FILE, PERMIT_SUPPRESSION_FILE]) {
    if (!fs.existsSync(file)) continue;
    try {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      const items = Array.isArray(data) ? data : Object.values(data);
      for (const item of items) {
        const em = typeof item === 'string' ? item : (item && item.email);
        if (em) set.add(String(em).toLowerCase().trim());
      }
    } catch (e) {
      console.warn('[New Construction Outreach] Could not read suppression file', file, e.message);
    }
  }
  return set;
}

function getEmailCredentials() {
  let pass = process.env.EMAIL_PASSWORD; // ggignore
  let user = process.env.EMAIL_USER || 'inspect@foresightcmi.com'; // ggignore

  if (!pass && fs.existsSync(ENV_LOCAL_FILE)) {
    const content = fs.readFileSync(ENV_LOCAL_FILE, 'utf8');
    const passMatch = content.match(/EMAIL_PASSWORD=(.+)/); // ggignore
    const userMatch = content.match(/EMAIL_USER=(.+)/); // ggignore
    if (passMatch) pass = passMatch[1].trim();
    if (userMatch) user = userMatch[1].trim();
  }

  return { user, pass };
}

/**
 * Generates an Executive Hot Sheet CSV for direct mail, agent outreach, or phone calls
 */
function generateHotSheetCsv(leads) {
  const headers = [
    'RecordID',
    'Address',
    'City',
    'Jurisdiction',
    'Price',
    'SqFt',
    'YearBuilt',
    'MLS_Status',
    'ConstructionStage',
    'DossierURL',
    'RedfinURL',
    'HarvestedAt'
  ];

  const rows = leads.map(l => [
    `"${l.recordId}"`,
    `"${(l.address || '').replace(/"/g, '""')}"`,
    `"${l.city || ''}"`,
    `"${l.jurisdiction || ''}"`,
    l.price || 0,
    l.sqft || 0,
    l.yearBuilt || 2025,
    `"${l.mlsStatus || 'Active'}"`,
    `"${l.constructionStage || ''}"`,
    `"https://www.fhinspectionsatl.com/dossiers/${l.recordId}.html"`,
    `"${l.redfinUrl || ''}"`,
    `"${l.harvestedAt}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  fs.writeFileSync(HOT_SHEET_CSV, csvContent, 'utf8');
  console.log(`📊 [New Construction Outreach] Exported executive hot sheet to ${HOT_SHEET_CSV}`);
}

async function main() {
  console.log('🚀 [New Construction Outreach] Initializing Outreach & Hot Sheet Engine...');

  if (!fs.existsSync(LEADS_FILE)) {
    console.error('❌ [New Construction Outreach] Leads file not found:', LEADS_FILE);
    process.exit(1);
  }

  const leads = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf8'));
  console.log(`🔍 [New Construction Outreach] Loaded ${leads.length} new construction properties.`);

  // Export executive hot sheet for direct mail and phone outreach
  generateHotSheetCsv(leads);

  if (process.argv.includes('--export-only') || process.argv.includes('--dry-run')) {
    console.log('ℹ️ [New Construction Outreach] --export-only / --dry-run active: CSV exported without opening SMTP.');
    return;
  }

  const netClock = await syncNetworkClock();
  const localStartMs = performance.now();
  const liveNowMs = () => netClock.nowMs + Math.round(performance.now() - localStartMs);
  const liveIso = () => new Date(liveNowMs()).toISOString();
  if (!netClock.ok) {
    console.log('🛡️ [New Construction Outreach] Network clock unavailable. Fail-closed: skipping SMTP sends.');
    return;
  }
  if (!netClock.isDaytimeWindow) {
    console.log(`🛡️ [New Construction Outreach] Outside 9:00 AM - 6:00 PM ET window (Real ET Hour: ${netClock.easternHour}). Skipping SMTP sends.`);
    return;
  }
  const govCap = readGovernorCeiling(ROOT_DIR);
  if (!govCap.allowSend) {
    console.log(`🛡️ [New Construction Outreach] Governor Safety Gate blocked sends (${govCap.reason}). Skipping SMTP.`);
    return;
  }

  // Load outreach logs (local NC + Due Diligence for 5h PC-primary failover & 14d cross-engine dedup)
  let outreachLog = [];
  if (fs.existsSync(OUTREACH_FILE)) {
    try { outreachLog = JSON.parse(fs.readFileSync(OUTREACH_FILE, 'utf8')); } catch { outreachLog = []; }
  }
  let dueDiligenceLog = [];
  if (fs.existsSync(DUE_DILIGENCE_LOG_FILE)) {
    try { dueDiligenceLog = JSON.parse(fs.readFileSync(DUE_DILIGENCE_LOG_FILE, 'utf8')); } catch { dueDiligenceLog = []; }
  }

  // 5-hour PC-primary Cloud Failover Guard
  if (isLocalPcActiveWithin5h({
    isGithubActions: process.env.GITHUB_ACTIONS === 'true',
    ncOutreachLog: outreachLog,
    ddOutreachLog: dueDiligenceLog,
    nowMs: liveNowMs()
  })) {
    console.log('🛡️ [New Construction Outreach] Local PC dispatched within last 5h; hot-sheet CSV exported only, skipping Cloud SMTP.');
    return;
  }

  // Shared cross-engine SMTP circuit breaker check
  const smtpCooldown = getSharedCooldown(liveNowMs());
  if (smtpCooldown.active) {
    console.log(`🛡️ [New Construction Outreach] Shared SMTP Circuit Breaker active until ${smtpCooldown.cooldownUntil}. Skipping SMTP.`);
    return;
  }

  let masterRealtorDb = null;
  if (fs.existsSync(MASTER_REALTOR_DB_FILE)) {
    try { masterRealtorDb = JSON.parse(fs.readFileSync(MASTER_REALTOR_DB_FILE, 'utf8')); } catch { masterRealtorDb = null; }
  }

  const suppressedEmails = loadSuppressedEmails();
  const actionableLeads = selectActionableNewConstructionLeads({
    leads,
    outreachLog,
    suppressedEmails,
    dueDiligenceLog,
    masterRealtorDb,
    nowMs: liveNowMs()
  });

  console.log(`📬 [New Construction Outreach] Actionable email leads ready for dispatch: ${actionableLeads.length}`);

  if (actionableLeads.length === 0) {
    console.log('ℹ️ [New Construction Outreach] No uncontacted email leads currently in queue.');
    console.log('🏁 [New Construction Outreach] Run complete.');
    return;
  }

  const { user, pass } = getEmailCredentials();
  if (!pass) {
    console.warn('⚠️ [New Construction Outreach] EMAIL_PASSWORD not found. Email transmission skipped.'); // ggignore
    console.log('🏁 [New Construction Outreach] Run complete.');
    return;
  }

  // Filter deliverable recipients (7-day disk-cached MX verification) up to 5 per run
  const deliverableLeads = [];
  for (const lead of actionableLeads) {
    if (deliverableLeads.length >= 5) break;
    if (!(await isDeliverableRecipient(lead.ownerEmail, liveNowMs()))) {
      console.log(`🛡️ [MX Gate] Skipped non-deliverable recipient: ${lead.ownerEmail}`);
      continue;
    }
    deliverableLeads.push(lead);
  }
  const batch = deliverableLeads.slice(0, 5);
  if (batch.length === 0) {
    console.log('ℹ️ [New Construction Outreach] No MX-deliverable leads currently in queue.');
    console.log('🏁 [New Construction Outreach] Run complete.');
    return;
  }

  // Shared Workspace base daily 24h SMTP quota cap reference: 1200 (governor-enforced)
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass }
  });

  try {
    await transporter.verify();
    console.log(`✅ [New Construction Outreach] SMTP connection verified for ${user}`);
  } catch (e) {
    console.error('❌ [New Construction Outreach] SMTP verification failed:', e.message);
    if (SMTP_COOLDOWN_ERROR_RX.test(String(e?.message || e || ''))) {
      setSharedCooldown(`New Construction SMTP Verify Error: ${e.message}`, liveNowMs());
    }
    transporter.close();
    return;
  }

  // Send batch (up to 5 per run) with 18.5s pacing between sends
  for (let i = 0; i < batch.length; i++) {
    const lead = batch[i];
    const emailData = buildConstructionEmail(lead);
    console.log(`📨 [New Construction Outreach] Transmitting intro for ${lead.address} to ${lead.ownerEmail}...`);

    try {
      const info = await transporter.sendMail({
        from: `"Christopher Boykin, CMI® - Foresight Inspections" <${user}>`,
        to: lead.ownerEmail,
        subject: emailData.subject,
        text: emailData.bodyText,
        html: emailData.html,
        headers: {
          'List-Unsubscribe': LIST_UNSUBSCRIBE_HEADER,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click'
        }
      });

      console.log(`🎉 [New Construction Outreach] Email SENT! Message ID: ${info.messageId}`);

      outreachLog.push({
        recordId: lead.recordId,
        address: lead.address,
        recipient: lead.ownerEmail,
        messageId: info.messageId,
        dossierUrl: emailData.dossierUrl,
        sentAt: liveIso()
      });
      fs.writeFileSync(OUTREACH_FILE, JSON.stringify(outreachLog, null, 2), 'utf8');

      // Only push per-email smartphone notification if --push is explicitly requested (radar + EOD already summarize)
      if (process.argv.includes('--push')) try {
        const title = cleanHeader(`🚀 Sent: Pre-Drywall Intro for ${lead.propertyName || 'New Build'}`);
        const summary = [
          `New Construction Introduction Sent:`,
          `• Target Property: ${lead.address}`,
          `• Recipient: ${lead.ownerEmail}`,
          `• Dossier: ${emailData.dossierUrl}`,
          ``,
          `Dispatched from inspect@foresightcmi.com via Google Workspace SMTP.`
        ].join('\n');

        await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
          method: 'POST',
          headers: {
            'Title': title,
            'Priority': 'default',
            'Tags': 'email,building_construction',
            'Actions': 'view, View Dossier, ' + emailData.dossierUrl.replace(/,/g, '%2C') + ', clear=true'
          },
          body: Buffer.from(summary, 'utf8')
        });
      } catch (e) {
        console.warn('⚠️ Push notification failed:', e.message);
      }

      if (i < batch.length - 1) {
        await new Promise(r => setTimeout(r, 18500));
      }
    } catch (err) {
      console.error(`❌ [New Construction Outreach] Failed sending to ${lead.ownerEmail}:`, err.message);
      if (SMTP_COOLDOWN_ERROR_RX.test(String(err?.message || err || ''))) {
        setSharedCooldown(`New Construction SMTP Send Error (${lead.ownerEmail}): ${err.message}`, liveNowMs());
        console.warn('⚠️ [New Construction Outreach] Locked shared 24.25h SMTP circuit breaker and halting batch.');
        break;
      }
    }
  }

  transporter.close();
  fs.writeFileSync(OUTREACH_FILE, JSON.stringify(outreachLog, null, 2), 'utf8');
  console.log('🏁 [New Construction Outreach] Outreach run completed.\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main().catch(err => {
    console.warn('⚠️ [New Construction Outreach] Non-fatal runtime notice:', err.message);
    process.exit(0);
  });
}
