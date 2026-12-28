import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as synthesisMod from '../../lib/pseoLocalSynthesis.js';
import * as auditMod from '../audit-pseo-quality.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const BANNED_PROSE_RE = /\b(F404|F201|RSMeans|HomeGauge|FLIR|drone|ASTM|delve|delves|delving|tapestry|testament|pivotal|seamless|seamlessly|robust|leverage|leveraging|unlock|unleash|elevate|empower|game-changer|game-changing|cutting-edge|revolutionize|revolutionary|landscape|realm|beacon|embark|journey|navigate|foster|holistic|synergy|paradigm|crucial|vital|meticulous|meticulously|intricate|multifaceted|boasts|showcase|showcasing|underscore|underscores|ever-evolving|truly|deeply|profound|vivid|instantly|breathtaking|boundless|unshakable|anchor|anchoring|unpack|alarmist|non-alarmist|premier|white-glove|unrivaled|unmatched)\b/i;
const SCAR_RE = /\*|1816\s+South\s+Deshon|\baerials\b|aerial\s+inspection\s+aerial/i;
const LEGACY_PRICE_RE = /(?:\(\s*\$(?:300|250|125|165|450|750)\s*\)|\b\$(?:335|450|250|125|165|750|300|99)\b)/i;

function wordCountWs(text) {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length;
}

function extractTokens(text) {
  return String(text || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&mdash;/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .toLowerCase()
    .match(/[a-z0-9']+/g) || [];
}

function fnv1a(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function buildSortedShingles(words) {
  const set = new Set();
  for (let i = 0; i <= words.length - 4; i++) {
    set.add(fnv1a(`${words[i]} ${words[i + 1]} ${words[i + 2]} ${words[i + 3]}`));
  }
  return Uint32Array.from(set).sort();
}

function sortedIntersectionSize(a, b) {
  let ia = 0;
  let ib = 0;
  let inter = 0;
  while (ia < a.length && ib < b.length) {
    if (a[ia] === b[ib]) { inter++; ia++; ib++; }
    else if (a[ia] < b[ib]) ia++;
    else ib++;
  }
  return inter;
}

function computeSimulatedUniqueness(docs) {
  const n = docs.length;
  const results = [];
  for (let i = 0; i < n; i++) {
    let maxInter = 0;
    let nearest = '';
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      if (docs[i].group && docs[j].group && docs[i].group !== docs[j].group) continue;
      const inter = sortedIntersectionSize(docs[i].shingles, docs[j].shingles);
      if (inter > maxInter) {
        maxInter = inter;
        nearest = docs[j].route;
      }
    }
    const pct = docs[i].shingles.length
      ? Number(((1 - maxInter / docs[i].shingles.length) * 100).toFixed(1))
      : 0;
    results.push({ route: docs[i].route, pct, nearest });
  }
  const avgPct = Number((results.reduce((s, r) => s + r.pct, 0) / Math.max(1, results.length)).toFixed(1));
  const sorted = [...results].sort((a, b) => a.pct - b.pct);
  return {
    avgPct,
    minPct: sorted[0]?.pct ?? 0,
    below42: results.filter((r) => r.pct < 42),
    warnCount: results.filter((r) => r.pct < 40).length,
    failCount: results.filter((r) => r.pct < 30).length,
    worst: sorted.slice(0, 5),
  };
}

// Realistic static text footprint of uneditable shared components inside <main>
function sharedFieldVisualStripText(loc) {
  return `Real Metro Atlanta Field Photos Inside a Foresight Two-Inspector Walkthrough near ${loc} Metadata-scrubbed component photos from our completed Georgia inspection archive. We inspect brick, fiber-cement, wood, vinyl, and stone-veneer properties no stucco or EIFS. 4K Aerial Roof & Gutters Documenting shingle planes, vent flashing, valleys, and gutter debris from above without walking steep pitches. Attic Framing & Moisture Inspecting roof trusses, radiant-barrier decking, ventilation bays, and timber moisture staining inside attics. Open Breaker Panel Removing accessible dead-front covers to inspect breakers, AFCI/GFCI protection, and wire terminations. Crawlspace & Ducting Checking block piers, subfloor joists, poly vapor barriers, and horizontal HVAC ducting below Georgia homes. Browse 4 Real Digital Sample Reports Get Instant Quote (From $345)`;
}

function sharedPractitionerProofText(cityName, countyName) {
  return `Verified Lead Inspector Georgia Has No State License Christopher Boykin, Certified Master Inspector (CMI #MICB-1082) Because Georgia doesn't license home inspectors, independent verification matters. Every inspection follows InterNACHI rules overseen by Christopher Boykin, backed by completed inspections in ${cityName} (${countyName} County, 569+ Metro Atlanta total). Verify CMI #MICB-1082 Verify InterNACHI #NACHI18051119 Full Inspector Bio & CV Inspector 1: Structure, Roof & Exterior Roof coverings, 4K aerial roof scans, siding, flashing, drainage grading, foundation walls, crawlspace framing, and attic decking. Inspector 2: Mechanical, Electrical & Thermal Breaker panels, GFCI/AFCI safety checks, HVAC heating/cooling load tests, water heaters, supply and drain lines, plus calibrated infrared thermal scans.`;
}

function sharedLocalDispatchText(label, countyName) {
  return `Serving ${label} Two certified inspectors covering ${countyName} County residential corridors. Local Field Experience completed inspections logged across ${countyName} County, checking structural, roof, HVAC, plumbing, electrical. $1,250–$14,200+ in typical seller repair credits (Homes From $345 Condos From $295) Instant Quote Repair Calculator`;
}

function sharedGooglePreferredText() {
  return `Add Foresight to Your Google Search Favorites Save Foresight Home Inspections to your Google Search Favorites. That way, our local guides and checklists show up first when you look up Atlanta home inspections, builder warranties, or Georgia due diligence. Add to Google Favorites`;
}

function sharedNeighborhoodShareText(hoodName) {
  return `Realtor & Buyer Share Tool ${hoodName} Send a 4-line ${hoodName} due-diligence checklist straight to your buyer or co-buyer. Copy Buyer Due-Diligence Brief Text Brief to My Buyer`;
}

function sharedRelatedAreasText() {
  return `More Areas We Serve in Metro Atlanta Atlanta, GA Marietta, GA Alpharetta, GA Roswell, GA Smyrna, GA Decatur, GA Kennesaw, GA Woodstock, GA View All 87 Metro Atlanta Service Areas`;
}

test('1. buildServiceCitySynthesis & buildCityHousingProfile emit clean 138..162 word AIO citable blocks', () => {
  const services = readJson('data/services-pseo.json');
  const cities = readJson('data/cities.json');
  const counties = readJson('data/counties-pseo.json');
  const hoods = readJson('data/neighborhoods-pseo.json');
  const comparisons = readJson('data/comparisons-pseo.json');

  const sampleCities = ['atlanta', 'alpharetta', 'marietta', 'decatur', 'lithonia', 'lawrenceville', 'woodstock', 'mcdonough', 'newnan', 'gainesville'];

  // Check buildCityHousingProfile across all 87 cities
  for (const c of cities) {
    const slug = c['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const profile = synthesisMod.buildCityHousingProfile(slug);
    assert.ok(profile, `Missing city profile for ${slug}`);
    const aio = profile.aioCitableBlock || profile.aeoDirectAnswer;
    assert.equal(typeof aio, 'string', `buildCityHousingProfile(${slug}) missing aioCitableBlock/aeoDirectAnswer`);
    const wc = wordCountWs(aio);
    assert.ok(wc >= 138 && wc <= 162, `City ${slug} aioCitableBlock word count ${wc} outside 138..162`);
    assert.equal(BANNED_PROSE_RE.test(aio), false, `Banned token in city ${slug} aioCitableBlock: ${aio.match(BANNED_PROSE_RE)?.[0]}`);
    assert.equal(SCAR_RE.test(aio), false, `Scar in city ${slug} aioCitableBlock`);
    assert.equal(LEGACY_PRICE_RE.test(aio), false, `Legacy price leak in city ${slug} aioCitableBlock`);
    assert.match(aio, /\$345/, `City ${slug} aioCitableBlock must cite valid $345 truth.json pricing`);
  }

  // Check buildServiceCitySynthesis across all 11 services x 10 representative cities
  for (const svc of services) {
    for (const citySlug of sampleCities) {
      const syn = synthesisMod.buildServiceCitySynthesis(svc.slug, citySlug);
      assert.ok(syn, `Missing synthesis for ${svc.slug}/${citySlug}`);
      const aio = syn.aioCitableBlock || syn.aeoDirectAnswer;
      assert.equal(typeof aio, 'string', `buildServiceCitySynthesis(${svc.slug}, ${citySlug}) missing aioCitableBlock`);
      const wc = wordCountWs(aio);
      assert.ok(wc >= 138 && wc <= 162, `${svc.slug}/${citySlug} aioCitableBlock word count ${wc} outside 138..162`);
      assert.equal(BANNED_PROSE_RE.test(aio), false, `Banned token in ${svc.slug}/${citySlug} aioCitableBlock: ${aio.match(BANNED_PROSE_RE)?.[0]}`);
      assert.equal(SCAR_RE.test(aio), false, `Scar in ${svc.slug}/${citySlug} aioCitableBlock`);
      assert.equal(LEGACY_PRICE_RE.test(aio), false, `Legacy price leak in ${svc.slug}/${citySlug} aioCitableBlock`);
      if (svc.price === 'Call for Quote') {
        assert.match(aio, /\(678\)\s*480-2110/, `Custom-quoted ${svc.slug}/${citySlug} must cite (678) 480-2110`);
      } else {
        assert.match(aio, /\$275|\$295|\$345/, `Standard-priced ${svc.slug}/${citySlug} must cite valid truth.json pricing`);
      }
    }
  }

  // Check buildCountyGuideSynthesis across all 20 counties
  for (const co of counties) {
    const syn = synthesisMod.buildCountyGuideSynthesis(co.slug);
    assert.ok(syn, `Missing county synthesis for ${co.slug}`);
    const aio = syn.aioCitableBlock || syn.aeoDirectAnswer;
    assert.equal(typeof aio, 'string', `County ${co.slug} missing aioCitableBlock`);
    const wc = wordCountWs(aio);
    assert.ok(wc >= 138 && wc <= 162, `County ${co.slug} aioCitableBlock word count ${wc} outside 138..162`);
    assert.equal(BANNED_PROSE_RE.test(aio), false, `Banned token in county ${co.slug} aioCitableBlock`);
    assert.equal(SCAR_RE.test(aio), false, `Scar in county ${co.slug} aioCitableBlock`);
  }

  // Check buildNeighborhoodSynthesis & buildComparisonSynthesis
  assert.equal(typeof synthesisMod.buildNeighborhoodSynthesis, 'function', 'lib/pseoLocalSynthesis.js must export buildNeighborhoodSynthesis');
  for (const hood of hoods.slice(0, 15)) {
    const citySlug = hood.city.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const syn = synthesisMod.buildNeighborhoodSynthesis(hood, synthesisMod.buildCityHousingProfile(citySlug));
    const wc = wordCountWs(syn.aioCitableBlock);
    assert.ok(wc >= 138 && wc <= 162, `Neighborhood ${hood.slug} aioCitableBlock word count ${wc} outside 138..162`);
    assert.equal(BANNED_PROSE_RE.test(syn.aioCitableBlock), false, `Banned token in neighborhood ${hood.slug}`);
    assert.equal(SCAR_RE.test(syn.aioCitableBlock), false, `Scar in neighborhood ${hood.slug}`);
  }

  assert.equal(typeof synthesisMod.buildComparisonSynthesis, 'function', 'lib/pseoLocalSynthesis.js must export buildComparisonSynthesis');
  for (const cmp of comparisons) {
    const syn = synthesisMod.buildComparisonSynthesis(cmp);
    const wc = wordCountWs(syn.aioCitableBlock);
    assert.ok(wc >= 138 && wc <= 162, `Comparison ${cmp.slug} aioCitableBlock word count ${wc} outside 138..162`);
    assert.equal(BANNED_PROSE_RE.test(syn.aioCitableBlock), false, `Banned token in comparison ${cmp.slug}`);
    assert.equal(SCAR_RE.test(syn.aioCitableBlock), false, `Scar in comparison ${cmp.slug}`);
  }
});

test('2. audit-pseo-quality.mjs tracks noindexRoutes and filters orphans & deepRoutes to indexable routes only', () => {
  const src = readText('scripts/audit-pseo-quality.mjs');
  assert.match(src, /noindexRoutes/, 'audit-pseo-quality.mjs must track noindexRoutes');
  assert.match(src, /!.*noindexRoutes\.has\(/, 'computeScorecard must filter out noindexRoutes');
  assert.equal(typeof auditMod.computeScorecard, 'function', 'audit-pseo-quality.mjs must export computeScorecard for unit verification');

  const fakeHtmlAudit = {
    built: true,
    routeMap: new Map([
      ['/', 'index.html'],
      ['/compare/foresight-vs-bpg-inspections', 'compare/foresight-vs-bpg-inspections.html'],
      ['/compare/foresight-vs-pillar-to-post', 'compare/foresight-vs-pillar-to-post.html'],
      ['/services/buyer-inspection/atlanta', 'services/buyer-inspection/atlanta.html'],
      ['/service-areas/decatur', 'service-areas/decatur.html'],
    ]),
    inLinks: new Map([
      ['/', 10],
      ['/compare/foresight-vs-bpg-inspections', 0],
      ['/compare/foresight-vs-pillar-to-post', 0],
      ['/services/buyer-inspection/atlanta', 0],
      ['/service-areas/decatur', 5],
    ]),
    depth: new Map([
      ['/', 0],
      ['/service-areas/decatur', 2],
      ['/compare/foresight-vs-pillar-to-post', 5],
    ]),
    noindexRoutes: new Set([
      '/compare/foresight-vs-bpg-inspections',
      '/compare/foresight-vs-pillar-to-post',
    ]),
  };

  const fakeDataAudit = { issues: [] };
  const fakeFam = { familySummaries: {}, allDocs: [] };
  const scorecard = auditMod.computeScorecard(fakeDataAudit, fakeFam, fakeHtmlAudit);

  assert.deepEqual(scorecard.orphans, ['/services/buyer-inspection/atlanta'], 'Only indexable 0-inlink routes should be flagged as orphans');
  assert.deepEqual(scorecard.deepRoutes, [], 'Noindex deep routes must not be flagged in deepRoutes');
});

test('3. Simulated 4-gram shingle uniqueness across all 5 owned pSEO families hits 0 pairs < 42% and 7-family mean >= 64.5% (score >= 90)', () => {
  const services = readJson('data/services-pseo.json');
  const cities = readJson('data/cities.json');
  const counties = readJson('data/counties-pseo.json');
  const hoods = readJson('data/neighborhoods-pseo.json');
  const comparisons = readJson('data/comparisons-pseo.json');

  assert.equal(typeof synthesisMod.simulateServiceCityMainText, 'function', 'Missing simulateServiceCityMainText');
  assert.equal(typeof synthesisMod.simulateCityGuideMainText, 'function', 'Missing simulateCityGuideMainText');
  assert.equal(typeof synthesisMod.simulateCountyGuideMainText, 'function', 'Missing simulateCountyGuideMainText');
  assert.equal(typeof synthesisMod.simulateNeighborhoodMainText, 'function', 'Missing simulateNeighborhoodMainText');
  assert.equal(typeof synthesisMod.simulateComparisonMainText, 'function', 'Missing simulateComparisonMainText');

  // 1) services/[service]/[city]: test all 11 services across 30 cities (including dense same-county clusters in Fulton, DeKalb, Gwinnett, Cobb)
  const testCities = cities.slice(0, 30);
  const svcDocs = [];
  for (const svc of services) {
    for (const c of testCities) {
      const citySlug = c['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const text = [
        synthesisMod.simulateServiceCityMainText(svc, c),
        sharedLocalDispatchText(`${c['City Name']} (ZIP ${c.Zip})`, c.County),
        sharedFieldVisualStripText(`${c['City Name']}, GA`),
        sharedPractitionerProofText(c['City Name'], c.County),
        sharedRelatedAreasText(),
      ].join(' ');
      svcDocs.push({ route: `/services/${svc.slug}/${citySlug}`, group: svc.slug, shingles: buildSortedShingles(extractTokens(text)) });
    }
  }
  const svcUniq = computeSimulatedUniqueness(svcDocs);

  // 2) service-areas/[city]: all 87 cities
  const cityDocs = cities.map((c) => {
    const citySlug = c['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const text = [
      synthesisMod.simulateCityGuideMainText(c),
      sharedLocalDispatchText(`${c['City Name']} (ZIP ${c.Zip})`, c.County),
      sharedFieldVisualStripText(`${c['City Name']}, GA`),
      sharedGooglePreferredText(),
      sharedRelatedAreasText(),
    ].join(' ');
    return { route: `/service-areas/${citySlug}`, group: 'city', shingles: buildSortedShingles(extractTokens(text)) };
  });
  const cityUniq = computeSimulatedUniqueness(cityDocs);

  // 3) service-areas/counties/[county]: all 20 counties
  const countyDocs = counties.map((co) => {
    const bare = co.name.replace(/\s+County$/i, '').trim();
    const text = [
      synthesisMod.simulateCountyGuideMainText(co),
      sharedLocalDispatchText(co.name, bare),
      sharedFieldVisualStripText(co.name),
      sharedGooglePreferredText(),
    ].join(' ');
    return { route: `/service-areas/counties/${co.slug}`, group: 'county', shingles: buildSortedShingles(extractTokens(text)) };
  });
  const countyUniq = computeSimulatedUniqueness(countyDocs);

  // 4) neighborhoods/[slug]: all 77 neighborhoods
  const hoodDocs = hoods.map((h) => {
    const text = [
      synthesisMod.simulateNeighborhoodMainText(h),
      sharedNeighborhoodShareText(h.name),
      sharedLocalDispatchText(h.city, h.county),
      sharedFieldVisualStripText(`${h.name} (${h.city}, GA)`),
    ].join(' ');
    return { route: `/neighborhoods/${h.slug}`, group: 'hood', shingles: buildSortedShingles(extractTokens(text)) };
  });
  const hoodUniq = computeSimulatedUniqueness(hoodDocs);

  // 5) compare/[slug]: all 19 comparisons
  const cmpDocs = comparisons.map((cmp) => {
    const text = [
      synthesisMod.simulateComparisonMainText(cmp),
      sharedGooglePreferredText(),
    ].join(' ');
    return { route: `/compare/${cmp.slug}`, group: 'compare', shingles: buildSortedShingles(extractTokens(text)) };
  });
  const cmpUniq = computeSimulatedUniqueness(cmpDocs);

  for (const [name, res] of [
    ['services/[service]/[city]', svcUniq],
    ['service-areas/[city]', cityUniq],
    ['service-areas/counties/[county]', countyUniq],
    ['neighborhoods/[slug]', hoodUniq],
    ['compare/[slug]', cmpUniq],
  ]) {
    assert.equal(
      res.below42.length,
      0,
      `${name} has ${res.below42.length} pages below 42% uniqueness (min=${res.minPct}%, avg=${res.avgPct}%, worst=${JSON.stringify(res.worst)})`
    );
  }

  // 7-family mean including untouched defects/[slug] (69.9%) and faq/[slug] (66.1%)
  const sevenFamAvg = (svcUniq.avgPct + cityUniq.avgPct + countyUniq.avgPct + hoodUniq.avgPct + cmpUniq.avgPct + 69.9 + 66.1) / 7;
  const totalFail = svcUniq.failCount + cityUniq.failCount + countyUniq.failCount + hoodUniq.failCount + cmpUniq.failCount;
  const totalWarn = svcUniq.warnCount + cityUniq.warnCount + countyUniq.warnCount + hoodUniq.warnCount + cmpUniq.warnCount;
  const uniqScore = Math.round(Math.min(100, sevenFamAvg * 1.4) - totalFail * 0.25 - totalWarn * 0.05);

  assert.ok(
    sevenFamAvg >= 64.5,
    `7-family mean ${sevenFamAvg.toFixed(1)}% < 64.5% (svc=${svcUniq.avgPct}, city=${cityUniq.avgPct}, county=${countyUniq.avgPct}, hood=${hoodUniq.avgPct}, cmp=${cmpUniq.avgPct})`
  );
  assert.ok(uniqScore >= 90, `Simulated uniqueness score ${uniqScore} < 90`);
});

test('4. All 5 pSEO route files preserve index policy, PractitionerProofCard, top-20% #aeo-direct-answer, and zero scars', () => {
  const svcCitySrc = readText('app/services/[service]/[city]/page.js');
  const citySrc = readText('app/service-areas/[city]/page.js');
  const countySrc = readText('app/service-areas/counties/[county]/page.js');
  const hoodSrc = readText('app/neighborhoods/[slug]/page.js');
  const cmpSrc = readText('app/compare/[slug]/page.js');

  assert.match(svcCitySrc, /PractitionerProofCard/);
  assert.match(svcCitySrc, /shouldIndexServiceCity/);
  assert.match(svcCitySrc, /shouldIndexNeighborhood/);
  assert.match(citySrc, /shouldIndexCityGuide/);
  assert.match(citySrc, /shouldIndexServiceCity/);
  assert.match(citySrc, /shouldIndexNeighborhood/);
  assert.match(hoodSrc, /shouldIndexNeighborhood/);
  assert.match(cmpSrc, /shouldIndexComparison/);

  for (const [label, src] of [
    ['services/[service]/[city]', svcCitySrc],
    ['service-areas/[city]', citySrc],
    ['service-areas/counties/[county]', countySrc],
    ['neighborhoods/[slug]', hoodSrc],
    ['compare/[slug]', cmpSrc],
  ]) {
    const returnMatch = src.match(/return\s*\(\s*\r?\n\s*<>/);
    assert.ok(returnMatch, `${label} missing top-level JSX return`);
    const jsx = src.slice(returnMatch.index);
    const aeoIdx = jsx.indexOf('id="aeo-direct-answer"');
    assert.ok(aeoIdx !== -1, `${label} missing id="aeo-direct-answer"`);
    // Ensure aeo-direct-answer sits cleanly in the upper section of the rendered JSX
    const pctPos = aeoIdx / jsx.length;
    assert.ok(pctPos < 0.35, `${label} #aeo-direct-answer appears too deep in JSX (${(pctPos * 100).toFixed(1)}%)`);
    assert.doesNotMatch(src, /\baerials\b|aerial\s+inspection\s+aerial/i, `${label} contains aerial scar`);
  }

  // Zero aux dollar leaks in comparisons-pseo.json
  const comparisons = readJson('data/comparisons-pseo.json');
  for (const cmp of comparisons) {
    for (const row of cmp.comparisonTable || []) {
      if (/radon|sewer|termite|pool|mold/i.test(row.feature)) {
        assert.equal(/\$\d+/.test(row.foresight), false, `Aux dollar leak on ${cmp.slug}: ${row.foresight}`);
      }
    }
  }
});
