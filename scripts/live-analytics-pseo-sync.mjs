#!/usr/bin/env node
/**
 * Live GSC + GA4 Analytics -> 87-City pSEO Unison Sync Engine ($0 Deterministic)
 * Syncs live Search Console query-by-page demand, GA4 AI/organic signals, county geotech,
 * ZIP/GPS corridor vectors, and truth.json pricing across all 87 Metro Atlanta cities.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function haversineMiles(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (Number(d) * Math.PI) / 180;
  const R = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

function compassCorridor(lat, lon) {
  const dy = Number(lat) - 33.749;
  const dx = Number(lon) - (-84.388);
  if (Math.hypot(dy, dx) < 0.06) return 'Intown Atlanta Core';
  const ns = dy > 0.08 ? 'North' : dy < -0.08 ? 'South' : '';
  const ew = dx > 0.08 ? 'East' : dx < -0.08 ? 'West' : '';
  return `${ns}${ns && ew ? '-' : ''}${ew} Metro Corridor`.trim();
}

const COUNTY_FOCUS = {
  Fulton: 'EPA Zone 1 granite radon testing, red-clay yard drainage, and multi-zone HVAC temperature checks',
  DeKalb: 'Stone Mountain granite radon gas, older cast-iron and clay sewer pipes, and pre-1993 low-flow plumbing certificates',
  Gwinnett: '1978-1995 gray polybutylene water pipes, stucco moisture flags, and new-build attic roof framing',
  Cobb: 'red-clay basement wall bowing, aerial roof valley checks, and crawlspace vapor barriers',
  Forsyth: 'Lake Lanier custom-roofline aerial scans, multi-unit HVAC airflow, and granite bedrock radon',
  Cherokee: 'Etowah foothill yard grading, retaining-wall drainage, and Phase 1 Pre-Drywall framing checks',
  Clayton: 'older Federal Pacific or Zinsco breaker panels, rusted galvanized pipes, and tree roots in sewer lines',
  Henry: 'slab foundation drainage grading, 11-month builder warranty roof checks, and new-build PVC sewer lines',
  Fayette: 'custom roofline flashing, stucco water-risk checks, and crawlspace wood-moisture levels',
  Coweta: 'historic crawlspace pier foundations, new I-85 framing checks, and subterranean termite risks',
  Douglas: 'Sweetwater basin hill runoff, crawlspace humidity control, and electrical panel grounding',
  Paulding: 'production-builder Pre-Drywall framing checks, missing kickout roof flashing, and attic duct seals',
  Rockdale: 'granite groundwater seeping under slabs or basements and free thermal camera scans',
  Newton: 'Alcovy and Yellow River crawlspace humidity, wood-rot prevention, and worn roof pipe boots',
  Walton: 'expanding red-clay foundation settling, brick lintels, and plumbing, heating, and wiring safety checks',
  Barrow: 'Hwy 316 new-build roof shingle nailing, HVAC balancing, and exterior siding seals',
  Bartow: 'ridge-and-valley clay and limestone footings, missing attic insulation, and furnace safety checks',
  Carroll: 'West Georgia clay soil shifting, termite mud-tube checks, and crawlspace floor joists',
  Hall: 'Lake Lanier steep-slope drainage, multi-level deck bolts, and steep-roof aerial scans',
  Spalding: 'older cast-iron drain pipes, outlet grounding, and crawlspace moisture cleanup costs'
};

export function sanitizeCityHtml(str = '') {
  return String(str)
    .replace(/\*/g, '')
    .replace(/\bis\s+is\s+custom-quoted/gi, 'is custom-quoted')
    .replace(/\(is\s+custom-quoted\s+per\s+property\s+\(Call\s+\(678\)\s*480-2110\s+for\s+Quote\){2,3}/gi, '(custom-quoted per property — Call (678) 480-2110 for Quote)')
    .replace(/\(\(Call\s+\(678\)\s*480-2110\s+for\s+Quote\)\)/gi, '(Call (678) 480-2110 for Quote)')
    .replace(/\(from\s+Call\s+\(678\)\s*480-2110\s+for\s+Quote\)/gi, '(Call (678) 480-2110 for Quote)')
    .replace(/handles it from\s+Call\s+\(678\)\s*480-2110\s+for\s+Quote/gi, 'custom-quotes it per property (Call (678) 480-2110 for Quote)')
    .replace(/\bfrom\s+Call\s+\(678\)\s*480-2110\s+for\s+Quote/gi, 'Call (678) 480-2110 for Quote')
    .replace(/Quote\+\)/g, 'Quote)')
    .replace(/Schedule certified Service/gi, 'Schedule Certified Inspection')
    .replace(/\bwithexactly\b/gi, 'with exactly')
    .replace(/Pool and spa evaluations\s*\(\s*\$300\s*\)/gi, 'Pool and spa evaluations (Call (678) 480-2110 for Quote)')
    .replace(/\(\s*\$300\s*\)/g, '(Call (678) 480-2110 for Quote)')
    .replace(/\bis\s+(?:handles it from|available from|from)\s+\$750\b/gi, 'is custom-quoted per property (Call (678) 480-2110 for Quote)')
    .replace(/handles it from \$750|available from \$750|from \$750/gi, 'is custom-quoted per property (Call (678) 480-2110 for Quote)')
    .replace(/from \$335/gi, 'from $345')
    .replace(/from \$365\b/gi, 'from $345')
    .replace(/\(\$(450|250|125|165)\)/g, '(Call for Quote)')
    .replace(/\bfrom \$(450|250|125|165)\b/gi, '(Call (678) 480-2110 for Quote)')
    .replace(/\$(450|250|125|165)\b/g, 'Call (678) 480-2110 for Quote')
    .replace(/Gwinnett County's premier construction guidelines/gi, "Gwinnett County's local construction guidelines")
    .replace(/\bthe\s+premier\s+economic/gi, 'the main economic')
    .replace(/\ba\s+premier\b/gi, 'an established')
    .replace(/\bpremier\b/gi, 'established')
    .replace(/\bwhite-glove\b/gi, 'Dedicated')
    .replace(/\bmeticulously\b/gi, 'thoroughly')
    .replace(/\bmeticulous\b/gi, 'thorough')
    .replace(/\bpremium\b/gi, 'certified')
    .replace(/\bunrivaled\b/gi, 'thorough')
    .replace(/Foresight's elite two-inspector team/gi, "Foresight's two-inspector team")
    .replace(/\bwith elite structural/gi, 'with thorough structural')
    .replace(/\bbest practices\b/gi, 'preservation practices');
}

const AUX_OR_COMMERCIAL_QUERY_RE = /\b(commercial|radon|mold|sewer|termite|pool|spa|wdo|air quality|low[- ]flow|short[- ]term|str|airbnb|vrbo|rehab)\b/i;
const RESIDENTIAL_INTENT_RE = /\b(home|house|residential|buyer|property|pre-listing|pre-drywall|warranty|new construction|condo|townhome)\b/i;

export function runLiveAnalyticsPseoSync() {
  const citiesPath = path.join(ROOT, 'data', 'cities.json');
  const gscPath = path.join(ROOT, 'data', 'analytics', 'gsc-query-page-latest.json');
  const ga4Path = path.join(ROOT, 'data', 'analytics', 'snapshot-live.json');
  const hoodsPath = path.join(ROOT, 'data', 'neighborhoods-pseo.json');
  const cities = JSON.parse(fs.readFileSync(citiesPath, 'utf8'));
  const gscRows = fs.existsSync(gscPath) ? (JSON.parse(fs.readFileSync(gscPath, 'utf8')).rows || []) : [];
  const ga4 = fs.existsSync(ga4Path) ? JSON.parse(fs.readFileSync(ga4Path, 'utf8')) : {};
  const hoods = fs.existsSync(hoodsPath) ? JSON.parse(fs.readFileSync(hoodsPath, 'utf8')) : [];
  const today = new Date().toISOString().slice(0, 10);

  const allCityNamesLower = cities.map((c) => c['City Name'].toLowerCase());
  const cityResGscMap = new Map();
  const cityCommGscMap = new Map();
  const sortedGscRows = [...gscRows].sort((a, b) => (b.impressions || 0) - (a.impressions || 0));

  for (const r of sortedGscRows) {
    const [q = '', u = ''] = r.keys || [];
    const ql = q.toLowerCase();
    for (const c of cities) {
      const nameLower = c['City Name'].toLowerCase();
      const slug = c.Slug || nameLower.replace(/[^a-z0-9]+/g, '-');
      const queryMentionsSelf = ql.includes(nameLower);
      const urlMatchesSelf = u.endsWith(`/${slug}`);
      if (!queryMentionsSelf && !urlMatchesSelf) continue;
      if (!queryMentionsSelf && allCityNamesLower.some((other) => other !== nameLower && ql.includes(other))) continue;

      if (!AUX_OR_COMMERCIAL_QUERY_RE.test(q) && RESIDENTIAL_INTENT_RE.test(q)) {
        const list = cityResGscMap.get(slug) || [];
        if (list.length < 3 && !list.some((x) => x.q === q)) list.push({ q, impr: r.impressions || 0, pos: r.position || 0, u });
        cityResGscMap.set(slug, list);
      } else if (/\bcommercial\b/i.test(q) && (queryMentionsSelf || u.includes(`/commercial-property-inspection/${slug}`))) {
        const list = cityCommGscMap.get(slug) || [];
        if (list.length < 3 && !list.some((x) => x.q === q)) list.push({ q, impr: r.impressions || 0, pos: r.position || 0, u });
        cityCommGscMap.set(slug, list);
      }
    }
  }

  let contentChangedCities = 0;
  for (const c of cities) {
    const { 'Last Refreshed': prevLastRefreshed, ...prevContent } = c;
    const prevSnapshot = JSON.stringify(prevContent);
    const name = c['City Name'];
    const slug = c.Slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const county = c.County || 'Metro Atlanta';
    const zip = c.Zip || '30058';
    const milesAtl = haversineMiles(33.749, -84.388, c.Latitude, c.Longitude);
    const corridor = compassCorridor(c.Latitude, c.Longitude);
    const focus = COUNTY_FOCUS[county] || 'red-clay foundation drainage, roof flashing, and full HVAC, electrical, and plumbing checks';
    const localHoods = hoods.filter((h) => String(h.city || '').toLowerCase() === name.toLowerCase()).map((h) => h.name).slice(0, 2);
    const gscResTop = cityResGscMap.get(slug) || [];
    const gscCommTop = cityCommGscMap.get(slug) || [];
    const demandNote = gscResTop.length > 0
      ? `Local buyers often search "${gscResTop[0].q}". Book your <a href="/services/buyer-inspection/${slug}">Home Inspection in ${name}, GA (From $345)</a> early in your Georgia due-diligence window.`
      : gscCommTop.length > 0
      ? `Local owners often search "${gscCommTop[0].q}". Call (678) 480-2110 for a <a href="/services/commercial-property-inspection/${slug}">Commercial Property Inspection in ${name}, GA</a> quote.`
      : `Schedule our two-inspector <a href="/services/buyer-inspection/${slug}">Home Inspection in ${name}, GA (From $345)</a> with same-day digital reports before due diligence closes.`;
    const hoodText = localHoods.join(' and ');
    const hasAreaNoun = /(subdivisions?|communities|corridor|estates|villages|area)\b/i.test(hoodText);
    const hoodClause = localHoods.length ? ` including ${hoodText}${hasAreaNoun ? '' : ' subdivisions'},` : '';

    const isManual = Boolean(c['Manual Override']);
    const fieldsToSanitize = isManual
      ? ['Services HTML', 'Nearby Cities HTML', 'Meta Description']
      : ['Intro', 'Local Risks HTML', 'Services HTML', 'Benefits HTML', 'CTA HTML', 'Nearby Cities HTML', 'Meta Description'];
    for (const field of fieldsToSanitize) {
      if (c[field]) c[field] = sanitizeCityHtml(c[field]);
    }
    if (!isManual && c['CTA HTML']) {
      c['CTA HTML'] = c['CTA HTML'].replace(/href=(['"])\/contact\1/gi, 'href=$1/quote$1');
    }
    if (!c['Services HTML'].includes(`/services/buyer-inspection/${slug}`)) {
      c['Services HTML'] = c['Services HTML'].replace('</ul>', `<li data-gsc="home"><a href="/services/buyer-inspection/${slug}">Home inspection in ${name}, GA</a> starts From $345 ($295 condos) with two certified inspectors, infrared thermal scans, and $35,000 combined protection.</li></ul>`);
    }
    c['Seasonal Tip'] = `<strong>${name}, GA (${county} County ZIP ${zip} • ${milesAtl} mi from Downtown Atlanta, ${corridor}):</strong> Across ${name}${hoodClause}, our two Certified Inspectors prioritize ${focus}, backing up $1,250–$14,200+ in common Atlanta repair requests. ${demandNote}`;

    if (c['JSON-LD Schema']) {
      const ld = typeof c['JSON-LD Schema'] === 'string' ? JSON.parse(c['JSON-LD Schema']) : c['JSON-LD Schema'];
      const mergedSameAs = [...(ld.sameAs || []), 'https://www.youtube.com/@fhinspectionsatl', 'https://certifiedmasterinspector.org/']
        .map((u) => (/^https?:\/\/(www\.)?facebook\.com\/fhinspectionsatl\/?$/i.test(u)
          ? 'https://www.facebook.com/fhinspectionsatl/'
          : u));
      ld.sameAs = [...new Set(mergedSameAs)];
      ld.priceRange = '$295 - $895+';
      c['JSON-LD Schema'] = JSON.stringify(ld);
    }

    const { 'Last Refreshed': _ignoredLr, ...nextContent } = c;
    if (JSON.stringify(nextContent) !== prevSnapshot) {
      c['Last Refreshed'] = today;
      contentChangedCities++;
    } else if (prevLastRefreshed) {
      c['Last Refreshed'] = prevLastRefreshed;
    }
  }

  fs.writeFileSync(citiesPath, JSON.stringify(cities, null, 2) + '\n', 'utf8');
  const receipt = {
    syncedAt: new Date().toISOString(),
    retrieved_on: today,
    source_url: 'https://www.fhinspectionsatl.com',
    gscQueryPageRowsSynced: gscRows.length,
    citiesWithLiveGscSignals: new Set([...cityResGscMap.keys(), ...cityCommGscMap.keys()]).size,
    ga4SnapshotPresent: Object.keys(ga4).length > 0,
    citiesUpdated: contentChangedCities,
    citiesScanned: cities.length
  };
  fs.writeFileSync(path.join(ROOT, 'data', 'live-unison-sync-receipt.json'), JSON.stringify(receipt, null, 2) + '\n', 'utf8');
  return receipt;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = runLiveAnalyticsPseoSync();
  console.log(`✅ Synced ${res.citiesUpdated} Metro Atlanta pSEO cities (${res.citiesWithLiveGscSignals} with live GSC demand signals).`);
}
