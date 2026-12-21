#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const REPORT_SOURCES = [
  { dir: 'C:\\Users\\fores\\Documents\\HomeGauge\\Reports', kind: 'homegauge_desktop' },
  { dir: 'C:\\Users\\fores\\Documents\\NACA-HomeGauge\\Reports', kind: 'naca_reports' },
  { dir: 'C:\\Users\\fores\\Documents\\NACA-HomeGauge', kind: 'naca_root' },
  { dir: 'C:\\Users\\fores\\Documents\\Reports', kind: 'legacy_reports' },
  { dir: 'C:\\Users\\fores\\OneDrive\\Home Inspection Reports', kind: 'onedrive_archive' },
];
const CITIES_PATH = path.join(ROOT, 'data', 'cities.json');
const COUNTIES_PATH = path.join(ROOT, 'data', 'counties-pseo.json');
const OUT_PATH = path.join(ROOT, 'data', 'local-field-telemetry.json');

const COUNTY_CORRIDORS = {
  Fulton: { highwayCorridors: 'I-75 / I-85 / I-285 / GA-400', primaryHousingEras: '1890s historic to modern infill', topSystemFocus: 'masonry piers, multi-zone HVAC, granite radon' },
  DeKalb: { highwayCorridors: 'I-285 / I-20 / I-85 / US-78', primaryHousingEras: '1920s bungalows to 1990s suburbs', topSystemFocus: 'clay sewer laterals, crawlspace moisture, granite radon' },
  Gwinnett: { highwayCorridors: 'I-85 / I-985 / GA-316 / US-78', primaryHousingEras: '1980s–2020s subdivisions', topSystemFocus: 'polybutylene supply piping, attic HVAC ducts, new builds' },
  Cobb: { highwayCorridors: 'I-75 / I-285 / I-575 / East-West Connector', primaryHousingEras: '1960s ranches to 2020s estates', topSystemFocus: 'red clay foundation deflection, basement seepage, radon' },
  Cherokee: { highwayCorridors: 'I-575 / GA-20 / GA-92', primaryHousingEras: '1990s–2020s foothill builds', topSystemFocus: 'steep-lot retaining drainage, crawlspace humidity, radon' },
  Forsyth: { highwayCorridors: 'GA-400 / GA-20 / Peachtree Pkwy', primaryHousingEras: '2000s–2020s custom & lake homes', topSystemFocus: 'multi-zone HVAC airflow, steep roof flashings, radon' },
  Henry: { highwayCorridors: 'I-75 / I-675 / US-23 / GA-155', primaryHousingEras: '1990s–2020s master-planned builds', topSystemFocus: 'post-tension slabs, attic truss bracing, sewer compaction' },
  Fayette: { highwayCorridors: 'GA-74 / GA-54 / GA-85', primaryHousingEras: '1980s–2010s golf & acreage estates', topSystemFocus: 'crawlspace drainage, septic transitions, multi-zone HVAC' },
  Clayton: { highwayCorridors: 'I-75 / I-285 / I-675 / US-19', primaryHousingEras: '1950s–1990s ranches & split-levels', topSystemFocus: 'legacy electrical panels, galvanized supply pipes, clay drains' },
  Douglas: { highwayCorridors: 'I-20 / GA-92 / Thornton Rd', primaryHousingEras: '1980s–2020s ridge subdivisions', topSystemFocus: 'hillside runoff, crawlspace vapor barriers, grounding' },
  Coweta: { highwayCorridors: 'I-85 / US-29 / GA-34', primaryHousingEras: '1900s historic to 2020s new builds', topSystemFocus: 'pier-and-beam movement, termite vectors, new framing' },
  Paulding: { highwayCorridors: 'US-278 / GA-92 / GA-120', primaryHousingEras: '2000s–2020s production builds', topSystemFocus: 'kickout roof flashings, attic duct sealing, builder warranties' },
  Rockdale: { highwayCorridors: 'I-20 / GA-138 / GA-20', primaryHousingEras: '1970s–2020s granite-belt homes', topSystemFocus: 'granite bedrock radon, perched water tables, roof valleys' },
  Newton: { highwayCorridors: 'I-20 / US-278 / GA-81', primaryHousingEras: '1900s historic to 2020s builds', topSystemFocus: 'high crawlspace humidity, joist decay, roof flashing' },
  Walton: { highwayCorridors: 'US-78 / GA-138 / GA-11', primaryHousingEras: '1980s–2020s suburban & acreage', topSystemFocus: 'red clay settlement, drainage slope, well & septic lines' },
  Hall: { highwayCorridors: 'I-985 / US-129 / GA-53', primaryHousingEras: '1970s–2020s Lake Lanier homes', topSystemFocus: 'lakefront moisture, deck ledger attachment, steep roofs' },
  Barrow: { highwayCorridors: 'GA-316 / I-85 / US-29', primaryHousingEras: '2000s–2020s corridor builds', topSystemFocus: 'shingle fastening, HVAC static pressure, exterior sealing' },
  Bartow: { highwayCorridors: 'I-75 / US-41 / US-411', primaryHousingEras: '1960s–2020s valley & ridge homes', topSystemFocus: 'clay-and-limestone settling, attic bypasses, panels' },
  Carroll: { highwayCorridors: 'I-20 / US-27 / GA-166', primaryHousingEras: '1950s–2020s west-metro homes', topSystemFocus: 'red clay shrink-swell, termite pressure, brick lintels' },
  Spalding: { highwayCorridors: 'US-19 / US-41 / GA-16', primaryHousingEras: '1920s historic to 2020s infill', topSystemFocus: 'aging drain stacks, branch wiring updates, crawlspace rot' },
};

const EXTRA_CITY_TO_COUNTY = {
  mableton: 'Cobb', rex: 'Clayton', 'lithia springs': 'Douglas', hiram: 'Paulding',
  auburn: 'Barrow', 'flowery branch': 'Hall', braselton: 'Barrow', ellenwood: 'Clayton',
  'riverdale': 'Clayton', 'lake city': 'Clayton', 'clarkdale': 'Cobb', 'powder spings': 'Cobb',
  'smyna': 'Cobb', 'villa rica': 'Carroll', 'social circle': 'Walton', 'oakwood': 'Hall',
  'hoschton': 'Barrow', 'jefferson': 'Barrow', 'temple': 'Carroll', 'bremen': 'Carroll',
  'white': 'Bartow', 'adairsville': 'Bartow', 'emerson': 'Bartow', 'acworth': 'Cobb',
  'conley': 'Clayton', 'scottdale': 'DeKalb', 'tucker': 'DeKalb', 'dunwoody': 'DeKalb',
  'lithonia': 'DeKalb', 'stone mountain': 'DeKalb', 'decatur': 'DeKalb', 'atlanta': 'Fulton',
};

const cities = JSON.parse(fs.readFileSync(CITIES_PATH, 'utf8'));
const counties = JSON.parse(fs.readFileSync(COUNTIES_PATH, 'utf8'));
const cityToSlug = new Map();
const cityToCounty = new Map(Object.entries(EXTRA_CITY_TO_COUNTY));
for (const c of cities) {
  const name = String(c['City Name'] || '').trim();
  const slug = String(c.Slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).toLowerCase();
  cityToSlug.set(name.toLowerCase(), slug);
  if (c.County) cityToCounty.set(name.toLowerCase(), c.County.trim());
}

const rawCityCounts = new Map();
const rawCountyCounts = new Map();
const seenReports = new Set();
let nacaPhotoSets = 0;

const SKIP_DIRS = new Set(['templates', 'html5', 'spell', 'tmpthumbs', 'tmpthumbs2', 'attachments', 'autofill', 'copiedmedia', 'drawings', 'forms', 'hgclouddownloads', 'apk_scheduled_jobs']);

for (const src of REPORT_SOURCES) {
  if (!fs.existsSync(src.dir)) continue;
  let dirs;
  try {
    dirs = fs.readdirSync(src.dir, { withFileTypes: true }).filter((d) => d.isDirectory());
  } catch {
    continue;
  }
  for (const dir of dirs) {
    const lowName = dir.name.toLowerCase();
    if (SKIP_DIRS.has(lowName) || lowName === 'reports' || lowName === '00000000' || lowName === '0') continue;
    const subDir = path.join(src.dir, dir.name);
    const hr5Path = path.join(subDir, 'report.hr5');
    if (fs.existsSync(hr5Path)) {
      let xml;
      try {
        // Avoid reading 0-byte placeholders; desktop/NACA/OneDrive hydrated files read cleanly.
        const st = fs.statSync(hr5Path);
        if (!st.isFile() || st.size < 2000) continue;
        // Skip offline OneDrive cloud-only stubs (Windows DOS attribute check is handled safely via size/blocks fallback below).
        if (src.kind === 'onedrive_archive' && st.blocks === 0 && st.size > 0) continue;
        xml = fs.readFileSync(hr5Path, 'utf8');
      } catch {
        continue;
      }
      const uploaded = /<prop\s+name=["']RIUploaded["'][^>]*>\s*1\s*<\/prop>/i.test(xml);
      const hasContent = /<Pic|<Comment|<InspectItem/i.test(xml);
      const cityMatch = xml.match(/<prop\s+name=["']RICity["'][^>]*>\s*([^<]+?)\s*<\/prop>/i);
      const addrMatch = xml.match(/<prop\s+name=["']RIAddress1["'][^>]*>\s*([^<]+?)\s*<\/prop>/i);
      const rawCity = cityMatch ? cityMatch[1].replace(/\s+/g, ' ').replace(/,\s*GA$/i, '').trim().toLowerCase() : '';
      const rawAddr = addrMatch ? addrMatch[1].toLowerCase().replace(/[^a-z0-9]+/g, '') : '';
      const complete = uploaded || (src.kind !== 'homegauge_desktop' && hasContent && Boolean(rawCity));
      if (!complete) continue;
      const dedupKey = rawAddr && rawCity ? `addr:${rawAddr}:${rawCity}` : `dir:${dir.name.toLowerCase()}`;
      if (seenReports.has(dedupKey)) continue;
      seenReports.add(dedupKey);
      if (!rawCity) continue;
      rawCityCounts.set(rawCity, (rawCityCounts.get(rawCity) || 0) + 1);
      const parentCounty = cityToCounty.get(rawCity);
      if (parentCounty) {
        rawCountyCounts.set(parentCounty, (rawCountyCounts.get(parentCounty) || 0) + 1);
      }
    } else if (src.kind === 'naca_root' || src.kind === 'naca_reports') {
      // Count distinct populated NACA PhotoLocker/images directories (>= 5 local image files)
      const candidates = [path.join(subDir, 'PhotoLocker'), path.join(subDir, 'images')];
      for (const cp of candidates) {
        if (!fs.existsSync(cp)) continue;
        try {
          const imgs = fs.readdirSync(cp).filter((fn) => /\.(jpe?g|png|webp)$/i.test(fn));
          if (imgs.length >= 5) {
            const key = `naca:${dir.name.toLowerCase()}`;
            if (!seenReports.has(key)) {
              seenReports.add(key);
              nacaPhotoSets++;
            }
            break;
          }
        } catch {
          continue;
        }
      }
    }
  }
}

const totalCompleted = seenReports.size;

const cityCounts = {};
for (const [rawCity, count] of rawCityCounts.entries()) {
  const slug = cityToSlug.get(rawCity);
  if (slug && count >= 3) {
    cityCounts[slug] = (cityCounts[slug] || 0) + count;
  }
}

const countyCorridors = {};
for (const c of counties) {
  const bare = c.name.replace(/\s+County$/i, '').trim();
  const meta = COUNTY_CORRIDORS[bare] || {
    highwayCorridors: 'Metro Atlanta Interstate Corridors',
    primaryHousingEras: 'Historic to new construction',
    topSystemFocus: 'structural, roof, HVAC, plumbing, electrical',
  };
  const cnt = rawCountyCounts.get(bare) || 0;
  countyCorridors[bare] = { ...meta, inspectedCount: cnt >= 3 ? cnt : null };
}

const payload = {
  generatedYear: 2026,
  totalCompletedInspections: totalCompleted,
  nacaPopulatedFolders: nacaPhotoSets,
  distinctCitiesInspected: rawCityCounts.size,
  countyCorridors,
  cityCounts,
};

fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(`✅ Wrote local-field-telemetry.json: ${totalCompleted} deduplicated completed reports (incl. ${nacaPhotoSets} NACA photo sets) across ${rawCityCounts.size} cities (${Object.keys(cityCounts).length} target cities >= 3).`);
