import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(read(rel));

const VARY = 'Accept, rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch';
const HTML_SOURCE = "source: '/((?!api/|dashboard|studio|dossiers/|checkout/|sample-report(?:-townhome|-estate|-traditional)?|images/|videos/|audio/|_next/static/).*)'";
const RSL = '</rsl.xml>; rel="license"; type="application/rsl+xml"';
const STUDIES = [
  'atlanta-home-inspection-findings-2026',
  'atlanta-new-construction-pre-drywall-findings',
  'dekalb-county-home-inspection-findings',
  'metro-atlanta-home-repair-credit-guide',
];

// Splits the headers() array into individual rule blocks keyed by their `source:` line.
function headerBlocks(cfg) {
  const start = cfg.indexOf('async headers()');
  const end = cfg.indexOf('async redirects()');
  const body = cfg.slice(start, end).replace(/\r\n/g, '\n');
  return body.split(/\n\s{6}\{\n\s{8}source:/).slice(1).map((b) => `source:${b}`);
}

// ---------------------------------------------------------------- next.config.mjs
test('[1] next.config.mjs keeps the HTML route rule + private no-store (security-hardening Test 5)', () => {
  const cfg = read('next.config.mjs');
  assert.ok(cfg.includes(HTML_SOURCE));
  assert.ok(cfg.includes('Vercel-CDN-Cache-Control') && cfg.includes('private, no-store'));
});

test('[2] HTML route rule no longer sets public s-maxage CDN headers; assets keep immutable', () => {
  const cfg = read('next.config.mjs');
  const blocks = headerBlocks(cfg);
  const html = blocks.find((b) => b.startsWith(HTML_SOURCE));
  assert.ok(html, 'HTML route rule block must exist');
  assert.ok(!/s-maxage=31536000/.test(html), 'HTML rule must not set s-maxage=31536000');
  assert.ok(!/CDN-Cache-Control/.test(html), 'HTML rule must not set CDN-Cache-Control or Vercel-CDN-Cache-Control');
  for (const prefix of ["source: '/images/(.*)'", "source: '/audio/(.*)'", "source: '/videos/(.*)'", "source: '/:path*.(woff2"]) {
    const b = blocks.find((x) => x.startsWith(prefix));
    assert.ok(b, `${prefix} rule must exist`);
    assert.ok(b.includes('s-maxage=31536000, immutable'), `${prefix} must keep s-maxage=31536000, immutable`);
  }
});

test('[3] HTML routes keep the full Vary header', () => {
  const cfg = read('next.config.mjs');
  assert.ok(cfg.includes(`value: '${VARY}'`));
});

test('[4] global Link header excludes api/markdown and skips markdown-negotiated requests', () => {
  const cfg = read('next.config.mjs');
  assert.equal((cfg.match(/key: 'Link'/g) || []).length, 1, 'exactly one Link rule');
  const link = headerBlocks(cfg).find((b) => b.includes("key: 'Link'"));
  const src = link.split('\n')[0];
  assert.ok(src.includes('api/markdown'), 'Link rule source must exclude api/markdown');
  assert.ok(/missing:\s*\[[^\]]*accept[^\]]*text\/markdown/i.test(link), 'Link rule must skip Accept: text/markdown (route emits its own Link)');
  assert.ok(link.includes('rel="license"; type="application/rsl+xml"'));
});

// ---------------------------------------------------------------- vercel.json
test('[5] vercel.json keeps ignoreCommand and forces Accept into Vary at the edge', () => {
  const raw = read('vercel.json');
  const v = JSON.parse(raw);
  assert.equal(
    v.ignoreCommand,
    'git diff --quiet HEAD^ HEAD -- app/ components/ lib/ public/ data/posts.json data/cities.json data/truth.json next.config.mjs package.json vercel.json && exit 0 || exit 1',
  );
  assert.ok(Array.isArray(v.headers));
  for (const source of ['/', '/((?!api/|_next/|images/|videos/|audio/|.*\\..*).*)']) {
    const rule = v.headers.find((h) => h.source === source);
    assert.ok(rule, `vercel.json headers must cover ${source}`);
    assert.ok(rule.headers.some((h) => h.key === 'Vary' && h.value === VARY));
  }
});

// ---------------------------------------------------------------- /api/markdown route (runtime)
async function loadRoute() {
  const routePath = path.join(ROOT, 'app', 'api', 'markdown', '[[...slug]]', 'route.js');
  let src = fs.readFileSync(routePath, 'utf8');
  const dataDir = path.join(ROOT, 'data').replace(/\\/g, '/');
  src = src
    .replace(/import \{ NextResponse \} from 'next\/server';/, 'class NextResponse extends Response { constructor(b, i) { super(b, i); } }')
    .replace(/import (\w+) from '(?:\.\.\/)+data\/([\w.-]+\.json)';/g, (_m, name, file) => `const ${name} = JSON.parse(readFileSync(${JSON.stringify(`${dataDir}/${file}`)}, 'utf8'));`)
    .replace(/import \{[^}]*\} from '(?:\.\.\/)+lib\/pseoLocalSynthesis';/, 'const buildServiceCitySynthesis = () => null, buildCityHousingProfile = () => null, buildCountyGuideSynthesis = () => null;');
  src = `import { readFileSync } from 'node:fs';\n${src}`;
  const tmp = path.join(os.tmpdir(), `geo-agentic-route-${process.pid}-${Date.now()}.mjs`);
  fs.writeFileSync(tmp, src);
  return import(pathToFileURL(tmp).href);
}

async function md(route, p) {
  const parts = p.split('/').filter(Boolean);
  const res = await route.GET(new Request(`https://www.fhinspectionsatl.com/api/markdown${p === '/' ? '' : p}`), { params: Promise.resolve({ slug: parts.length ? parts : undefined }) });
  return { res, body: await res.text() };
}

test('[6] mdResponse emits exactly one Link header that carries the RSL license', async () => {
  const route = await loadRoute();
  const { res } = await md(route, '/quote');
  const link = res.headers.get('link');
  assert.ok(link.includes(RSL), 'Link must include rsl license');
  assert.equal((link.match(/rel="llms-txt"/g) || []).length, 1);
  assert.equal(res.headers.get('vary'), 'Accept');
  assert.match(res.headers.get('content-type'), /text\/markdown/);
});

test('[7] DeKalb low-flow, homepage, and video markdown match current truth.json', async () => {
  const truth = readJson('data/truth.json');
  assert.match(truth.version, /^202\d\.\d{2}\.\d{2}$/);
  assert.ok(truth.version >= '2026.12.19', `truth.json version must not regress: ${truth.version}`);
  const route = await loadRoute();
  const dekalb = await md(route, '/service-areas/dekalb-county-compliance');
  assert.equal(dekalb.res.status, 200);
  assert.ok(dekalb.body.includes('$75 bundled with a home inspection / $125 standalone'));
  const home = (await md(route, '/')).body;
  assert.match(home, /Mold[^\n]*\$295[^\n]*\$395/);
  assert.match(home, /Low-Flow[^\n]*\$75[^\n]*\$125/);
  assert.match(home, /Repair (?:Cost )?Estimates?[^\n]*\$85[^\n]*\$125/);
  assert.match(home, /Radon[^\n]*From \$175/);
  const mold = (await md(route, '/videos/mold-indoor-air-quality-testing')).body;
  assert.match(mold, /Pricing:[^\n]*\$295[^\n]*\$395/);
  const radon = (await md(route, '/videos/radon-gas-testing')).body;
  assert.match(radon, /Pricing:[^\n]*From \$175/);
  for (const text of [dekalb.body, home, mold, radon]) {
    assert.ok(!/\*/.test(text), 'markdown must contain zero asterisks');
  }
});

test('[8] /research, all 4 studies, and /first-deal serve 200 Markdown with verified stats', async () => {
  const route = await loadRoute();
  const study = readJson('data/field-findings-2026.json');
  assert.equal(study.overall.n, 567);
  const hub = await md(route, '/research');
  assert.equal(hub.res.status, 200);
  assert.match(hub.res.headers.get('content-type'), /text\/markdown/);
  assert.ok(hub.body.includes('n=567'));
  for (const slug of STUDIES) assert.ok(hub.body.includes(`/research/${slug}`), `hub must link ${slug}`);
  assert.ok(hub.body.includes('/research/atlanta-home-inspection-findings-2026.csv'));
  const expectations = {
    'atlanta-home-inspection-findings-2026': ['n=567', '93.3%'],
    'atlanta-new-construction-pre-drywall-findings': ['n=104', '83.7%', 'From $275'],
    'dekalb-county-home-inspection-findings': ['n=113', '$75', '$125'],
    'metro-atlanta-home-repair-credit-guide': ['Repair'],
  };
  for (const slug of STUDIES) {
    const r = await md(route, `/research/${slug}`);
    assert.equal(r.res.status, 200, slug);
    assert.ok(r.body.includes(`Canonical URL: https://www.fhinspectionsatl.com/research/${slug}`), slug);
    for (const needle of expectations[slug]) assert.ok(r.body.includes(needle), `${slug} missing ${needle}`);
    assert.ok(!/\*/.test(r.body));
  }
  const fd = await md(route, '/first-deal');
  assert.equal(fd.res.status, 200);
  assert.ok(fd.body.includes('https://www.fhinspectionsatl.com/first-deal'));
});

// ---------------------------------------------------------------- public/llms*.txt
const FILES = ['public/llms.txt', 'public/llms-full.txt', 'public/llm.txt'];
const DANGLING = /\b(a|an|the|and|or|of|to|for|with|in|on|at|by|from|they|that|which|as|than|WIN|lender's|but|into|so|your|our)\.?$/i;

test('[9] llms files have zero mid-sentence truncated lines', () => {
  const posts = readJson('data/posts.json');
  const cmps = readJson('data/comparisons-pseo.json');
  const source = {};
  for (const p of posts) source[`/blog/${p.slug}`] = (p.description || '').trim();
  for (const c of cmps) source[`/compare/${c.slug}`] = (c.metaDescription || '').trim();
  for (const f of FILES) {
    const bad = [];
    read(f).split(/\r?\n/).forEach((line, i) => {
      const t = line.trim();
      if (!t || t.startsWith('#') || t.startsWith('|')) return;
      const m = t.match(/^- \[[^\]]*\]\(https:\/\/www\.fhinspectionsatl\.com(\/[^)]*)\): (.+)$/);
      if (m) {
        if (!/([.!?)]|https?:\/\/\S+)$/.test(m[2])) bad.push(`${i + 1}: no terminal punctuation`);
        if (DANGLING.test(m[2])) bad.push(`${i + 1}: dangling word`);
        if (f.endsWith('llms.txt') && source[m[1]] && m[2] !== source[m[1]]) bad.push(`${i + 1}: ${m[1]} differs from its full source description`);
      } else if (!/^(>|- |\d+\.|URL:|\s*- )/.test(t) && DANGLING.test(t)) {
        bad.push(`${i + 1}: dangling word`);
      }
    });
    assert.deepEqual(bad, [], `${f} truncated lines`);
  }
});

test('[10] llms files link /research, 4 studies and the CSV; keep pricing and When to Use', () => {
  for (const f of FILES) {
    const t = read(f);
    assert.ok(/fhinspectionsatl\.com\/research(?![\w/-])/.test(t), `${f} must link /research`);
    for (const slug of STUDIES) assert.ok(t.includes(`/research/${slug}`), `${f} missing ${slug}`);
    assert.ok(t.includes('/research/atlanta-home-inspection-findings-2026.csv'), `${f} missing CSV`);
    assert.ok(t.includes('Pre-Drywall From $275'), `${f} missing Pre-Drywall From $275`);
  }
  assert.ok(read('public/llms.txt').includes('When to Use'));
});

test('[11] llms files omit all noindex /compare/foresight-vs-* URLs', () => {
  for (const f of FILES) assert.ok(!/compare\/foresight-vs-/.test(read(f)), f);
});

test('[12] llms files carry no street address, asterisks, banned tokens, or Ranked #1', () => {
  for (const f of FILES) {
    const t = read(f);
    assert.ok(!/1816\s+s(outh)?\s+deshon/i.test(t), `${f} street address`);
    assert.equal((t.match(/\*/g) || []).length, 0, `${f} asterisks`);
    assert.ok(!/F404|F201|HomeGauge|RSMeans|FLIR|drone|ASTM/i.test(t), `${f} banned token`);
    assert.ok(!/Ranked #1/i.test(t), `${f} Ranked #1`);
  }
});

