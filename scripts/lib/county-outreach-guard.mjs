import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns/promises';

export function normEmail(e) {
  if (!e) return '';
  let s = String(e).trim();
  s = s.replace(/^mailto:/i, '').replace(/^[<\s]+|[>\s]+$/g, '');
  s = s.replace(/^(?:%20|\s)+/i, '').trim().toLowerCase();
  return s;
}

export const NORM_EMAIL = normEmail;

export function cleanContactName(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/\*/g, '')
    .replace(/^(?:\s*(?:agen|owner|employee)\s+)+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const TRADE_AND_EXPEDITER_REGEX =
  /plumb|electr|hvac|heat|air|comfort|roof|solar|drain|rooter|sewer|mech|generator|expedit|burnham|signs?\b|fence|paving|grading|demo|fire|alarm|sprinkler|restore|remediat|mitigat|survey|engineer|alphaeng|archit|swinerton|builders|construction|contracting|contractor|remodel|renovat|handyman|permitforge|permit\s*service|liftology|bearcom|psi\.works|jpbuilthomes|cccofgeorgia|goblusky|41southcreative|low voltage|telecom|elevator|glass|paint|pest|termite|landscap/i;

export const EXCLUDED_DOMAIN_REGEX =
  /(?:^|[@.])(?:ansleyre\.com|ansleyatlanta\.com|cgrealtyinc\.com|metrobrokers\.com|cbcmetrobrokers\.com|peachtreetc\.com|foresightcmi\.com|fhinspectionsatl\.com|rockhavenga\.com|jwcsales\.com)$|(?:^|[@.])(?:drhorton|pultegroup|pulte|lennar|meritagehomes|tollbrothers|beazer|kbhome|ashtonwoods|davidweekleyhomes|weekleyhomes|taylormorrison|stanleymartin|smithdouglas|centurycommunities|rocklynhomes|chafincommunities|chafinrealtyinc|paranhomes|adamshomes|dwhomes|theprovidencegroup|relianthomes|odwyerhomes|cstonega|fischerhomes|empirecommunities|ryanhomes|tratonhomes|khov|mihomes|brightlandhomes|mccarleyhomes|rockhaven|jwcollection|johnwieland|piedmontresidential|peachtreeresidential|knighthomes)|\.(?:gov|mil|edu)$/i;

export const EXCLUDED_ENTITY_REGEX =
  /ansley|chapman group|amy\s+fuchs|joe\s+chapman|metro\s*brokers|peachtree\s*tc|cgrealty|drhorton|d\.r\.\s*horton|pulte|lennar|ashton\s*woods|stanley\s*martin|century\s*communities|beazer|adams\s*homes|rocklyn|meritage|toll\s*brothers|kb\s*home|taylor\s*morrison|smith\s*douglas|chafin|paran\s*homes|dw\s*homes|providence\s*group|reliant\s*homes|o'?dwyer|cstonega|david\s*weekley|fischer\s*homes|empire\s*communities|ryan\s*homes|traton\s*homes|khov|rockhaven|jw\s*collection|jwcsales|john\s*wieland|piedmont\s*residential|peachtree\s*residential|knight\s*homes|noreply|no-reply|mailer-daemon|donotreply/i;

function normPhone10(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) return digits.slice(1);
  return digits.length >= 10 ? digits.slice(-10) : '';
}

export function isSuppressedContact(
  { email, name = '', org = '', phone = '', skipTradeFilter = false } = {},
  suppressedEmails,
  suppressedPhones
) {
  let emailSet = suppressedEmails;
  let phoneSet = suppressedPhones;
  if (emailSet && !(emailSet instanceof Set) && emailSet.suppressedEmails instanceof Set) {
    phoneSet = emailSet.suppressedPhones;
    emailSet = emailSet.suppressedEmails;
  }

  const em = normEmail(email);
  if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return true;
  if (emailSet instanceof Set && emailSet.has(em)) return true;

  const domain = em.split('@')[1] || '';
  if (EXCLUDED_DOMAIN_REGEX.test(domain)) return true;

  const p10 = normPhone10(phone);
  if (p10 && phoneSet instanceof Set && phoneSet.has(p10)) return true;

  const combined = `${em} ${name || ''} ${org || ''}`;
  if (EXCLUDED_ENTITY_REGEX.test(combined)) return true;
  if (!skipTradeFilter && TRADE_AND_EXPEDITER_REGEX.test(combined)) return true;

  return false;
}

function safeReadJson(filePath) {
  try {
    if (!filePath || !fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function parseTimestampMs(val) {
  if (!val) return 0;
  if (typeof val === 'number' && Number.isFinite(val)) {
    return val > 1e12 ? val : val * 1000;
  }
  const parsed = Date.parse(String(val));
  return Number.isFinite(parsed) ? parsed : 0;
}

function recordLastSent(lastSentMap, emailRaw, tsRaw) {
  const em = normEmail(emailRaw);
  if (!em || !em.includes('@')) return;
  const ts = parseTimestampMs(tsRaw);
  const prev = lastSentMap.get(em) || 0;
  if (ts > prev) lastSentMap.set(em, ts);
}

function addEmailsFromCollection(targetSet, data, emailFields = ['email']) {
  if (!data) return;
  const rows = Array.isArray(data)
    ? data
    : Array.isArray(data.items)
      ? data.items
      : Array.isArray(data.queue)
        ? data.queue
        : Array.isArray(data.contacts)
          ? data.contacts
          : [];
  for (const row of rows) {
    if (typeof row === 'string') {
      const em = normEmail(row);
      if (em.includes('@')) targetSet.add(em);
    } else if (row && typeof row === 'object') {
      for (const f of emailFields) {
        const em = normEmail(row[f]);
        if (em.includes('@')) targetSet.add(em);
      }
    }
  }
}

function addLastSentFromState(lastSentMap, stateObj) {
  if (!stateObj || typeof stateObj !== 'object') return;
  const mapObj = stateObj.lastSentByEmail || stateObj.sentByEmail || null;
  if (mapObj && typeof mapObj === 'object') {
    for (const [em, ts] of Object.entries(mapObj)) {
      recordLastSent(lastSentMap, em, ts);
    }
  }
}

function addLastSentFromLog(lastSentMap, rows, emailFields, dateFields) {
  if (!Array.isArray(rows)) return;
  for (const row of rows) {
    if (!row || typeof row !== 'object') continue;
    let em = '';
    for (const ef of emailFields) {
      if (row[ef]) { em = normEmail(row[ef]); break; }
    }
    if (!em || !em.includes('@')) continue;
    let ts = 0;
    for (const df of dateFields) {
      if (row[df]) {
        const parsed = parseTimestampMs(row[df]);
        if (parsed > ts) ts = parsed;
      }
    }
    if (ts > 0) recordLastSent(lastSentMap, em, ts);
  }
}

export function loadOutreachGuardContext(
  rootDir,
  { extraQueueFiles = [], cooldownMs = 14 * 86400000 } = {}
) {
  const dataDirs = [...new Set([
    path.join(rootDir, 'data'),
    path.resolve(rootDir, '..', 'foresight-website', 'data'),
    path.resolve(rootDir, '..', '..', 'foresight-website', 'data')
  ].filter((d) => fs.existsSync(d)))];
  const suppressedEmails = new Set();
  const suppressedPhones = new Set();
  const ownedByOtherQueues = new Set();
  const lastSentMap = new Map();
  const prSent = new Set();

  // 1-2. Unsubscribed & suppression ledgers (handles both main repo & .worktrees/<name>)
  for (const dataDir of dataDirs) {
    addEmailsFromCollection(suppressedEmails, safeReadJson(path.join(dataDir, 'unsubscribed_contacts.json')));
    const permitSupp = safeReadJson(path.join(dataDir, 'permit-suppression.json'));
    if (Array.isArray(permitSupp)) {
      for (const row of permitSupp) {
        const em = normEmail(row?.email);
        if (em.includes('@')) suppressedEmails.add(em);
        const p10 = normPhone10(row?.phone);
        if (p10) suppressedPhones.add(p10);
      }
    }
  }
  for (const rel of [
    path.resolve(rootDir, '..', 'email-campaign-engine', 'unsubscribed_contacts.json'),
    path.resolve(rootDir, '..', '..', 'email-campaign-engine', 'unsubscribed_contacts.json')
  ]) {
    addEmailsFromCollection(suppressedEmails, safeReadJson(rel));
  }

  // 3-10. Active queues / partner rosters owned by other workflows
  const queueFiles = [
    ['sheet-outreach-queue.json', ['email']],
    ['cloud-realtor-nurture-queue.json', ['email']],
    ['loan-officers.json', ['email']],
    ['b2b-referral-partners.json', ['email']],
    ['under-contract-realtors.json', ['email']],
    ['permit-leads.json', ['ownerEmail', 'email']]
  ];
  for (const dataDir of dataDirs) {
    for (const [name, fields] of queueFiles) {
      addEmailsFromCollection(ownedByOtherQueues, safeReadJson(path.join(dataDir, name)), fields);
    }
  }
  for (const extra of extraQueueFiles || []) {
    if (extra) addEmailsFromCollection(ownedByOtherQueues, safeReadJson(extra), ['email', 'ownerEmail']);
  }

  // 11-16. PR ledger, state files & historical send logs for 14-day cooldown
  for (const dataDir of dataDirs) {
    const prLedger = safeReadJson(path.join(dataDir, 'pr-citation-dispatch-ledger.json'));
    if (prLedger && typeof prLedger === 'object') {
      addEmailsFromCollection(prSent, prLedger.sentEmails || []);
      if (Array.isArray(prLedger.history)) {
        addEmailsFromCollection(prSent, prLedger.history, ['email', 'recipient', 'to']);
        addLastSentFromLog(lastSentMap, prLedger.history, ['email', 'recipient', 'to'], ['sentAt', 'dispatchedAt', 'timestamp', 'date']);
      }
    }
    addLastSentFromState(lastSentMap, safeReadJson(path.join(dataDir, 'sheet-outreach-state.json')));
    addLastSentFromState(lastSentMap, safeReadJson(path.join(dataDir, 'cloud-realtor-nurture-state.json')));
    addLastSentFromState(lastSentMap, safeReadJson(path.join(dataDir, 'county-records-outreach-state.json')));
    addLastSentFromLog(lastSentMap, safeReadJson(path.join(dataDir, 'due-diligence-outreach-log.json')), ['email'], ['timestamp', 'dispatchedAt', 'sentAt', 'date']);
    addLastSentFromLog(lastSentMap, safeReadJson(path.join(dataDir, 'permit-outreach-log.json')), ['recipientEmail', 'email'], ['dispatchedAt', 'sentAt', 'timestamp', 'date']);
    addLastSentFromLog(lastSentMap, safeReadJson(path.join(dataDir, 'new-construction-outreach-log.json')), ['recipient', 'email'], ['sentAt', 'dispatchedAt', 'timestamp', 'date']);
    addLastSentFromLog(lastSentMap, safeReadJson(path.join(dataDir, 'warranty-outreach-log.json')), ['email'], ['timestamp', 'sentAt', 'dispatchedAt', 'date']);
  }

  return { suppressedEmails, suppressedPhones, ownedByOtherQueues, lastSentMap, prSent, cooldownMs };
}

function hasRealMx(records) {
  return Array.isArray(records) && records.some(
    (r) => r && typeof r.exchange === 'string' && r.exchange.trim() !== '' && r.exchange.trim() !== '.' && r.exchange.includes('.')
  );
}

async function resolveMxWithTimeout(resolverFn, domain, timeoutMs = 8000) {
  let timer;
  try {
    const res = await Promise.race([
      resolverFn(domain),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('MX_TIMEOUT')), timeoutMs);
      })
    ]);
    return hasRealMx(res);
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function verifyDomainsMx(domains) {
  const unique = [...new Set(
    Array.from(domains || [])
      .map((d) => String(d || '').trim().toLowerCase().replace(/^.*@/, ''))
      .filter((d) => d && d.includes('.'))
  )];
  const results = new Map();
  if (unique.length === 0) return results;

  const fallbackResolver = new dns.Resolver();
  try {
    fallbackResolver.setServers(['8.8.8.8', '1.1.1.1']);
  } catch {}

  let cursor = 0;
  const concurrency = Math.min(8, unique.length);

  async function worker() {
    while (cursor < unique.length) {
      const domain = unique[cursor++];
      let ok = await resolveMxWithTimeout((d) => dns.resolveMx(d), domain, 8000);
      if (ok !== true) {
        const fb = await resolveMxWithTimeout((d) => fallbackResolver.resolveMx(d), domain, 8000);
        ok = fb === true;
      }
      results.set(domain, Boolean(ok));
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return results;
}
