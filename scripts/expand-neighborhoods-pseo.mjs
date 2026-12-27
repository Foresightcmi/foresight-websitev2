#!/usr/bin/env node
// Cleans the legacy neighborhood entries and appends the modular batches.
// Idempotent: re-running replaces batch slugs instead of duplicating them.
// Usage: node scripts/expand-neighborhoods-pseo.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import batch1 from './data/new-neighborhoods-batch1.mjs';
import batch2 from './data/new-neighborhoods-batch2.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'data', 'neighborhoods-pseo.json');

const COMBINED_PROTECTION =
  "$35,000 in combined protection ($10,000 Elite Master Warranty with a $0 deductible plus InterNACHI's $25,000 Honor Guarantee)";

// Ordered phrase-level fixes for legacy copy (banned hype, absolutes, stale warranty wording).
const PHRASE_FIXES = [
  [/Foresight provides Official Georgia Wood Infestation Clearance Reports \(WDO\) on every qualifying inspection\./g,
    'Foresight coordinates Official Georgia Wood Destroying Organism (WDO) clearance inspections — Call (678) 480-2110 for Quote.'],
  [/Over 65% of Grant Park homes have crawlspace foundations\./g, 'Many Grant Park homes sit on crawlspace foundations.'],
  [/Elite Master Inspection Warranty/g, 'Elite Master Warranty'],
  [/White-Glove Estate/g, 'Careful Estate'],
  [/Elite Architectural/g, 'Careful Architectural'],
  [/one of Atlanta's most coveted Intown neighborhoods, boasting/g, "one of Atlanta's most loved Intown neighborhoods, with"],
  [/Guaranteed within 24 hours/g, 'Within 24 hours'],
  [/we offer guaranteed 48-hour scheduling windows/g, 'we usually offer 48-hour scheduling windows'],
  [/\bAbsolutely\./g, 'Yes.'],
  [/with a standard Buyer Home Inspection/g, 'with a typical Buyer Home Inspection'],
  [/Gwinnett County's premier gated/g, "Gwinnett County's well-known gated"],
  [/East DeKalb's premier neighborhoods/g, "East DeKalb's long-loved neighborhoods"],
  [/this premier Sandy Springs corridor/g, 'this sought-after Sandy Springs corridor'],
  [/\bPremier\b/g, 'Sought-After'],
  [/\bpremier\b/g, 'sought-after'],
  [/\bboasting\b/g, 'with'],
  [/\bboasts\b/g, 'has'],
  [/\bimportant\b/gi, 'worth checking'],
  [/\bstandard\b/g, 'typical'],
  [/\bStandard\b/g, 'Typical'],
  [/\bmajor advantage\b/gi, 'real advantage'],
  [/Heron Bay anchor the/g, 'Heron Bay lead the'],
  [/Conyers anchors Rockdale County/g, 'Conyers is the hub of Rockdale County'],
  [/repair credit leverage/g, 'repair credit negotiating power'],
  [/\bleverage\b/g, 'negotiating power'],
  [/\baudit\b/gi, 'review'],
  [/\bseamless\b/gi, 'smooth'],
  [/\bHomeGauge\b/g, 'interactive digital report'],
  [/\bFLIR\b/g, 'calibrated infrared thermal camera'],
  [/(GAR )?Form F404|\bF404\b/g, 'Georgia Repair Amendment'],
  [/\*/g, ''],
];

// "best" never ships in neighborhood copy.
PHRASE_FIXES.push([/\bbest\b/gi, 'strongest']);
// "elite" is allowed only inside the official product name.
PHRASE_FIXES.push([/\belite\b(?! Master Warranty)/gi, 'experienced']);

function cleanText(str) {
  let out = str;
  for (const [re, rep] of PHRASE_FIXES) out = out.replace(re, rep);
  return out.replace(/\s{2,}/g, ' ').trim();
}

// Legacy entries that shipped with only two FAQs get two neighborhood-specific additions.
const LEGACY_FAQ_TOPUPS = {
  'oakhurst-winnona-park-decatur': [
    ['How much does an inspection cost for an Oakhurst or Winnona Park bungalow?', 'Single-family homes start From $345. Most bungalows here are 50 years or older and many sit over crawlspaces, so expect $75 for each of those that applies. townhomes start From $345 and condos From $295.'],
    ['Do big oaks in Decatur really damage sewer lines?', 'They can. Roots follow moisture into joints of old clay and cast iron laterals, which leads to slow drains and backups. A camera scope before closing shows the line condition. Call (678) 480-2110 for Quote.'],
  ],
  'smoke-rise-lavista-park-dekalb': [
    ['What do you look for in a mid-century Smoke Rise or LaVista Park panel?', 'We note the panel brand and age, check for Federal Pacific or Zinsco equipment that insurers often question, and look for double-tapped breakers, scorch marks, and missing grounding.'],
    ['How much is a home inspection in Tucker or Stone Mountain?', 'Single-family homes start From $345. Homes 50 years or older add $75, and an unfinished basement or crawlspace adds $75. Licensed Georgia Realtors receive a $25 courtesy discount.'],
  ],
  'peachtree-city-golf-cart-villages': [
    ['Do older Peachtree City homes still have polybutylene pipe?', 'Some 1970s through mid-1990s homes do. Gray polybutylene supply pipe can fail at fittings without warning, and some insurers ask about it. We identify the visible pipe type and note it plainly.'],
    ['How much is an inspection in Peachtree City?', 'Single-family homes and townhomes start From $345, scaled by square footage. Condos start From $295. Pre-Drywall inspections start From $275 and New Construction finals From $345.'],
  ],
  'eagles-landing-lake-dow-henry': [
    ['Do you check stucco and stone veneer on Eagles Landing homes?', 'Yes. We look at weep screeds, window and roof flashing, and cracks, and scan walls with our infrared camera for hidden moisture. If readings point to trapped water, we recommend invasive stucco testing by a specialist.'],
    ['How much is a home inspection in McDonough?', 'Single-family homes start From $345. Pre-Drywall inspections start From $275, New Construction finals start From $345, and 11-Month Builder Warranty inspections start From $345.'],
  ],
  'summergrove-serenbe-trilith-south': [
    ['How do you inspect a conditioned crawlspace?', 'We check the sealed liner, dehumidifier operation, supply air or drain setup, and moisture readings on framing. A conditioned crawlspace only helps when it stays dry, so we confirm it is working.'],
    ['How much does an inspection cost in Newnan?', 'Single-family homes and townhomes start From $345. Condos start From $295. An unfinished basement or crawlspace adds $75.'],
  ],
  'hamilton-mill-chateau-elan-northeast': [
    ['Should I test for radon in a Hamilton Mill terrace level?', 'Yes. Granite runs under much of Gwinnett, and finished terrace levels sit right against the soil. A 48-hour continuous test is the only way to know your level. Call (678) 480-2110 for Quote.'],
    ['How much is a home inspection in Dacula?', 'Single-family homes start From $345, scaled by square footage. An unfinished basement adds $75. New Construction finals start From $345.'],
  ],
};

function cleanEntry(h) {
  const e = JSON.parse(JSON.stringify(h));
  for (const k of ['name', 'type', 'tagline', 'era', 'intro']) e[k] = cleanText(e[k]);
  e.keyDefects = e.keyDefects.map((d) => ({ title: cleanText(d.title), description: cleanText(d.description) }));
  e.faqs = e.faqs.map((f) => ({ question: cleanText(f.question), answer: cleanText(f.answer) }));
  for (const [question, answer] of LEGACY_FAQ_TOPUPS[e.slug] || []) {
    if (e.faqs.length < 4 && !e.faqs.some((f) => f.question === question)) e.faqs.push({ question, answer });
  }
  if (e.slug === 'grant-park') {
    e.faqs = e.faqs.map((f) => /Master Warranty/.test(f.question)
      ? {
          question: "What warranty protection comes with a Foresight inspection in Grant Park?",
          answer: `Every full single-family buyer inspection includes ${COMBINED_PROTECTION}. Ask us for the coverage sheet before closing so you know exactly which post-closing repairs qualify.`,
        }
      : f);
  }
  return e;
}

function expandEntry(raw) {
  return {
    slug: raw.slug,
    name: raw.name,
    city: raw.city,
    county: raw.county,
    type: raw.type,
    tagline: raw.tagline,
    era: raw.era,
    intro: raw.intro,
    keyDefects: raw.defects.map(([title, description]) => ({ title, description })),
    recommendedServices: raw.services,
    faqs: raw.faqs.map(([question, answer]) => ({ question, answer })),
  };
}

const BANNED_RE = /\b(proof|dig|mix|major advantage|important|standard|premier|best|boasts|boasting|HomeGauge|F404|FLIR|audit|delve|tapestry|pivotal|testament|seamless|white-glove|unmatched|world-class|worry-free)\b|\belite\b(?! Master Warranty)|\*|1816\s+South\s+Deshon|ansley\s+real\s+estate|@ansleyre|@ansleyatlanta/i;
const REQUIRED = ['slug', 'name', 'city', 'county', 'type', 'tagline', 'era', 'intro', 'keyDefects', 'recommendedServices', 'faqs'];

function bodyText(h) {
  return [h.tagline, h.intro, ...h.keyDefects.map((d) => `${d.title} ${d.description}`), ...h.faqs.map((f) => `${f.question} ${f.answer}`)].join(' ');
}

function validate(hoods) {
  const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));
  const serviceSlugs = new Set(read('services-pseo.json').map((s) => s.slug));
  const cityNames = new Set(read('cities.json').map((c) => c['City Name'].toLowerCase()));
  const errors = [];
  const slugs = new Set();
  const sets = [];
  for (const h of hoods) {
    if (slugs.has(h.slug)) errors.push(`Duplicate slug ${h.slug}`);
    slugs.add(h.slug);
    for (const k of REQUIRED) if (h[k] === undefined || h[k] === '') errors.push(`Missing ${k} on ${h.slug}`);
    if (!cityNames.has(String(h.city).toLowerCase())) errors.push(`Invalid city ${h.city} on ${h.slug}`);
    if (h.keyDefects.length < 4) errors.push(`<4 keyDefects on ${h.slug}`);
    if (h.faqs.length < 4) errors.push(`<4 faqs on ${h.slug}`);
    if (h.recommendedServices.length < 3) errors.push(`<3 services on ${h.slug}`);
    for (const s of h.recommendedServices) if (!serviceSlugs.has(s)) errors.push(`Invalid service ${s} on ${h.slug}`);
    const text = bodyText(h);
    const hit = text.match(BANNED_RE);
    if (hit) errors.push(`Banned token "${hit[0]}" on ${h.slug}`);
    sets.push({ slug: h.slug, words: new Set(text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 3)) });
  }
  let max = { j: 0, pair: '' };
  for (let i = 0; i < sets.length; i++) {
    for (let k = i + 1; k < sets.length; k++) {
      let inter = 0;
      for (const w of sets[i].words) if (sets[k].words.has(w)) inter++;
      const j = inter / (sets[i].words.size + sets[k].words.size - inter);
      if (j > max.j) max = { j, pair: `${sets[i].slug} & ${sets[k].slug}` };
      if (j >= 0.6) errors.push(`Jaccard ${j.toFixed(2)} on ${sets[i].slug} & ${sets[k].slug}`);
    }
  }
  return { errors, max };
}

const additions = [...batch1, ...batch2].map(expandEntry);
const addSlugs = new Set(additions.map((a) => a.slug));
const existing = JSON.parse(fs.readFileSync(OUT, 'utf8')).filter((h) => !addSlugs.has(h.slug));
const merged = [...existing.map(cleanEntry), ...additions];

const { errors, max } = validate(merged);
const counties = new Set(merged.map((h) => h.county));
console.log(`Legacy cleaned: ${existing.length} | Added: ${additions.length} | Total: ${merged.length}`);
console.log(`Atlanta entries: ${merged.filter((h) => h.city === 'Atlanta').length} | Counties: ${counties.size}`);
console.log(`Max pairwise Jaccard: ${max.j.toFixed(3)} (${max.pair})`);
if (errors.length) {
  console.error(`Validation failed (${errors.length}):\n - ${errors.join('\n - ')}`);
  process.exit(1);
}
fs.writeFileSync(OUT, `${JSON.stringify(merged, null, 2)}\n`);
console.log(`Wrote ${path.relative(ROOT, OUT)}`);
