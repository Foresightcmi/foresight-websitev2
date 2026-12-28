import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const FROZEN = new Set(['/', '/services', '/services/radon-testing']);
const TITLE_TEMPLATE = ' | Foresight';
const AEO_ID = 'id="aeo-direct-answer"';

// route -> { files: owned source files, host: file that renders the answer, money: needs table + speakable }
const ROUTES = [
  { route: '/', files: ['app/page.js'], host: 'app/page.js', money: true },
  { route: '/quote', files: ['app/quote/page.js', 'app/quote/QuoteClient.js'], host: 'app/quote/QuoteClient.js', money: true },
  { route: '/contact', files: ['app/contact/page.js', 'app/contact/ContactClient.js'], host: 'app/contact/ContactClient.js', money: true },
  { route: '/about', files: ['app/about/page.js'], host: 'app/about/page.js', money: true },
  { route: '/about/christopher-boykin', files: ['app/about/christopher-boykin/page.js'], host: 'app/about/christopher-boykin/page.js', money: true },
  { route: '/services', files: ['app/services/page.js'], host: 'app/services/page.js', money: true },
  { route: '/services/[service]', files: ['app/services/[service]/page.js'], host: 'app/services/[service]/page.js', money: true },
  { route: '/repair-credit-calculator', files: ['app/repair-credit-calculator/page.js'], host: 'app/repair-credit-calculator/page.js', money: true },
  { route: '/faq', files: ['app/faq/page.js'], host: 'app/faq/page.js', money: true },
];

const ENTITIES = { amp: '&', apos: "'", bull: '\u2022', le: '\u2264', gt: '>', lt: '<', mdash: '\u2014', ndash: '\u2013', ldquo: '"', rdquo: '"', rsquo: "'", lsquo: "'", nbsp: ' ', quot: '"' };

function decode(s) {
  return s.replace(/&#x27;|&#39;/g, "'").replace(/&(\w+);/g, (_, n) => (n in ENTITIES ? ENTITIES[n] : ''));
}

function jsxToText(fragment) {
  let t = fragment;
  t = t.replace(/\{serviceData\.name\.toLowerCase\(\)\}/g, 'home inspection service');
  t = t.replace(/\{\s*(['"`])([^'"`]*)\1\s*\}/g, '$2');
  t = t.replace(/\{[^{}]*\}/g, 'X');
  t = t.replace(/<br\s*\/?>/gi, ' ').replace(/<\/?[A-Za-z][^>]*>/g, '').replace(/<\/?>/g, '');
  return decode(t).replace(/\s+/g, ' ').trim();
}

function openTagEnd(src, from) {
  let depth = 0;
  for (let i = from; i < src.length; i++) {
    const c = src[i];
    if (c === '{') depth++;
    else if (c === '}') depth--;
    else if (c === '>' && depth === 0) return i;
  }
  return -1;
}

function aeoBlocks(src) {
  const blocks = [];
  let idx = src.indexOf(AEO_ID);
  while (idx !== -1) {
    const pStart = src.lastIndexOf('<p', idx);
    const openEnd = openTagEnd(src, idx);
    const pEnd = src.indexOf('</p>', openEnd);
    const inner = src.slice(openEnd + 1, pEnd);
    const variants = inner.includes('<>') ? [...inner.matchAll(/<>([\s\S]*?)<\/>/g)].map((m) => jsxToText(m[1])) : [jsxToText(inner)];
    blocks.push({ idx, pStart, pEnd, variants });
    idx = src.indexOf(AEO_ID, idx + AEO_ID.length);
  }
  return blocks;
}

const words = (t) => t.split(/\s+/).filter(Boolean).length;

function metaOf(src) {
  const start = src.indexOf('export const metadata');
  if (start === -1) return null;
  const block = src.slice(start, start + 1500);
  const abs = block.match(/absolute:\s*'((?:[^'\\]|\\.)*)'/);
  const plain = block.match(/\btitle:\s*'((?:[^'\\]|\\.)*)'/);
  const desc = block.match(/\bdescription:\s*'((?:[^'\\]|\\.)*)'/);
  const unesc = (s) => (s ? s.replace(/\\'/g, "'") : s);
  return {
    title: abs ? unesc(abs[1]) : plain ? unesc(plain[1]) + TITLE_TEMPLATE : null,
    description: desc ? unesc(desc[1]) : null,
  };
}

const BANNED_WORDS = /\b(delve|tapestry|testament|pivotal|seamless(ly)?|robust|leverag(e|es|ed|ing)|unlock(s|ed|ing)?|unleash(es|ed)?|elevat(e|es|ed|ing)|empower(s|ed|ing)?|game-changer|cutting-edge|revolutioniz(e|es|ed)|landscape|realm|beacon|embark|journey|navigat(e|es|ed|ing)|foster(s|ed|ing)?|holistic|synergy|paradigm|crucial|vital|meticulous(ly)?|intricate|multifaceted|boasts?|showcas(e|es|ed|ing)|underscor(e|es|ed)|ever-evolving|truly|deeply|profound|vivid|instantly|breathtaking|boundless|unshakable|anchor(s|ed|ing)?|unpack|alarmist|non-alarmist|best|premier|unmatched|world-class|unrivaled|white-glove)\b/i;
const BANNED_TOKENS = /\b(F404|F201|HomeGauge|RSMeans|FLIR|drone|ASTM)\b/;

test('[1] owned pages: <=60 char title, 80..158 description (frozen titles untouched)', () => {
  const home = metaOf(read('app/page.js'));
  assert.ok(home.description.length >= 148 && home.description.length <= 156, `home description ${home.description.length} must be 148..156`);
  for (const r of ROUTES) {
    if (r.route === '/services/[service]') {
      const src = read(r.host);
      const titles = [...src.matchAll(/metaTitle:\s*'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]);
      const descs = [...src.matchAll(/metaDescription:\s*'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]);
      assert.ok(titles.length >= 10 && descs.length >= 10, 'service map must carry metaTitle/metaDescription');
      for (const t of titles) assert.ok(t.length <= 60, `service metaTitle ${t.length}>60: ${t}`);
      for (const d of descs) assert.ok(d.length >= 80 && d.length <= 158, `service metaDescription ${d.length}: ${d}`);
      continue;
    }
    const m = metaOf(read(r.files[0]));
    assert.ok(m && m.title && m.description, `${r.route} metadata missing`);
    assert.ok(m.title.length <= 60, `${r.route} title ${m.title.length}>60: ${m.title}`);
    assert.ok(m.description.length >= 80 && m.description.length <= 158, `${r.route} description ${m.description.length}`);
  }
  assert.equal(metaOf(read('app/page.js')).title, 'Atlanta Home Inspection & Certified Inspectors | From $345');
  assert.equal(metaOf(read('app/services/page.js')).title, 'Home Inspection Services Atlanta | Pricing From $295');
  assert.ok(FROZEN.has('/'));
});

for (const r of ROUTES) {
  test(`[2] ${r.route}: unique #aeo-direct-answer, 142..158 words, voice rules, question h2 after h1`, () => {
    const total = r.files.reduce((n, f) => n + read(f).split(AEO_ID).length - 1, 0);
    assert.equal(total, 1, `${r.route} must render exactly one ${AEO_ID} across ${r.files.join(', ')} (found ${total})`);
    const src = read(r.host);
    const [blk] = aeoBlocks(src);
    assert.ok(blk, `${r.route} host ${r.host} lacks ${AEO_ID}`);
    const minVariants = r.route === '/services/[service]' ? 10 : 1;
    assert.ok(blk.variants.length >= minVariants, `${r.route} expected >=${minVariants} answer variants, got ${blk.variants.length}`);
    blk.variants.forEach((v, i) => {
      const n = words(v);
      assert.ok(n >= 142 && n <= 158, `${r.route} variant ${i} has ${n} words (need 142..158): ${v.slice(0, 80)}`);
      assert.equal(BANNED_WORDS.test(v), false, `${r.route} variant ${i} banned word: ${v.match(BANNED_WORDS)?.[0]}`);
      assert.equal(BANNED_TOKENS.test(v), false, `${r.route} variant ${i} banned token`);
      assert.equal(v.includes('*'), false, `${r.route} variant ${i} has asterisk`);
      assert.ok((v.match(/\u2014/g) || []).length <= 1, `${r.route} variant ${i} >1 em-dash`);
      for (const s of v.split(/(?<=[.!?])\s+/)) assert.ok(words(s) < 35, `${r.route} variant ${i} sentence >=35 words: ${s.slice(0, 60)}`);
    });
    const h1 = src.indexOf('<h1');
    assert.ok(h1 !== -1 && h1 < blk.idx, `${r.route} <h1> must precede the answer`);
    const firstH2 = src.indexOf('<h2');
    assert.ok(firstH2 === -1 || firstH2 > h1, `${r.route} has <h2> before <h1> (heading skip)`);
    const h2 = src.lastIndexOf('<h2', blk.pStart);
    assert.ok(h2 > h1, `${r.route} question <h2> must sit between <h1> and the answer`);
    const h2Text = jsxToText(src.slice(openTagEnd(src, h2) + 1, src.indexOf('</h2>', h2)));
    assert.ok(/\?$/.test(h2Text), `${r.route} h2 must be a question: ${h2Text}`);
    assert.equal(/<h[1-6]\b/.test(src.slice(h2 + 3, blk.pStart)), false, `${r.route} no heading between question h2 and answer`);
  });

  test(`[3] ${r.route}: answer in top 25% of page JSX`, () => {
    const src = read(r.host);
    const [blk] = aeoBlocks(src);
    assert.ok(blk, `${r.route} no answer`);
    const h1 = src.indexOf('<h1');
    const start = Math.max(0, src.lastIndexOf('return (', h1));
    const pct = (blk.idx - start) / (src.length - start);
    assert.ok(pct <= 0.25, `${r.route} answer at ${(pct * 100).toFixed(1)}% of JSX (need <=25%)`);
  });

  test(`[4] ${r.route}: <table> + SpeakableSpecification -> #aeo-direct-answer`, () => {
    const all = r.files.map(read).join('\n');
    assert.ok(/<table\b/.test(all), `${r.route} needs an HTML <table>`);
    assert.ok(/SpeakableSpecification/.test(all), `${r.route} needs SpeakableSpecification`);
    assert.ok(/#aeo-direct-answer/.test(all), `${r.route} speakable must target #aeo-direct-answer`);
  });
}

test('[5] home: hp-aeo-sec sits directly below hero, above field-video; hero image preserved', () => {
  const src = read('app/page.js');
  const aeoSec = src.indexOf('<section className="hp-aeo-sec">');
  const video = src.indexOf('<section id="field-video"');
  assert.ok(aeoSec !== -1 && video !== -1 && aeoSec < video, 'hp-aeo-sec must come before #field-video section');
  const sections = [...src.matchAll(/<section\b/g)].map((m) => m.index).filter((i) => i < video);
  assert.equal(sections[sections.length - 1], aeoSec, 'hp-aeo-sec must be the section immediately above field-video');
  assert.ok(src.includes('/images/luxury-home-mobile.webp'), 'hero mobile image must remain');
  const body = src.slice(src.indexOf('export default function'));
  assert.ok(body.includes('n=567'), 'home answer should cite n=567 field study');
  const [blk] = aeoBlocks(src);
  for (const needle of ['n=567', 'MICB-1082', 'NACHI18051119', '$1,250', '$14,200', '$35,000']) {
    assert.ok(blk.variants[0].includes(needle), `home answer missing ${needle}`);
  }
});

test('[6] layout: footer links, performance-guard Check 4, no http://schema.org, no luxury-home preload', () => {
  const src = read('app/layout.js');
  for (const href of ['/research', '/developers', '/mcp']) {
    assert.ok(new RegExp(`<Link[^>]*href="${href}"`).test(src), `footer Link to ${href} missing`);
  }
  assert.ok(src.includes('Field Research (n=567)'));
  assert.ok(src.includes('Developer API'));
  assert.ok(src.includes('AI &amp; MCP Server') || src.includes('AI & MCP Server'));
  const banner = src.indexOf('<GeoTrustBanner');
  const script = src.indexOf('<Script');
  assert.ok(banner !== -1 && script !== -1 && banner < script, 'no <Script before <GeoTrustBanner');
  assert.equal(/http:\/\/schema\.org/i.test(src), false);
  assert.equal(/<link\b[^>]*rel=["']preload["'][^>]*luxury-home/i.test(src), false);
});

test('[7] repair-credit-calculator + faq quote Contractor Repair Estimates $85 bundled / $125 standalone', () => {
  for (const f of ['app/repair-credit-calculator/page.js', 'app/faq/page.js']) {
    const src = read(f);
    assert.ok(/\$85 bundled/.test(src), `${f} missing "$85 bundled"`);
    assert.ok(/\$125 standalone/.test(src), `${f} missing "$125 standalone"`);
  }
});

test('[8] owned files: no street address, no visible asterisks, no banned tokens in JSX copy', () => {
  for (const f of new Set(ROUTES.flatMap((r) => r.files).concat('app/layout.js'))) {
    const src = read(f);
    const textNodes = [...src.matchAll(/>([^<>{}]+)</g)].map((m) => decode(m[1]));
    const addr = textNodes.find((t) => /1816 South Deshon/i.test(t));
    assert.equal(addr, undefined, `${f} leaks street address in visible copy`);
    const star = textNodes.find((t) => t.includes('*'));
    assert.equal(star, undefined, `${f} visible asterisk: ${star}`);
    const bad = textNodes.find((t) => BANNED_TOKENS.test(t));
    assert.equal(bad, undefined, `${f} banned token in visible copy: ${bad}`);
  }
});

test('[9] contact: dispatch hours table carries hours, phone, and 24/7 quote channel', () => {
  const src = read('app/contact/ContactClient.js');
  for (const needle of ['<table', 'By Appointment Only', '(678) 480-2110', '/quote']) {
    assert.ok(src.includes(needle), `ContactClient missing ${needle}`);
  }
  assert.ok(/Wed[\s\S]{0,80}7 PM/.test(src), 'Wednesday 8 AM-7 PM row missing');
});

test('[10] quote: duplicate answer removed from page.js, Speakable on webAppSchema', () => {
  const page = read('app/quote/page.js');
  assert.equal(page.includes(AEO_ID), false, 'app/quote/page.js must not carry id="aeo-direct-answer"');
  assert.ok(/SpeakableSpecification/.test(page) && /#aeo-direct-answer/.test(page));
});
