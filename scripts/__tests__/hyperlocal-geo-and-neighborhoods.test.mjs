import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('1. Geo API & next.config.mjs prevent CDN cross-city caching and keep lowercase Base64 rescues', () => {
  assert.equal(fs.existsSync(path.join(ROOT, 'middleware.js')), false, 'middleware.js must not exist');
  const proxyPath = path.join(ROOT, 'proxy.js');
  if (fs.existsSync(proxyPath)) {
    const proxyCode = fs.readFileSync(proxyPath, 'utf8');
    assert.match(proxyCode, /headers\.set\(\s*['"]Vary['"]/, 'proxy.js must set Vary header');
    assert.match(proxyCode, /['"]Accept['"]/, 'proxy.js must negotiate Accept header');
    assert.doesNotMatch(proxyCode, /\bfetch\s*\(/, 'proxy.js must not call fetch(');
    assert.doesNotMatch(proxyCode, /\/api\/geo/, 'proxy.js must not reference /api/geo');
    assert.doesNotMatch(proxyCode, /public,\s*max-age|s-maxage/i, 'proxy.js must not set public/s-maxage CDN caching');
  }

  const routeCode = read('app/api/geo/route.js');
  assert.match(routeCode, /Cache-Control['"]:\s*['"][^'"]*private/i);
  assert.match(routeCode, /CDN-Cache-Control['"]:\s*['"][^'"]*no-store/i);
  assert.match(routeCode, /Vercel-CDN-Cache-Control['"]:\s*['"][^'"]*no-store/i);
  assert.doesNotMatch(routeCode, /public,\s*max-age=86400,\s*s-maxage=86400/);

  const nextCfg = read('next.config.mjs');
  assert.ok(nextCfg.includes("Content-Security-Policy-Report-Only"), 'CSP report-only must remain');
  assert.ok(nextCfg.includes("'/services/bmV3LWNvbn(.*)'"), 'Mixed-case Base64 rescue must remain');

  const catchAllIdx = nextCfg.indexOf("source: '/((?!sample-report");
  const geoRuleIdx = nextCfg.indexOf("source: '/api/geo'");
  assert.ok(geoRuleIdx > catchAllIdx && catchAllIdx !== -1, '/api/geo header rule must follow catch-all');
  const geoBlock = nextCfg.slice(geoRuleIdx, geoRuleIdx + 500);
  assert.match(geoBlock, /CDN-Cache-Control[^}]*private,\s*no-store/);
  assert.match(geoBlock, /Vercel-CDN-Cache-Control[^}]*private,\s*no-store/);

  const lowerPrefixes = [
    'bmv3lwnvbn', 'ynv5zxitaw5z', 'chjllwryexdh', 'mtetbw9udgg', 'y29tbwvyy2lh',
    'c2v3zxitc2nv', 'bw9szc10zxn0', 'cmfkb24tdgvz', 'cg9vbc1pbnnw', 'dgvybwl0zs1p', 'chjllwxpc3rp'
  ];
  for (const p of lowerPrefixes) {
    assert.ok(nextCfg.includes(`'/services/${p}(.*)'`), `Missing lowercase Base64 redirect for ${p}`);
  }
});

test('2. Client geo updater resolves routes synchronously, skips bots, and avoids CLS', () => {
  const updater = read('app/components/GeoCityClientUpdater.js');
  assert.ok(updater.includes('/neighborhoods/'), 'Must handle neighborhood routes');
  assert.ok(updater.includes('counties'), 'Must handle county routes');
  assert.match(updater, /Googlebot|bot\|crawl/i, 'Must skip bots before fetching /api/geo');
  assert.doesNotMatch(updater, /8500/, 'Must not stall 8500ms before geo lookup');
  assert.match(updater, /requestIdleCallback|1200|900/, 'Must schedule fast idle geo lookup');

  const banner = read('app/components/GeoTrustBanner.js');
  assert.match(banner, /whiteSpace:\s*['"]nowrap['"]/);
  assert.match(banner, /overflow:\s*['"]hidden['"]/);
  assert.ok(banner.includes('geo-trust-city-label'));
});

test('3. Neighborhoods pSEO covers all 20 counties, 15+ Atlanta enclaves, and passes uniqueness + truth gates', () => {
  const hoods = JSON.parse(read('data/neighborhoods-pseo.json'));
  const counties = JSON.parse(read('data/counties-pseo.json'));
  const cities = JSON.parse(read('data/cities.json'));
  const services = JSON.parse(read('data/services-pseo.json'));
  const serviceSlugs = new Set(services.map((s) => s.slug));
  const cityNames = new Set(cities.map((c) => c['City Name'].toLowerCase()));

  assert.ok(hoods.length >= 58, `Expected >= 58 neighborhoods, got ${hoods.length}`);
  const atlCount = hoods.filter((h) => h.city === 'Atlanta').length;
  assert.ok(atlCount >= 15, `Expected >= 15 Atlanta neighborhoods, got ${atlCount}`);

  const hoodCounties = new Set(hoods.map((h) => h.county.toLowerCase()));
  for (const c of counties) {
    const bare = c.name.replace(/\s+County$/i, '').toLowerCase();
    assert.ok(hoodCounties.has(bare), `Missing neighborhood coverage for ${c.name}`);
  }

  for (const reqCity of ['Dunwoody', 'Fayetteville', 'Lithonia', 'Loganville', 'Lilburn', 'Grayson']) {
    assert.ok(hoods.some((h) => h.city === reqCity), `Missing priority candidate city ${reqCity}`);
  }

  const requiredKeys = ['slug', 'name', 'city', 'county', 'type', 'tagline', 'era', 'intro', 'keyDefects', 'recommendedServices', 'faqs'];
  const bannedRe = /\b(proof|dig|mix|major advantage|important|standard|premier|boasts|boasting|HomeGauge|F404|FLIR|audit|delve|tapestry|pivotal|testament|seamless)\b|\*|1816\s+South\s+Deshon/i;
  const wordSets = [];

  for (const h of hoods) {
    for (const k of requiredKeys) assert.ok(h[k] !== undefined && h[k] !== '', `Missing ${k} on ${h.slug}`);
    assert.ok(cityNames.has(h.city.toLowerCase()), `Invalid city ${h.city} on ${h.slug}`);
    assert.ok(Array.isArray(h.keyDefects) && h.keyDefects.length >= 4, `Need >=4 keyDefects on ${h.slug}`);
    assert.ok(Array.isArray(h.recommendedServices) && h.recommendedServices.length >= 3);
    for (const srv of h.recommendedServices) assert.ok(serviceSlugs.has(srv), `Invalid service ${srv} on ${h.slug}`);
    assert.ok(Array.isArray(h.faqs) && h.faqs.length >= 4, `Need >=4 faqs on ${h.slug}`);
    for (const fq of h.faqs) assert.ok(fq.question && fq.answer, `FAQ missing question/answer on ${h.slug}`);

    const bodyText = [h.tagline, h.intro, ...h.keyDefects.map((d) => `${d.title} ${d.description}`), ...h.faqs.map((f) => `${f.question} ${f.answer}`)].join(' ');
    assert.doesNotMatch(bodyText, bannedRe, `Banned token found in neighborhood ${h.slug}`);
    assert.doesNotMatch(bodyText, /ansley\s+real\s+estate|@ansleyre|@ansleyatlanta/i);
    const words = new Set(bodyText.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 3));
    wordSets.push({ slug: h.slug, words });
  }

  for (let i = 0; i < wordSets.length; i++) {
    for (let j = i + 1; j < wordSets.length; j++) {
      let inter = 0;
      for (const w of wordSets[i].words) if (wordSets[j].words.has(w)) inter++;
      const jaccard = inter / (wordSets[i].words.size + wordSets[j].words.size - inter);
      assert.ok(jaccard < 0.60, `Pair ${wordSets[i].slug} & ${wordSets[j].slug} Jaccard ${jaccard.toFixed(2)} >= 0.60`);
    }
  }
});

test('4. Neighborhood template avoids cannibalization, stale $10k warranty, and banned copy', () => {
  const tpl = read('app/neighborhoods/[slug]/page.js');
  assert.doesNotMatch(tpl, /Home Inspection in \$\{hood\.name\}, \$\{hood\.city\} GA/);
  assert.doesNotMatch(tpl, /\$10k warranty|complimentary \$10,000 warranty/i);
  assert.doesNotMatch(tpl, /schedulenow\.homegauge\.com/i);
  assert.doesNotMatch(tpl, /\bpremier\b/i);
  assert.ok(tpl.includes('LocalDispatchTelemetryCard'));
});

test('5. Privacy-scrubbed field telemetry & County -> Buyer + Neighborhood mesh', () => {
  const rawTel = read('data/local-field-telemetry.json');
  const tel = JSON.parse(rawTel);
  assert.ok(tel.totalCompletedInspections >= 500, 'Expected >= 500 completed reports');
  assert.equal(Object.keys(tel.countyCorridors).length, 20, 'Must cover all 20 counties');
  for (const [slug, cnt] of Object.entries(tel.cityCounts || {})) {
    assert.ok(cnt >= 3, `City count for ${slug} must be >= 3`);
  }
  assert.doesNotMatch(rawTel, /\b20\d{2}-\d{2}-\d{2}\b/, 'Zero exact YYYY-MM-DD report dates');
  assert.doesNotMatch(rawTel, /1816\s+South\s+Deshon/i);
  assert.doesNotMatch(rawTel, /\b(proof|dig|mix|major advantage|important|standard|premier|HomeGauge|F404|FLIR)\b/i);

  const countyPage = read('app/service-areas/counties/[county]/page.js');
  assert.ok(countyPage.includes('/services/buyer-inspection/'), 'County hub must link directly to buyer-inspection');
  assert.ok(countyPage.includes('/neighborhoods/'), 'County hub must link to county neighborhoods');
  assert.ok(countyPage.includes('LocalDispatchTelemetryCard'));
});
