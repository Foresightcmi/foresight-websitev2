#!/usr/bin/env node
/**
 * Build Original Metro Atlanta Field-Findings Study Dataset (Aggregate Only, Zero PII)
 * Sources: Completed uploaded HomeGauge .hr5 reports (RIUploaded=1), deduplicated by normalized street+city.
 * Outputs:
 *   - data/field-findings-2026.json
 *   - public/research/atlanta-home-inspection-findings-2026.csv
 * Privacy & rigor rules:
 *   - Suppress every cell/subgroup with n < 10.
 *   - Never emit client names, agent names, street addresses, emails, phone numbers, ZIP codes, or report IDs.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const REPORT_SOURCES = [
  { dir: 'C:\\Users\\fores\\Documents\\HomeGauge\\Reports', kind: 'homegauge_desktop' },
  { dir: 'C:\\Users\\fores\\Documents\\NACA-HomeGauge\\Reports', kind: 'naca_reports' },
  { dir: 'C:\\Users\\fores\\Documents\\Reports', kind: 'legacy_reports' },
];
const CITIES_PATH = path.join(ROOT, 'data', 'cities.json');
const OUT_JSON = path.join(ROOT, 'data', 'field-findings-2026.json');
const OUT_CSV = path.join(ROOT, 'public', 'research', 'atlanta-home-inspection-findings-2026.csv');
const MIN_CELL_N = 10;

const SKIP_DIRS = new Set([
  'templates', 'html5', 'spell', 'tmpthumbs', 'tmpthumbs2', 'attachments',
  'autofill', 'copiedmedia', 'drawings', 'forms', 'hgclouddownloads',
  'apk_scheduled_jobs', 'reports', '00000000', '0',
]);

const EXTRA_CITY_TO_COUNTY = {
  mableton: 'Cobb', rex: 'Clayton', 'lithia springs': 'Douglas', hiram: 'Paulding',
  auburn: 'Barrow', 'flowery branch': 'Hall', braselton: 'Barrow', ellenwood: 'Clayton',
  riverdale: 'Clayton', 'lake city': 'Clayton', clarkdale: 'Cobb', 'powder spings': 'Cobb',
  smyna: 'Cobb', 'villa rica': 'Carroll', 'social circle': 'Walton', oakwood: 'Hall',
  hoschton: 'Barrow', jefferson: 'Barrow', temple: 'Carroll', bremen: 'Carroll',
  white: 'Bartow', adairsville: 'Bartow', emerson: 'Bartow', acworth: 'Cobb',
  conley: 'Clayton', scottdale: 'DeKalb', tucker: 'DeKalb', dunwoody: 'DeKalb',
  lithonia: 'DeKalb', 'stone mountain': 'DeKalb', decatur: 'DeKalb', atlanta: 'Fulton',
  'college park': 'Fulton', 'east point': 'Fulton', 'sandy springs': 'Fulton',
  'johns creek': 'Fulton', roswell: 'Fulton', alpharetta: 'Fulton', milton: 'Fulton',
  'peachtree corners': 'Gwinnett', norcross: 'Gwinnett', lilburn: 'Gwinnett',
  snellville: 'Gwinnett', lawrenceville: 'Gwinnett', duluth: 'Gwinnett',
  suwanee: 'Gwinnett', buford: 'Gwinnett', grayson: 'Gwinnett', dacula: 'Gwinnett',
  'loganville': 'Walton', conyers: 'Rockdale', covington: 'Newton', mcdonough: 'Henry',
  stockbridge: 'Henry', hampton: 'Henry', 'locust grove': 'Henry', 'jonesboro': 'Clayton',
  morrow: 'Clayton', 'forest park': 'Clayton', douglasville: 'Douglas',
  'powder springs': 'Cobb', marietta: 'Cobb', smyrna: 'Cobb', kennesaw: 'Cobb',
  austell: 'Cobb', woodstock: 'Cherokee', canton: 'Cherokee', cumming: 'Forsyth',
  fayetteville: 'Fayette', 'peachtree city': 'Fayette', newnan: 'Coweta',
  dallas: 'Paulding', cartersville: 'Bartow', griffin: 'Spalding',
  brookhaven: 'DeKalb', chamblee: 'DeKalb', doraville: 'DeKalb',
  clarkston: 'DeKalb', 'avondale estates': 'DeKalb', 'stonecrest': 'DeKalb',
  'pine lake': 'DeKalb', 'union city': 'Fulton', fairburn: 'Fulton', palmetto: 'Fulton',
};

const SECTION_CATEGORY_MAP = [
  [/roof/i, 'Roofing'],
  [/exterior/i, 'Exterior & Drainage'],
  [/plumb/i, 'Plumbing System'],
  [/electric/i, 'Electrical System'],
  [/heating|hvac|central air|heat\/cool/i, 'HVAC (Heating & Cooling)'],
  [/structur/i, 'Structure & Foundation'],
  [/insulat|ventilat/i, 'Attic, Insulation & Ventilation'],
  [/interior/i, 'Interiors, Doors & Windows'],
  [/appliance|kitchen/i, 'Built-In Kitchen Appliances'],
  [/garage/i, 'Garage'],
  [/pool|spa/i, 'Pool & Spa'],
  [/septic/i, 'Septic System'],
  [/sprinkler|lawn/i, 'Lawn Sprinklers'],
  [/well/i, 'Water Wells'],
  [/out building|outbuilding/i, 'Outbuildings'],
];

const SAFETY_TEXT_RE = /\b(safety\s+hazard|fire\s+hazard|shock\s+hazard|electrocution|electrical\s+hazard|carbon\s+monoxide|gas\s+leak|gfci|afci|double[- ]?tap|missing\s+smoke|no\s+smoke\s+detector|ungrounded|open\s+ground|exposed\s+wiring|arcing|overheat|scorch|biohazard|mold-?like|structural\s+failure|missing\s+handrail|baluster|trip\s+hazard|anti-?tip|tpr\s+valve|backdraft|flue\s+gap|disconnected\s+flue|federal\s+pacific|zinsco|aluminum\s+branch|polybutylene)\b/i;

function mapSectionCategory(rawName) {
  const s = String(rawName || '').trim();
  for (const [re, label] of SECTION_CATEGORY_MAP) {
    if (re.test(s)) return label;
  }
  return null;
}

function pct(num, den) {
  if (!den || den < MIN_CELL_N) return null;
  return Number(((num / den) * 100).toFixed(1));
}

function median(arr) {
  if (!arr.length) return null;
  const s = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? Number(((s[mid - 1] + s[mid]) / 2).toFixed(1)) : s[mid];
}

function parseRrColumnIndex(xml) {
  // Parse <colHead> blocks in document order to locate colsName === 'RR'
  const colBlocks = xml.match(/<colHead>[\s\S]*?<\/colHead>/gi) || [];
  for (let i = 0; i < colBlocks.length; i++) {
    const nm = colBlocks[i].match(/<colsName[^>]*>\s*([^<]+?)\s*<\/colsName>/i);
    if (nm && nm[1].trim().toUpperCase() === 'RR') return i;
  }
  return -1;
}

function normalizeDate(raw) {
  const m = String(raw || '').trim().match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/);
  if (!m) return null;
  const y = Number(m[1]);
  if (y < 2015 || y > 2027) return null; // drop corrupted/legacy test dates (e.g. 2012/2013) from headline range
  return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`;
}

function buildCityToCounty() {
  const map = new Map(Object.entries(EXTRA_CITY_TO_COUNTY));
  if (fs.existsSync(CITIES_PATH)) {
    const cities = JSON.parse(fs.readFileSync(CITIES_PATH, 'utf8'));
    for (const c of cities) {
      const name = String(c['City Name'] || '').trim().toLowerCase();
      if (name && c.County) map.set(name, String(c.County).replace(/\s+County$/i, '').trim());
    }
  }
  return map;
}

function classifyAgeBucket(gasmtList) {
  const joined = gasmtList.join(' | ').toLowerCase();
  if (joined.includes('over 50 years')) return 'Over 50 Years';
  if (joined.includes('over 25 years')) return '26–50 Years';
  if (joined.includes('over 10 years')) return '11–25 Years';
  if (joined.includes('under 10 years')) return '5–10 Years';
  if (joined.includes('under 5 years')) return 'Under 5 Years';
  if (joined.includes('new construction')) return 'New Construction';
  return 'Unspecified';
}

function classifyPropertyType(gasmtList) {
  const joined = gasmtList.join(' | ').toLowerCase();
  const hasSF2 = joined.includes('single family (2 story)');
  const hasSF1 = joined.includes('single family (1 story)');
  const hasTH = joined.includes('townhome');
  const hasCondo = joined.includes('condominium');
  const hasDuplex = joined.includes('duplex');
  if (hasSF2 && !hasTH) return 'Single Family (2-Story)';
  if (hasSF1 && !hasCondo) return 'Single Family (1-Story)';
  if (hasTH && !hasSF2) return 'Townhome';
  if (hasCondo && !hasSF1) return 'Condominium';
  if (hasDuplex) return 'Duplex';
  return 'Other / Mixed';
}

function extractReportRecord(xml, cityToCounty) {
  const cityMatch = xml.match(/<prop\s+name=["']RICity["'][^>]*>\s*([^<]+?)\s*<\/prop>/i);
  const rawCity = cityMatch
    ? cityMatch[1].replace(/\s+/g, ' ').replace(/,\s*GA$/i, '').trim().toLowerCase()
    : '';
  const county = cityToCounty.get(rawCity) || null;

  const dateMatch = xml.match(/<prop\s+name=["']RIDate["'][^>]*>\s*([^<]+?)\s*<\/prop>/i);
  const isoDate = dateMatch ? normalizeDate(dateMatch[1]) : null;
  const year = isoDate ? isoDate.slice(0, 4) : null;

  const gasmtList = [...xml.matchAll(/<GASMT[^>]*>([^<]+)<\/GASMT>/gi)].map((m) => m[1].trim());
  const activeServices = [];
  for (const sv of xml.match(/<Service>[\s\S]*?<\/Service>/gi) || []) {
    if (/<SOn>\s*1\s*<\/SOn>/i.test(sv)) {
      const snm = sv.match(/<SName[^>]*>([^<]+)<\/SName>/i);
      if (snm) activeServices.push(snm[1].trim());
    }
  }
  const activeSvcText = activeServices.join(' | ');
  const isPreDrywall = /pre-?drywall|framing/i.test(activeSvcText);
  const isNewConstruction =
    gasmtList.some((g) => /new construction/i.test(g)) ||
    /new construction/i.test(activeSvcText);

  const ageBucket = classifyAgeBucket(gasmtList);
  const propType = classifyPropertyType(gasmtList);

  const rrIdx = parseRrColumnIndex(xml);
  const flaggedCats = new Set();
  const rrCats = new Set();
  let flaggedItemCount = 0;
  let rrItemCount = 0;
  let hasSafetyFlag = false;

  const safetySignals = new Set();
  const sectionBlocks = xml.match(/<SecA>[\s\S]*?<\/SecA>/gi) || [];
  for (const sec of sectionBlocks) {
    if (/<SecAEx>\s*1\s*<\/SecAEx>/i.test(sec)) continue;
    const nmMatch = sec.match(/<SecAName[^>]*>([^<]+)<\/SecAName>/i);
    if (!nmMatch) continue;
    const category = mapSectionCategory(nmMatch[1]);
    if (!category) continue;

    const items = sec.match(/<SecAI>[\s\S]*?<\/SecAI>/gi) || [];
    for (const it of items) {
      const isSum = /<SecAISum[^>]*>SUM-[^<]+<\/SecAISum>/i.test(it);
      let isRR = false;
      if (rrIdx >= 0) {
        const xs = it.match(/<SecAIXs[^>]*>([^<]*)<\/SecAIXs>/i);
        if (xs) {
          const bits = xs[1].split(',').map((v) => v.trim());
          if (bits[rrIdx] === '1') isRR = true;
        }
      }
      if (!isSum && !isRR) continue;
      if (isSum) {
        flaggedItemCount++;
        flaggedCats.add(category);
      }
      if (isRR) {
        rrItemCount++;
        rrCats.add(category);
      }
      const txtMatch = it.match(/<SecAITxt[^>]*>([\s\S]*?)<\/SecAITxt>/i);
      const rawTxt = txtMatch ? txtMatch[1].replace(/&lt;[^&]*&gt;|<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ') : '';
      if (SAFETY_TEXT_RE.test(rawTxt)) {
        hasSafetyFlag = true;
        const m = rawTxt.match(SAFETY_TEXT_RE);
        if (m) safetySignals.add(m[1].toLowerCase().replace(/\s+/g, ' '));
      }
    }
  }

  return {
    county,
    isoDate,
    year,
    ageBucket,
    propType,
    isPreDrywall,
    isNewConstruction,
    flaggedCats: [...flaggedCats],
    rrCats: [...rrCats],
    flaggedItemCount,
    rrItemCount,
    hasSafetyFlag,
    safetySignals: [...safetySignals],
  };
}

function summarizeGroup(rows) {
  const n = rows.length;
  if (n < MIN_CELL_N) return null;
  const withAnySum = rows.filter((r) => r.flaggedItemCount > 0).length;
  const with5Plus = rows.filter((r) => r.flaggedItemCount >= 5).length;
  const with10Plus = rows.filter((r) => r.flaggedItemCount >= 10).length;
  const withSafety = rows.filter((r) => r.hasSafetyFlag).length;
  const itemCounts = rows.map((r) => r.flaggedItemCount);
  const sumAvg = itemCounts.reduce((a, b) => a + b, 0) / n;

  const catCounts = new Map();
  const rrCatCounts = new Map();
  for (const r of rows) {
    for (const c of r.flaggedCats) catCounts.set(c, (catCounts.get(c) || 0) + 1);
    for (const c of r.rrCats) rrCatCounts.set(c, (rrCatCounts.get(c) || 0) + 1);
  }
  const categories = [...catCounts.entries()]
    .map(([category, count]) => ({
      category,
      homesFlagged: count >= MIN_CELL_N ? count : null,
      pctHomesFlagged: count >= MIN_CELL_N ? pct(count, n) : null,
    }))
    .filter((c) => c.homesFlagged !== null)
    .sort((a, b) => (b.pctHomesFlagged || 0) - (a.pctHomesFlagged || 0));

  return {
    n,
    pctWithSummaryItem: pct(withAnySum, n),
    pctWith5PlusItems: pct(with5Plus, n),
    pctWith10PlusItems: pct(with10Plus, n),
    pctWithSafetyKeywordFlag: pct(withSafety, n),
    meanSummaryItemsPerHome: Number(sumAvg.toFixed(1)),
    medianSummaryItemsPerHome: median(itemCounts),
    topCategories: categories,
  };
}

function csvEscape(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function main() {
  const cityToCounty = buildCityToCounty();
  const seenReports = new Set();
  const records = [];
  let legacySkipped = 0;

  for (const src of REPORT_SOURCES) {
    if (!fs.existsSync(src.dir)) continue;
    let dirs = [];
    try {
      dirs = fs.readdirSync(src.dir, { withFileTypes: true }).filter((d) => d.isDirectory());
    } catch {
      continue;
    }
    for (const dir of dirs) {
      const lowName = dir.name.toLowerCase();
      if (SKIP_DIRS.has(lowName)) continue;
      const hr5Path = path.join(src.dir, dir.name, 'report.hr5');
      if (!fs.existsSync(hr5Path)) continue;
      let xml;
      try {
        const st = fs.statSync(hr5Path);
        if (!st.isFile() || st.size < 2000) continue;
        xml = fs.readFileSync(hr5Path, 'utf8');
      } catch {
        continue;
      }
      if (!/<prop\s+name=["']RIUploaded["'][^>]*>\s*1\s*<\/prop>/i.test(xml)) continue;
      const cityMatch = xml.match(/<prop\s+name=["']RICity["'][^>]*>\s*([^<]+?)\s*<\/prop>/i);
      const addrMatch = xml.match(/<prop\s+name=["']RIAddress1["'][^>]*>\s*([^<]+?)\s*<\/prop>/i);
      const rawCity = cityMatch ? cityMatch[1].replace(/\s+/g, ' ').replace(/,\s*GA$/i, '').trim().toLowerCase() : '';
      const rawAddr = addrMatch ? addrMatch[1].toLowerCase().replace(/[^a-z0-9]+/g, '') : '';
      const dedupKey = rawAddr && rawCity ? `addr:${rawAddr}:${rawCity}` : `dir:${lowName}`;
      if (seenReports.has(dedupKey)) continue;
      seenReports.add(dedupKey);

      const rec = extractReportRecord(xml, cityToCounty);
      if (!rec.isoDate) {
        legacySkipped++;
        continue;
      }
      records.push(rec);
    }
  }

  const dates = records.map((r) => r.isoDate).sort();
  const minDate = dates[0] || null;
  const maxDate = dates[dates.length - 1] || null;

  const overall = summarizeGroup(records);

  // By year (suppress n < 10)
  const yearMap = new Map();
  for (const r of records) {
    if (!r.year) continue;
    if (!yearMap.has(r.year)) yearMap.set(r.year, []);
    yearMap.get(r.year).push(r);
  }
  const byYear = [...yearMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, rows]) => {
      const s = summarizeGroup(rows);
      return s ? { year, n: s.n, pctWithSafetyKeywordFlag: s.pctWithSafetyKeywordFlag, meanSummaryItemsPerHome: s.meanSummaryItemsPerHome, medianSummaryItemsPerHome: s.medianSummaryItemsPerHome } : null;
    })
    .filter(Boolean);

  // New Construction vs Resale (excluding Pre-Drywall separately; note Pre-Drywall n suppressed if < 10)
  const preDrywallCount = records.filter((r) => r.isPreDrywall).length;
  const ncRows = records.filter((r) => r.isNewConstruction && !r.isPreDrywall);
  const resaleRows = records.filter((r) => !r.isNewConstruction && !r.isPreDrywall);
  const byBuildStatus = {
    newConstruction: summarizeGroup(ncRows),
    resale: summarizeGroup(resaleRows),
    preDrywallNote: preDrywallCount < MIN_CELL_N
      ? `Fewer than ${MIN_CELL_N} standalone Pre-Drywall reports in the archive (suppressed for statistical reliability).`
      : null,
  };

  // By home age bucket (suppress n < 10)
  const ageOrder = ['New Construction', 'Under 5 Years', '5–10 Years', '11–25 Years', '26–50 Years', 'Over 50 Years', 'Unspecified'];
  const byAgeBucket = [];
  for (const label of ageOrder) {
    const rows = records.filter((r) => r.ageBucket === label);
    const s = summarizeGroup(rows);
    if (s) {
      byAgeBucket.push({
        ageBucket: label,
        n: s.n,
        pctWithSafetyKeywordFlag: s.pctWithSafetyKeywordFlag,
        pctWith10PlusItems: s.pctWith10PlusItems,
        meanSummaryItemsPerHome: s.meanSummaryItemsPerHome,
        medianSummaryItemsPerHome: s.medianSummaryItemsPerHome,
      });
    }
  }

  // By property type (suppress n < 10)
  const typeMap = new Map();
  for (const r of records) {
    if (!typeMap.has(r.propType)) typeMap.set(r.propType, []);
    typeMap.get(r.propType).push(r);
  }
  const byPropertyType = [...typeMap.entries()]
    .map(([propertyType, rows]) => {
      const s = summarizeGroup(rows);
      return s ? {
        propertyType,
        n: s.n,
        pctWithSafetyKeywordFlag: s.pctWithSafetyKeywordFlag,
        meanSummaryItemsPerHome: s.meanSummaryItemsPerHome,
        medianSummaryItemsPerHome: s.medianSummaryItemsPerHome,
      } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.n - a.n);

  // By county (suppress n < 10)
  const countyMap = new Map();
  for (const r of records) {
    if (!r.county) continue;
    if (!countyMap.has(r.county)) countyMap.set(r.county, []);
    countyMap.get(r.county).push(r);
  }
  const byCounty = [...countyMap.entries()]
    .map(([county, rows]) => {
      const s = summarizeGroup(rows);
      if (!s) return null;
      return {
        county,
        n: s.n,
        pctWithSummaryItem: s.pctWithSummaryItem,
        pctWithSafetyKeywordFlag: s.pctWithSafetyKeywordFlag,
        meanSummaryItemsPerHome: s.meanSummaryItemsPerHome,
        medianSummaryItemsPerHome: s.medianSummaryItemsPerHome,
        top5Categories: s.topCategories.slice(0, 5),
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.n - a.n);

  // Top specific safety-related keyword groups inside flagged items (suppress n < 10)
  const signalBuckets = [
    ['GFCI / AFCI protection', /\b(gfci|afci)\b/],
    ['Electrical double-tap / grounding / wiring', /double[- ]?tap|ungrounded|open ground|exposed wiring|arcing|aluminum branch|federal pacific|zinsco/],
    ['Missing smoke / CO detector safety', /missing smoke|no smoke detector|carbon monoxide/],
    ['Stair handrail / baluster / trip hazard', /missing handrail|baluster|trip hazard/],
    ['TPR valve / gas / flue safety', /tpr valve|gas leak|backdraft|flue gap|disconnected flue/],
    ['General fire / shock / safety hazard note', /safety hazard|fire hazard|shock hazard|electrical hazard|overheat|scorch/],
    ['Polybutylene supply piping mention', /polybutylene/],
    ['Anti-tip bracket (range/oven) mention', /anti-?tip/],
  ];
  const safetySignalBreakdown = signalBuckets
    .map(([label, re]) => {
      const count = records.filter((r) => r.safetySignals.some((s) => re.test(s))).length;
      if (count < MIN_CELL_N) return null;
      return { signal: label, homes: count, pctOfHomes: pct(count, records.length) };
    })
    .filter(Boolean)
    .sort((a, b) => b.pctOfHomes - a.pctOfHomes);

  const study = {
    title: 'Metro Atlanta Home Inspection Field Findings Study (2022–2026)',
    organization: 'Foresight Home Inspections, LLC',
    leadAuthor: 'Christopher Boykin, CMI #MICB-1082, InterNACHI #NACHI18051119',
    sourceUrl: 'https://www.fhinspectionsatl.com/research/atlanta-home-inspection-findings-2026',
    generatedOn: '2026-12-23',
    methodology: {
      source: 'Completed, uploaded residential inspection reports archived internally by Foresight Home Inspections, LLC (RIUploaded=1).',
      deduplication: 'Deduplicated by normalized street address and city; legacy/corrupted pre-2015 test entries excluded.',
      suppressionRule: `All subgroups and category cells with fewer than ${MIN_CELL_N} inspections (n < ${MIN_CELL_N}) are suppressed.`,
      privacyRule: 'Aggregate counts and percentages only. Zero client names, agent names, street addresses, emails, phone numbers, ZIP codes, or report identifiers are exported.',
      definitionFlaggedItem: 'A report item marked for inclusion in the report General Summary (SecAISum).',
      definitionSafetyFlag: 'Flagged summary items whose inspector narrative matches specific safety/defect terms (e.g., safety/fire/shock hazard, GFCI/AFCI, double-tap, ungrounded, gas/CO/flue, missing handrail, anti-tip, TPR valve, polybutylene). Note: this measures homes where inspectors flagged those keywords, not official code violations.',
      limitations: 'Convenience sample from one Metro Atlanta inspection firm operating primarily within 50 miles of Lithonia, GA. Not a randomized survey of all Georgia homes. County breakdowns cover only counties with n >= 10. Safety-keyword mentions rose in 2025–2026 (75.5%–77.5% vs. 34.1%–34.8% in 2023–2024) while total summary items per home stayed steady (12.2–13.8). That shift reflects standardized safety phrasing in report narratives rather than a sudden change in housing quality.',
      totalDistinctUploaded: seenReports.size,
      excludedPre2015OrUndated: legacySkipped,
      studyN: records.length,
      dateRange: { from: minDate, to: maxDate },
    },
    overall: {
      ...overall,
      topCategories: overall.topCategories.slice(0, 15),
    },
    safetySignalBreakdown,
    byBuildStatus,
    byYear,
    byAgeBucket,
    byPropertyType,
    byCounty,
  };

  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.mkdirSync(path.dirname(OUT_CSV), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(study, null, 2) + '\n', 'utf8');

  // Build open downloadable CSV (long tidy format: group_type, group_value, metric, group_n, value, unit)
  const addRow = (rows, ...cells) => rows.push(cells.map(csvEscape).join(','));
  const csvRows = [];
  addRow(csvRows, 'group_type', 'group_value', 'metric', 'group_n', 'value', 'unit');
  addRow(csvRows, 'overall', 'Metro Atlanta', 'distinct_completed_inspections', records.length, records.length, 'count');
  addRow(csvRows, 'overall', 'Metro Atlanta', 'homes_with_summary_item_pct', records.length, overall.pctWithSummaryItem, 'percent');
  addRow(csvRows, 'overall', 'Metro Atlanta', 'homes_with_5plus_summary_items_pct', records.length, overall.pctWith5PlusItems, 'percent');
  addRow(csvRows, 'overall', 'Metro Atlanta', 'homes_with_10plus_summary_items_pct', records.length, overall.pctWith10PlusItems, 'percent');
  addRow(csvRows, 'overall', 'Metro Atlanta', 'homes_with_safety_keyword_flag_pct', records.length, overall.pctWithSafetyKeywordFlag, 'percent');
  addRow(csvRows, 'overall', 'Metro Atlanta', 'mean_summary_items_per_home', records.length, overall.meanSummaryItemsPerHome, 'items');
  addRow(csvRows, 'overall', 'Metro Atlanta', 'median_summary_items_per_home', records.length, overall.medianSummaryItemsPerHome, 'items');
  for (const c of study.overall.topCategories) {
    addRow(csvRows, 'category_summary_flagged', c.category, 'homes_flagged', records.length, c.homesFlagged, 'count');
    addRow(csvRows, 'category_summary_flagged', c.category, 'pct_homes_flagged', records.length, c.pctHomesFlagged, 'percent');
  }
  for (const s of safetySignalBreakdown) {
    addRow(csvRows, 'safety_signal', s.signal, 'pct_of_homes', records.length, s.pctOfHomes, 'percent');
  }
  if (byBuildStatus.newConstruction) {
    const nc = byBuildStatus.newConstruction;
    addRow(csvRows, 'build_status', 'New Construction', 'mean_summary_items_per_home', nc.n, nc.meanSummaryItemsPerHome, 'items');
    addRow(csvRows, 'build_status', 'New Construction', 'pct_with_safety_keyword_flag', nc.n, nc.pctWithSafetyKeywordFlag, 'percent');
  }
  if (byBuildStatus.resale) {
    const rs = byBuildStatus.resale;
    addRow(csvRows, 'build_status', 'Resale', 'mean_summary_items_per_home', rs.n, rs.meanSummaryItemsPerHome, 'items');
    addRow(csvRows, 'build_status', 'Resale', 'pct_with_safety_keyword_flag', rs.n, rs.pctWithSafetyKeywordFlag, 'percent');
  }
  for (const a of byAgeBucket) {
    addRow(csvRows, 'home_age', a.ageBucket, 'mean_summary_items_per_home', a.n, a.meanSummaryItemsPerHome, 'items');
    addRow(csvRows, 'home_age', a.ageBucket, 'pct_with_safety_keyword_flag', a.n, a.pctWithSafetyKeywordFlag, 'percent');
  }
  for (const t of byPropertyType) {
    addRow(csvRows, 'property_type', t.propertyType, 'mean_summary_items_per_home', t.n, t.meanSummaryItemsPerHome, 'items');
    addRow(csvRows, 'property_type', t.propertyType, 'pct_with_safety_keyword_flag', t.n, t.pctWithSafetyKeywordFlag, 'percent');
  }
  for (const cy of byCounty) {
    addRow(csvRows, 'county', `${cy.county} County`, 'mean_summary_items_per_home', cy.n, cy.meanSummaryItemsPerHome, 'items');
    addRow(csvRows, 'county', `${cy.county} County`, 'pct_with_safety_keyword_flag', cy.n, cy.pctWithSafetyKeywordFlag, 'percent');
    for (const tc of cy.top5Categories) {
      addRow(csvRows, `county_category:${cy.county}`, tc.category, 'pct_homes_flagged', cy.n, tc.pctHomesFlagged, 'percent');
    }
  }
  fs.writeFileSync(OUT_CSV, csvRows.join('\n') + '\n', 'utf8');

  console.log(`✅ Built field-findings study: n=${records.length} (${minDate} to ${maxDate}), skipped_legacy=${legacySkipped}`);
  console.log(`   JSON: ${OUT_JSON}`);
  console.log(`   CSV:  ${OUT_CSV} (${csvRows.length - 1} rows)`);
  console.log(`   Counties (n>=10): ${byCounty.map((c) => `${c.county}:${c.n}`).join(', ')}`);
}

main();
