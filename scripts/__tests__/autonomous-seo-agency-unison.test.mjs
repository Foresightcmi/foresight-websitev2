import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB = path.resolve(__dirname, '..', '..');
const AGENCY = [
  path.resolve(WEB, '..', 'foresight-promotion-agency'),
  path.resolve(WEB, '..', '..', 'foresight-promotion-agency'),
].find((p) => fs.existsSync(p)) || path.resolve(WEB, '..', 'foresight-promotion-agency');

test('[1] llms.txt, llms-full.txt & FAQ hide SAB street address, strip HomeGauge/asterisks & disambiguate FH brand', () => {
  const llms = fs.readFileSync(path.join(WEB, 'public', 'llms.txt'), 'utf8');
  const full = fs.readFileSync(path.join(WEB, 'public', 'llms-full.txt'), 'utf8');
  const faq = fs.readFileSync(path.join(WEB, 'app', 'faq', 'page.js'), 'utf8');
  const calc = fs.readFileSync(path.join(WEB, 'app', 'repair-credit-calculator', 'page.js'), 'utf8');

  assert.ok(!/1816\s+s(outh)?\s+deshon/i.test(llms), 'llms.txt must not expose SAB street address');
  assert.ok(!/1816\s+s(outh)?\s+deshon/i.test(full), 'llms-full.txt must not expose SAB street address');
  assert.equal((llms.match(/\*/g) || []).length, 0, 'llms.txt must contain zero asterisks');
  assert.equal((full.match(/\*/g) || []).length, 0, 'llms-full.txt must contain zero asterisks');
  assert.ok(!/homegauge/i.test(full), 'llms-full.txt must not contain HomeGauge');
  assert.ok(!/homegauge/i.test(faq), 'app/faq/page.js must not render HomeGauge in visible copy');
  assert.ok(!/\$99\b/.test(calc), 'repair-credit-calculator must not show retired $99 flat fee');
  assert.ok(/Full House Inspections/i.test(llms) && /Full House Inspections/i.test(full), 'Entity disambiguation required');
});

test('[2] Core hubs render #aeo-direct-answer, non-frozen <title> <=60 chars, RSL 1.0 & CSP-Report-Only', () => {
  for (const [label, files] of [
    ['/quote', ['app/quote/page.js', 'app/quote/QuoteClient.js']],
    ['app/repair-credit-calculator/page.js', ['app/repair-credit-calculator/page.js']],
    ['app/compare/page.js', ['app/compare/page.js']],
    ['app/faq/page.js', ['app/faq/page.js']],
  ]) {
    const src = files.map((rel) => fs.readFileSync(path.join(WEB, rel), 'utf8')).join('\n');
    assert.ok(src.includes('id="aeo-direct-answer"'), `${label} missing #aeo-direct-answer`);
  }
  for (const rel of ['app/quote/page.js', 'app/compare/page.js', 'app/about/christopher-boykin/page.js']) {
    const src = fs.readFileSync(path.join(WEB, rel), 'utf8');
    const m = src.match(/absolute:\s*['"]([^'"]+)['"]/);
    assert.ok(m && m[1].length <= 60, `${rel} must use absolute title <=60 chars (got: ${m?.[1]})`);
  }
  assert.ok(fs.readFileSync(path.join(WEB, 'app/quote/page.js'), 'utf8').includes('From $345'));
  assert.ok(fs.existsSync(path.join(WEB, 'public', 'rsl.xml')), 'public/rsl.xml must exist');
  assert.ok(fs.readFileSync(path.join(WEB, 'next.config.mjs'), 'utf8').includes('Content-Security-Policy-Report-Only'));
  assert.ok(fs.readFileSync(path.join(WEB, 'app/layout.js'), 'utf8').includes('https://www.youtube.com/@fhinspectionsatl'));
  assert.ok(fs.readFileSync(path.join(WEB, 'scripts/source-map-citation-dispatcher.mjs'), 'utf8').includes('foresighthomeinspections2026'));
});

test('[3] 87-city pSEO database has zero stale prices, YouTube sameAs & unique non-boilerplate telemetry', () => {
  const cities = JSON.parse(fs.readFileSync(path.join(WEB, 'data', 'cities.json'), 'utf8'));
  assert.equal(cities.length, 87);
  const tipCounts = new Map();
  for (const c of cities) {
    const raw = JSON.stringify(c);
    assert.ok(!/(\$750|\$335|\$450|\$250|\$125|\$165)\b/.test(raw), `Stale price in ${c['City Name']}`);
    assert.ok(String(c['JSON-LD Schema'] || '').includes('youtube.com/@fhinspectionsatl'), `${c['City Name']} schema missing YouTube sameAs`);
    const normTip = String(c['Seasonal Tip'] || '').replaceAll(c['City Name'], '{CITY}');
    tipCounts.set(normTip, (tipCounts.get(normTip) || 0) + 1);
  }
  const maxDup = Math.max(...tipCounts.values());
  assert.ok(maxDup <= 2, `City Seasonal Tip boilerplate repeated ${maxDup} times across 87 cities`);
});

test('[4] FTC 16 CFR 465.2 & GSC Merchant Listings compliance: zero synthetic reviews, physical shipping/return markup, or Offer inside Product JSON-LD', () => {
  const productFiles = [
    ['service-city', 'app/services/[service]/[city]/page.js'],
    ['service-hub', 'app/services/[service]/page.js'],
    ['services-index', 'app/services/page.js'],
    ['county-hub', 'app/service-areas/counties/[county]/page.js'],
  ];
  const sc = fs.readFileSync(path.join(WEB, 'app/services/[service]/[city]/page.js'), 'utf8');
  const sh = fs.readFileSync(path.join(WEB, 'app/services/[service]/page.js'), 'utf8');
  const ly = fs.readFileSync(path.join(WEB, 'app/layout.js'), 'utf8');
  const pm = fs.readFileSync(path.join(WEB, 'lib/pseoMetadata.js'), 'utf8');
  const nc = fs.readFileSync(path.join(WEB, 'next.config.mjs'), 'utf8');

  for (const [name, rel] of [...productFiles, ['city-hub', 'app/service-areas/[city]/page.js'], ['layout', 'app/layout.js'], ['pseoMetadata', 'lib/pseoMetadata.js']]) {
    const src = fs.readFileSync(path.join(WEB, rel), 'utf8');
    assert.ok(!/Marcus Vance|Sarah Jenkins/.test(src), `${name} still contains synthetic review`);
    assert.ok(!/OfferShippingDetails|ReturnByMail|hasMerchantReturnPolicy/.test(src), `${name} still contains physical shipping/return schema`);
  }

  for (const [name, rel] of productFiles) {
    const src = fs.readFileSync(path.join(WEB, rel), 'utf8');
    const blockMatch = src.match(/const\s+(?:productJsonLd|productSchema)\s*=\s*\{([\s\S]*?)\n\s*\};/);
    assert.ok(blockMatch, `${name} missing productJsonLd/productSchema block`);
    const block = blockMatch[1];
    assert.ok(block.includes('"@type": "Product"'), `${name} Product block missing @type Product`);
    assert.ok(block.includes('"image":'), `${name} Product block missing image`);
    assert.ok(block.includes('"reviewCount": "53"'), `${name} Product block missing reviewCount 53`);
    assert.ok(!/"offers"\s*:|productOffer/.test(block), `${name} Product block must omit offers to prevent GSC Merchant Listings shipping/return warnings`);
  }

  assert.ok(!sh.includes("|| ['345']"), 'service-hub must not fallback Call for Quote offers to 345');
  assert.ok(!sc.includes('buildServiceCityOfferSchema(serviceData, canonicalUrl, cityName, true)'));
  assert.ok(!ly.includes('OfferShippingDetails') && !pm.includes('OfferShippingDetails'));
  assert.ok(nc.includes('/services/bmV3LWNvbn(.*)'), 'next.config.mjs must rescue truncated Base64 404 route');
});

test('[5] Unison automation: Email fallback on offline OpenSMS, PR dispatcher, GSC->GBP sync & outcome health monitor', () => {
  const rev = fs.readFileSync(path.join(WEB, 'scripts/review-request-engine.mjs'), 'utf8');
  assert.ok(rev.includes('email_past_client_fallback'), 'review-request-engine must support email fallback when OpenSMS offline');
  assert.ok(fs.existsSync(path.join(WEB, 'scripts/live-analytics-pseo-sync.mjs')), 'live-analytics-pseo-sync.mjs must exist');
  assert.ok(fs.existsSync(path.join(WEB, 'scripts/autonomous-pr-citation-dispatcher.mjs')), 'autonomous-pr-citation-dispatcher.mjs must exist');
  const cos = fs.readFileSync(path.join(AGENCY, 'src/chief-of-staff.mjs'), 'utf8');
  assert.ok(cos.includes('striking-distance-queue.json') && /generateLocalizedGbpPosts\([^)]+\)/.test(cos), 'chief-of-staff must feed GSC striking queries into GBP posts');
  const mon = fs.readFileSync(path.join(AGENCY, 'src/system-health-monitor.mjs'), 'utf8');
  assert.ok(mon.includes('seoUnisonHealthy'), 'system-health-monitor must verify SEO/GEO unison outcome receipts');
});
