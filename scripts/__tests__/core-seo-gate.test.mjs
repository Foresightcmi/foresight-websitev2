import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

const BANNED_POST_RE = /\b(delve|tapestry|game-changer|pivotal|testament|seamless|F404|F201|RSMeans|CRL|FLIR|HomeGauge|deep dive)\b/i;

test('[1] data/posts.json enforces <=60 metaTitle, 80..158 description, zero audit/asterisks/banned tokens, and link invariants', () => {
  const postsPath = path.join(ROOT, 'data', 'posts.json');
  const raw = fs.readFileSync(postsPath, 'utf8');
  const posts = JSON.parse(raw);

  assert.ok(posts.length >= 48, `Expected >= 48 posts, got ${posts.length}`);
  assert.equal(/\baudit(s|ed|ing)?\b/i.test(raw), false, 'data/posts.json must contain zero "audit" tokens');
  assert.equal(raw.includes('*'), false, 'data/posts.json must contain zero asterisks (*)');
  assert.equal(BANNED_POST_RE.test(raw), false, 'data/posts.json must contain zero banned hype/AI/legal tokens');

  const seenMetaTitles = new Set();
  for (const post of posts) {
    assert.ok(typeof post.metaTitle === 'string' && post.metaTitle.trim().length > 0, `Post ${post.slug} missing metaTitle`);
    assert.ok(post.metaTitle.length <= 60, `Post ${post.slug} metaTitle > 60 chars (${post.metaTitle.length}): ${post.metaTitle}`);
    assert.equal(seenMetaTitles.has(post.metaTitle), false, `Duplicate metaTitle detected: ${post.metaTitle}`);
    seenMetaTitles.add(post.metaTitle);

    assert.ok(typeof post.description === 'string', `Post ${post.slug} missing description`);
    assert.ok(
      post.description.length >= 80 && post.description.length <= 158,
      `Post ${post.slug} description len ${post.description.length} outside 80..158`
    );

    const content = post.content || '';
    assert.ok(content.includes('/services/'), `Post ${post.slug} missing /services/ link`);
    const extLinks = [...content.matchAll(/href=["'](https?:\/\/[^"']+)["']/gi)]
      .map((m) => m[1])
      .filter((u) => !u.includes('fhinspectionsatl.com'));
    assert.ok(extLinks.length >= 1, `Post ${post.slug} missing external authority link`);
    const internalCount = [...content.matchAll(/href=["']\/[^"']+["']/gi)].length;
    assert.ok(internalCount <= 20, `Post ${post.slug} exceeds 20 internal links (${internalCount})`);
  }

  const poolPost = posts.find((p) => p.slug === 'pool-and-spa-inspection-guide');
  assert.ok(poolPost, 'pool-and-spa-inspection-guide must exist');
  assert.match(poolPost.title, /Field Guide/);
  assert.equal(/Deep Dive/i.test(poolPost.title), false, 'pool-and-spa-inspection-guide title must not contain Deep Dive');
});

test('[2] data/defects-pseo.json frames stucco-eifs as educational non-service guide with EFIS stucco phrasing', () => {
  const defects = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'defects-pseo.json'), 'utf8'));
  const stucco = defects.find((d) => d.slug === 'stucco-eifs-moisture-inspection');
  assert.ok(stucco, 'stucco-eifs-moisture-inspection entry must exist');
  assert.equal(stucco.notOffered, true, 'stucco entry must carry notOffered: true so page omits stucco booking CTAs');
  assert.equal(stucco.title, 'Stucco and EIFS in Georgia Homes: What Buyers Should Know');
  assert.equal(stucco.metaTitle, 'EIFS Stucco Guide for Atlanta Home Buyers | Moisture Risks');
  assert.ok(stucco.metaTitle.length <= 60, `stucco metaTitle > 60 chars (${stucco.metaTitle.length})`);
  assert.match(stucco.identification, /EFIS stucco/i, 'stucco identification must naturally mention EFIS stucco');
  assert.match(stucco.blufSummary, /does not perform/i, 'stucco blufSummary must state Foresight does not perform stucco inspections');
  assert.match(stucco.howWeInspect, /does not perform/i, 'stucco howWeInspect must state Foresight does not perform stucco inspections');
});

test('[3] app/blog/[slug]/opengraph-image.jsx & page.js emit 1 OG image per slug, BlogPosting JSON-LD, and heading guard', () => {
  const ogSrc = fs.readFileSync(path.join(ROOT, 'app', 'blog', '[slug]', 'opengraph-image.jsx'), 'utf8');
  assert.equal(/generateImageMetadata/.test(ogSrc), false, 'opengraph-image.jsx must not export generateImageMetadata (prevents 48 duplicate og:image tags)');
  assert.match(ogSrc, /width:\s*1200/);
  assert.match(ogSrc, /height:\s*630/);
  assert.match(ogSrc, /export default async function Image/);

  const pageSrc = fs.readFileSync(path.join(ROOT, 'app', 'blog', '[slug]', 'page.js'), 'utf8');
  assert.match(pageSrc, /"@type":\s*\[\s*"BlogPosting"\s*,\s*"Article"\s*\]/);
  assert.match(pageSrc, /\/blog\/\$\{post\.slug\}\/opengraph-image/);
  assert.match(pageSrc, /twitter:\s*\{[\s\S]*card:\s*['"]summary_large_image['"]/);
  assert.match(pageSrc, /Key Inspection Findings/);
});

test('[4] app/layout.js has zero http://schema.org and zero global luxury-home preload links', () => {
  const layoutSrc = fs.readFileSync(path.join(ROOT, 'app', 'layout.js'), 'utf8');
  assert.equal(/http:\/\/schema\.org/i.test(layoutSrc), false, 'app/layout.js must not use insecure http://schema.org');
  assert.equal(
    /<link\b[^>]*rel=["']preload["'][^>]*luxury-home/i.test(layoutSrc),
    false,
    'app/layout.js must not globally preload homepage-only luxury-home hero images'
  );
});

test('[5] app/service-areas/atlanta-str-compliance/page.js has zero retired $395/$495 flat-rate leaks', () => {
  const strSrc = fs.readFileSync(path.join(ROOT, 'app', 'service-areas', 'atlanta-str-compliance', 'page.js'), 'utf8');
  assert.equal(/\$395|\$495/.test(strSrc), false, 'atlanta-str-compliance must not contain retired $395/$495 pricing');
});
