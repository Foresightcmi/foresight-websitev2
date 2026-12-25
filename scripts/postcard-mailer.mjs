#!/usr/bin/env node
/**
 * Foresight 11-month warranty postcard mailer (Lob print-and-mail API, plain fetch).
 *
 * Modes:
 *   (default) --dry-run  no API calls; writes a preview CSV (+ optional --preview-html=<dir>)
 *   --test               LOB_API_KEY_TEST, creates test postcards for 3 addresses (nothing mails)
 *   --live               LOB_API_KEY_LIVE AND env POSTCARD_LIVE_APPROVED=yes; real mail, billed
 *
 * Caps: POSTCARD_MAX_PER_RUN (default 200), POSTCARD_MONTHLY_CAP (default 200, live cards only).
 * Address verification: this script never calls Lob's /us_verifications endpoint.
 * API keys are read from env or .env.local and are never printed or logged.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { scoreLithoniaRing, normalizeStreetKey } from './lib/lithonia-radius-scoring.mjs';
import { withUtm } from './lib/campaign-links.mjs';
import { BUILDER_EXCLUSIONS } from './build-new-build-vip-agents.mjs';
import {
  POSTCARD_SIZE, POSTCARD_QR, buildFrontHtml, buildBackHtml, fillMergeVariables
} from './lib/postcard-design.mjs';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');

export const LOB_POSTCARDS_URL = 'https://api.lob.com/v1/postcards';
export const COST_PER_CARD = 0.909;
export const CAMPAIGN = 'eleven-month-test';
export const DEFAULT_PATHS = {
  csv: path.join(ROOT, 'data', 'private', 'mail-batches', 'ring1-ring2-postcard-drop.csv'),
  deeds: path.join(ROOT, 'data', 'eleven-month-deed-leads.json'),
  log: path.join(ROOT, 'data', 'private', 'postcard-mail-log.json'),
  suppress: path.join(ROOT, 'data', 'unsubscribed_contacts.json'),
  preview: path.join(ROOT, 'data', 'private', 'mail-batches', 'postcard-mailer-preview.csv'),
  proofs: path.join(ROOT, 'data', 'private', 'postcard-test-proofs.json'),
  envFile: path.join(ROOT, '.env.local')
};
export const FROM_ADDRESS = {
  name: 'Foresight Home Inspections, LLC',
  address_line1: '1816 S Deshon Rd',
  address_city: 'Lithonia',
  address_state: 'GA',
  address_zip: '30058',
  address_country: 'US'
};

// ---------- parsing helpers ----------
export function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQ = false;
  const s = String(text || '').replace(/^\uFEFF/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQ) {
      if (ch === '"' && s[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') inQ = false;
      else field += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((f) => f !== '')) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((f) => f !== '')) rows.push(row);
  const [header = [], ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}

export function loadEnvFile(file) {
  const out = {};
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch { return out; }
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  return out;
}

const titleCase = (s) => String(s || '').toLowerCase().replace(/\b([a-z])/g, (c) => c.toUpperCase());
export const slugify = (s) => String(s || '').toLowerCase().replace(/&/g, ' and ')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// ---------- owner-name screening ----------
const ENTITY_RX = /\b(llc|l\s?l\s?c|inc|incorporated|corp|corporation|co|company|ltd|lp|llp|plc|trust|trustees?|tr|estate|estates|homes|homebuilders?|builders?|building|construction|development|developers?|properties|property|holdings?|investments?|investors?|capital|partners|partnership|group|ventures?|enterprises?|realty|management|mortgage|bank|lending|association|hoa|fund|reit|residential|communities|sfr|borrower|opco|propco|church|ministries|homeowner|homeowners|resident|occupant|owner|unknown|atlanta|georgia|dekalb|gwinnett|rockdale)\b/i;

export function isIndividualOwner(name) {
  const raw = String(name || '').trim();
  if (!raw) return false;
  if (ENTITY_RX.test(raw)) return false;
  const squashed = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (BUILDER_EXCLUSIONS.some((term) => squashed.includes(String(term).toLowerCase().replace(/[^a-z0-9]/g, '')))) {
    return false;
  }
  if (/\d/.test(raw)) return false;
  const first = raw.split('&')[0].trim().split(/\s+/);
  return first.length >= 2;
}

/** Deed records use "LAST FIRST MIDDLE [& ...]". Returns { firstName, fullName }. */
export function parseOwnerName(name) {
  const primary = String(name || '').split('&')[0].trim().replace(/[.,]/g, ' ').split(/\s+/).filter(Boolean);
  if (primary.length < 2) return null;
  const last = primary[0];
  const given = primary.slice(1).find((t) => t.length > 1 && !/^(jr|sr|ii|iii|iv)$/i.test(t));
  // Two-letter tokens ("PITTS DA NEIL") are usually half of a split given name; skip rather than misname.
  if (!given || given.length < 3) return null;
  const firstName = titleCase(given);
  const fullName = `${firstName} ${titleCase(last)}`.slice(0, 40);
  return { firstName, fullName };
}

export function cleanSubdivision(v) {
  let s = String(v || '').split('/')[0].replace(/\s+area$/i, '').replace(/\s+/g, ' ').trim();
  if (s && s === s.toUpperCase()) s = titleCase(s);
  return s;
}

// ---------- address helpers ----------
export function addressKey(street, zip) {
  return `${normalizeStreetKey(street)}|${String(zip || '').slice(0, 5)}`;
}

export function isCompleteAddress({ street, city, zip }) {
  return /^\d+[a-z]?\s+[a-z0-9]/i.test(String(street || '').trim()) && /^\d{5}$/.test(String(zip || '').slice(0, 5)) && Boolean(String(city || '').trim());
}

function daysBetween(fromIso, toIso) {
  const a = Date.parse(`${fromIso}T00:00:00Z`);
  const b = Date.parse(`${String(toIso).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((b - a) / 86400000);
}

export function todayIso(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(now);
}

export function deadlineMonth(iso) {
  const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
}

export function buildQuoteUrl({ subSlug, zip }) {
  const base = `https://www.fhinspectionsatl.com/quote?service=11-month-warranty&sub=${encodeURIComponent(subSlug)}&zip=${encodeURIComponent(zip)}`;
  return withUtm(base, { source: 'postcard', medium: 'qr', campaign: CAMPAIGN });
}

export function idempotencyKey(addrKey, mode = 'live') {
  return crypto.createHash('sha256').update(`foresight-postcard|${CAMPAIGN}|${mode}|${addrKey}`).digest('hex').slice(0, 48);
}

// ---------- selection ----------
export function selectRecipients({
  rows = [], deeds = [], log = [], suppressed = [], today = todayIso(),
  maxPerRun = 200, monthlyCap = 200, minDays = 21, maxDays = 75
} = {}) {
  const deedByKey = new Map();
  for (const d of deeds) {
    if (!d || !d.address) continue;
    deedByKey.set(addressKey(d.address, d.postalCode), d);
  }
  const loggedLive = new Set(log.filter((e) => e && e.mode === 'live').map((e) => e.addressKey));
  const suppressedEmails = new Set();
  const suppressedStreets = new Set();
  for (const s of suppressed) {
    const v = String(typeof s === 'string' ? s : s?.email || s?.address || '').trim().toLowerCase();
    if (!v) continue;
    if (v.includes('@')) suppressedEmails.add(v); else suppressedStreets.add(normalizeStreetKey(v));
  }

  const skipped = {};
  const skip = (why) => { skipped[why] = (skipped[why] || 0) + 1; };
  const seen = new Set();
  const seenOwners = new Set();
  const eligible = [];

  for (const row of rows) {
    if (row.stage !== 'ELEVEN_MONTH_WARRANTY') { skip('stage'); continue; }
    const street = String(row.property_address || '').split(',')[0].trim();
    const zipMatch = String(row.zip || '').match(/\d{5}/) || String(row.property_address || '').match(/\b(\d{5})(?:-\d{4})?\s*$/);
    const zip = zipMatch ? (zipMatch[1] || zipMatch[0]) : '';
    const city = String(row.city || '').trim();
    if (!isCompleteAddress({ street, city, zip })) { skip('incomplete_address'); continue; }

    const ring = scoreLithoniaRing({ city, county: row.county, address: row.property_address });
    if (String(row.ring) !== '1' || ring.ring !== 1 || ring.distanceMiles === null || ring.distanceMiles > 20) {
      skip('not_ring1'); continue;
    }

    const key = addressKey(street, zip);
    const deed = deedByKey.get(key);
    const ownerRaw = row.owner_name || deed?.ownerName || '';
    if (!isIndividualOwner(ownerRaw)) { skip('not_individual_owner'); continue; }
    const owner = parseOwnerName(ownerRaw);
    if (!owner) { skip('unparseable_owner'); continue; }

    const deadline = deed?.warrantyExpirationDate || row.target_deadline || '';
    const days = deadline ? daysBetween(today, deadline) : null;
    if (days === null || days < minDays || days > maxDays) { skip('deadline_window'); continue; }

    if (seen.has(key)) { skip('duplicate_address'); continue; }
    const ownerKey = ownerRaw.toUpperCase().replace(/[^A-Z]/g, '');
    if (seenOwners.has(ownerKey)) { skip('duplicate_owner'); continue; }
    seen.add(key);
    seenOwners.add(ownerKey);
    if (loggedLive.has(key)) { skip('already_mailed'); continue; }
    const ownerEmail = String(deed?.ownerEmail || '').trim().toLowerCase();
    if ((ownerEmail && suppressedEmails.has(ownerEmail)) || suppressedStreets.has(normalizeStreetKey(street))) {
      skip('suppressed'); continue;
    }

    const subdivision = [row.subdivision, deed?.subdivision]
      .map(cleanSubdivision)
      .find((v) => v && !/^(n\/?a|none|null|unknown|tbd|other|-+)$/i.test(v)) || '';
    const subSlug = slugify(subdivision) || slugify(city);
    eligible.push({
      addressKey: key,
      ownerRaw,
      firstName: owner.firstName,
      fullName: owner.fullName,
      street,
      city: titleCase(city),
      state: 'GA',
      zip,
      subdivision: subdivision || titleCase(city),
      subSlug,
      deadline: String(deadline).slice(0, 10),
      daysUntilDeadline: days,
      distanceMiles: ring.distanceMiles,
      quoteUrl: buildQuoteUrl({ subSlug, zip })
    });
  }

  eligible.sort((a, b) => a.daysUntilDeadline - b.daysUntilDeadline || a.distanceMiles - b.distanceMiles || a.addressKey.localeCompare(b.addressKey));
  const month = today.slice(0, 7);
  const monthlyUsed = log.filter((e) => e && e.mode === 'live' && String(e.sentAt || '').slice(0, 7) === month).length;
  const limit = Math.max(0, Math.min(maxPerRun, monthlyCap - monthlyUsed));
  return { eligible, selected: eligible.slice(0, limit), skipped, monthlyUsed, limit };
}

// ---------- Lob payload + API ----------
export function buildMergeVariables(rec) {
  return {
    first_name: rec.firstName,
    subdivision: rec.subdivision,
    deadline_month: deadlineMonth(rec.deadline),
    short_url: 'fhinspectionsatl.com/quote'
  };
}

export function buildPostcardPayload(rec) {
  return {
    description: `Foresight 11-month ${rec.subSlug}`.slice(0, 255),
    to: {
      name: rec.fullName,
      address_line1: rec.street,
      address_city: rec.city,
      address_state: rec.state,
      address_zip: rec.zip,
      address_country: 'US'
    },
    from: FROM_ADDRESS,
    size: POSTCARD_SIZE,
    use_type: 'marketing',
    mail_type: 'usps_first_class',
    front: buildFrontHtml(),
    back: buildBackHtml(),
    merge_variables: buildMergeVariables(rec),
    qr_code: { ...POSTCARD_QR, redirect_url: rec.quoteUrl },
    metadata: { campaign: CAMPAIGN, sub: rec.subSlug.slice(0, 100), zip: rec.zip }
  };
}

export async function createLobPostcard({ payload, apiKey, idemKey, fetchImpl = globalThis.fetch }) {
  const res = await fetchImpl(LOB_POSTCARDS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${apiKey}:`).toString('base64')}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': idemKey
    },
    body: JSON.stringify(payload)
  });
  let body = null;
  try { body = await res.json(); } catch { body = null; }
  if (!res.ok) {
    const msg = body?.error?.message || `HTTP ${res.status}`;
    const err = new Error(`Lob ${res.status}: ${msg}`);
    err.status = res.status;
    throw err;
  }
  return body;
}

function writeJsonAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`);
  fs.renameSync(tmp, file);
}

const csvCell = (v) => {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function writePreviewCsv(file, recs) {
  const cols = ['addressKey', 'fullName', 'firstName', 'street', 'city', 'state', 'zip', 'subdivision', 'deadline', 'daysUntilDeadline', 'distanceMiles', 'quoteUrl'];
  const lines = [cols.join(','), ...recs.map((r) => cols.map((c) => csvCell(r[c])).join(','))];
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${lines.join('\n')}\n`);
}

// ---------- orchestration ----------
export function parseArgs(argv = []) {
  const opts = { mode: 'dry-run', previewHtmlDir: null };
  for (const a of argv) {
    if (a === '--live') opts.mode = 'live';
    else if (a === '--test') opts.mode = 'test';
    else if (a === '--dry-run') opts.mode = 'dry-run';
    else if (a.startsWith('--preview-html=')) opts.previewHtmlDir = a.slice('--preview-html='.length);
  }
  return opts;
}

const intEnv = (v, d) => {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) && n >= 0 ? n : d;
};

export async function runMailer({
  mode = 'dry-run', env = process.env, paths = DEFAULT_PATHS, fetchImpl = globalThis.fetch,
  today = todayIso(), now = () => new Date(), logger = console, previewHtmlDir = null, testCount = 3
} = {}) {
  const p = { ...DEFAULT_PATHS, ...paths };
  const fileEnv = p.envFile ? loadEnvFile(p.envFile) : {};
  const cfg = { ...fileEnv, ...env };
  const maxPerRun = intEnv(cfg.POSTCARD_MAX_PER_RUN, 200);
  const monthlyCap = intEnv(cfg.POSTCARD_MONTHLY_CAP, 200);

  const rows = parseCsv(fs.readFileSync(p.csv, 'utf8'));
  const deeds = readJson(p.deeds, []);
  const log = readJson(p.log, []);
  const suppressed = readJson(p.suppress, []);
  const sel = selectRecipients({
    rows, deeds: Array.isArray(deeds) ? deeds : [], log: Array.isArray(log) ? log : [],
    suppressed: Array.isArray(suppressed) ? suppressed : [], today, maxPerRun, monthlyCap
  });
  const liveCount = sel.selected.length;
  const estCost = Math.round(liveCount * COST_PER_CARD * 100) / 100;
  logger.log(`[postcard] mode=${mode} today=${today} eligible=${sel.eligible.length} selected=${liveCount} (max/run ${maxPerRun}, monthly cap ${monthlyCap}, used this month ${sel.monthlyUsed})`);
  logger.log(`[postcard] skipped: ${JSON.stringify(sel.skipped)}`);
  logger.log(`[postcard] estimated live cost: ${liveCount} x $${COST_PER_CARD} = $${estCost.toFixed(2)}`);

  const result = { mode, eligible: sel.eligible.length, selected: liveCount, estCost, skipped: sel.skipped, sent: [], failed: [] };

  if (mode === 'dry-run') {
    writePreviewCsv(p.preview, sel.selected);
    logger.log(`[postcard] dry run: no API calls. Preview CSV: ${p.preview}`);
    if (previewHtmlDir && sel.selected[0]) {
      fs.mkdirSync(previewHtmlDir, { recursive: true });
      const vars = buildMergeVariables(sel.selected[0]);
      fs.writeFileSync(path.join(previewHtmlDir, 'front.html'), fillMergeVariables(buildFrontHtml(), vars));
      fs.writeFileSync(path.join(previewHtmlDir, 'back.html'), fillMergeVariables(buildBackHtml({ qrPlaceholder: true }), vars));
      logger.log(`[postcard] preview HTML written to ${previewHtmlDir}`);
    }
    result.previewCsv = p.preview;
    return result;
  }

  let apiKey;
  let batch;
  if (mode === 'test') {
    apiKey = cfg.LOB_API_KEY_TEST;
    if (!apiKey || !String(apiKey).startsWith('test_')) throw new Error('LOB_API_KEY_TEST missing or not a test_ key; refusing.');
    batch = sel.eligible.slice(0, testCount);
  } else if (mode === 'live') {
    apiKey = cfg.LOB_API_KEY_LIVE;
    if (!apiKey || !String(apiKey).startsWith('live_')) throw new Error('LOB_API_KEY_LIVE missing or not a live_ key; refusing live send.');
    if (String(env.POSTCARD_LIVE_APPROVED || '').trim() !== 'yes') throw new Error('POSTCARD_LIVE_APPROVED=yes not set in the process environment; refusing live send.');
    batch = sel.selected;
    logger.log(`[postcard] LIVE: about to mail ${batch.length} cards, estimated $${estCost.toFixed(2)}`);
  } else {
    throw new Error(`Unknown mode ${mode}`);
  }

  const logEntries = Array.isArray(log) ? [...log] : [];
  const proofs = [];
  let consecutiveFails = 0;
  for (const rec of batch) {
    const idemKey = idempotencyKey(rec.addressKey, mode);
    try {
      const card = await createLobPostcard({ payload: buildPostcardPayload(rec), apiKey, idemKey, fetchImpl });
      consecutiveFails = 0;
      const entry = {
        id: `pc_${mode}_${idemKey.slice(0, 16)}`,
        addressKey: rec.addressKey,
        lobId: card?.id || null,
        expectedDeliveryDate: card?.expected_delivery_date || null,
        mode,
        costEstimate: mode === 'live' ? COST_PER_CARD : 0,
        sentAt: now().toISOString(),
        campaign: CAMPAIGN,
        subdivision: rec.subSlug,
        deadline: rec.deadline
      };
      logEntries.push(entry);
      writeJsonAtomic(p.log, logEntries);
      result.sent.push(entry);
      if (mode === 'test') {
        proofs.push({ lobId: card?.id, addressKey: rec.addressKey, url: card?.url || null, thumbnails: card?.thumbnails || [] });
      }
      logger.log(`[postcard] ${mode} ok ${rec.addressKey} -> ${entry.lobId} (eta ${entry.expectedDeliveryDate})`);
    } catch (err) {
      consecutiveFails += 1;
      result.failed.push({ addressKey: rec.addressKey, status: err.status || null, error: err.message });
      logger.log(`[postcard] ${mode} FAILED ${rec.addressKey}: ${err.message}`);
      if (err.status === 401 || err.status === 403 || err.status === 402 || consecutiveFails >= 3) {
        logger.log('[postcard] stopping run (auth/billing error or 3 failures in a row).');
        break;
      }
    }
  }
  if (mode === 'test') {
    writeJsonAtomic(p.proofs, { createdAt: now().toISOString(), proofs });
    result.proofs = proofs;
  }
  logger.log(`[postcard] ${mode} done: sent=${result.sent.length} failed=${result.failed.length}`);
  return result;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const opts = parseArgs(process.argv.slice(2));
  runMailer(opts).then((r) => {
    process.exitCode = r.failed.length && !r.sent.length ? 1 : 0;
  }).catch((err) => {
    console.error(`[postcard] ${err.message}`);
    process.exitCode = 2;
  });
}
