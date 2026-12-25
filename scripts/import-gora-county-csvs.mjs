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
const DEFAULT_INBOX = path.join(PRIVATE_DIR, 'gora-inbox');
const OUTPUT_JSON = path.join(PRIVATE_DIR, 'gora-enriched-leads.json');

const MS_PER_DAY = 86400000;

const HEADER_ALIASES = {
  recordId: ['permitnumber', 'permitno', 'permitnum', 'permitid', 'permit', 'recordid', 'casenumber', 'caseno'],
  address: ['address', 'siteaddress', 'location', 'propertyaddress', 'streetaddress', 'situsaddress'],
  city: ['city', 'municipality', 'town'],
  county: ['county', 'jurisdiction'],
  zip: ['zip', 'postalcode', 'zipcode', 'zip5'],
  subdivision: ['subdivision', 'subdiv', 'community', 'development', 'neighborhood'],
  issueDate: ['issuedate', 'permitdate', 'issueddate', 'dateissued', 'issue_date'],
  coDate: ['codate', 'coodate', 'certificateofoccupancydate', 'certofoccupancydate', 'coissueddate', 'finalcodate', 'cooissueddate'],
  ownerName: ['ownername', 'applicant', 'owner', 'propertyowner', 'builder', 'applicantname'],
  ownerMailingAddress: ['ownermailingaddress', 'mailingaddress', 'mailaddress', 'owneraddr'],
  ownerEmail: ['owneremail', 'email', 'applicantemail', 'contactemail'],
  ownerPhone: ['ownerphone', 'phone', 'applicantphone', 'contactphone', 'telephone'],
  jobValue: ['valuation', 'jobvalue', 'declaredvalue', 'constructionvalue', 'estimatedvalue', 'value', 'projectvalue', 'cost'],
  status: ['status', 'stage', 'permitstatus'],
};

const PRE_DRYWALL_STATUS_RE = /\b(foundation|framing|rough[- ]?in|pre[- ]?drywall)\b/i;

function normalizeHeaderKey(header) {
  return String(header || '')
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export function parseCsvText(text) {
  const input = String(text || '').replace(/^\uFEFF/, '');
  if (!input.trim()) return [];

  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (input[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  const records = [];
  for (let r = 1; r < rows.length; r += 1) {
    const cols = rows[r];
    if (cols.every((c) => !String(c || '').trim())) continue;
    const obj = {};
    for (let c = 0; c < headers.length; c += 1) {
      const h = headers[c];
      if (!h) continue;
      obj[h] = cols[c] !== undefined ? String(cols[c]).trim() : '';
    }
    records.push(obj);
  }
  return records;
}

function parseDateMs(raw) {
  if (!raw) return null;
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) return raw.getTime();
  const s = String(raw).trim();
  if (!s) return null;

  const ymd = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (ymd) {
    const ms = Date.UTC(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
    return Number.isNaN(ms) ? null : ms;
  }
  const mdy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (mdy) {
    const ms = Date.UTC(Number(mdy[3]), Number(mdy[1]) - 1, Number(mdy[2]));
    return Number.isNaN(ms) ? null : ms;
  }
  const parsed = Date.parse(s);
  return Number.isNaN(parsed) ? null : parsed;
}

function toIsoDate(raw) {
  const ms = parseDateMs(raw);
  if (ms === null) return '';
  return new Date(ms).toISOString().slice(0, 10);
}

function parseJobValue(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  const cleaned = String(raw || '').replace(/[^0-9.]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function mapRawRow(rawRow) {
  const normalized = {};
  for (const [k, v] of Object.entries(rawRow || {})) {
    normalized[normalizeHeaderKey(k)] = v;
  }

  const pick = (canonicalKey) => {
    const aliases = HEADER_ALIASES[canonicalKey] || [];
    for (const alias of aliases) {
      const val = normalized[alias];
      if (val !== undefined && String(val).trim() !== '') {
        return String(val).trim();
      }
    }
    return '';
  };

  return {
    recordId: pick('recordId'),
    address: pick('address'),
    city: pick('city'),
    county: pick('county'),
    zip: pick('zip'),
    subdivision: pick('subdivision'),
    issueDate: toIsoDate(pick('issueDate')),
    coDate: toIsoDate(pick('coDate')),
    ownerName: pick('ownerName'),
    ownerMailingAddress: pick('ownerMailingAddress'),
    ownerEmail: pick('ownerEmail').toLowerCase(),
    ownerPhone: pick('ownerPhone'),
    jobValue: parseJobValue(pick('jobValue')),
    status: pick('status'),
  };
}

export function classifyGoraStage(row, nowMs = Date.now()) {
  if (!row || typeof row !== 'object') return 'PIPELINE';

  const coRaw = row.coDate ?? row.co_date ?? row.coo_date ?? row.certificate_of_occupancy_date ?? '';
  const issueRaw = row.issueDate ?? row.issue_date ?? row.permit_date ?? row.issued_date ?? '';
  const statusRaw = String(row.status ?? row.stage ?? row.permit_status ?? '');

  const coMs = parseDateMs(coRaw);
  const issueMs = parseDateMs(issueRaw);

  if (coMs !== null) {
    const coDaysAgo = (nowMs - coMs) / MS_PER_DAY;
    if (coDaysAgo >= 270 && coDaysAgo <= 345) {
      return 'ELEVEN_MONTH_WARRANTY';
    }
  } else if (issueMs !== null) {
    const issueDaysAgo = (nowMs - issueMs) / MS_PER_DAY;
    if (issueDaysAgo >= 330 && issueDaysAgo <= 430) {
      return 'ELEVEN_MONTH_WARRANTY';
    }
  }

  if (PRE_DRYWALL_STATUS_RE.test(statusRaw)) {
    return 'PRE_DRYWALL';
  }

  if (issueMs !== null) {
    const issueDaysAgo = (nowMs - issueMs) / MS_PER_DAY;
    if (issueDaysAgo >= 0 && issueDaysAgo <= 90) {
      return 'PRE_DRYWALL';
    }
    if (issueDaysAgo >= 91 && issueDaysAgo <= 240) {
      return 'FINAL_NEW_CONSTRUCTION';
    }
  }

  return 'PIPELINE';
}

function readJsonArraySafe(filePath) {
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (Array.isArray(raw)) return raw;
    for (const k of ['leads', 'records', 'contacts', 'items', 'data']) {
      if (Array.isArray(raw?.[k])) return raw[k];
    }
    return [];
  } catch {
    return [];
  }
}

function buildMlsLookupMap(mlsRecords) {
  const map = new Map();
  for (const rec of mlsRecords) {
    if (!rec || typeof rec !== 'object') continue;
    const key = normalizeStreetKey(rec.address || rec.propertyName || '');
    if (!key) continue;
    const agentEmail = String(rec.buyerAgentEmail || rec.email || rec.ownerEmail || '').trim().toLowerCase();
    const agentName = String(rec.buyerAgentName || rec.name || rec.ownerName || '').trim();
    const agentPhone = String(rec.buyerAgentPhone || rec.phone || rec.ownerPhone || '').trim();
    const agentOffice = String(rec.buyerOfficeName || rec.brokerage || rec.office || '').trim();
    if (!agentEmail && !agentPhone && !agentName) continue;
    if (!map.has(key) || (!map.get(key).buyerAgentEmail && agentEmail)) {
      map.set(key, {
        buyerAgentName: agentName,
        buyerAgentEmail: agentEmail,
        buyerAgentPhone: agentPhone,
        buyerOfficeName: agentOffice,
      });
    }
  }
  return map;
}

function loadDefaultMlsRecords() {
  return [
    ...readJsonArraySafe(path.join(DATA_DIR, 'under-contract-realtors.json')),
    ...readJsonArraySafe(path.join(DATA_DIR, 'new-construction-leads.json')),
  ];
}

function inferCountyFromFilename(fileName) {
  const base = path.basename(fileName, path.extname(fileName)).toLowerCase();
  const known = [
    ['gwinnett', 'Gwinnett'],
    ['henry', 'Henry'],
    ['rockdale', 'Rockdale'],
    ['newton', 'Newton'],
    ['walton', 'Walton'],
    ['barrow', 'Barrow'],
    ['cherokee', 'Cherokee'],
    ['stonecrest', 'DeKalb'],
    ['southfulton', 'Fulton'],
    ['south-fulton', 'Fulton'],
    ['dekalb', 'DeKalb'],
    ['fulton', 'Fulton'],
    ['cobb', 'Cobb'],
    ['forsyth', 'Forsyth'],
  ];
  for (const [token, county] of known) {
    if (base.includes(token)) return county;
  }
  return '';
}

export function importGoraDirectory(inboxDir = DEFAULT_INBOX, options = {}) {
  const nowMs = options.nowMs ?? Date.now();
  const mlsRecords = options.mlsRecords ?? (options.skipLocalMls ? [] : loadDefaultMlsRecords());
  const mlsMap = buildMlsLookupMap(mlsRecords);

  if (!fs.existsSync(inboxDir)) {
    return {
      filesRead: 0,
      totalRows: 0,
      deduplicated: 0,
      mlsMatched: 0,
      byStage: {},
      byRing: {},
      leads: [],
    };
  }

  const csvFiles = fs.readdirSync(inboxDir)
    .filter((f) => f.toLowerCase().endsWith('.csv'))
    .sort();

  const deduped = new Map();
  let totalRows = 0;
  let mlsMatched = 0;

  for (const fileName of csvFiles) {
    const filePath = path.join(inboxDir, fileName);
    const text = fs.readFileSync(filePath, 'utf8');
    const rawRows = parseCsvText(text);
    const fallbackCounty = inferCountyFromFilename(fileName);

    for (const rawRow of rawRows) {
      totalRows += 1;
      const mapped = mapRawRow(rawRow);
      if (!mapped.county && fallbackCounty) mapped.county = fallbackCounty;
      if (!mapped.recordId && !mapped.address) continue;

      const streetKey = normalizeStreetKey(mapped.address);
      const mlsMatch = streetKey ? mlsMap.get(streetKey) : null;
      if (mlsMatch) mlsMatched += 1;

      const stage = classifyGoraStage(mapped, nowMs);
      const hasEmail = Boolean(mapped.ownerEmail || mlsMatch?.buyerAgentEmail);
      const hasPhone = Boolean(mapped.ownerPhone || mlsMatch?.buyerAgentPhone);
      const hasMailingAddress = Boolean(mapped.ownerMailingAddress);

      const scoring = scoreLithoniaRing({
        city: mapped.city,
        county: mapped.county,
        address: mapped.address,
        jobValue: mapped.jobValue,
        hasEmail,
        hasPhone,
        hasMailingAddress,
      });

      const lead = {
        ...mapped,
        sourceFile: fileName,
        stage,
        streetKey,
        buyerAgentName: mlsMatch?.buyerAgentName || '',
        buyerAgentEmail: mlsMatch?.buyerAgentEmail || '',
        buyerAgentPhone: mlsMatch?.buyerAgentPhone || '',
        buyerOfficeName: mlsMatch?.buyerOfficeName || '',
        distanceMiles: scoring.distanceMiles,
        lithoniaRing: scoring.ring,
        ring: scoring.ring,
        inRadius: scoring.inRadius,
        priorityScore: scoring.priorityScore,
      };

      const dedupeKey = mapped.recordId
        ? `id::${mapped.recordId.toLowerCase()}`
        : `addr::${streetKey || mapped.address.toLowerCase()}::${mapped.zip || mapped.county.toLowerCase()}`;

      const prev = deduped.get(dedupeKey);
      if (!prev || lead.priorityScore > prev.priorityScore) {
        deduped.set(dedupeKey, lead);
      }
    }
  }

  const leads = Array.from(deduped.values()).sort((a, b) => {
    if ((b.priorityScore || 0) !== (a.priorityScore || 0)) {
      return (b.priorityScore || 0) - (a.priorityScore || 0);
    }
    return String(a.address || '').localeCompare(String(b.address || ''));
  });

  const byStage = {};
  const byRing = {};
  for (const lead of leads) {
    byStage[lead.stage] = (byStage[lead.stage] || 0) + 1;
    const rk = lead.ring === null ? 'unknown' : `ring_${lead.ring}`;
    byRing[rk] = (byRing[rk] || 0) + 1;
  }

  return {
    filesRead: csvFiles.length,
    totalRows,
    deduplicated: leads.length,
    mlsMatched,
    byStage,
    byRing,
    leads,
  };
}

function parseInboxArg(argv) {
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--inbox' && argv[i + 1]) {
      return path.resolve(argv[i + 1]);
    }
    if (argv[i].startsWith('--inbox=')) {
      return path.resolve(argv[i].slice('--inbox='.length));
    }
  }
  return DEFAULT_INBOX;
}

function main() {
  const inboxDir = parseInboxArg(process.argv.slice(2));
  const result = importGoraDirectory(inboxDir);

  fs.mkdirSync(PRIVATE_DIR, { recursive: true });
  const payload = {
    generatedAt: new Date().toISOString(),
    inboxDir,
    ...result,
  };
  fs.writeFileSync(OUTPUT_JSON, JSON.stringify(payload, null, 2), 'utf8');

  console.log(`GORA import complete: ${result.filesRead} file(s), ${result.totalRows} row(s), ${result.deduplicated} unique lead(s), ${result.mlsMatched} MLS match(es)`);
  console.log(`Stages: ${JSON.stringify(result.byStage)}`);
  console.log(`Rings: ${JSON.stringify(result.byRing)}`);
  console.log(`Wrote: ${OUTPUT_JSON}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
