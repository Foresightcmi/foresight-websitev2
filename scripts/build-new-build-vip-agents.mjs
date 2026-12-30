#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scoreLithoniaRing, normalizeStreetKey } from './lib/lithonia-radius-scoring.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const PRIVATE_DIR = path.join(DATA_DIR, 'private');

export const BUILDER_EXCLUSIONS = [
  'ansleyre.com',
  'ansleyatlanta.com',
  'drhorton',
  'pulte',
  'lennar',
  'ashtonwoods',
  'stanleymartin',
  'centurycommunities',
  'beazer',
  'adamshomes',
  'rocklynhomes',
  'meritagehomes',
  'tollbrothers',
  'kbhome',
  'taylormorrison',
  'smithdouglas',
  'chafin',
  'paranhomes',
  'dwhomes',
  'metrobrokers',
  'peachtreetc',
  'lakearrowheadga.com',
  'jwcsales.com',
  'jwcollection',
  'discoverartisan.com',
  'directresidentialrealty.com',
  'directresidential',
  'thechathamcompany.com',
];

export const BUILDER_SIDE_OFFICE_PATTERNS = [
  { label: 'new_home', rx: /\bnew\s*homes?\b/i },
  { label: 'homes_realty', rx: /\bhomes?\s+realty\b/i },
  { label: 'homes_georgia', rx: /\bhomes?\s+georgia\b/i },
  { label: 'builder', rx: /\bbuilders?\b/i },
  { label: 'homebuilder', rx: /\bhomebuilders?\b/i },
  { label: 'communities', rx: /\bcommunities\b/i },
  { label: 'starlight_homes', rx: /\bstarlight\s*homes?\b/i },
  { label: 'brock_built', rx: /\bbrock\s*built\b/i },
  { label: 'pbg_built', rx: /\bpbg\s*built\b/i },
  { label: 'properties_inc', rx: /\bproperties,?\s*inc\.?\b/i },
  { label: 'development_group', rx: /\bdevelopment\s+(?:group|corp|llc)\b/i },
];

export const BUILDER_SIDE_DOMAIN_TOKENS = [
  'newhome',
  'homesrealty',
  'homesgeorgia',
  'builder',
  'homebuilder',
  'communities',
  'starlighthomes',
  'brockbuilt',
  'pbgbuilt',
];

export const BUILDER_SIDE_OFFICE_ALLOWLIST = [
  /\batlanta\s+communities\b/i,
];

function detectBuilderSideAgent({ email, office, dealsCount, subdivisionCounts }) {
  const emailLower = String(email || '').toLowerCase();
  const domain = emailLower.includes('@') ? emailLower.split('@')[1] : '';
  const domainCompact = normalizeToken(domain);
  const officeStr = String(office || '').trim();
  const officeAllowlisted = BUILDER_SIDE_OFFICE_ALLOWLIST.some((rx) => rx.test(officeStr));

  if (officeStr && !officeAllowlisted) {
    for (const pat of BUILDER_SIDE_OFFICE_PATTERNS) {
      if (pat.rx.test(officeStr)) {
        return { builderSideFlag: true, builderSideReason: `office:${pat.label}` };
      }
    }
  }

  if (domainCompact) {
    for (const tok of BUILDER_SIDE_DOMAIN_TOKENS) {
      if (domainCompact.includes(tok)) {
        return { builderSideFlag: true, builderSideReason: `domain:${tok}` };
      }
    }
  }

  if (dealsCount >= 2 && subdivisionCounts && subdivisionCounts.size > 0) {
    let topSub = '';
    let topCount = 0;
    for (const [sub, count] of subdivisionCounts.entries()) {
      if (count > topCount) {
        topSub = sub;
        topCount = count;
      }
    }
    const share = topCount / dealsCount;
    if (topCount >= 2 && share > 0.7) {
      const pct = Math.round(share * 100);
      return {
        builderSideFlag: true,
        builderSideReason: `single_subdivision:${topSub} (${pct}%)`,
      };
    }
  }

  return { builderSideFlag: false, builderSideReason: null };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanEmail(raw) {
  if (!raw || typeof raw !== 'string') return '';
  let s = raw.trim().toLowerCase();
  try {
    s = decodeURIComponent(s).trim().toLowerCase();
  } catch {
    // keep raw trimmed value
  }
  s = s.replace(/^mailto:/i, '').replace(/[<>"']/g, '').trim();
  if (!EMAIL_RE.test(s)) return '';
  return s;
}

function normalizeToken(value) {
  return String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function isBuilderExcluded(email, office, name) {
  const emailLower = String(email || '').toLowerCase();
  const domain = emailLower.includes('@') ? emailLower.split('@')[1] : '';
  const emailCompact = normalizeToken(emailLower);
  const officeCompact = normalizeToken(office);
  const nameCompact = normalizeToken(name);

  for (const term of BUILDER_EXCLUSIONS) {
    if (term.includes('.')) {
      if (domain === term || domain.endsWith('.' + term) || emailLower.includes(term)) {
        return true;
      }
      continue;
    }
    if (domain.includes(term) || emailCompact.includes(term)) return true;
    if (officeCompact && officeCompact.includes(term)) return true;
    if (nameCompact && nameCompact.includes(term)) return true;
  }
  return false;
}

function parseMoney(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return value;
  if (typeof value === 'string') {
    const cleaned = value.replace(/[^0-9.]/g, '');
    const n = Number(cleaned);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return 0;
}

function normalizeCountyLabel(county, jurisdiction = '') {
  const raw = String(county || '').trim();
  if (raw) {
    return raw.replace(/\s+county$/i, '').trim();
  }
  const j = String(jurisdiction || '').trim();
  const m = j.match(/^([A-Za-z\s]+?)\s+County/i);
  if (m) return m[1].trim();
  return '';
}

function readJsonArray(filePath) {
  if (!fs.existsSync(filePath)) return [];
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  if (Array.isArray(raw)) return raw;
  for (const key of ['leads', 'records', 'contacts', 'items', 'emails', 'suppressed', 'data']) {
    if (Array.isArray(raw?.[key])) return raw[key];
  }
  return [];
}

export function loadSuppressedSet(filePaths = [
  path.join(DATA_DIR, 'unsubscribed_contacts.json'),
  path.join(ROOT, '..', 'email-campaign-engine', 'unsubscribed_contacts.json'),
  path.join(DATA_DIR, 'permit-suppression.json'),
]) {
  const set = new Set();
  for (const fp of filePaths) {
    const rows = readJsonArray(fp);
    for (const row of rows) {
      if (typeof row === 'string') {
        const em = cleanEmail(row) || row.trim().toLowerCase();
        if (em) set.add(em);
      } else if (row && typeof row === 'object') {
        const em = cleanEmail(row.email || row.ownerEmail || row.contactEmail || '');
        if (em) set.add(em);
      }
    }
  }
  return set;
}

function resolveTier(dealsCount) {
  if (dealsCount >= 5) return 'PLATINUM';
  if (dealsCount >= 3) return 'GOLD';
  if (dealsCount === 2) return 'SILVER';
  return 'SINGLE';
}

function isUrgentWarrantyRecord(rec) {
  const cohort = String(rec.cohort || '').toUpperCase();
  const sourceDataset = String(rec._sourceDataset || rec.sourceDataset || '').toLowerCase();
  if (cohort.includes('URGENT') || cohort.includes('10_TO_12') || cohort.includes('WARRANTY')) return true;
  if (typeof rec.daysUntilWarrantyExpiry === 'number' && rec.daysUntilWarrantyExpiry >= -30 && rec.daysUntilWarrantyExpiry <= 90) {
    return true;
  }
  if (sourceDataset === 'eleven-month-deed' && !cohort.includes('UPCOMING')) return true;
  return false;
}

function isActiveNewBuildRecord(rec) {
  const stage = String(rec.constructionStage || rec.stage || '').toLowerCase();
  const status = String(rec.mlsStatus || rec.status || '').toLowerCase();
  const role = String(rec.role || '').toUpperCase();
  const sourceDataset = String(rec._sourceDataset || rec.sourceDataset || '').toLowerCase();
  if (sourceDataset === 'new-construction' || sourceDataset === 'under-contract') return true;
  if (role === 'BUYER_AGENT') return true;
  if (stage.includes('framing') || stage.includes('pre-drywall') || stage.includes('active') || stage.includes('rough-in')) return true;
  if (status === 'active' || status === 'pending' || status === 'under contract') return true;
  return false;
}

export function aggregateVipNewBuildAgents(records, suppressedSet = new Set()) {
  const suppressedLower = new Set();
  for (const item of suppressedSet || []) {
    const cleaned = cleanEmail(String(item || '')) || String(item || '').trim().toLowerCase();
    if (cleaned) suppressedLower.add(cleaned);
  }

  const byEmail = new Map();

  for (const rec of Array.isArray(records) ? records : []) {
    if (!rec || typeof rec !== 'object') continue;

    const email = cleanEmail(rec.buyerAgentEmail || rec.email || rec.ownerEmail || '');
    if (!email) continue;
    if (suppressedLower.has(email)) continue;

    const name = String(rec.buyerAgentName || rec.name || rec.ownerName || '').trim();
    const office = String(rec.buyerOfficeName || rec.brokerage || rec.office || '').trim();
    if (isBuilderExcluded(email, office, name)) continue;

    const phone = String(
      rec.buyerAgentPhone || rec.phone || rec.clean_phone || rec.buyerAgentCleanPhone || rec.ownerPhone || ''
    ).trim();
    const city = String(rec.city || '').trim();
    const county = normalizeCountyLabel(rec.county, rec.jurisdiction);
    const address = String(rec.address || '').trim();
    const price = parseMoney(rec.price ?? rec.raw_price ?? rec.jobValue);

    const dealKeyBase = rec.id || rec.recordId || rec.mlsId || normalizeStreetKey(address);
    const dealKey = dealKeyBase ? `${email}::${String(dealKeyBase).toLowerCase()}` : null;

    if (!byEmail.has(email)) {
      byEmail.set(email, {
        email,
        name: name || '',
        phone: phone || '',
        office: office || '',
        dealsCount: 0,
        urgentWarrantyDeals: 0,
        activeNewBuildDeals: 0,
        priceSum: 0,
        priceCount: 0,
        citiesSet: new Set(),
        cityCounts: new Map(),
        subdivisionCounts: new Map(),
        countiesSet: new Set(),
        closestRing: null,
        seenDeals: new Set(),
      });
    }

    const entry = byEmail.get(email);
    if (!entry.name && name) entry.name = name;
    if (!entry.phone && phone) entry.phone = phone;
    if (!entry.office && office) entry.office = office;

    if (dealKey && entry.seenDeals.has(dealKey)) {
      continue;
    }
    if (dealKey) entry.seenDeals.add(dealKey);

    entry.dealsCount += 1;
    if (isUrgentWarrantyRecord(rec)) entry.urgentWarrantyDeals += 1;
    if (isActiveNewBuildRecord(rec)) entry.activeNewBuildDeals += 1;

    if (price > 0) {
      entry.priceSum += price;
      entry.priceCount += 1;
    }
    if (city) {
      entry.citiesSet.add(city);
      entry.cityCounts.set(city, (entry.cityCounts.get(city) || 0) + 1);
    }
    const subdivision = String(rec.subdivision || rec.subdiv || '').trim();
    if (subdivision) {
      const subKey = subdivision.toLowerCase();
      entry.subdivisionCounts.set(subKey, (entry.subdivisionCounts.get(subKey) || 0) + 1);
    }
    if (county) entry.countiesSet.add(county);

    const scored = scoreLithoniaRing({
      city,
      county,
      address,
      jobValue: price,
      hasEmail: true,
      hasPhone: Boolean(phone || entry.phone),
      hasMailingAddress: Boolean(rec.ownerMailingAddress),
    });
    if (scored && typeof scored.ring === 'number') {
      if (entry.closestRing === null || scored.ring < entry.closestRing) {
        entry.closestRing = scored.ring;
      }
    }
  }

  const agents = [];
  for (const entry of byEmail.values()) {
    const { builderSideFlag, builderSideReason } = detectBuilderSideAgent({
      email: entry.email,
      office: entry.office,
      dealsCount: entry.dealsCount,
      subdivisionCounts: entry.subdivisionCounts,
    });
    const cityCountsObj = {};
    for (const [c, n] of Array.from(entry.cityCounts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) {
      cityCountsObj[c] = n;
    }
    agents.push({
      email: entry.email,
      name: entry.name,
      phone: entry.phone,
      office: entry.office,
      dealsCount: entry.dealsCount,
      urgentWarrantyDeals: entry.urgentWarrantyDeals,
      activeNewBuildDeals: entry.activeNewBuildDeals,
      avgPrice: entry.priceCount > 0 ? Math.round(entry.priceSum / entry.priceCount) : 0,
      cities: Array.from(entry.citiesSet).sort(),
      cityCounts: cityCountsObj,
      counties: Array.from(entry.countiesSet).sort(),
      closestRing: entry.closestRing,
      vipTier: resolveTier(entry.dealsCount),
      builderSideFlag,
      builderSideReason,
    });
  }

  agents.sort((a, b) => {
    if (b.dealsCount !== a.dealsCount) return b.dealsCount - a.dealsCount;
    const ra = a.closestRing === null ? 99 : a.closestRing;
    const rb = b.closestRing === null ? 99 : b.closestRing;
    if (ra !== rb) return ra - rb;
    return b.avgPrice - a.avgPrice;
  });

  return agents;
}

function csvEscape(value) {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function toCsv(agents) {
  const headers = [
    'vipTier',
    'builderSideFlag',
    'builderSideReason',
    'dealsCount',
    'urgentWarrantyDeals',
    'activeNewBuildDeals',
    'closestRing',
    'avgPrice',
    'name',
    'email',
    'phone',
    'office',
    'cities',
    'counties',
  ];
  const lines = [headers.join(',')];
  for (const a of agents) {
    lines.push([
      a.vipTier,
      a.builderSideFlag ? 'true' : 'false',
      a.builderSideReason || '',
      a.dealsCount,
      a.urgentWarrantyDeals,
      a.activeNewBuildDeals,
      a.closestRing ?? '',
      a.avgPrice,
      a.name,
      a.email,
      a.phone,
      a.office,
      a.cities.join('; '),
      a.counties.join('; '),
    ].map(csvEscape).join(','));
  }
  return lines.join('\n') + '\n';
}

function main() {
  const suppressedSet = loadSuppressedSet();
  const deedLeads = readJsonArray(path.join(DATA_DIR, 'eleven-month-deed-leads.json'))
    .map((r) => ({ ...r, _sourceDataset: 'eleven-month-deed' }));
  const ncLeads = readJsonArray(path.join(DATA_DIR, 'new-construction-leads.json'))
    .map((r) => ({ ...r, _sourceDataset: 'new-construction' }));
  const ucLeads = readJsonArray(path.join(DATA_DIR, 'under-contract-realtors.json'))
    .map((r) => ({ ...r, _sourceDataset: 'under-contract' }));

  const combined = [...deedLeads, ...ncLeads, ...ucLeads];
  const agents = aggregateVipNewBuildAgents(combined, suppressedSet);

  const tierCounts = { PLATINUM: 0, GOLD: 0, SILVER: 0, SINGLE: 0 };
  let flaggedBuilderSideCount = 0;
  for (const a of agents) {
    tierCounts[a.vipTier] = (tierCounts[a.vipTier] || 0) + 1;
    if (a.builderSideFlag) flaggedBuilderSideCount += 1;
  }

  fs.mkdirSync(PRIVATE_DIR, { recursive: true });
  const jsonOut = path.join(PRIVATE_DIR, 'vip-new-build-agents.json');
  const csvOut = path.join(PRIVATE_DIR, 'vip-new-build-agents.csv');

  const payload = {
    generatedAt: new Date().toISOString(),
    sourceCounts: {
      elevenMonthDeedLeads: deedLeads.length,
      newConstructionLeads: ncLeads.length,
      underContractRealtors: ucLeads.length,
    },
    suppressedCount: suppressedSet.size,
    totalAgents: agents.length,
    flaggedBuilderSideCount,
    tierCounts,
    agents,
  };

  fs.writeFileSync(jsonOut, JSON.stringify(payload, null, 2), 'utf8');
  fs.writeFileSync(csvOut, toCsv(agents), 'utf8');

  console.log(`VIP New-Build Agents built: ${agents.length} agents (${flaggedBuilderSideCount} builder-side flagged)`);
  console.log(`Tiers: PLATINUM=${tierCounts.PLATINUM}, GOLD=${tierCounts.GOLD}, SILVER=${tierCounts.SILVER}, SINGLE=${tierCounts.SINGLE}`);
  console.log(`Wrote: ${jsonOut}`);
  console.log(`Wrote: ${csvOut}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
