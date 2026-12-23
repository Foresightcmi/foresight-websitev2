import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  shouldIndexComparison,
  shouldIndexNeighborhood,
  INDEXABLE_COMPARISON_SLUGS,
  INDEXABLE_NEIGHBORHOOD_SLUGS,
} from '../../lib/pseoIndexPolicy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('[1] Comparisons remove Ranked #1 / Third-Party Evaluation self-promo claims', () => {
  const compsRaw = read('data/comparisons-pseo.json');
  const llmsRaw = read('public/llms.txt');
  assert.doesNotMatch(compsRaw, /Third-Party Evaluation/i);
  assert.doesNotMatch(compsRaw, /Ranked #1/i);
  assert.doesNotMatch(compsRaw, /2026 #1 Ranked Standard/i);
  assert.doesNotMatch(llmsRaw, /Ranked #1/i);
});

test('[2] All 19 comparison entries carry unique directAnswerBluf summaries', () => {
  const comps = JSON.parse(read('data/comparisons-pseo.json'));
  assert.equal(comps.length, 19);
  const blufs = comps.map((c) => String(c.directAnswerBluf || '').trim());
  assert.ok(blufs.every((b) => b.length >= 120), 'Every directAnswerBluf must be substantive');
  assert.equal(new Set(blufs).size, comps.length, 'directAnswerBluf must be unique on every comparison page');
});

test('[3] Tiered index policy trims rival-name comparisons and zero-impression outer neighborhoods', () => {
  const comps = JSON.parse(read('data/comparisons-pseo.json'));
  const hoods = JSON.parse(read('data/neighborhoods-pseo.json'));

  assert.equal(INDEXABLE_COMPARISON_SLUGS.size, 8);
  for (const c of comps) {
    if (c.slug.startsWith('foresight-vs-')) {
      assert.equal(shouldIndexComparison(c.slug), false, `${c.slug} must stay noindex,follow`);
    }
  }
  for (const slug of INDEXABLE_COMPARISON_SLUGS) {
    assert.equal(shouldIndexComparison(slug), true, `${slug} must be indexable`);
  }

  assert.ok(INDEXABLE_NEIGHBORHOOD_SLUGS.size >= 22 && INDEXABLE_NEIGHBORHOOD_SLUGS.size <= 35);
  assert.ok(hoods.some((h) => !shouldIndexNeighborhood(h.slug)), 'Outer zero-impression neighborhoods must be noindex,follow');
  assert.ok(shouldIndexNeighborhood('woodstock-towne-lake-eagle-watch'));
  assert.ok(shouldIndexNeighborhood('inman-park'));
});

test('[4] Internal linkers respect pseoIndexPolicy and stop leaking into noindex pages', () => {
  const relAreas = read('app/components/RelatedServiceAreas.js');
  const cityGuide = read('app/service-areas/[city]/page.js');
  assert.match(relAreas, /pseoIndexPolicy/);
  assert.match(relAreas, /shouldIndexCityGuide/);
  assert.match(relAreas, /shouldIndexServiceCity/);
  assert.match(cityGuide, /shouldIndexServiceCity/);
  assert.doesNotMatch(cityGuide, /New Construction — \$\{cityName\} \(\$400\+\)/);
});

test('[5] Sitemap filters comparisons & neighborhoods and drops fake daily receipt lastModified', () => {
  const sitemap = read('app/sitemap.js');
  assert.match(sitemap, /shouldIndexComparison/);
  assert.match(sitemap, /shouldIndexNeighborhood/);
  assert.doesNotMatch(sitemap, /live-unison-sync-receipt\.json/);
});

test('[6] Zero aerial replace scars across services, neighborhoods, and neighborhood template', () => {
  for (const rel of ['data/services-pseo.json', 'data/neighborhoods-pseo.json', 'app/neighborhoods/[slug]/page.js']) {
    const src = read(rel);
    assert.doesNotMatch(src, /aerial\s+inspection\s+aerial/i, `Duplicate aerial phrase in ${rel}`);
    assert.doesNotMatch(src, /\baerials\b/i, `Bare 'aerials' scar in ${rel}`);
  }
});

test('[7] PractitionerProofCard and interactive ServiceVideoEmbed facade wired on core service hubs', () => {
  const svcHub = read('app/services/[service]/page.js');
  const svcCity = read('app/services/[service]/[city]/page.js');
  const embed = read('app/components/ServiceVideoEmbed.js');
  assert.match(svcHub, /PractitionerProofCard/);
  assert.match(svcHub, /ServiceVideoEmbed/);
  assert.match(svcHub, /VideoObject/);
  assert.match(svcCity, /PractitionerProofCard/);
  assert.match(embed, /useState\(false\)/);
  assert.match(embed, /isPlaying\s*\?\s*\(\s*<video/);
});

test('[8] Post-soak Tier-2 governor prioritizes field-proven completed-report cities', () => {
  const py = [
    'import importlib.util, json, pathlib',
    'root = pathlib.Path(r"' + ROOT.replace(/\\/g, '\\\\') + '")',
    'spec = importlib.util.spec_from_file_location("gov", root / "scripts" / "pseo_tier_governor.py")',
    'gov = importlib.util.module_from_spec(spec)',
    'spec.loader.exec_module(gov)',
    'policy_txt = (root / "lib" / "pseoIndexPolicy.js").read_text(encoding="utf-8")',
    'core, _ = gov.parse_js_set(policy_txt, "CORE_METRO_CITIES")',
    'prot, _ = gov.parse_js_set(policy_txt, "PROTECTED_SERVICE_CITY_PATHS")',
    'valid = gov.load_valid_cities(root / "data" / "cities.json")',
    'counts = gov.load_field_telemetry(root / "data" / "local-field-telemetry.json")',
    'cands = gov.select_candidates({}, set(core), set(prot), valid, set(), set(), 5, field_city_counts=counts)',
    'print(json.dumps({"baseline": gov.BASELINE, "cands": cands}))',
  ].join('\n');
  const out = JSON.parse(execFileSync('python', ['-'], { input: py, encoding: 'utf8' }));
  assert.equal(out.baseline.min_promote_date, '2027-01-04');
  assert.equal(out.baseline.baseline_sitemap_urls, 297);
  assert.equal(out.baseline.commit_sha, 'dde366ea');
  assert.deepEqual(
    out.cands.map((c) => c.value),
    ['conyers', 'covington', 'stone-mountain', 'fairburn', 'hampton']
  );
  assert.ok(out.cands.every((c) => c.tier === 'A2_FIELD_PROVEN_CITY' && c.completed_reports >= 10));
});
