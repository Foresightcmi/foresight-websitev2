#!/usr/bin/env node
/**
 * Programmatic SEO Quality Gate & HTML Audit Engine (seo-programmatic standard)
 * Audits data/*.json completeness/freshness + built HTML across all 7 pSEO families.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SERVER_APP_DIR = path.join(ROOT, '.next', 'server', 'app');
const SITE_URL = 'https://www.fhinspectionsatl.com';

const BANNED_TOKEN_RE = /\b(F404|F201|RSMeans|HomeGauge|FLIR|delve|tapestry|game-changer|pivotal|testament|seamless|premier|white-glove|unrivaled|unmatched)\b/gi;
const LEGACY_ADDON_LEAK_RE = /(?:\(\s*\$(?:300|250|125|165|450|750)\s*\)|(?:from|available|handles it from|a)\s+\$(?:300|250|125|165|450|750)\b|\$(?:125|165)(?!,\d)\b|\$450\s+sewer\s+scope)/gi;
const NON_PSEO_UTILITY_ROUTES = new Set(['/checkout/cancel', '/checkout/success', '/studio']);

function fnv1a(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function decodeEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&').replace(/&#x27;|&#39;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"').replace(/&mdash;/g, '—').replace(/&nbsp;/g, ' ');
}

function sliceTagContent(html, tag) {
  const start = html.indexOf(`<${tag}`);
  if (start === -1) return html;
  const gt = html.indexOf('>', start);
  const end = html.lastIndexOf(`</${tag}>`);
  return gt !== -1 && end > gt ? html.slice(gt + 1, end) : html;
}

function stripBlockTags(s, tag) {
  let out = '';
  let pos = 0;
  const open = `<${tag}`;
  const close = `</${tag}>`;
  const low = s.toLowerCase();
  while (pos < s.length) {
    const i = low.indexOf(open, pos);
    if (i === -1) { out += s.slice(pos); break; }
    out += `${s.slice(pos, i)} `;
    const j = low.indexOf(close, i);
    if (j === -1) break;
    pos = j + close.length;
  }
  return out;
}

function extractMainWords(html) {
  let s = sliceTagContent(html, 'main');
  for (const tag of ['script', 'style', 'noscript', 'svg', 'header', 'footer', 'nav']) {
    if (s.toLowerCase().includes(`<${tag}`)) s = stripBlockTags(s, tag);
  }
  const text = decodeEntities(s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const words = text.toLowerCase().match(/[a-z0-9']+/g) || [];
  return { text, words };
}

function extractHtmlMeta(headHtml) {
  const titleM = headHtml.match(/<title>([^<]*)<\/title>/i);
  const descM = headHtml.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)
    || headHtml.match(/<meta\s+content=["']([^"']*)["']\s+name=["']description["']/i);
  const canM = headHtml.match(/<link\b[^>]*?\brel=["']canonical["'][^>]*?\bhref=["']([^"']*)["']/i)
    || headHtml.match(/<link\b[^>]*?\bhref=["']([^"']*)["'][^>]*?\brel=["']canonical["']/i);
  const robotsM = headHtml.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)["']/i)
    || headHtml.match(/<meta\s+content=["']([^"']*)["']\s+name=["']robots["']/i);
  return {
    title: decodeEntities(titleM?.[1] || '').trim(),
    description: decodeEntities(descM?.[1] || '').trim(),
    canonical: (canM?.[1] || '').trim(),
    noindex: /noindex/i.test(robotsM?.[1] || ''),
  };
}

function extractInternalHrefs(domHtml) {
  const targets = new Set();
  for (const m of domHtml.matchAll(/href=["']([^"']+)["']/gi)) {
    let u = m[1].replace(/^https?:\/\/(?:www\.)?fhinspectionsatl\.com/i, '');
    if (!u.startsWith('/') || u.startsWith('/_next/') || u.startsWith('/images/') || u.startsWith('/api/')) continue;
    u = u.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
    targets.add(u);
  }
  return targets;
}

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

export function auditDataSources() {
  const issues = [];
  const cities = readJson('data/cities.json');
  const services = readJson('data/services-pseo.json');
  const counties = readJson('data/counties-pseo.json');
  const hoods = readJson('data/neighborhoods-pseo.json');
  const comparisons = readJson('data/comparisons-pseo.json');
  const defects = readJson('data/defects-pseo.json');
  const faqMatrix = readJson('data/seo-colony-matrix.json');
  const receipt = fs.existsSync(path.join(ROOT, 'data/live-unison-sync-receipt.json'))
    ? readJson('data/live-unison-sync-receipt.json') : null;

  const citySlugs = new Set(cities.map((c) => c.Slug || c['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-')));
  if (citySlugs.size !== cities.length) issues.push(`Duplicate city slugs in data/cities.json`);

  const todayMs = Date.now();
  let staleCities = 0;
  for (const c of cities) {
    const raw = JSON.stringify(c);
    if (/\(\s*\$300\s*\)|is is custom-quoted|\(\(Call\b|Quote\+\)|Schedule certified Service|\bwithexactly\b/i.test(raw)) {
      issues.push(`cities.json scar or $300 leak on ${c['City Name']}`);
    }
    const ld = typeof c['JSON-LD Schema'] === 'string' ? JSON.parse(c['JSON-LD Schema']) : c['JSON-LD Schema'];
    if (ld?.priceRange !== '$295 - $895+') issues.push(`cities.json priceRange drift on ${c['City Name']}`);
    if (c['Last Refreshed'] && (todayMs - Date.parse(c['Last Refreshed'])) / 86400000 > 30) staleCities++;
  }
  if (staleCities > 0) issues.push(`${staleCities} cities in cities.json have Last Refreshed > 30 days old`);

  for (const co of counties) {
    if (!co.metaTitle || co.metaTitle.length > 60) issues.push(`counties-pseo.json metaTitle > 60 (${co.metaTitle?.length}) on ${co.slug}`);
    if (!co.metaDescription || co.metaDescription.length > 158) issues.push(`counties-pseo.json metaDescription > 158 on ${co.slug}`);
    if (JSON.stringify(co).match(BANNED_TOKEN_RE)) issues.push(`counties-pseo.json banned token on ${co.slug}`);
  }

  for (const cmp of comparisons) {
    if (!cmp.image || !cmp.imageAlt || !fs.existsSync(path.join(ROOT, 'public', cmp.image))) {
      issues.push(`comparisons-pseo.json missing/broken image on ${cmp.slug}: "${cmp.image || ''}"`);
    }
    if (!cmp.metaTitle || cmp.metaTitle.length > 60) issues.push(`comparisons-pseo.json metaTitle > 60 on ${cmp.slug}`);
    if (!cmp.metaDescription || cmp.metaDescription.length > 158) issues.push(`comparisons-pseo.json metaDescription > 158 on ${cmp.slug}`);
  }

  const maxAgeDays = receipt?.retrieved_on ? Math.round((todayMs - Date.parse(receipt.retrieved_on)) / 86400000) : 999;
  if (maxAgeDays > 30) issues.push(`live-unison-sync-receipt.json stale (${maxAgeDays} days old)`);

  return {
    counts: {
      cities: cities.length,
      services: services.length,
      counties: counties.length,
      neighborhoods: hoods.length,
      comparisons: comparisons.length,
      defects: defects.length,
      faqQuestions: (faqMatrix.questions || []).length,
    },
    freshnessDays: maxAgeDays,
    issues,
    citySlugs,
  };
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
    const va = a[ia];
    const vb = b[ib];
    if (va === vb) { inter++; ia++; ib++; }
    else if (va < vb) ia++;
    else ib++;
  }
  return inter;
}

function computeFamilyShingleUniqueness(docs) {
  const n = docs.length;
  if (n < 2) return { avgPct: 100, minPct: 100, warnCount: 0, failCount: 0, worstSamples: [] };

  const df = new Map();
  const groupIndices = new Map();
  if (n > 150) {
    for (let i = 0; i < n; i++) {
      const g = docs[i].group;
      if (g) {
        if (!groupIndices.has(g)) groupIndices.set(g, []);
        groupIndices.get(g).push(i);
      }
      const arr = docs[i].shingles;
      for (let k = 0; k < arr.length; k++) {
        const h = arr[k];
        const list = df.get(h);
        if (!list) df.set(h, [i]);
        else if (list.length <= 35) list.push(i);
      }
    }
  }

  const counts = n > 150 ? new Int32Array(n) : null;
  const results = [];
  for (let i = 0; i < n; i++) {
    const doc = docs[i];
    if (doc.shingles.length === 0) {
      results.push({ route: doc.route, uniquenessPct: 0, nearestRoute: '' });
      continue;
    }

    let candidates = null;
    if (n > 150) {
      counts.fill(0);
      const arr = doc.shingles;
      for (let k = 0; k < arr.length; k++) {
        const posting = df.get(arr[k]);
        if (!posting || posting.length > 35) continue;
        for (let p = 0; p < posting.length; p++) counts[posting[p]]++;
      }
      const scored = [];
      for (let j = 0; j < n; j++) {
        if (j !== i && counts[j] > 0) scored.push([j, counts[j]]);
      }
      scored.sort((a, b) => b[1] - a[1]);
      candidates = new Set(groupIndices.get(doc.group) || []);
      for (let t = 0; t < Math.min(15, scored.length); t++) candidates.add(scored[t][0]);
      candidates.delete(i);
    }

    let maxInter = 0;
    let nearestRoute = '';
    const checkNeighbor = (j) => {
      if (j === i) return;
      const inter = sortedIntersectionSize(doc.shingles, docs[j].shingles);
      if (inter > maxInter) {
        maxInter = inter;
        nearestRoute = docs[j].route;
      }
    };

    if (candidates) {
      for (const j of candidates) checkNeighbor(j);
    } else {
      for (let j = 0; j < n; j++) checkNeighbor(j);
    }

    const uniquenessPct = Number(((1 - maxInter / doc.shingles.length) * 100).toFixed(1));
    results.push({ route: doc.route, uniquenessPct, nearestRoute });
  }

  const sum = results.reduce((s, r) => s + r.uniquenessPct, 0);
  const sorted = [...results].sort((a, b) => a.uniquenessPct - b.uniquenessPct);
  return {
    avgPct: Number((sum / n).toFixed(1)),
    minPct: sorted[0].uniquenessPct,
    warnCount: results.filter((r) => r.uniquenessPct < 40).length,
    failCount: results.filter((r) => r.uniquenessPct < 30).length,
    worstSamples: sorted.slice(0, 3),
  };
}

function classifyFamily(route, citySlugs) {
  const segs = route.split('/').filter(Boolean);
  if (segs[0] === 'services' && segs.length === 3) return { family: 'services/[service]/[city]', group: segs[1] };
  if (segs[0] === 'service-areas' && segs.length === 2 && citySlugs.has(segs[1])) return { family: 'service-areas/[city]', group: 'city' };
  if (segs[0] === 'service-areas' && segs[1] === 'counties' && segs.length === 3) return { family: 'service-areas/counties/[county]', group: 'county' };
  if (segs[0] === 'neighborhoods' && segs.length === 2) return { family: 'neighborhoods/[slug]', group: 'hood' };
  if (segs[0] === 'compare' && segs.length === 2) return { family: 'compare/[slug]', group: 'compare' };
  if (segs[0] === 'defects' && segs.length === 2) return { family: 'defects/[slug]', group: 'defects' };
  if (segs[0] === 'faq' && segs.length === 2) return { family: 'faq/[slug]', group: 'faq' };
  return null;
}

function walkHtmlFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtmlFiles(full, out);
    else if (entry.name.endsWith('.html') && !entry.name.startsWith('_')) out.push(full);
  }
  return out;
}

export function auditBuiltHtml(citySlugs) {
  if (!fs.existsSync(SERVER_APP_DIR)) return { built: false, totalHtmlRoutes: 0, families: {}, linkGraph: {}, noindexRoutes: new Set() };
  const files = walkHtmlFiles(SERVER_APP_DIR);
  const routeMap = new Map();
  for (const file of files) {
    const rel = path.relative(SERVER_APP_DIR, file).replace(/\\/g, '/').replace(/\.html$/, '');
    const route = rel === 'index' ? '/' : `/${rel}`;
    routeMap.set(route, file);
  }

  const outLinks = new Map();
  const inLinks = new Map([...routeMap.keys()].map((r) => [r, 0]));
  const familyBuckets = new Map();
  const noindexRoutes = new Set();

  for (const [route, file] of routeMap.entries()) {
    const raw = fs.readFileSync(file, 'utf8');
    const rscIdx = raw.indexOf('<script>(self.__next_f');
    const rscAltIdx = rscIdx !== -1 ? rscIdx : raw.indexOf('<script>self.__next_f');
    const domPart = rscAltIdx !== -1 ? raw.slice(0, rscAltIdx) : raw;
    const headEnd = domPart.indexOf('</head>');
    const headHtml = headEnd !== -1 ? domPart.slice(0, headEnd) : domPart;
    const bodyHtml = headEnd !== -1 ? domPart.slice(headEnd) : domPart;

    const meta = extractHtmlMeta(headHtml);
    if (meta.noindex) noindexRoutes.add(route);

    const links = extractInternalHrefs(bodyHtml);
    const validTargets = new Set([...links].filter((u) => routeMap.has(u) && u !== route));
    outLinks.set(route, validTargets);
    for (const t of validTargets) inLinks.set(t, (inLinks.get(t) || 0) + 1);

    const famInfo = classifyFamily(route, citySlugs);
    if (!famInfo) continue;

    const { text, words } = extractMainWords(bodyHtml);
    const h1M = bodyHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
    const h1 = decodeEntities((h1M?.[1] || '').replace(/<[^>]+>/g, '')).trim();
    const expectedCanon = `${SITE_URL}${route === '/' ? '' : route}`;
    const legacyLeaks = text.match(LEGACY_ADDON_LEAK_RE) || [];
    const bannedHits = text.match(BANNED_TOKEN_RE) || [];

    const doc = {
      route,
      group: famInfo.group,
      wordCount: words.length,
      title: meta.title,
      description: meta.description,
      h1,
      canonicalOk: meta.canonical === expectedCanon,
      noindex: meta.noindex,
      urlOk: /^[a-z0-9/-]+$/.test(route) && route.length <= 100,
      legacyLeaks: [...new Set(legacyLeaks)],
      bannedHits: [...new Set(bannedHits)],
      shingles: buildSortedShingles(words),
    };
    if (!familyBuckets.has(famInfo.family)) familyBuckets.set(famInfo.family, []);
    familyBuckets.get(famInfo.family).push(doc);
  }

  const depth = new Map([['/', 0]]);
  const queue = ['/'];
  for (let i = 0; i < queue.length; i++) {
    const cur = queue[i];
    const d = depth.get(cur);
    for (const nxt of outLinks.get(cur) || []) {
      if (!depth.has(nxt)) { depth.set(nxt, d + 1); queue.push(nxt); }
    }
  }

  return { built: true, routeMap, inLinks, depth, familyBuckets, noindexRoutes };
}

function countDuplicates(items) {
  const seen = new Map();
  for (const item of items) {
    if (!item) continue;
    seen.set(item, (seen.get(item) || 0) + 1);
  }
  return [...seen.entries()].filter(([, cnt]) => cnt > 1);
}

function summarizeFamilies(htmlAudit) {
  const familySummaries = {};
  const allDocs = [];
  for (const [family, docs] of htmlAudit.familyBuckets.entries()) {
    const uniq = computeFamilyShingleUniqueness(docs);
    const thinPages = docs.filter((d) => d.wordCount < 300).map((d) => d.route);
    const longTitles = docs.filter((d) => !d.title || d.title.length > 60).map((d) => `${d.route}(${d.title.length})`);
    const badDescs = docs.filter((d) => !d.description || d.description.length > 160 || d.description.length < 60).map((d) => `${d.route}(${d.description.length})`);
    const badCanon = docs.filter((d) => !d.canonicalOk).map((d) => d.route);
    const badUrls = docs.filter((d) => !d.urlOk).map((d) => d.route);
    const leakPages = docs.filter((d) => d.legacyLeaks.length > 0).map((d) => `${d.route}[${d.legacyLeaks.join(',')}]`);
    const bannedPages = docs.filter((d) => d.bannedHits.length > 0).map((d) => `${d.route}[${d.bannedHits.join(',')}]`);
    const avgWords = Math.round(docs.reduce((s, d) => s + d.wordCount, 0) / Math.max(1, docs.length));

    familySummaries[family] = {
      count: docs.length,
      avgWords,
      thinCount: thinPages.length,
      titleViolationCount: longTitles.length,
      descViolationCount: badDescs.length,
      badCanonicalCount: badCanon.length,
      badUrlCount: badUrls.length,
      leakCount: leakPages.length,
      bannedCount: bannedPages.length,
      uniqueness: uniq,
      samples: { thinPages: thinPages.slice(0, 3), longTitles: longTitles.slice(0, 3), badDescs: badDescs.slice(0, 3), badCanon: badCanon.slice(0, 3), leakPages: leakPages.slice(0, 3), bannedPages: bannedPages.slice(0, 3) },
    };
    allDocs.push(...docs);
  }
  return { familySummaries, allDocs };
}

export function computeScorecard(dataAudit, famResult, htmlAudit) {
  const { familySummaries, allDocs } = famResult;
  const fams = Object.values(familySummaries);
  const allRoutes = htmlAudit.built ? [...htmlAudit.routeMap.keys()] : [];
  const orphans = allRoutes.filter((r) => !NON_PSEO_UTILITY_ROUTES.has(r) && (!htmlAudit.noindexRoutes || !htmlAudit.noindexRoutes.has(r)) && (!htmlAudit.depth.has(r) || htmlAudit.inLinks.get(r) === 0));
  const deepRoutes = allRoutes.filter((r) => !NON_PSEO_UTILITY_ROUTES.has(r) && (!htmlAudit.noindexRoutes || !htmlAudit.noindexRoutes.has(r)) && (htmlAudit.depth.get(r) || 0) > 3);

  const dupTitles = countDuplicates(allDocs.map((d) => d.title));
  const dupDescs = countDuplicates(allDocs.map((d) => d.description));
  const dupH1s = countDuplicates(allDocs.map((d) => d.h1));

  const dataScore = Math.max(0, 100 - dataAudit.issues.length * 10);
  const avgUniq = fams.length ? fams.reduce((s, f) => s + f.uniqueness.avgPct, 0) / fams.length : 0;
  const failUniq = fams.reduce((s, f) => s + f.uniqueness.failCount, 0);
  const warnUniq = fams.reduce((s, f) => s + f.uniqueness.warnCount, 0);
  const uniqScore = !htmlAudit.built ? 0 : Math.max(0, Math.round(Math.min(100, avgUniq * 1.4) - failUniq * 0.25 - warnUniq * 0.05));
  const urlIssues = fams.reduce((s, f) => s + f.badUrlCount, 0);
  const urlScore = !htmlAudit.built ? 0 : Math.max(0, 100 - urlIssues * 5);
  const linkScore = !htmlAudit.built ? 0 : Math.max(0, 100 - orphans.length * 10 - deepRoutes.length * 5);
  const thinCount = fams.reduce((s, f) => s + f.thinCount, 0);
  const leakBannedCount = fams.reduce((s, f) => s + f.leakCount + f.bannedCount, 0);
  const thinScore = !htmlAudit.built ? 0 : Math.max(0, 100 - thinCount * 5 - Math.min(40, leakBannedCount * 2));
  const metaViolations = fams.reduce((s, f) => s + f.titleViolationCount + f.descViolationCount + f.badCanonicalCount, 0);
  const indexScore = !htmlAudit.built ? 0 : Math.max(0, 100 - Math.min(50, Math.round(metaViolations / 2)) - dupTitles.length * 5 - dupDescs.length * 5 - dupH1s.length * 5);

  const categories = [
    { name: 'Data Quality', score: dataScore },
    { name: 'Template Uniqueness', score: uniqScore },
    { name: 'URL Structure', score: urlScore },
    { name: 'Internal Linking', score: linkScore },
    { name: 'Thin Content Risk', score: thinScore },
    { name: 'Index Management', score: indexScore },
  ].map((c) => ({ ...c, status: c.score >= 85 ? 'PASS' : c.score >= 65 ? 'WARN' : 'FAIL' }));

  const overall = Math.round(categories.reduce((s, c) => s + c.score, 0) / categories.length);
  return { overall, categories, orphans, deepRoutes, dupTitles, dupDescs, dupH1s };
}

function printReport(dataAudit, famResult, scorecard) {
  console.log(`\n### Programmatic SEO Score: ${scorecard.overall}/100\n`);
  console.log('### Assessment Summary');
  console.log('| Category | Status | Score |');
  console.log('|----------|--------|-------|');
  for (const cat of scorecard.categories) {
    const icon = cat.status === 'PASS' ? '✅' : cat.status === 'WARN' ? '⚠️' : '❌';
    console.log(`| ${cat.name} | ${icon} ${cat.status} | ${cat.score}/100 |`);
  }

  console.log('\n### Data Sources & Freshness');
  console.log(`Counts: ${JSON.stringify(dataAudit.counts)} | Sync age: ${dataAudit.freshnessDays}d | Issues: ${dataAudit.issues.length}`);
  for (const iss of dataAudit.issues.slice(0, 10)) console.log(`  - [DATA] ${iss}`);

  console.log('\n### Family Audit Breakdown (.next/server/app)');
  for (const [fam, info] of Object.entries(famResult.familySummaries)) {
    const u = info.uniqueness;
    const tag = u.failCount > 0 ? '❌ FAIL(<30%)' : u.warnCount > 0 ? '⚠️ WARN(<40%)' : '✅ PASS';
    console.log(`- ${fam} (${info.count} pages): avgWords=${info.avgWords}, thin=${info.thinCount}, title>60=${info.titleViolationCount}, descBad=${info.descViolationCount}, canonBad=${info.badCanonicalCount}, leaks=${info.leakCount}, banned=${info.bannedCount} | 4-gram uniq avg=${u.avgPct}% min=${u.minPct}% warn=${u.warnCount} fail=${u.failCount} [${tag}]`);
  }

  console.log(`\n### Link Graph & Uniqueness Collisions`);
  console.log(`Orphans (0 inlinks / unreachable): ${scorecard.orphans.length}${scorecard.orphans.length ? ` -> ${scorecard.orphans.join(', ')}` : ''}`);
  console.log(`Depth > 3 clicks: ${scorecard.deepRoutes.length}`);
  console.log(`Duplicate Titles: ${scorecard.dupTitles.length} | Duplicate Descriptions: ${scorecard.dupDescs.length} | Duplicate H1s: ${scorecard.dupH1s.length}`);
  for (const [label, dups] of [['Title', scorecard.dupTitles], ['Desc', scorecard.dupDescs], ['H1', scorecard.dupH1s]]) {
    for (const [val, cnt] of dups.slice(0, 3)) console.log(`  - [DUP ${label} x${cnt}] "${val}"`);
  }
}

export function runPseoQualityAudit({ quiet = false } = {}) {
  const dataAudit = auditDataSources();
  const htmlAudit = auditBuiltHtml(dataAudit.citySlugs);
  const famResult = htmlAudit.built ? summarizeFamilies(htmlAudit) : { familySummaries: {}, allDocs: [] };
  const scorecard = computeScorecard(dataAudit, famResult, htmlAudit);
  const report = { dataAudit, familySummaries: famResult.familySummaries, scorecard, built: htmlAudit.built };
  if (!quiet) {
    if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2));
    else printReport(dataAudit, famResult, scorecard);
  }
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = runPseoQualityAudit();
  if (process.argv.includes('--strict') && (report.dataAudit.issues.length > 0 || report.scorecard.overall < 70)) {
    process.exit(1);
  }
}
