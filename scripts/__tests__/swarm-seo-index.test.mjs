import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  shouldIndexServiceCity,
  CORE_METRO_CITIES,
  INDEXABLE_COMPARISON_SLUGS,
  INDEXABLE_NEIGHBORHOOD_SLUGS,
} from '../../lib/pseoIndexPolicy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const STUDY_SLUGS = [
  'atlanta-home-inspection-findings-2026',
  'atlanta-new-construction-pre-drywall-findings',
  'dekalb-county-home-inspection-findings',
  'metro-atlanta-home-repair-credit-guide',
];

const PRIORITY_URLS = [
  '/services/buyer-inspection/hapeville',
  '/services/buyer-inspection/fairburn',
  '/services/11-month-warranty-inspection/marietta',
  '/services/pre-drywall-inspection/acworth',
  '/services/pre-drywall-inspection/peachtree-corners',
  '/services/pre-drywall-inspection/covington',
  '/services/mold-testing/sandy-springs',
  '/services/mold-testing/woodstock',
  '/services/sewer-scope-inspection/suwanee',
];

const BANNED_WORDS = /\b(delve|tapestry|pivotal|seamless(ly)?|crucial|vital|leverag(e|es|ed|ing)|unlock(s|ed|ing)?|landscape|underscore[sd]?|robust|testament|elevate[sd]?)\b/i;
const BANNED_TERMS = /F404|F201|HomeGauge|RSMeans|FLIR|\bdrones?\b|ASTM|1816\s+South\s+Deshon/i;

function mainOf(src) {
  const start = src.indexOf('<main');
  const end = src.lastIndexOf('</main>');
  assert.ok(start >= 0 && end > start, 'page must render a <main> element');
  return { start, end, body: src.slice(start, end), len: end - start };
}

function answerOf(src) {
  const m = mainOf(src);
  const re = /<h2[^>]*>\s*([^<]*\?)\s*<\/h2>\s*<p id="aeo-direct-answer"[^>]*>([\s\S]*?)<\/p>/;
  const hit = re.exec(m.body);
  assert.ok(hit, 'a question <h2> must be immediately followed by <p id="aeo-direct-answer">');
  const text = hit[2].replace(/\s+/g, ' ').trim();
  assert.ok(!/[{}<>]/.test(text), 'direct answer must be static plain text (no JSX expressions or tags)');
  return { question: hit[1].trim(), text, words: text.split(' ').length, pos: hit.index / m.len };
}

function metaOf(src) {
  const title = /title:\s*\{\s*absolute:\s*'([^']*)'\s*\}/.exec(src);
  const desc = /metadata\s*=\s*\{[\s\S]*?description:\s*'([^']*)'/.exec(src);
  return { title: title && title[1], description: desc && desc[1] };
}

function assertHumanVoice(text, label) {
  assert.ok(!BANNED_WORDS.test(text), `${label} contains a banned AI word`);
  assert.ok(!BANNED_TERMS.test(text), `${label} contains a banned legal/brand term or street address`);
  assert.ok(!text.includes('*'), `${label} contains an asterisk`);
  for (const para of [text]) {
    assert.ok((para.match(/\u2014/g) || []).length <= 1, `${label} has more than one em dash`);
    for (const s of para.split(/(?<=[.!?])\s+/)) {
      assert.ok(s.split(/\s+/).length < 35, `${label} has a sentence of 35+ words: ${s}`);
    }
  }
}

test('[1] every freeze-locked /services/<service>/<city> URL and the priority URLs are indexable', () => {
  const queue = JSON.parse(read('data/striking-distance-queue.json'));
  const serviceCity = queue.freezeLockedUrls.filter((u) => /^\/services\/[^/]+\/[^/]+$/.test(u));
  assert.ok(serviceCity.length >= 40, `expected 40+ locked service/city URLs, got ${serviceCity.length}`);
  for (const url of [...serviceCity, ...PRIORITY_URLS]) {
    const [, , service, city] = url.split('/');
    assert.equal(shouldIndexServiceCity(service, city), true, `${url} must be indexable`);
  }
});

test('[2] PROTECTED_SERVICE_CITY_PATHS stays single-quoted, sorted, and deduplicated (pseo_tier_governor.py parse_js_set)', () => {
  const src = read('lib/pseoIndexPolicy.js');
  const block = /export const PROTECTED_SERVICE_CITY_PATHS = new Set\(\[([\s\S]*?)\]\);/.exec(src);
  assert.ok(block, 'PROTECTED_SERVICE_CITY_PATHS block missing');
  const entries = [...block[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.ok(!/"/.test(block[1]), 'PROTECTED_SERVICE_CITY_PATHS must use single quotes only');
  assert.equal(new Set(entries).size, entries.length, 'duplicates in PROTECTED_SERVICE_CITY_PATHS');
  assert.deepEqual(entries, [...entries].sort(), 'PROTECTED_SERVICE_CITY_PATHS must be sorted');
});

test('[3] CORE_METRO_CITIES, comparison, and neighborhood sets stay untouched', () => {
  assert.equal(CORE_METRO_CITIES.size, 34);
  assert.equal(INDEXABLE_COMPARISON_SLUGS.size, 8);
  assert.equal(INDEXABLE_NEIGHBORHOOD_SLUGS.size, 28);
  for (const c of ['conyers', 'covington', 'stone-mountain', 'fairburn', 'hampton']) {
    assert.equal(CORE_METRO_CITIES.has(c), false, `${c} must not join CORE_METRO_CITIES`);
  }
});

test('[4] /research hub page exists with metadata, AEO answer, JSON-LD, comparison table, and CSV link', () => {
  const file = 'app/research/page.js';
  assert.ok(fs.existsSync(path.join(ROOT, file)), `${file} is missing`);
  const src = read(file);
  const meta = metaOf(src);
  assert.ok(meta.title && meta.title.length <= 60, `hub title absolute <= 60 chars (got ${meta.title && meta.title.length})`);
  assert.ok(meta.description && meta.description.length >= 90 && meta.description.length <= 155, `hub description 90..155 (got ${meta.description && meta.description.length})`);
  assert.match(src, /canonical:\s*'https:\/\/www\.fhinspectionsatl\.com\/research'/);
  assert.match(src, /<TriLogoBar/);
  assert.equal((src.match(/<h1[\s>]/g) || []).length, 1, 'exactly one <h1>');
  const a = answerOf(src);
  assert.ok(a.words >= 138 && a.words <= 162, `hub answer ${a.words} words`);
  assert.ok(a.pos <= 0.2, `hub answer sits at ${(a.pos * 100).toFixed(1)}% of <main>`);
  assertHumanVoice(a.text, 'hub answer');
  assert.match(src, /CollectionPage/);
  assert.match(src, /ItemList/);
  assert.match(src, /SpeakableSpecification/);
  assert.match(src, /#aeo-direct-answer/);
  assert.match(src, /<table[\s>]/);
  for (const slug of STUDY_SLUGS) assert.ok(src.includes(`/research/${slug}`), `hub table must link ${slug}`);
  assert.ok(src.includes('/research/atlanta-home-inspection-findings-2026.csv'), 'hub must link the CSV');
});

for (const slug of STUDY_SLUGS) {
  test(`[5] /research/${slug} metadata, AEO answer, and JSON-LD`, () => {
    const src = read(`app/research/${slug}/page.js`);
    const meta = metaOf(src);
    assert.ok(meta.title && meta.title.length <= 58, `title absolute <= 58 (got ${meta.title && meta.title.length})`);
    assert.ok(meta.description && meta.description.length >= 90 && meta.description.length <= 155, `description 90..155 (got ${meta.description && meta.description.length})`);
    assert.doesNotMatch(src, /@type['"]?:\s*['"]Dataset['"]/, 'Dataset JSON-LD must be removed');
    assert.doesNotMatch(src, /"@type":"Dataset"/);
    assert.match(src, /'@type':\s*'Article'/);
    assert.match(src, /SpeakableSpecification/);
    assert.match(src, /cssSelector:\s*\['#aeo-direct-answer'\]/);
    const a = answerOf(src);
    assert.ok(a.words >= 138 && a.words <= 162, `answer ${a.words} words`);
    assert.ok(a.pos <= 0.2, `answer sits at ${(a.pos * 100).toFixed(1)}% of <main>`);
    assertHumanVoice(a.text, `${slug} answer`);
    assertHumanVoice(a.question, `${slug} question`);
    assert.equal((src.match(/<h1[\s>]/g) || []).length, 1, 'exactly one <h1>');
  });
}

test('[6] data/posts.json has no douglasville home-inspection link, asterisks, or "audit" wording', () => {
  const raw = read('data/posts.json');
  assert.equal(raw.includes('/services/home-inspection/douglasville'), false);
  assert.ok(raw.includes('/services/buyer-inspection/douglasville'));
  assert.equal(raw.includes('*'), false);
  assert.doesNotMatch(raw, /\baudit(s|ed|ing)?\b/i);
  JSON.parse(raw);
});

test('[7] audit-core-seo FROZEN_ANCHORS /about title matches the live About metadata', () => {
  const src = read('scripts/audit-core-seo.mjs');
  const block = /'\/about':\s*\{\s*title:\s*'([^']*)'/.exec(src);
  assert.ok(block, "FROZEN_ANCHORS['/about'] missing");
  assert.equal(block[1], 'Christopher Boykin, CMI | Master Inspector | Foresight');
});
