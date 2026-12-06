#!/usr/bin/env node
/**
 * Residential-First County Records & Public GIS Outreach Harvester
 * Foresight Home Inspections (https://www.fhinspectionsatl.com)
 * 100% live HTTP 200 public records (ArcGIS REST + MLS feeds), DNS MX verified, zero synthetic rows.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  normEmail,
  cleanContactName,
  isSuppressedContact,
  loadOutreachGuardContext,
  verifyDomainsMx
} from './lib/county-outreach-guard.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const QUEUE_FILE = path.join(ROOT_DIR, 'data', 'county-records-outreach-queue.json');
const STATE_FILE = path.join(ROOT_DIR, 'data', 'county-records-outreach-state.json');

const DEKALB_TAX_URL = 'https://dcgis.dekalbcountyga.gov/mapping/rest/services/TaxParcels/FeatureServer/0/query';
const DEKALB_PERMIT_URL = 'https://dcgis.dekalbcountyga.gov/mapping/rest/services/Building_Permit_Applications/FeatureServer/0/query';
const CHEROKEE_INV_URL = 'https://gis.cherokeecountyga.gov/arcgis/rest/services/Investment_Properties_2025/MapServer/0/query';
const FORSYTH_TAX_URL = 'https://geo.forsythco.com/gis/rest/services/Public/Tax_Parcel/FeatureServer/0/query';
const CLAYTON_LIC_URL = 'https://gis.claytoncountyga.gov/server/rest/services/CommunityDevelopment/currentexpiredlicenses/MapServer/0/query';
const JC_BIZ_URL = 'https://services1.arcgis.com/bqfNVPUK3HOnCFmA/arcgis/rest/services/BusinessDirectory_CommercialBusinesses/FeatureServer/0/query';
const ALPHA_BIZ_URL = 'https://alphagis.alpharetta.ga.us/maps/rest/services/OpenData/OpenData_BusinessLicenses/FeatureServer/0/query';
const HUD_INSURED_URL = 'https://services.arcgis.com/VTyQ9soqVukalItT/arcgis/rest/services/HUD_Insured_Multifamily_Properties/FeatureServer/0/query';
const HUD_ASSISTED_URL = 'https://services.arcgis.com/VTyQ9soqVukalItT/arcgis/rest/services/MULTIFAMILY_PROPERTIES_ASSISTED/FeatureServer/0/query';

const METRO_COUNTIES = new Set([
  'fulton', 'dekalb', 'gwinnett', 'cobb', 'clayton', 'cherokee', 'forsyth',
  'henry', 'fayette', 'coweta', 'douglas', 'paulding', 'rockdale', 'newton',
  'walton', 'barrow', 'hall', 'dawson', 'bartow', 'jackson', 'carroll', 'spalding'
]);

const ORG_WORD_RE = /\b(llc|l\.l\.c|inc|corp|ltd|lp|llp|company|co\.|group|realty|properties|property|apartments|apts|housing|management|mgmt|trust|church|center|clinic|dental|medical|salon|spa|store|market|holdings|partners|ventures|associates|enterprise|enterprises|services|solutions|studio|academy|school|restaurant|cafe|bar|grill|auto|motors|financial|mortgage|lending|title|law|firm|office|plaza|village|estates|homes|investments|capital|development|fund)\b/i;

function getEasternDateStr() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
}

function sanitizeText(raw) {
  return String(raw ?? '').replace(/[\*—–]/g, ' ').replace(/\s+/g, ' ').trim();
}

function toTitleCase(raw) {
  const s = sanitizeText(raw);
  if (!s) return '';
  if (s !== s.toUpperCase() && s !== s.toLowerCase()) return s;
  return s.toLowerCase().replace(/\b([a-z])/g, (_, ch) => ch.toUpperCase())
    .replace(/\b(Llc|Llp|Lp|Pc|Pa|Ga|Ne|Nw|Se|Sw|Hwy|Ste|Apt|Dr|Rd|St|Ln|Ct|Cir|Pkwy|Blvd|Trl|Pl)\b/g, (m) => {
      const up = m.toUpperCase();
      return ['LLC', 'LLP', 'LP', 'PC', 'PA', 'GA', 'NE', 'NW', 'SE', 'SW'].includes(up) ? up : m;
    });
}

function extractFirstName(fullName) {
  const cleaned = cleanContactName(sanitizeText(fullName))
    .replace(/^(?:(?:mr|mrs|ms|miss|dr|rev|prof|sir|homeowner|pastor)\.?\s+|(?:regional\s+vice\s+president|vice\s+president|project\s+manager|project\s+developer(?:\s+[ivx]+)?|legal\s+assistant|property\s+manager|general\s+manager)\s+)+/i, '')
    .trim();
  if (!cleaned || ORG_WORD_RE.test(cleaned) || /\d/.test(cleaned)) return '';
  const token = cleaned.split(/\s+/)[0].replace(/[^A-Za-z'-]/g, '');
  if (token.length < 2 || token.length > 20) return '';
  if (/^(?:the|mr|mrs|ms|dr|rev|md|team|group|office|admin|info|sales|listings|owner|homeowner|agent|manager|regional|project|legal|vice|president|director|assistant|property|none|na)$/i.test(token)) return '';
  if (/^[A-Z]{2}$/.test(cleaned.split(/\s+/)[0]) && token.length === 2) return token.toUpperCase();
  return token[0].toUpperCase() + token.slice(1).toLowerCase();
}

function cleanStreetAddress(raw) {
  let s = sanitizeText(raw).replace(/,\s*(GA|Georgia)\b.*$/i, '').replace(/\s+#\s*$/, '').trim();
  s = s.replace(/,\s*(Atlanta|Decatur|Tucker|Lithonia|Stone Mountain|Jonesboro|Riverdale|Morrow|Forest Park|Johns Creek|Alpharetta|Canton|Woodstock|Cumming|Marietta|Suwanee|Lawrenceville|DeKalb County).*$/i, '').trim();
  return toTitleCase(s);
}

function parseArgs(argv) {
  const extraQueueFiles = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--extra-queue' && argv[i + 1]) extraQueueFiles.push(argv[++i]);
  }
  return { extraQueueFiles };
}

async function mapWithConcurrency(items, concurrency, fn) {
  const out = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const idx = cursor++;
      out[idx] = await fn(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, items.length)) }, () => worker()));
  return out;
}

async function fetchJson(url, timeoutMs = 15000) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs)
    });
    if (res.status !== 200) return { ok: false, status: res.status, data: null, url };
    const data = await res.json();
    if (data && data.error) return { ok: false, status: res.status, data: null, url };
    return { ok: true, status: 200, data, url };
  } catch {
    return { ok: false, status: 0, data: null, url };
  }
}

async function queryArcGisAll(baseUrl, paramsObj, maxRecords = 2000, pageSize = 1000) {
  const features = [];
  let offset = 0;
  let lastUrl = '';
  while (features.length < maxRecords) {
    const batchSize = Math.min(pageSize, maxRecords - features.length);
    const params = new URLSearchParams({
      returnGeometry: 'false',
      f: 'json',
      resultRecordCount: String(batchSize),
      resultOffset: String(offset),
      ...paramsObj
    });
    const url = `${baseUrl}?${params.toString()}`;
    lastUrl = url;
    const res = await fetchJson(url, 18000);
    if (!res.ok || !Array.isArray(res.data?.features)) break;
    const batch = res.data.features;
    features.push(...batch);
    if (batch.length < batchSize && !res.data.exceededTransferLimit) break;
    offset += batch.length;
    if (batch.length === 0) break;
  }
  return { features, sourceUrl: lastUrl };
}

function loadMasterRealtorLookup(guardCtx) {
  const byPhone = new Map();
  const byName = new Map();
  const candidates = [
    path.resolve(ROOT_DIR, '..', 'email-campaign-engine', 'master_realtor_database.json'),
    path.resolve(ROOT_DIR, '..', '..', 'email-campaign-engine', 'master_realtor_database.json')
  ];
  const dbPath = candidates.find((p) => fs.existsSync(p));
  if (!dbPath) return { byPhone, byName };
  try {
    const raw = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    const contacts = Object.values(raw.contacts || {});
    const phoneCounts = new Map();
    const nameCounts = new Map();
    for (const c of contacts) {
      const p = String(c.phone || '').replace(/\D/g, '').slice(-10);
      if (p.length === 10) phoneCounts.set(p, (phoneCounts.get(p) || 0) + 1);
      const n = sanitizeText(c.name).toLowerCase();
      if (n.length > 5) nameCounts.set(n, (nameCounts.get(n) || 0) + 1);
    }
    for (const c of contacts) {
      if (c.unsubscribed || c.quarantined || c.excluded) continue;
      const em = normEmail(c.email);
      if (isSuppressedContact({ email: em, name: c.name, org: c.brokerage, phone: c.phone }, guardCtx.suppressedEmails, guardCtx.suppressedPhones)) continue;
      const p = String(c.phone || '').replace(/\D/g, '').slice(-10);
      const n = sanitizeText(c.name).toLowerCase();
      if (p.length === 10 && (phoneCounts.get(p) || 0) <= 2 && !byPhone.has(p)) byPhone.set(p, { email: em, phone: p });
      if (n.length > 5 && (nameCounts.get(n) || 0) === 1 && !byName.has(n)) byName.set(n, { email: em, phone: p });
    }
  } catch {}
  return { byPhone, byName };
}

function createCandidateCollector(guardCtx, retrievedOn, nowMs) {
  const seenEmails = new Set();
  const dropped = { suppressed: 0, owned: 0, cooldown: 0, pr: 0, dup: 0 };

  function tryAccept(raw) {
    const email = normEmail(raw.email);
    if (!email) return null;
    if (seenEmails.has(email)) { dropped.dup++; return null; }
    if (isSuppressedContact({
      email,
      name: raw.full_name || raw.first_name || '',
      org: raw.company || '',
      phone: raw.phone || '',
      skipTradeFilter: Boolean(raw.skipTradeFilter)
    }, guardCtx.suppressedEmails, guardCtx.suppressedPhones)) {
      dropped.suppressed++;
      return null;
    }
    if (guardCtx.ownedByOtherQueues.has(email)) { dropped.owned++; return null; }
    if (guardCtx.prSent.has(email)) { dropped.pr++; return null; }
    const lastTs = guardCtx.lastSentMap.get(email) || 0;
    if (lastTs > 0 && (nowMs - lastTs) < guardCtx.cooldownMs) { dropped.cooldown++; return null; }

    seenEmails.add(email);
    const fullName = cleanContactName(sanitizeText(raw.full_name || ''));
    const firstName = extractFirstName(raw.first_name) || extractFirstName(fullName);
    return {
      email,
      first_name: firstName,
      full_name: fullName,
      company: sanitizeText(raw.company || ''),
      role: raw.role || 'realtor',
      is_realtor: raw.is_realtor === true,
      segment: raw.segment,
      priority: raw.priority,
      county: sanitizeText(raw.county || ''),
      city: toTitleCase(raw.city || ''),
      address: cleanStreetAddress(raw.address || ''),
      year_built: raw.year_built ?? null,
      list_price: raw.list_price ?? null,
      mls_feed: sanitizeText(raw.mls_feed || ''),
      permit_id: sanitizeText(raw.permit_id || ''),
      permit_type: sanitizeText(raw.permit_type || ''),
      work_type: sanitizeText(raw.work_type || ''),
      occupancy_type: sanitizeText(raw.occupancy_type || ''),
      business_type: sanitizeText(raw.business_type || ''),
      units: raw.units ?? null,
      reac_score: raw.reac_score ?? null,
      parcel_context: sanitizeText(raw.parcel_context || ''),
      phone: sanitizeText(raw.phone || ''),
      source_name: sanitizeText(raw.source_name || ''),
      source_url: String(raw.source_url || '').trim(),
      retrieved_on: retrievedOn,
      dns_mx_ok: false
    };
  }
  return { tryAccept, dropped, seenEmails };
}

function parseAddressParts(addr) {
  const clean = sanitizeText(addr).toUpperCase().replace(/[^A-Z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const m = clean.match(/^(\d+)\s+(.+)$/);
  if (!m) return null;
  const num = Number(m[1]);
  if (!Number.isFinite(num) || num <= 0) return null;
  const tokens = m[2].split(' ').filter(Boolean);
  const dirs = new Set(['N', 'S', 'E', 'W', 'NE', 'NW', 'SE', 'SW', 'NORTH', 'SOUTH', 'EAST', 'WEST']);
  const root = (tokens.length > 1 && dirs.has(tokens[0])) ? tokens[1] : tokens[0];
  return { num, root: root || '', clean };
}

async function fetchMlsActiveForCities(cities, feeds = ['FMLS', 'GeorgiaMLS'], offsets = [0]) {
  const jobs = [];
  for (const city of cities) {
    for (const feed of feeds) {
      for (const from of offsets) {
        jobs.push({
          city,
          feed,
          url: `https://mls.virtusmart.com/api/search/p?From=${from}&Size=100&StandardStatus=Active&feed=${feed}&City=${encodeURIComponent(city)}`
        });
      }
    }
  }
  const pages = await mapWithConcurrency(jobs, 10, async (job) => {
    const res = await fetchJson(job.url, 12000);
    if (!res.ok || !Array.isArray(res.data)) return [];
    return res.data.map((row) => ({ src: row?._source || {}, feed: job.feed, url: job.url }));
  });
  return pages.flat();
}

function resolveMlsAgent(src, masterLookup) {
  const name = sanitizeText(src.ListAgentFullName || src.ShowingContactName || '');
  const first = sanitizeText(src.ListAgentFirstName || '');
  const phone = String(
    src.ListAgentDirectPhone || src.ListAgentMobilePhone || src.ShowingContactPhone || ''
  ).replace(/\D/g, '').slice(-10);
  let email = normEmail(src.ListAgentEmail || '');
  if (!email.includes('@')) {
    const normName = name.toLowerCase();
    const match = (phone.length === 10 && masterLookup.byPhone.get(phone))
      || (normName.length > 5 && masterLookup.byName.get(normName));
    if (match?.email) email = match.email;
  }
  const office = sanitizeText(src.ListOfficeName || '');
  return { name, first, email, phone, office };
}

function isResidentialSaleListing(src) {
  const status = String(src.StandardStatus || src.MlsStatus || '');
  if (!/active/i.test(status) || /closed|sold|expired|withdrawn|canceled/i.test(status)) return false;
  const state = String(src.StateOrProvince || '').toUpperCase().trim();
  if (state && state !== 'GA') return false;
  const propType = `${src.PropertyType || ''} ${src.PropertySubType || ''}`;
  if (/land|lot|lease|rental|commercial|farm|business|income|multi/i.test(propType)) return false;
  const price = Number(src.ListPrice || 0);
  if (price < 75000) return false;
  const addr = sanitizeText(src.UnparsedAddress || '');
  if (!/^\d+\s+[A-Za-z]/.test(addr) || /^0\s+/.test(addr)) return false;
  return true;
}

async function batchVerifyDeKalbUnincorporated(listings) {
  const parsedList = listings.map((item) => ({ item, parts: parseAddressParts(item.src.UnparsedAddress) }))
    .filter((x) => x.parts && x.parts.root.length >= 2);
  const uniqueNums = [...new Set(parsedList.map((x) => x.parts.num))];
  const parcelByNum = new Map();
  const batches = [];
  for (let i = 0; i < uniqueNums.length; i += 35) batches.push(uniqueNums.slice(i, i + 35));

  await mapWithConcurrency(batches, 5, async (nums) => {
    const where = `CVTTXCD = '04' AND ADDRESS_NUMBER IN (${nums.join(',')})`;
    const { features } = await queryArcGisAll(DEKALB_TAX_URL, {
      where,
      outFields: 'PARCELID,CVTTXCD,CVTTXDSCRP,ADDRESS_NUMBER,FULL_STREET_NAME,SITEADDRESS,CITY'
    }, 1000, 1000);
    for (const f of features) {
      const a = f.attributes || {};
      if (String(a.CVTTXCD || '').trim() !== '04') continue;
      const n = Number(a.ADDRESS_NUMBER);
      if (!parcelByNum.has(n)) parcelByNum.set(n, []);
      parcelByNum.get(n).push(a);
    }
  });

  const verified = [];
  for (const { item, parts } of parsedList) {
    const candidates = parcelByNum.get(parts.num) || [];
    const hit = candidates.find((p) => {
      const st = `${p.FULL_STREET_NAME || ''} ${p.SITEADDRESS || ''}`.toUpperCase();
      return st.includes(parts.root);
    });
    if (hit) verified.push({ ...item, parcel: hit });
  }
  return verified;
}

async function harvestUnincorporatedDeKalbLowFlow(collector, masterLookup) {
  const cities = [
    'Decatur', 'Tucker', 'Stone Mountain', 'Lithonia', 'Ellenwood',
    'Conley', 'Scottdale', 'Clarkston', 'Avondale Estates', 'Atlanta'
  ];
  const rawRows = await fetchMlsActiveForCities(cities, ['FMLS', 'GeorgiaMLS'], [0, 100]);
  const pre1993DeKalb = rawRows.filter(({ src }) => {
    if (!isResidentialSaleListing(src)) return false;
    if (!/dekalb/i.test(String(src.CountyOrParish || ''))) return false;
    const yr = Number(src.YearBuilt || 0);
    return yr > 0 && yr < 1993;
  });

  const verified = await batchVerifyDeKalbUnincorporated(pre1993DeKalb);
  const out = [];
  for (const { src, feed, parcel } of verified) {
    const agent = resolveMlsAgent(src, masterLookup);
    if (!agent.email) continue;
    const parcelId = sanitizeText(parcel.PARCELID || '');
    const taxVerifyUrl = `${DEKALB_TAX_URL}?where=${encodeURIComponent(`CVTTXCD='04' AND ADDRESS_NUMBER=${parcel.ADDRESS_NUMBER}`)}&outFields=PARCELID,CVTTXCD,SITEADDRESS&returnGeometry=false&f=json`;
    const rec = collector.tryAccept({
      email: agent.email,
      first_name: agent.first,
      full_name: agent.name,
      company: agent.office,
      role: 'realtor',
      is_realtor: true,
      segment: 'res_unincorporated_dekalb_lowflow',
      priority: 1,
      county: 'DeKalb County',
      city: src.City || parcel.CITY || 'Decatur',
      address: src.UnparsedAddress,
      year_built: Number(src.YearBuilt),
      list_price: Number(src.ListPrice || 0) || null,
      mls_feed: feed,
      parcel_context: `Unincorporated DeKalb (CVTTXCD=04, Parcel ${parcelId || 'verified'}, Built ${src.YearBuilt})`,
      phone: agent.phone,
      source_name: `${feed} + DeKalb TaxParcels (CVTTXCD=04)`,
      source_url: taxVerifyUrl
    });
    if (rec) out.push(rec);
  }
  return out;
}

async function harvestDeKalbHomeownerProjects(collector) {
  const where = [
    "primaryContactType='1'",
    "OccupancyTypeDescription IN ('Single Family Detached','Townhouse','Condominium')",
    "WorkTypeDescription IN ('Additions to Existing Structures','Alteration to Existing Structure','Repairs to Existing Structure','Swimming Pool Permit')",
    "applicationDateTime >= DATE '2025-01-01'",
    'primaryContactEMailAddress IS NOT NULL'
  ].join(' AND ');

  const { features } = await queryArcGisAll(DEKALB_PERMIT_URL, {
    where,
    outFields: 'OBJECTID,applicationNumber,applicationName,WorkTypeDescription,OccupancyTypeDescription,primaryContactType,primaryContactName,primaryContactEMailAddress,primaryContactPhone,locationLine1,District,applicationDateTime,declaredValuation',
    orderByFields: 'applicationDateTime DESC'
  }, 500, 500);

  const out = [];
  for (const f of features) {
    const a = f.attributes || {};
    const em = normEmail(a.primaryContactEMailAddress);
    if (!em || GENERIC_NON_TARGET_EMAIL_RE.test(em)) continue;
    const addr = sanitizeText(a.locationLine1 || '');
    if (!/^\d+\s+[A-Za-z]/.test(addr)) continue;
    const workType = sanitizeText(a.WorkTypeDescription || '');
    const permitType = workType.replace(/\s+Permit$/i, '').trim() || 'Residential Project';
    const permitId = `DKB-${a.applicationNumber || a.OBJECTID}`;
    const permitUrl = `${DEKALB_PERMIT_URL}?where=OBJECTID%3D${encodeURIComponent(a.OBJECTID)}&outFields=applicationNumber,WorkTypeDescription,locationLine1&returnGeometry=false&f=json`;
    const rec = collector.tryAccept({
      email: a.primaryContactEMailAddress,
      full_name: a.primaryContactName || '',
      company: '',
      role: 'homeowner',
      is_realtor: false,
      segment: 'res_dekalb_homeowner_projects',
      priority: 1,
      county: 'DeKalb County',
      city: 'DeKalb County',
      address: addr,
      permit_id: permitId,
      permit_type: permitType,
      work_type: workType,
      occupancy_type: sanitizeText(a.OccupancyTypeDescription || ''),
      phone: sanitizeText(a.primaryContactPhone || ''),
      source_name: 'DeKalb Building Permit Applications (Owner-Submitted)',
      source_url: permitUrl
    });
    if (rec) out.push(rec);
  }
  return out;
}

async function loadCherokeeInvestorIndex() {
  const { features, sourceUrl } = await queryArcGisAll(CHEROKEE_INV_URL, {
    where: "Over10_Owned='Yes' OR Build_to_Rent='Yes'",
    outFields: 'PARCEL_NO,PARCEL_NO2,LASTNAME,Business_Name,Over10_Owned,Number_of_Homes_Owned,Type_of_Company,Build_to_Rent,Tax_District'
  }, 4600, 1000);
  const byParcel = new Map();
  const entityCounts = new Map();
  for (const f of features) {
    const a = f.attributes || {};
    const p1 = sanitizeText(a.PARCEL_NO || '').replace(/\s+/g, '').toUpperCase();
    const p2 = sanitizeText(a.PARCEL_NO2 || '').replace(/\s+/g, '').toUpperCase();
    const info = {
      businessName: sanitizeText(a.Business_Name || a.LASTNAME || ''),
      homesOwned: Number(a.Number_of_Homes_Owned || 0) || null,
      buildToRent: sanitizeText(a.Build_to_Rent || ''),
      companyType: sanitizeText(a.Type_of_Company || ''),
      taxDistrict: sanitizeText(a.Tax_District || '')
    };
    if (p1) byParcel.set(p1, info);
    if (p2) byParcel.set(p2, info);
    if (info.businessName) {
      entityCounts.set(info.businessName, (entityCounts.get(info.businessName) || 0) + 1);
    }
  }
  return { byParcel, totalParcels: features.length, topEntities: entityCounts.size, sourceUrl };
}

async function batchLookupForsythParcels(forsythRows) {
  const map = new Map();
  const uniqueAddrs = [...new Set(
    forsythRows.map((r) => sanitizeText(r.src.UnparsedAddress || '').toUpperCase().replace(/'/g, "''"))
      .filter((a) => /^\d+\s+[A-Z]/.test(a))
  )];
  const batches = [];
  for (let i = 0; i < uniqueAddrs.length; i += 20) batches.push(uniqueAddrs.slice(i, i + 20));
  await mapWithConcurrency(batches, 4, async (addrs) => {
    const where = addrs.map((a) => `UPPER(SITEADDRESS) LIKE '${a.split(' ').slice(0, 2).join(' ')}%'`).join(' OR ');
    const { features } = await queryArcGisAll(FORSYTH_TAX_URL, {
      where,
      outFields: 'PARCELID,SITEADDRESS,USEDSCRP,CNVYNAME,RESYRBLT'
    }, 300, 300);
    for (const f of features) {
      const a = f.attributes || {};
      const parts = parseAddressParts(a.SITEADDRESS || '');
      if (parts) map.set(`${parts.num}:${parts.root}`, a);
    }
  });
  return map;
}

async function harvestCherokeeAndMetroHomes(collector, masterLookup) {
  const cities = [
    'Canton', 'Woodstock', 'Holly Springs', 'Acworth', 'Lawrenceville', 'Suwanee',
    'Buford', 'Snellville', 'Marietta', 'Kennesaw', 'Cumming', 'Peachtree City',
    'Fayetteville', 'McDonough', 'Stockbridge', 'Newnan', 'Conyers', 'Covington', 'Loganville'
  ];
  const [cherokeeIdx, rawRows] = await Promise.all([
    loadCherokeeInvestorIndex(),
    fetchMlsActiveForCities(cities, ['FMLS', 'GeorgiaMLS'], [0])
  ]);
  const resRows = rawRows.filter(({ src }) => {
    if (!isResidentialSaleListing(src)) return false;
    const co = sanitizeText(src.CountyOrParish || '').toLowerCase();
    return !co || METRO_COUNTIES.has(co);
  });

  const forsythRows = resRows.filter(({ src }) => /forsyth/i.test(String(src.CountyOrParish || '')) || /cumming/i.test(String(src.City || '')));
  const forsythMap = await batchLookupForsythParcels(forsythRows.slice(0, 120));

  // Prioritize Cherokee investor-matched & Forsyth parcel-matched rows first, then interleave across cities
  const enriched = [];
  for (const row of resRows) {
    const { src, feed, url } = row;
    const parcelNorm = sanitizeText(src.ParcelNumber || '').replace(/\s+/g, '').toUpperCase();
    const chMatch = parcelNorm ? cherokeeIdx.byParcel.get(parcelNorm) : null;
    const parts = parseAddressParts(src.UnparsedAddress || '');
    const foMatch = parts ? forsythMap.get(`${parts.num}:${parts.root}`) : null;
    let parcelContext = '';
    let sourceName = `${feed} Active Residential`;
    let sourceUrl = url;
    let rank = 2;
    if (chMatch) {
      parcelContext = `Cherokee Investor Parcel (${chMatch.businessName}, ${chMatch.homesOwned || '10+'} homes${chMatch.buildToRent === 'Yes' ? ', Build-to-Rent' : ''})`;
      sourceName = `${feed} + Cherokee Investment_Properties_2025`;
      rank = 0;
    } else if (foMatch) {
      parcelContext = `Forsyth Tax Parcel ${sanitizeText(foMatch.PARCELID)} (${sanitizeText(foMatch.CNVYNAME || foMatch.USEDSCRP || 'Residential')})`;
      sourceName = `${feed} + Forsyth Tax_Parcel`;
      rank = 1;
    } else if (/cherokee/i.test(String(src.CountyOrParish || ''))) {
      parcelContext = `Cherokee County active corridor (${cherokeeIdx.totalParcels} corporate/BTR parcels tracked)`;
      sourceName = `${feed} + Cherokee Investment_Properties_2025`;
      rank = 1;
    }
    enriched.push({ src, feed, sourceUrl, sourceName, parcelContext, rank });
  }

  // Interleave by rank then city round-robin so every Metro corridor gets coverage
  enriched.sort((a, b) => a.rank - b.rank);
  const byCity = new Map();
  for (const item of enriched) {
    const key = `${item.rank}:${sanitizeText(item.src.City || 'Metro').toLowerCase()}`;
    if (!byCity.has(key)) byCity.set(key, []);
    byCity.get(key).push(item);
  }
  const interleaved = [];
  let added = true;
  while (added) {
    added = false;
    for (const bucket of byCity.values()) {
      if (bucket.length > 0) { interleaved.push(bucket.shift()); added = true; }
    }
  }

  const out = [];
  for (const item of interleaved) {
    const { src, feed, sourceUrl, sourceName, parcelContext } = item;
    const agent = resolveMlsAgent(src, masterLookup);
    if (!agent.email) continue;
    const countyRaw = sanitizeText(src.CountyOrParish || '');
    const county = countyRaw ? (countyRaw.toLowerCase().includes('county') ? toTitleCase(countyRaw) : `${toTitleCase(countyRaw)} County`) : 'Metro Atlanta';
    const rec = collector.tryAccept({
      email: agent.email,
      first_name: agent.first,
      full_name: agent.name,
      company: agent.office,
      role: 'realtor',
      is_realtor: true,
      segment: 'res_cherokee_and_metro_homes',
      priority: 1,
      county,
      city: src.City || '',
      address: src.UnparsedAddress,
      year_built: Number(src.YearBuilt || 0) || null,
      list_price: Number(src.ListPrice || 0) || null,
      mls_feed: feed,
      parcel_context: parcelContext,
      phone: agent.phone,
      source_name: sourceName,
      source_url: sourceUrl
    });
    if (rec) out.push(rec);
  }
  return { out, cherokeeStats: { totalParcels: cherokeeIdx.totalParcels, topEntities: cherokeeIdx.topEntities } };
}

const GENERIC_NON_TARGET_EMAIL_RE = /^(?:business[._-]?licens\w*|blcompliance|licensing|licenses|compliance|tax|taxes|ap|ar|acct\d*|accounting|accounts?[._-]?payable|billing|payroll|hr|legal|privacy|security|abuse|postmaster|webmaster|permits?|permit[._-]?\w*|do-?not-?reply)@|@(?:cscglobal|ctcorp|wolterskluwer)\./i;

async function fetchAllCountyLicenses() {
  const [clayton, jc, alpha] = await Promise.all([
    queryArcGisAll(CLAYTON_LIC_URL, {
      where: "EMAIL LIKE '%@%'",
      outFields: 'ObjectID,LICENSENUMBER,BUSINESSNAME,DBA,BUS_DESCRIPTION,DESCRIPTION,EMAIL,FIRSTNAME,LASTNAME,BUSINESSPHONE,ADDRESSLINE1,CITY_1,City,TAXYEAR,STATUS_1',
      orderByFields: 'TAXYEAR DESC'
    }, 1500, 1000),
    queryArcGisAll(JC_BIZ_URL, {
      where: "EMAIL LIKE '%@%' AND Business_Status='Active'",
      outFields: 'OBJECTID,COMPANYNAME,DBA,FullAddr,CITY,Workclass,LocationType,Business_Status,EMAIL,BUSINESSPHONE,LICENSENUMBER'
    }, 1500, 1000),
    queryArcGisAll(ALPHA_BIZ_URL, {
      where: "BusinessEmail LIKE '%@%'",
      outFields: 'OBJECTID_1,DBA,Address,NAICSDescription,BusinessType1,BusinessType2,OwnerOperator,BusinessOwner,BusinessEmail,BusinessPhone'
    }, 500, 500)
  ]);

  const rows = [];
  for (const f of clayton.features) {
    const a = f.attributes || {};
    rows.push({
      jurisdiction: 'Clayton County',
      county: 'Clayton County',
      city: sanitizeText(a.City || a.CITY_1 || 'Jonesboro'),
      company: toTitleCase(a.DBA || a.BUSINESSNAME || ''),
      contactName: sanitizeText(`${a.FIRSTNAME || ''} ${a.LASTNAME || ''}`),
      email: a.EMAIL,
      phone: sanitizeText(a.BUSINESSPHONE || ''),
      address: sanitizeText(a.ADDRESSLINE1 || ''),
      category: sanitizeText(`${a.BUS_DESCRIPTION || ''} ${a.DESCRIPTION || ''}`),
      sourceName: 'Clayton County Business Licenses',
      sourceUrl: `${CLAYTON_LIC_URL}?where=ObjectID%3D${encodeURIComponent(a.ObjectID)}&outFields=BUSINESSNAME,DBA,BUS_DESCRIPTION,EMAIL&returnGeometry=false&f=json`
    });
  }
  for (const f of jc.features) {
    const a = f.attributes || {};
    if (/home\s*based/i.test(String(a.LocationType || ''))) continue;
    rows.push({
      jurisdiction: 'Johns Creek',
      county: 'Fulton County',
      city: sanitizeText(a.CITY || 'Johns Creek'),
      company: toTitleCase(a.DBA || a.COMPANYNAME || ''),
      contactName: '',
      email: a.EMAIL,
      phone: sanitizeText(a.BUSINESSPHONE || ''),
      address: sanitizeText(a.FullAddr || ''),
      category: sanitizeText(a.Workclass || ''),
      sourceName: 'Johns Creek Commercial Business Directory',
      sourceUrl: `${JC_BIZ_URL}?where=OBJECTID%3D${encodeURIComponent(a.OBJECTID)}&outFields=COMPANYNAME,DBA,Workclass,EMAIL&returnGeometry=false&f=json`
    });
  }
  for (const f of alpha.features) {
    const a = f.attributes || {};
    if (/home\s*based/i.test(`${a.BusinessType1 || ''} ${a.BusinessType2 || ''}`)) continue;
    rows.push({
      jurisdiction: 'Alpharetta',
      county: 'Fulton County',
      city: 'Alpharetta',
      company: toTitleCase(a.DBA || a.BusinessOwner || ''),
      contactName: sanitizeText(a.OwnerOperator || a.BusinessOwner || ''),
      email: a.BusinessEmail,
      phone: sanitizeText(a.BusinessPhone || a.OwnerOperatorPhone || ''),
      address: sanitizeText(a.Address || ''),
      category: sanitizeText(a.NAICSDescription || ''),
      sourceName: 'Alpharetta Business Licenses',
      sourceUrl: `${ALPHA_BIZ_URL}?where=OBJECTID_1%3D${encodeURIComponent(a.OBJECTID_1)}&outFields=DBA,NAICSDescription,BusinessEmail&returnGeometry=false&f=json`
    });
  }
  return rows;
}

function classifyPartnerLicense(row) {
  const txt = `${row.company} ${row.category} ${row.email}`;
  if (/miniwarehouse|self-?storage|public storage|extra\s*space|cubesmart|u-?haul|storage unit|auto\b|motors\b|car\s+rent|truck|equipment\s+rent|bail\s+bond|pawn|titlemax|title\s*pawn|cash\s+express|cash\s+advance|payday|check\s+cash|regus|cowork|office\s+realty\s+trust|reit\b|knighthomes/i.test(txt)) {
    return null;
  }
  if (/tax\s+prep|account|cpa\b|bookkeep|insur|wealth|invest.*advis/i.test(txt)) {
    if (!/realty|realtor|real estate|mortgage|home\s+loan|title\s+&|closing\s+attorney/i.test(txt)) return null;
  }
  if (/real\s+estate\s+(?:agent|broker)|realtor|realty|keller\s+williams|re\/?max|coldwell|century\s*21|berkshire\s+hathaway|exp\s+realty|compass\s+real|harry\s+norman|better\s+homes|home\s*smart|virtual\s+properties|solid\s+source|maximum\s+one/i.test(txt)) {
    return { role: 'realtor', isRealtor: true, businessType: 'residential real estate brokerage' };
  }
  if (/mortgage|home\s+loan|residential\s+lending|loan\s+originat/i.test(txt)) {
    return { role: 'lender', isRealtor: false, businessType: 'residential mortgage lender' };
  }
  if (/title\s+(?:company|agency|insurance|services|escrow|closing)|real\s+estate\s+closing|settlement\s+services/i.test(txt)) {
    return { role: 'title', isRealtor: false, businessType: 'real estate title and closing' };
  }
  if (/lessors?\s+of\s+residential|residential\s+property\s+manag|property\s+management|real\s+estate\s+property\s+manager|real\s+estate\s+and\s+rental/i.test(txt)) {
    if (/storage|warehouse|commercial\s+only|nonresidential|equipment|vehicle|trailer/i.test(txt)) return null;
    if (/53:\s*real\s+estate/i.test(row.category) && !/realty|real estate|property|properties|homes|housing|rental|leasing|apart|residential|management|mgmt|estate|broker/i.test(row.company)) return null;
    return { role: 'property_manager', isRealtor: false, businessType: 'residential property management' };
  }
  return null;
}

function harvestCountyRealtorLenderPartners(collector, licenses) {
  const out = [];
  for (const row of licenses) {
    const em = normEmail(row.email);
    if (!em || GENERIC_NON_TARGET_EMAIL_RE.test(em)) continue;
    const match = classifyPartnerLicense(row);
    if (!match) continue;
    const rec = collector.tryAccept({
      email: em,
      full_name: row.contactName || '',
      company: row.company,
      role: match.role,
      is_realtor: match.isRealtor,
      segment: 'res_county_realtor_lender_partner',
      priority: 2,
      county: row.county,
      city: row.city,
      address: row.address,
      business_type: match.businessType,
      phone: row.phone,
      source_name: row.sourceName,
      source_url: row.sourceUrl
    });
    if (rec) out.push(rec);
  }
  return out;
}

async function harvestMultifamilyBackfill(collector) {
  const hudWhere = "STD_ST='GA' AND TOTAL_UNIT_COUNT >= 12 AND MGMT_CONTACT_EMAIL_TEXT IS NOT NULL";
  const hudFields = 'OBJECTID,PROPERTY_NAME_TEXT,STD_ADDR,ADDRESS_LINE1_TEXT,STD_CITY,CURCNTY_NM,CNTY_NM2KX,TOTAL_UNIT_COUNT,REAC_LAST_INSPECTION_SCORE,MGMT_AGENT_ORG_NAME,MGMT_CONTACT_FULL_NAME,MGMT_CONTACT_MAIN_PHN_NBR,MGMT_CONTACT_EMAIL_TEXT';
  const aptWhere = "applicationDateTime >= DATE '2025-01-01' AND primaryContactEMailAddress IS NOT NULL AND OccupancyTypeDescription = 'Apartment'";
  const aptFields = 'OBJECTID,applicationNumber,applicationName,WorkTypeDescription,OccupancyTypeDescription,primaryContactType,primaryContactName,primaryContactEMailAddress,primaryContactPhone,locationLine1';

  const [hudIns, hudAst, dekalbApts] = await Promise.all([
    queryArcGisAll(HUD_INSURED_URL, { where: hudWhere, outFields: hudFields }, 1000, 1000),
    queryArcGisAll(HUD_ASSISTED_URL, { where: hudWhere, outFields: hudFields }, 1000, 1000),
    queryArcGisAll(DEKALB_PERMIT_URL, { where: aptWhere, outFields: aptFields, orderByFields: 'applicationDateTime DESC' }, 600, 600)
  ]);

  const hudCandidates = [];
  for (const [baseUrl, label, features] of [
    [HUD_INSURED_URL, 'HUD Insured Multifamily Properties', hudIns.features],
    [HUD_ASSISTED_URL, 'HUD Assisted Multifamily Properties', hudAst.features]
  ]) {
    for (const f of features) {
      const a = f.attributes || {};
      const countyRaw = sanitizeText(a.CURCNTY_NM || a.CNTY_NM2KX || '').replace(/\s+county$/i, '').toLowerCase();
      if (!METRO_COUNTIES.has(countyRaw)) continue;
      const units = Number(a.TOTAL_UNIT_COUNT || 0);
      if (units < 12) continue;
      const reacRaw = sanitizeText(a.REAC_LAST_INSPECTION_SCORE || '');
      const reacNum = reacRaw ? parseInt(reacRaw, 10) : NaN;
      hudCandidates.push({
        a, baseUrl, label, units,
        reacSort: Number.isFinite(reacNum) ? reacNum : 999,
        reacClean: Number.isFinite(reacNum) ? String(reacNum) : '',
        county: `${toTitleCase(countyRaw)} County`
      });
    }
  }
  hudCandidates.sort((x, y) => (x.reacSort - y.reacSort) || (y.units - x.units));

  const out = [];
  for (const h of hudCandidates) {
    const a = h.a;
    const rec = collector.tryAccept({
      email: a.MGMT_CONTACT_EMAIL_TEXT,
      full_name: a.MGMT_CONTACT_FULL_NAME || '',
      company: toTitleCase(a.MGMT_AGENT_ORG_NAME || a.PROPERTY_NAME_TEXT || ''),
      role: 'multifamily_mgmt',
      is_realtor: false,
      segment: 'mf_multifamily_backfill',
      priority: 3,
      county: h.county,
      city: sanitizeText(a.STD_CITY || ''),
      address: sanitizeText(a.STD_ADDR || a.ADDRESS_LINE1_TEXT || ''),
      units: h.units,
      reac_score: h.reacClean || null,
      phone: sanitizeText(a.MGMT_CONTACT_MAIN_PHN_NBR || ''),
      source_name: h.label,
      source_url: `${h.baseUrl}?where=OBJECTID%3D${encodeURIComponent(a.OBJECTID)}&outFields=PROPERTY_NAME_TEXT,STD_ADDR,TOTAL_UNIT_COUNT,REAC_LAST_INSPECTION_SCORE&returnGeometry=false&f=json`
    });
    if (rec) out.push(rec);
  }

  for (const f of dekalbApts.features) {
    const a = f.attributes || {};
    const em = normEmail(a.primaryContactEMailAddress);
    if (!em || GENERIC_NON_TARGET_EMAIL_RE.test(em)) continue;
    const addr = sanitizeText(a.locationLine1 || '');
    if (!/^\d+\s+[A-Za-z]/.test(addr)) continue;
    const isOwner = String(a.primaryContactType || '') === '1';
    const mgmtHint = /mgmt|manage|apart|living|realty|properties|housing/i.test(`${a.primaryContactName || ''} ${a.primaryContactEMailAddress || ''}`);
    if (!isOwner && !mgmtHint) continue;
    const rec = collector.tryAccept({
      email: a.primaryContactEMailAddress,
      full_name: a.primaryContactName || '',
      company: toTitleCase(a.applicationName || ''),
      role: 'multifamily_mgmt',
      is_realtor: false,
      segment: 'mf_multifamily_backfill',
      priority: 3,
      county: 'DeKalb County',
      city: 'DeKalb County',
      address: addr,
      permit_id: `DKB-${a.applicationNumber || a.OBJECTID}`,
      permit_type: sanitizeText(a.WorkTypeDescription || 'Apartment').replace(/\s+Permit$/i, ''),
      work_type: sanitizeText(a.WorkTypeDescription || ''),
      occupancy_type: 'Apartment',
      phone: sanitizeText(a.primaryContactPhone || ''),
      source_name: 'DeKalb Apartment Building Permits',
      source_url: `${DEKALB_PERMIT_URL}?where=OBJECTID%3D${encodeURIComponent(a.OBJECTID)}&outFields=applicationNumber,OccupancyTypeDescription,locationLine1&returnGeometry=false&f=json`
    });
    if (rec) out.push(rec);
  }
  return out;
}

function classifyCommercialTenant(row) {
  const txt = `${row.company} ${row.category}`;
  if (/home\s*based/i.test(txt)) return null;
  if (/medical|dental|clinic|health|physician|chiropract|optometr|veterinar|urgent\s+care|therapy|pharma|hospital|psychiatr/i.test(txt)) return 'medical office';
  if (/warehouse|wholesal|distribut|logistics|storage|manufacturing|industrial|freight/i.test(txt)) return 'warehouse';
  if (/restaurant|cafe|bakery|bistro|grill|kitchen|food\s+service|accommodation|hotel|motel/i.test(txt)) return 'restaurant and hospitality';
  if (/retail|store|shop|boutique|market|grocery|salon|spa|fitness|studio|gym|pharmacy|florist|auto\s+repair|dry\s+clean/i.test(txt)) return 'retail storefront';
  if (/office|professional|accounting|attorney|law|consulting|day\s*care|child\s*care|academy|school/i.test(txt)) return 'commercial office';
  return null;
}

async function harvestCommercialPcaBackfill(collector, licenses) {
  const where = [
    "applicationDateTime >= DATE '2025-06-01'",
    'primaryContactEMailAddress IS NOT NULL',
    "WorkTypeDescription = 'Tenant or Use Change Permit'"
  ].join(' AND ');
  const { features } = await queryArcGisAll(DEKALB_PERMIT_URL, {
    where,
    outFields: 'OBJECTID,applicationNumber,applicationName,WorkTypeDescription,OccupancyTypeDescription,primaryContactType,primaryContactName,primaryContactEMailAddress,primaryContactPhone,locationLine1',
    orderByFields: 'applicationDateTime DESC'
  }, 500, 500);

  const out = [];
  for (const f of features) {
    const a = f.attributes || {};
    const em = normEmail(a.primaryContactEMailAddress);
    if (!em || GENERIC_NON_TARGET_EMAIL_RE.test(em)) continue;
    const addr = sanitizeText(a.locationLine1 || '');
    if (!/^\d+\s+[A-Za-z]/.test(addr)) continue;
    const occ = sanitizeText(a.OccupancyTypeDescription || 'commercial');
    const bizType = /business|office/i.test(occ) ? 'commercial office'
      : /mercantile|retail/i.test(occ) ? 'retail storefront'
      : /assembly/i.test(occ) ? 'commercial space'
      : /storage|factory|industrial/i.test(occ) ? 'warehouse'
      : 'commercial tenant';
    const rec = collector.tryAccept({
      email: a.primaryContactEMailAddress,
      full_name: a.primaryContactName || '',
      company: toTitleCase(a.applicationName || ''),
      role: 'commercial_tenant',
      is_realtor: false,
      segment: 'comm_pca_backfill',
      priority: 4,
      county: 'DeKalb County',
      city: 'DeKalb County',
      address: addr,
      permit_id: `DKB-${a.applicationNumber || a.OBJECTID}`,
      permit_type: 'Tenant or Use Change',
      work_type: 'Tenant or Use Change Permit',
      occupancy_type: occ,
      business_type: bizType,
      phone: sanitizeText(a.primaryContactPhone || ''),
      source_name: 'DeKalb Tenant or Use Change Permits',
      source_url: `${DEKALB_PERMIT_URL}?where=OBJECTID%3D${encodeURIComponent(a.OBJECTID)}&outFields=applicationNumber,WorkTypeDescription,locationLine1&returnGeometry=false&f=json`
    });
    if (rec) out.push(rec);
  }

  for (const row of licenses) {
    const em = normEmail(row.email);
    if (!em || GENERIC_NON_TARGET_EMAIL_RE.test(em)) continue;
    if (!/^\d+\s+[A-Za-z]/.test(sanitizeText(row.address))) continue;
    const bizType = classifyCommercialTenant(row);
    if (!bizType) continue;
    const rec = collector.tryAccept({
      email: em,
      full_name: row.contactName || '',
      company: row.company,
      role: 'commercial_tenant',
      is_realtor: false,
      segment: 'comm_pca_backfill',
      priority: 4,
      county: row.county,
      city: row.city,
      address: row.address,
      business_type: bizType,
      phone: row.phone,
      source_name: row.sourceName,
      source_url: row.sourceUrl
    });
    if (rec) out.push(rec);
  }
  return out;
}

function capVerifiedBuckets(vLowFlow, vHomeowner, vMetro, vPartner, vMf, vComm) {
  const MAX_RES = 260;
  const MAX_MF = 35;
  const MAX_COMM = 35;

  const p2 = vPartner.slice(0, 50);
  const p1Budget = MAX_RES - p2.length;

  let lfTake = vLowFlow.slice(0, Math.min(vLowFlow.length, 75));
  let hoTake = vHomeowner.slice(0, Math.min(vHomeowner.length, 85));
  const remForMetro = Math.max(0, p1Budget - lfTake.length - hoTake.length);
  let mtTake = vMetro.slice(0, remForMetro);

  // Redistribute any unused P1 budget across remaining verified P1 leads
  let unused = p1Budget - (lfTake.length + hoTake.length + mtTake.length);
  if (unused > 0 && vHomeowner.length > hoTake.length) {
    const extra = vHomeowner.slice(hoTake.length, hoTake.length + unused);
    hoTake = hoTake.concat(extra);
    unused -= extra.length;
  }
  if (unused > 0 && vLowFlow.length > lfTake.length) {
    const extra = vLowFlow.slice(lfTake.length, lfTake.length + unused);
    lfTake = lfTake.concat(extra);
    unused -= extra.length;
  }
  if (unused > 0 && vMetro.length > mtTake.length) {
    mtTake = mtTake.concat(vMetro.slice(mtTake.length, mtTake.length + unused));
  }

  const mfHud = vMf.filter((r) => r.source_name.startsWith('HUD'));
  const mfApt = vMf.filter((r) => !r.source_name.startsWith('HUD'));
  const p3Apt = mfApt.slice(0, 10);
  const p3Hud = mfHud.slice(0, MAX_MF - p3Apt.length);
  const p3 = [...p3Hud, ...p3Apt].slice(0, MAX_MF);

  const commDeKalb = vComm.filter((r) => r.source_name.startsWith('DeKalb'));
  const commLic = vComm.filter((r) => !r.source_name.startsWith('DeKalb'));
  const p4Lic = commLic.slice(0, 15);
  const p4Dk = commDeKalb.slice(0, MAX_COMM - p4Lic.length);
  const p4 = [...p4Dk, ...p4Lic].slice(0, MAX_COMM);

  const finalQueue = [...lfTake, ...hoTake, ...mtTake, ...p2, ...p3, ...p4];
  finalQueue.sort((a, b) => (a.priority || 9) - (b.priority || 9));
  return finalQueue;
}

async function main() {
  const { extraQueueFiles } = parseArgs(process.argv.slice(2));
  const retrievedOn = getEasternDateStr();
  const nowMs = Date.now();
  const guardCtx = loadOutreachGuardContext(ROOT_DIR, { extraQueueFiles });
  const masterLookup = loadMasterRealtorLookup(guardCtx);
  const collector = createCandidateCollector(guardCtx, retrievedOn, nowMs);

  console.log(`[Harvester] Guard loaded: suppressed=${guardCtx.suppressedEmails.size}, owned=${guardCtx.ownedByOtherQueues.size}, lastSent=${guardCtx.lastSentMap.size}, prSent=${guardCtx.prSent.size}, masterRealtors=${masterLookup.byPhone.size}`);

  // Run streams in strict Residential-First priority order (P1 -> P2 -> P3 -> P4)
  const rawLowFlow = await harvestUnincorporatedDeKalbLowFlow(collector, masterLookup);
  const rawHomeowner = await harvestDeKalbHomeownerProjects(collector);
  const { out: rawMetro, cherokeeStats } = await harvestCherokeeAndMetroHomes(collector, masterLookup);
  const licenses = await fetchAllCountyLicenses();
  const rawPartner = harvestCountyRealtorLenderPartners(collector, licenses);
  const rawMf = await harvestMultifamilyBackfill(collector);
  const rawComm = await harvestCommercialPcaBackfill(collector, licenses);

  console.log('[Harvester] Pre-MX candidate counts:', {
    res_unincorporated_dekalb_lowflow: rawLowFlow.length,
    res_dekalb_homeowner_projects: rawHomeowner.length,
    res_cherokee_and_metro_homes: rawMetro.length,
    res_county_realtor_lender_partner: rawPartner.length,
    mf_multifamily_backfill: rawMf.length,
    comm_pca_backfill: rawComm.length,
    cherokeeInvestorParcelsIndexed: cherokeeStats.totalParcels,
    countyLicensesScanned: licenses.length
  });

  // Pre-trim huge buckets before DNS MX check so verification stays fast while leaving generous headroom
  const preMf = [
    ...rawMf.filter((r) => r.source_name.startsWith('HUD')).slice(0, 55),
    ...rawMf.filter((r) => !r.source_name.startsWith('HUD')).slice(0, 25)
  ];
  const preComm = [
    ...rawComm.filter((r) => r.source_name.startsWith('DeKalb')).slice(0, 40),
    ...rawComm.filter((r) => !r.source_name.startsWith('DeKalb')).slice(0, 35)
  ];
  const preBuckets = [
    rawLowFlow.slice(0, 120),
    rawHomeowner.slice(0, 130),
    rawMetro.slice(0, 260),
    rawPartner.slice(0, 90),
    preMf,
    preComm
  ];
  const allPre = preBuckets.flat();
  const uniqueDomains = [...new Set(allPre.map((r) => r.email.split('@')[1]).filter(Boolean))];
  console.log(`[Harvester] Running DNS MX verification on ${uniqueDomains.length} unique domains...`);
  const mxMap = await verifyDomainsMx(uniqueDomains);
  const mxPassDomains = [...mxMap.values()].filter(Boolean).length;
  const mxFailDomains = uniqueDomains.length - mxPassDomains;

  const filterMx = (arr) => arr.filter((r) => mxMap.get(r.email.split('@')[1]) === true).map((r) => ({ ...r, dns_mx_ok: true }));
  const [vLowFlow, vHomeowner, vMetro, vPartner, vMf, vComm] = preBuckets.map(filterMx);
  const finalQueue = capVerifiedBuckets(vLowFlow, vHomeowner, vMetro, vPartner, vMf, vComm);

  fs.mkdirSync(path.dirname(QUEUE_FILE), { recursive: true });
  fs.writeFileSync(QUEUE_FILE, JSON.stringify(finalQueue, null, 2) + '\n', 'utf8');
  if (!fs.existsSync(STATE_FILE)) {
    fs.writeFileSync(STATE_FILE, JSON.stringify({ lastSentByEmail: {}, totalSent: 0, lastRunAt: null }, null, 2) + '\n', 'utf8');
  }

  const bySeg = {};
  const byPri = {};
  for (const r of finalQueue) {
    bySeg[r.segment] = (bySeg[r.segment] || 0) + 1;
    byPri[`P${r.priority}`] = (byPri[`P${r.priority}`] || 0) + 1;
  }
  console.log('[Harvester] COMPLETE:', JSON.stringify({
    totalQueue: finalQueue.length,
    byPriority: byPri,
    bySegment: bySeg,
    mxDomainsChecked: uniqueDomains.length,
    mxDomainsPassed: mxPassDomains,
    mxDomainsFailed: mxFailDomains,
    droppedByGuard: collector.dropped,
    retrievedOn
  }, null, 2));
}

main().catch((err) => {
  console.error('[Harvester] Fatal error:', err);
  process.exit(1);
});
