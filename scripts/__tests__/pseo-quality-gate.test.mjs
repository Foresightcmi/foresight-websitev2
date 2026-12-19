import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { sanitizeCityHtml } from '../live-analytics-pseo-sync.mjs';
import { auditDataSources } from '../audit-pseo-quality.mjs';
import { buildServiceCitySeoMeta } from '../../lib/pseoMetadata.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

test('1. sanitizeCityHtml is 100% idempotent and heals Gainesville ($300) pool & regex scars', () => {
  const scarredSamples = [
    '<li>Pool and spa evaluations ($300)</li>',
    'Commercial inspection is is custom-quoted per property (Call (678) 480-2110 for Quote)',
    'Mold testing ((Call (678) 480-2110 for Quote)) available',
    'Commercial inspection (is custom-quoted per property (Call (678) 480-2110 for Quote)))',
    'Termite and WDO evaluations (Call (678) 480-2110 for Quote+)',
    "<a href='/contact' class='button'>Schedule certified Service</a>",
    'Protection withexactly $0 deductible and handles it from Call (678) 480-2110 for Quote'
  ];

  for (const sample of scarredSamples) {
    const pass1 = sanitizeCityHtml(sample);
    const pass2 = sanitizeCityHtml(pass1);
    assert.equal(pass2, pass1, `sanitizeCityHtml was not idempotent on: ${sample}`);
    assert.equal(/\$300|is is custom-quoted|\(\(Call|Quote\+\)|Schedule certified Service|withexactly|from Call/i.test(pass1), false, `Scar survived in: ${pass1}`);
  }

  const cities = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'cities.json'), 'utf8'));
  assert.equal(cities.length, 87);
  const gainesville = cities.find((c) => c['City Name'] === 'Gainesville');
  assert.ok(gainesville);
  assert.match(gainesville['Services HTML'], /Pool and spa evaluations \(Call \(678\) 480-2110 for Quote\)/);

  for (const c of cities) {
    const raw = JSON.stringify(c);
    assert.equal(/\(\s*\$300\s*\)|is is custom-quoted|\(\(Call\b|Quote\+\)|Schedule certified Service|\bwithexactly\b/i.test(raw), false, `Scar or $300 leak in ${c['City Name']}`);
    const ld = JSON.parse(c['JSON-LD Schema']);
    assert.equal(ld.priceRange, '$295 - $895+');
    const fbUrls = (ld.sameAs || []).filter((u) => u.includes('facebook'));
    assert.deepEqual(fbUrls, ['https://www.facebook.com/fhinspectionsatl/']);
    if (!c['Manual Override']) {
      for (const field of ['Intro', 'Local Risks HTML', 'Services HTML', 'Benefits HTML', 'CTA HTML', 'Nearby Cities HTML', 'Meta Description']) {
        if (c[field]) assert.equal(sanitizeCityHtml(c[field]), c[field], `${c['City Name']}.${field} changed on re-sanitize`);
      }
    }
  }
});

test('2. buildServiceCitySeoMeta enforces <=60 char title and <=158 char description across all 11x87 pairs', () => {
  const services = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'services-pseo.json'), 'utf8'));
  const cities = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'cities.json'), 'utf8'));
  for (const svc of services) {
    for (const city of cities) {
      const { title, description } = buildServiceCitySeoMeta(svc, city['City Name']);
      assert.ok(title.length > 0 && title.length <= 60, `Title len ${title.length} > 60 for ${svc.slug}/${city['City Name']}: ${title}`);
      assert.ok(description.length >= 60 && description.length <= 158, `Desc len ${description.length} out of bounds for ${svc.slug}/${city['City Name']}`);
      assert.equal(title.includes('*') || description.includes('*'), false);
    }
  }
});

test('3. counties-pseo.json titles <= 60 chars, descriptions <= 158 chars, and zero banned hype', () => {
  const counties = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'counties-pseo.json'), 'utf8'));
  assert.equal(counties.length, 20);
  for (const co of counties) {
    assert.ok(co.metaTitle.length <= 60, `${co.slug} metaTitle len ${co.metaTitle.length} > 60`);
    assert.match(co.metaTitle, /From \$345/);
    assert.ok(co.metaDescription.length <= 158, `${co.slug} metaDescription len ${co.metaDescription.length} > 158`);
    assert.equal(/\b(premier|white-glove|meticulous|meticulously|best|unmatched|unrivaled)\b|\*/i.test(JSON.stringify(co)), false, `Banned word in ${co.slug}`);
  }
});

test('4. comparisons-pseo.json images exist on disk and metadata obeys <=60 / <=158 bounds', () => {
  const comparisons = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'comparisons-pseo.json'), 'utf8'));
  assert.ok(comparisons.length >= 19);
  for (const cmp of comparisons) {
    assert.ok(cmp.image && cmp.image.startsWith('/images/'), `${cmp.slug} missing image path`);
    assert.ok(cmp.imageAlt && cmp.imageAlt.length >= 10, `${cmp.slug} missing imageAlt`);
    assert.equal(fs.existsSync(path.join(ROOT, 'public', cmp.image)), true, `Broken comparison image on ${cmp.slug}: ${cmp.image}`);
    assert.ok(cmp.metaTitle.length <= 60, `${cmp.slug} metaTitle > 60 (${cmp.metaTitle.length})`);
    assert.ok(cmp.metaDescription.length <= 158, `${cmp.slug} metaDescription > 158 (${cmp.metaDescription.length})`);
    for (const row of cmp.comparisonTable || []) {
      if (/radon|sewer|termite|pool|mold/i.test(row.feature)) {
        assert.equal(/\$\d+/.test(row.foresight), false, `Aux dollar leak on ${cmp.slug}: ${row.foresight}`);
      }
    }
  }
});

test('5. /services/[service] hub titles <= 60 chars, links all 4 Authority/Calculator hubs & auditDataSources passes', () => {
  const svcHub = fs.readFileSync(path.join(ROOT, 'app', 'services', '[service]', 'page.js'), 'utf8');
  assert.ok(svcHub.includes('title: { absolute: serviceData.metaTitle }'));
  for (const m of svcHub.matchAll(/metaTitle:\s*'([^']+)'/g)) {
    assert.ok(m[1].length <= 60, `Service hub metaTitle > 60 (${m[1].length}): ${m[1]}`);
  }
  for (const m of svcHub.matchAll(/metaDescription:\s*'([^']+)'/g)) {
    assert.ok(m[1].length <= 158, `Service hub metaDescription > 158 (${m[1].length}): ${m[1]}`);
  }
  for (const hubPath of ['/service-areas/counties', '/defects', '/compare', '/home-system-lifespan-calculator']) {
    assert.ok(svcHub.includes(`href="${hubPath}"`), `Service hub missing internal link to ${hubPath}`);
  }
  const dataAudit = auditDataSources();
  assert.deepEqual(dataAudit.issues, []);
});
