#!/usr/bin/env node
/**
 * Fetch live 2024 U.S. Census ACS 5-Year (2020-2024) housing & demographic data
 * plus verified Wikidata Q-IDs for all 87 Metro Atlanta cities and 20 counties.
 * Outputs:
 *   - data/city-census-2024.json (87 records)
 *   - data/county-census-2024.json (20 records)
 *   - data/census-home-ring.json (10 home-ring cities updated to 2024 ACS)
 * Security: reads CENSUS_API_KEY from .env.local, never logs it, strips &key= from source_url.
 */
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const YEAR = 2024;
const ACS_LABEL = '2020-2024 5-year';
const RETRIEVED_ON = '2026-12-06';
const WIKIDATA_ENDPOINT = 'https://query.wikidata.org/sparql';
const USER_AGENT =
  'ForesightHomeInspections-DataRecon/1.0 (https://www.fhinspectionsatl.com; inspect@foresightcmi.com)';

const VARS = [
  'NAME', 'B01003_001E', 'B25035_001E',
  'B25034_001E', 'B25034_002E', 'B25034_003E', 'B25034_004E', 'B25034_005E',
  'B25034_006E', 'B25034_007E', 'B25034_008E', 'B25034_009E', 'B25034_010E', 'B25034_011E',
  'B25077_001E', 'B25064_001E',
  'B25003_001E', 'B25003_002E', 'B25003_003E',
  'B25024_001E', 'B25024_002E', 'B25024_003E', 'B25024_004E', 'B25024_005E',
  'B25024_006E', 'B25024_007E', 'B25024_008E', 'B25024_009E',
  'B19013_001E'
];

const HOME_RING = [
  'Lithonia', 'Stonecrest', 'Redan', 'Conyers', 'Stone Mountain',
  'Snellville', 'Decatur', 'Tucker', 'Covington', 'Lilburn'
];

function readCensusKey() {
  const envPath = path.join(ROOT, '.env.local');
  const raw = fs.readFileSync(envPath, 'utf8');
  const m = raw.match(/^CENSUS_API_KEY=(.+)$/m);
  const key = m ? m[1].trim().replace(/^["']|["']$/g, '') : '';
  if (!key) throw new Error('CENSUS_API_KEY missing in .env.local');
  return key;
}

function toSlug(name) {
  return String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function cleanNum(val) {
  if (val === null || val === undefined || val === '') return null;
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

function pct(part, total) {
  if (part === null || total === null || total <= 0) return null;
  return Number(((part / total) * 100).toFixed(1));
}

function sumClean(vals) {
  if (vals.every((v) => v === null)) return null;
  return vals.reduce((acc, v) => acc + (v || 0), 0);
}

function stripKey(url) {
  return String(url).replace(/([?&])key=[^&]*/g, '').replace(/[?&]$/, '');
}

function parseAcsMetrics(row, ix) {
  const n = (v) => cleanNum(row[ix[v]]);
  const totalBuilt = n('B25034_001E');
  const y2020Plus = n('B25034_002E');
  const y2010_2019 = n('B25034_003E');
  const y2000_2009 = n('B25034_004E');
  const y1990_1999 = n('B25034_005E');
  const y1980_1989 = n('B25034_006E');
  const y1970_1979 = n('B25034_007E');
  const y1960_1969 = n('B25034_008E');
  const y1950_1959 = n('B25034_009E');
  const y1940_1949 = n('B25034_010E');
  const y1939OrEarlier = n('B25034_011E');

  const y1980_1999 = sumClean([y1990_1999, y1980_1989]);
  const y1960_1979 = sumClean([y1970_1979, y1960_1969]);
  const pre1960 = sumClean([y1950_1959, y1940_1949, y1939OrEarlier]);
  const pre1980 = sumClean([y1970_1979, y1960_1969, y1950_1959, y1940_1949, y1939OrEarlier]);

  const occupied = n('B25003_001E');
  const ownerOcc = n('B25003_002E');
  const renterOcc = n('B25003_003E');

  const structTotal = n('B25024_001E');
  const detached1 = n('B25024_002E');
  const attached1 = n('B25024_003E');
  const units2 = n('B25024_004E');
  const units3to4 = n('B25024_005E');
  const units5to9 = n('B25024_006E');
  const units10to19 = n('B25024_007E');
  const units20to49 = n('B25024_008E');
  const units50Plus = n('B25024_009E');
  const multiUnits = sumClean([units2, units3to4, units5to9, units10to19, units20to49, units50Plus]);
  const attachedAndMulti = sumClean([attached1, multiUnits]);

  return {
    acsName: row[ix.NAME],
    acsYear: ACS_LABEL,
    population: n('B01003_001E'),
    medianYearBuilt: n('B25035_001E'),
    housingUnits: totalBuilt,
    medianHomeValue: n('B25077_001E'),
    medianGrossRent: n('B25064_001E'),
    medianHouseholdIncome: n('B19013_001E'),
    occupiedUnits: occupied,
    ownerOccupiedUnits: ownerOcc,
    renterOccupiedUnits: renterOcc,
    pctOwnerOccupied: pct(ownerOcc, occupied),
    pctRenterOccupied: pct(renterOcc, occupied),
    pctBuiltBefore1980: pct(pre1980, totalBuilt),
    pctBuiltBefore1960: pct(pre1960, totalBuilt),
    pctBuilt2020Plus: pct(y2020Plus, totalBuilt),
    eraCounts: {
      y2020Plus, y2010_2019, y2000_2009, y1990_1999, y1980_1989,
      y1970_1979, y1960_1969, y1950_1959, y1940_1949, y1939OrEarlier
    },
    eraShares: {
      y2020Plus: pct(y2020Plus, totalBuilt),
      y2010_2019: pct(y2010_2019, totalBuilt),
      y2000_2009: pct(y2000_2009, totalBuilt),
      y1980_1999: pct(y1980_1999, totalBuilt),
      y1960_1979: pct(y1960_1979, totalBuilt),
      pre1960: pct(pre1960, totalBuilt),
      pre1980: pct(pre1980, totalBuilt)
    },
    structureUnits: {
      total: structTotal, detached1, attached1,
      units2, units3to4, units5to9, units10to19, units20to49, units50Plus
    },
    pctSingleFamilyDetached: pct(detached1, structTotal),
    pctTownhomeAttached: pct(attached1, structTotal),
    pctMultiUnit: pct(multiUnits, structTotal),
    pctAttachedOrMultiUnit: pct(attachedAndMulti, structTotal)
  };
}

function normalizeWikidataUri(rawUri) {
  if (!rawUri) return null;
  const m = String(rawUri).match(/(Q\d+)$/);
  return m ? `https://www.wikidata.org/wiki/${m[1]}` : null;
}

async function fetchJsonWithRetry(url, headers = {}, retries = 2) {
  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(25000) });
      if (res.ok) return await res.json();
      lastErr = new Error(`HTTP ${res.status} for ${stripKey(url)}`);
    } catch (err) {
      lastErr = err;
    }
    if (attempt < retries) await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  throw lastErr;
}

async function runSparql(sparql) {
  const url = `${WIKIDATA_ENDPOINT}?format=json&query=${encodeURIComponent(sparql)}`;
  return fetchJsonWithRetry(url, {
    'User-Agent': USER_AGENT,
    Accept: 'application/sparql-results+json'
  });
}

async function fetchWikidataCounties(countyFipsList) {
  const vals = countyFipsList.map((f) => `"${f}"`).join(' ');
  const sparql = `
SELECT ?item ?fips ?label WHERE {
  VALUES ?fips { ${vals} }
  ?item wdt:P882 ?fips .
  OPTIONAL { ?item rdfs:label ?label . FILTER(LANG(?label) = "en") }
}`;
  const data = await runSparql(sparql);
  const byFips = new Map();
  const byLabel = new Map();
  const qids = [];
  for (const b of data?.results?.bindings || []) {
    const uri = normalizeWikidataUri(b.item?.value);
    if (!uri) continue;
    const fips = b.fips?.value?.trim();
    const label = b.label?.value?.trim().toLowerCase();
    if (fips) byFips.set(fips, uri);
    if (label) byLabel.set(label, uri);
    const qm = uri.match(/(Q\d+)$/);
    if (qm) qids.push(qm[1]);
  }
  return { byFips, byLabel, qids: [...new Set(qids)] };
}

async function fetchWikidataGeorgiaPlaces(fips55List, countyQids) {
  const byFips55 = new Map();
  const byNameCounty = new Map();
  const byNameOnly = new Map();

  const fipsVals = fips55List.map((f) => `"${f}"`).join(' ');
  const q1 = `
SELECT ?item ?fips55 ?label WHERE {
  VALUES ?fips55 { ${fipsVals} }
  ?item wdt:P774 ?fips55 .
  OPTIONAL { ?item rdfs:label ?label . FILTER(LANG(?label) = "en") }
}`;
  const d1 = await runSparql(q1);
  for (const b of d1?.results?.bindings || []) {
    const uri = normalizeWikidataUri(b.item?.value);
    const f55 = b.fips55?.value?.trim();
    if (uri && f55 && !byFips55.has(f55)) byFips55.set(f55, uri);
  }

  if (countyQids.length) {
    const cVals = countyQids.map((q) => `wd:${q}`).join(' ');
    const q2 = `
SELECT DISTINCT ?item ?label ?countyLabel WHERE {
  VALUES ?county { ${cVals} }
  ?item wdt:P131 ?county .
  VALUES ?type { wd:Q1093829 wd:Q3957 wd:Q498162 wd:Q15127012 wd:Q1549591 wd:Q515 wd:Q532 }
  ?item wdt:P31 ?type .
  ?item rdfs:label ?label . FILTER(LANG(?label) = "en")
  ?county rdfs:label ?countyLabel . FILTER(LANG(?countyLabel) = "en")
}`;
    const d2 = await runSparql(q2);
    for (const b of d2?.results?.bindings || []) {
      const uri = normalizeWikidataUri(b.item?.value);
      if (!uri) continue;
      const normName = (b.label?.value || '').replace(/,\s*Georgia$/i, '').trim().toLowerCase();
      const countyName = (b.countyLabel?.value || '').replace(/\s+County$/i, '').trim().toLowerCase();
      if (normName && countyName && !byNameCounty.has(`${normName}|${countyName}`)) {
        byNameCounty.set(`${normName}|${countyName}`, uri);
      }
      if (normName && !byNameOnly.has(normName)) byNameOnly.set(normName, uri);
    }
  }
  return { byFips55, byNameCounty, byNameOnly };
}

function escapeRe(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchCensusPlace(cityName, rows, ix) {
  const esc = escapeRe(cityName);
  const candidates = rows.filter((r) =>
    new RegExp(`^${esc} (city|town|CDP|municipality|village), Georgia$`, 'i').test(r[ix.NAME])
  );
  if (candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];
  // Prefer incorporated city/town over CDP (e.g., Mountain Park city in Fulton vs Mountain Park CDP in Gwinnett)
  const pref = candidates.find((r) => / (city|town), Georgia$/i.test(r[ix.NAME]));
  return pref || candidates[0];
}

async function main() {
  const apiKey = readCensusKey();
  const cities = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'cities.json'), 'utf8'));
  const counties = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'counties-pseo.json'), 'utf8'));

  const placeUrlAuth = `https://api.census.gov/data/${YEAR}/acs/acs5?get=${VARS.join(',')}&for=place:*&in=state:13&key=${apiKey}`;
  const countyUrlAuth = `https://api.census.gov/data/${YEAR}/acs/acs5?get=${VARS.join(',')}&for=county:*&in=state:13&key=${apiKey}`;
  const placeSourceUrl = stripKey(placeUrlAuth);
  const countySourceUrl = stripKey(countyUrlAuth);

  console.log('Fetching 2024 ACS 5-Year places & counties from api.census.gov...');
  const [[pHdr, ...pRows], [cHdr, ...cRows]] = await Promise.all([
    fetchJsonWithRetry(placeUrlAuth),
    fetchJsonWithRetry(countyUrlAuth)
  ]);
  const pIx = Object.fromEntries(pHdr.map((h, i) => [h, i]));
  const cIx = Object.fromEntries(cHdr.map((h, i) => [h, i]));

  const matchedCityRows = cities.map((c) => ({
    cityObj: c,
    row: matchCensusPlace(c['City Name'], pRows, pIx)
  }));
  const matchedCountyRows = counties.map((co) => {
    const cleanName = co.name.replace(/\s+County$/i, '').trim();
    const row = cRows.find((r) => r[cIx.NAME].toLowerCase() === `${cleanName.toLowerCase()} county, georgia`);
    return { co, cleanName, row };
  });

  const countyFipsList = matchedCountyRows
    .map(({ row }) => (row ? `13${row[cIx.county]}` : null))
    .filter(Boolean);
  const fips55List = [...new Set(
    matchedCityRows
      .filter(({ row }) => row)
      .flatMap(({ row }) => [`13-${row[pIx.place]}`, `13${row[pIx.place]}`])
  )];

  console.log('Fetching verified Georgia Wikidata Q-IDs from query.wikidata.org...');
  let wdCounties = { byFips: new Map(), byLabel: new Map(), qids: [] };
  let wdPlaces = { byFips55: new Map(), byNameCounty: new Map(), byNameOnly: new Map() };
  try {
    wdCounties = await fetchWikidataCounties(countyFipsList);
    wdPlaces = await fetchWikidataGeorgiaPlaces(fips55List, wdCounties.qids);
  } catch (err) {
    console.warn('Wikidata SPARQL warning (will keep wikidataUri: null where unmatched):', err.message);
  }

  const cityRecords = [];
  const unmatchedCities = [];
  for (const { cityObj: c, row } of matchedCityRows) {
    const cityName = c['City Name'];
    const countyName = c.County || '';
    const slug = toSlug(cityName);
    if (!row) {
      unmatchedCities.push(cityName);
      cityRecords.push({
        slug, city: cityName, county: countyName, zip: c.Zip || '',
        acsName: null, fipsState: '13', fipsPlace: null, acsYear: ACS_LABEL,
        wikidataUri: wdPlaces.byNameCounty.get(`${cityName.toLowerCase()}|${countyName.toLowerCase()}`) || null,
        source_url: placeSourceUrl, retrieved_on: RETRIEVED_ON, foundInAcs: false
      });
      continue;
    }
    const fipsPlace = row[pIx.place];
    const wikidataUri =
      wdPlaces.byFips55.get(`13-${fipsPlace}`) ||
      wdPlaces.byFips55.get(`13${fipsPlace}`) ||
      wdPlaces.byNameCounty.get(`${cityName.toLowerCase()}|${countyName.toLowerCase()}`) ||
      wdPlaces.byNameOnly.get(cityName.toLowerCase()) ||
      null;
    cityRecords.push({
      slug, city: cityName, county: countyName, zip: c.Zip || '',
      fipsState: row[pIx.state], fipsPlace,
      ...parseAcsMetrics(row, pIx),
      wikidataUri,
      wikidata_source_url: wikidataUri ? WIKIDATA_ENDPOINT : null,
      source_url: placeSourceUrl,
      retrieved_on: RETRIEVED_ON
    });
  }

  const countyRecords = [];
  for (const co of counties) {
    const cleanName = co.name.replace(/\s+County$/i, '').trim();
    const row = cRows.find((r) => r[cIx.NAME].toLowerCase() === `${cleanName.toLowerCase()} county, georgia`);
    const fipsCounty = row ? row[cIx.county] : null;
    const fipsFull = fipsCounty ? `13${fipsCounty}` : null;
    const wikidataUri =
      (fipsFull && wdCounties.byFips.get(fipsFull)) ||
      wdCounties.byLabel.get(`${cleanName.toLowerCase()} county`) ||
      null;
    countyRecords.push({
      slug: co.slug, name: co.name, county: cleanName, seat: co.seat || '',
      fipsState: '13', fipsCounty, fipsFull,
      ...(row ? parseAcsMetrics(row, cIx) : { foundInAcs: false, acsYear: ACS_LABEL }),
      wikidataUri,
      wikidata_source_url: wikidataUri ? WIKIDATA_ENDPOINT : null,
      source_url: countySourceUrl,
      retrieved_on: RETRIEVED_ON
    });
  }

  const cityByName = new Map(cityRecords.map((r) => [r.city, r]));
  const homeRingRecords = HOME_RING.map((name) => {
    const rec = cityByName.get(name);
    if (!rec) return { city: name, status: 'NOT FOUND in ACS', source_url: placeSourceUrl, retrieved_on: RETRIEVED_ON };
    return {
      city: rec.city,
      acsName: rec.acsName,
      population: rec.population,
      medianYearBuilt: rec.medianYearBuilt,
      housingUnits: rec.housingUnits,
      pctBuiltBefore1980: rec.pctBuiltBefore1980,
      pctBuilt2020Plus: rec.pctBuilt2020Plus,
      medianHomeValue: rec.medianHomeValue,
      pctOwnerOccupied: rec.pctOwnerOccupied,
      pctSingleFamilyDetached: rec.pctSingleFamilyDetached,
      wikidataUri: rec.wikidataUri,
      source_url: rec.source_url,
      retrieved_on: rec.retrieved_on,
      acsYear: rec.acsYear
    };
  });

  fs.writeFileSync(path.join(ROOT, 'data', 'city-census-2024.json'), JSON.stringify(cityRecords, null, 2), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'data', 'county-census-2024.json'), JSON.stringify(countyRecords, null, 2), 'utf8');
  fs.writeFileSync(path.join(ROOT, 'data', 'census-home-ring.json'), JSON.stringify(homeRingRecords, null, 2), 'utf8');

  const wdCityHits = cityRecords.filter((r) => r.wikidataUri).length;
  const wdCountyHits = countyRecords.filter((r) => r.wikidataUri).length;
  console.log(`Cities: ${cityRecords.length} total | ${cityRecords.length - unmatchedCities.length} ACS matched | ${wdCityHits} Wikidata Q-IDs`);
  if (unmatchedCities.length) console.log('Unmatched ACS cities:', unmatchedCities.join(', '));
  console.log(`Counties: ${countyRecords.length} total | ${countyRecords.filter((r) => r.acsName).length} ACS matched | ${wdCountyHits} Wikidata Q-IDs`);
  console.log(`Home ring updated: ${homeRingRecords.length} records (ACS ${ACS_LABEL})`);
}

main().catch((err) => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});
