#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scoreLithoniaRing, normalizeStreetKey } from './lib/lithonia-radius-scoring.mjs';
import { parseCsvText } from './import-gora-county-csvs.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const PRIVATE_DIR = path.join(DATA_DIR, 'private');
const MAIL_BATCHES_DIR = path.join(PRIVATE_DIR, 'mail-batches');

function readJsonArraySafe(filePath) {
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (Array.isArray(raw)) return raw;
    for (const k of ['leads', 'records', 'contacts', 'items', 'emails', 'suppressed', 'data']) {
      if (Array.isArray(raw?.[k])) return raw[k];
    }
    return [];
  } catch {
    return [];
  }
}

function readCsvSafe(filePath) {
  if (!fs.existsSync(filePath)) return [];
  try {
    return parseCsvText(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

function loadSuppressedSet() {
  const files = [
    path.join(DATA_DIR, 'unsubscribed_contacts.json'),
    path.join(ROOT, '..', 'email-campaign-engine', 'unsubscribed_contacts.json'),
    path.join(DATA_DIR, 'permit-suppression.json'),
  ];
  const set = new Set();
  for (const fp of files) {
    for (const item of readJsonArraySafe(fp)) {
      if (typeof item === 'string') {
        const val = item.trim().toLowerCase();
        if (val) set.add(val);
      } else if (item && typeof item === 'object') {
        for (const k of ['email', 'ownerEmail', 'name', 'address']) {
          const val = String(item[k] || '').trim().toLowerCase();
          if (val) set.add(val);
        }
      }
    }
  }
  return set;
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'metro-atl';
}

function parseMoney(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  const cleaned = String(raw || '').replace(/[^0-9.]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function cleanCounty(raw, jurisdiction = '') {
  const c = String(raw || '').trim();
  if (c) return c.replace(/\s+county$/i, '').trim();
  const m = String(jurisdiction || '').match(/^([A-Za-z\s]+?)\s+County/i);
  return m ? m[1].trim() : '';
}

function extractZip(rawZip, address) {
  const z = String(rawZip || '').match(/\b(\d{5})\b/);
  if (z) return z[1];
  const fromAddr = String(address || '').match(/\b(\d{5})(?:-\d{4})?\s*$/);
  return fromAddr ? fromAddr[1] : '';
}

function inferCityFromAddress(address) {
  const parts = String(address || '').split(',').map((p) => p.trim());
  if (parts.length >= 2) {
    const candidate = parts[1].replace(/\b(GA|Georgia)\b/i, '').replace(/\d{5}.*/, '').trim();
    if (candidate && !/county$/i.test(candidate)) return candidate;
  }
  return '';
}

function inferStage(rec) {
  const raw = String(
    rec.stage || rec.cohort || rec.constructionStage || rec.inspectionOpportunity || ''
  ).toUpperCase();
  if (raw.includes('PRE_DRYWALL') || raw.includes('PRE-DRYWALL') || raw.includes('FRAMING')) {
    return 'PRE_DRYWALL';
  }
  if (raw.includes('WARRANTY') || raw.includes('10_TO_12') || raw.includes('11_MONTH') || raw.includes('UPCOMING_6_TO_9')) {
    return 'ELEVEN_MONTH_WARRANTY';
  }
  if (raw.includes('FINAL')) {
    return 'FINAL_NEW_CONSTRUCTION';
  }
  return 'ELEVEN_MONTH_WARRANTY';
}

function isSuppressed(rec, suppressedLower) {
  if (!suppressedLower.size) return false;
  const emailCandidates = [rec.ownerEmail, rec.buyerAgentEmail, rec.email];
  for (const em of emailCandidates) {
    const clean = String(em || '').trim().toLowerCase();
    if (clean && suppressedLower.has(clean)) return true;
  }
  const owner = String(rec.ownerName || rec.owner_name || '').trim().toLowerCase();
  if (owner && suppressedLower.has(owner)) return true;
  const addr = String(rec.address || rec.property_address || '').trim().toLowerCase();
  if (addr && suppressedLower.has(addr)) return true;
  return false;
}

export function buildSubdivisionMailBatches(records, suppressedSet = new Set()) {
  const suppressedLower = new Set();
  for (const item of suppressedSet || []) {
    const s = String(item || '').trim().toLowerCase();
    if (s) suppressedLower.add(s);
  }

  const seen = new Set();
  const rows = [];
  const cohortMap = new Map();

  for (const rec of Array.isArray(records) ? records : []) {
    if (!rec || typeof rec !== 'object') continue;
    if (isSuppressed(rec, suppressedLower)) continue;

    const address = String(rec.address || rec.property_address || '').trim();
    if (!address) continue;

    const county = cleanCounty(rec.county, rec.jurisdiction);
    const city = String(rec.city || inferCityFromAddress(address) || '').trim();
    const zip = extractZip(rec.zip || rec.postalCode || rec.postal_code, address);
    const subdivision = String(rec.subdivision || rec.subdiv || '').trim();
    const ownerName = String(rec.ownerName || rec.owner_name || '').trim();
    const mailingAddress = String(rec.ownerMailingAddress || rec.mailing_address || address).trim();
    const jobValue = parseMoney(rec.jobValue ?? rec.price ?? rec.raw_price ?? rec.valuation);
    const stage = inferStage(rec);
    const targetDeadline = String(
      rec.warrantyExpirationDate || rec.target_deadline || rec.targetDeadline || rec.coDate || ''
    ).trim();

    const streetKey = normalizeStreetKey(address);
    const dedupeKey = `${streetKey || address.toLowerCase()}::${zip || county.toLowerCase()}`;
    if (seen.has(dedupeKey)) continue;

    let inRadius = rec.inRadius;
    let ring = rec.ring ?? rec.lithoniaRing ?? null;
    let distanceMiles = rec.distanceMiles ?? rec.distance_miles ?? null;

    if (inRadius === undefined || ring === null || distanceMiles === null) {
      const scored = scoreLithoniaRing({
        city,
        county,
        address,
        jobValue,
        hasEmail: Boolean(rec.ownerEmail || rec.buyerAgentEmail || rec.email),
        hasPhone: Boolean(rec.ownerPhone || rec.buyerAgentPhone || rec.phone),
        hasMailingAddress: Boolean(mailingAddress),
      });
      if (inRadius === undefined) inRadius = scored.inRadius;
      if (ring === null) ring = scored.ring;
      if (distanceMiles === null) distanceMiles = scored.distanceMiles;
    }

    if (inRadius === false) continue;
    if (ring === 3 && jobValue < 500000) continue;
    if (ring !== 1 && ring !== 2 && ring !== 3) continue;

    seen.add(dedupeKey);

    const groupLabel = subdivision || city || county || 'Unknown';
    const cohortKey = subdivision
      ? `${subdivision.toLowerCase()}::${zip}::${county.toLowerCase()}`
      : `${(city || county).toLowerCase()}::${zip}::${county.toLowerCase()}`;

    const serviceParam = stage === 'PRE_DRYWALL' ? 'pre-drywall' : '11-month-warranty';
    const slug = slugify(groupLabel);
    const qrUrl = `https://www.fhinspectionsatl.com/quote?service=${serviceParam}&sub=${encodeURIComponent(slug)}&zip=${encodeURIComponent(zip)}`;

    const row = {
      ring,
      distance_miles: distanceMiles === null ? '' : Number(Number(distanceMiles).toFixed(1)),
      stage,
      subdivision: subdivision || '',
      county,
      city,
      zip,
      property_address: address,
      owner_name: ownerName,
      mailing_address: mailingAddress,
      qr_url: qrUrl,
      target_deadline: targetDeadline,
    };
    rows.push(row);

    if (!cohortMap.has(cohortKey)) {
      cohortMap.set(cohortKey, {
        cohortKey,
        subdivision: subdivision || '',
        city,
        county,
        zip,
        slug,
        ring,
        homesCount: 0,
        preDrywallCount: 0,
        warrantyCount: 0,
        qrUrl,
      });
    }
    const cohort = cohortMap.get(cohortKey);
    cohort.homesCount += 1;
    if (stage === 'PRE_DRYWALL') cohort.preDrywallCount += 1;
    else cohort.warrantyCount += 1;
    if (ring < cohort.ring) cohort.ring = ring;
  }

  rows.sort((a, b) => {
    if (a.ring !== b.ring) return a.ring - b.ring;
    const da = a.distance_miles === '' ? 999 : Number(a.distance_miles);
    const db = b.distance_miles === '' ? 999 : Number(b.distance_miles);
    if (da !== db) return da - db;
    if (a.subdivision !== b.subdivision) return a.subdivision.localeCompare(b.subdivision);
    return a.property_address.localeCompare(b.property_address);
  });

  const cohorts = Array.from(cohortMap.values()).sort((a, b) => {
    if (b.homesCount !== a.homesCount) return b.homesCount - a.homesCount;
    return a.ring - b.ring;
  });

  const byRing = { ring_1: 0, ring_2: 0, ring_3: 0 };
  for (const r of rows) {
    byRing[`ring_${r.ring}`] = (byRing[`ring_${r.ring}`] || 0) + 1;
  }

  return {
    cohorts,
    rows,
    stats: {
      totalMailEligible: rows.length,
      totalCohorts: cohorts.length,
      byRing,
    },
  };
}

function csvEscape(value) {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const POSTCARD_HEADERS = [
  'ring',
  'distance_miles',
  'stage',
  'subdivision',
  'county',
  'city',
  'zip',
  'property_address',
  'owner_name',
  'mailing_address',
  'qr_url',
  'target_deadline',
];

function toPostcardCsv(rows) {
  const lines = [POSTCARD_HEADERS.join(',')];
  for (const r of rows) {
    lines.push(POSTCARD_HEADERS.map((h) => csvEscape(r[h])).join(','));
  }
  return lines.join('\n') + '\n';
}

function main() {
  const suppressedSet = loadSuppressedSet();

  const permitLeads = readJsonArraySafe(path.join(DATA_DIR, 'permit-leads.json'))
    .filter((r) => !r.ownerEmail);
  const deedLeads = readJsonArraySafe(path.join(DATA_DIR, 'eleven-month-deed-leads.json'))
    .filter((r) => !r.ownerEmail);
  const goraLeads = readJsonArraySafe(path.join(PRIVATE_DIR, 'gora-enriched-leads.json'));
  const mailQueueCsv = readCsvSafe(path.join(PRIVATE_DIR, 'warranty-homeowner-mail-queue.csv'));

  const combined = [...mailQueueCsv, ...goraLeads, ...deedLeads, ...permitLeads];
  const result = buildSubdivisionMailBatches(combined, suppressedSet);

  fs.mkdirSync(MAIL_BATCHES_DIR, { recursive: true });
  const summaryPath = path.join(MAIL_BATCHES_DIR, 'subdivision-cohorts-summary.json');
  const csvPath = path.join(MAIL_BATCHES_DIR, 'ring1-ring2-postcard-drop.csv');

  const summary = {
    generatedAt: new Date().toISOString(),
    inputCounts: {
      permitAddressOnly: permitLeads.length,
      deedAddressOnly: deedLeads.length,
      goraEnriched: goraLeads.length,
      warrantyMailQueueCsv: mailQueueCsv.length,
    },
    ...result.stats,
    cohorts: result.cohorts,
  };

  fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2), 'utf8');
  fs.writeFileSync(csvPath, toPostcardCsv(result.rows), 'utf8');

  console.log(`Mail batches built: ${result.stats.totalMailEligible} postcard rows across ${result.stats.totalCohorts} cohorts`);
  console.log(`Rings: ${JSON.stringify(result.stats.byRing)}`);
  console.log(`Wrote: ${summaryPath}`);
  console.log(`Wrote: ${csvPath}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
