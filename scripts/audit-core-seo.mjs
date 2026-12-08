#!/usr/bin/env node
/**
 * Core SEO Automated Audit & Regression Gate
 * Scans built .next/server/app HTML + public + data + XML sitemaps/RSS + striking-distance freeze locks.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SERVER_APP_DIR = path.join(ROOT, '.next', 'server', 'app');
const PUBLIC_DIR = path.join(ROOT, 'public');

const SKIP_HTML_ROUTES = new Set(['/_not-found', '/_global-error', '/404', '/500']);
const STATIC_ROUTE_HANDLERS = new Set([
  '/sitemap.xml',
  '/sitemap-images.xml',
  '/sitemap-video.xml',
  '/feed.xml',
  '/robots.txt',
  '/opengraph-image',
  '/llms.txt',
  '/llms-full.txt',
  '/llm.txt',
  '/rsl.xml',
]);

const FROZEN_ANCHORS = {
  '/': {
    title: 'Atlanta, GA Home Inspection & Certified Home Inspectors | $345',
    h1: 'Atlanta Full Home Inspections Two Certified Inspectors on Every Job.',
  },
  '/about': {
    title: 'Meet Christopher Boykin CMI | Certified Master Inspector Atlanta | Foresight',
    h1: 'About Foresight Home Inspections',
  },
  '/blog': {
    title: 'Home Inspection Guides & Expert Tips | Atlanta GA | Foresight',
    h1: 'Atlanta Home Inspection Guides, Tips, and Expert Insights',
  },
  '/press': {
    title: 'Press & Media Kit | Christopher Boykin CMI | Atlanta Building Science Expert | Foresight',
    h1: 'Expert Building Science & Georgia Real Estate Commentary',
  },
  '/services': {
    title: 'Home Inspection Services Atlanta | Pricing From $295 | Foresight',
    h1: 'Inspection Services & Pricing',
  },
  '/services/radon-testing': {
    title: 'Electronic Radon Testing Atlanta GA | 48-Hr EPA Monitor',
    h1: 'Radon Gas Testing in Metro Atlanta',
  },
  '/defects/stucco-eifs-moisture-inspection': {
    title: 'EIFS Synthetic Stucco Inspection Atlanta GA | Moisture Scan',
    h1: 'Synthetic Stucco (EIFS) & Hard-Coat Stucco Inspection in Georgia',
  },
};

function decodeEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&mdash;/g, '—')
    .replace(/&nbsp;/g, ' ');
}

function walkFiles(dir, extFilter = null, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, extFilter, out);
    else if (!extFilter || entry.name.endsWith(extFilter)) out.push(full);
  }
  return out;
}

function htmlPathToRoute(fullPath) {
  const rel = path.relative(SERVER_APP_DIR, fullPath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  return '/' + rel.replace(/\/index\.html$/, '').replace(/\.html$/, '');
}

function stripTagBlocks(html, tag) {
  let out = '';
  let pos = 0;
  const open = `<${tag}`;
  const close = `</${tag}>`;
  const low = html.toLowerCase();
  while (pos < html.length) {
    const i = low.indexOf(open, pos);
    if (i === -1) { out += html.slice(pos); break; }
    out += `${html.slice(pos, i)} `;
    const j = low.indexOf(close, i);
    if (j === -1) break;
    pos = j + close.length;
  }
  return out;
}

function extractMainHtml(html) {
  const m = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  let body = m ? m[1] : html;
  for (const tag of ['script', 'style', 'noscript', 'template', 'svg']) {
    if (body.toLowerCase().includes(`<${tag}`)) body = stripTagBlocks(body, tag);
  }
  return body;
}

function parsePageMeta(html) {
  const headM = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
  const head = headM ? headM[1] : html.slice(0, 12000);
  const titleM = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descM = head.match(/<meta\b[^>]*?\bname=["']description["'][^>]*?\bcontent=["']([^"']*)["']/i)
    || head.match(/<meta\b[^>]*?\bcontent=["']([^"']*)["'][^>]*?\bname=["']description["']/i);
  const robotsM = head.match(/<meta\b[^>]*?\bname=["']robots["'][^>]*?\bcontent=["']([^"']*)["']/i)
    || head.match(/<meta\b[^>]*?\bcontent=["']([^"']*)["'][^>]*?\bname=["']robots["']/i);
  const ogImages = [...head.matchAll(/<meta\b[^>]*?\bproperty=["']og:image["'][^>]*>/gi)];
  const mainHtml = extractMainHtml(html);
  const h1M = mainHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const h1 = h1M ? decodeEntities(h1M[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()) : '';

  return {
    title: decodeEntities(titleM?.[1] || '').replace(/\s+/g, ' ').trim(),
    description: decodeEntities(descM?.[1] || '').replace(/\s+/g, ' ').trim(),
    noindex: /noindex/i.test(robotsM?.[1] || ''),
    ogImageCount: ogImages.length,
    h1,
    mainHtml,
  };
}

function countBreadcrumbSchemas(html) {
  let count = 0;
  for (const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    const raw = m[1].trim();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      const visit = (node) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) { node.forEach(visit); return; }
        const t = node['@type'];
        if (t === 'BreadcrumbList' || (Array.isArray(t) && t.includes('BreadcrumbList'))) count++;
        for (const v of Object.values(node)) visit(v);
      };
      visit(parsed);
    } catch {
      const hits = raw.match(/"@type"\s*:\s*"BreadcrumbList"/g) || [];
      count += hits.length;
    }
  }
  return count;
}

function findHeadingSkips(mainHtml) {
  const levels = [...mainHtml.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  const skips = [];
  const firstH1 = levels.indexOf(1);
  if (firstH1 > 0 && levels.slice(0, firstH1).includes(2)) {
    skips.push('h2-before-h1');
  }
  let prev = 0;
  for (const lvl of levels) {
    if (prev > 0 && lvl > prev + 1) skips.push(`h${prev}->h${lvl}`);
    prev = lvl;
  }
  return skips;
}

function loadValidInternalTargets(builtRoutes) {
  const valid = new Set([...builtRoutes, ...STATIC_ROUTE_HANDLERS]);
  for (const full of walkFiles(PUBLIC_DIR)) {
    const rel = '/' + path.relative(PUBLIC_DIR, full).replace(/\\/g, '/');
    valid.add(rel);
    valid.add(rel.replace(/\/index\.html$/, '') || '/');
  }
  for (const full of walkFiles(path.join(ROOT, 'app'))) {
    if (!/\/page\.(?:js|jsx|ts|tsx)$/.test(full.replace(/\\/g, '/'))) continue;
    const rel = path.relative(path.join(ROOT, 'app'), path.dirname(full)).replace(/\\/g, '/');
    if (rel.includes('[')) continue;
    valid.add(rel ? `/${rel}` : '/');
  }
  const ncPath = path.join(ROOT, 'next.config.mjs');
  if (fs.existsSync(ncPath)) {
    const nc = fs.readFileSync(ncPath, 'utf8');
    for (const m of nc.matchAll(/source:\s*['"]([^'"]+)['"]/g)) {
      const s = m[1].replace(/\/+$/, '') || '/';
      if (!s.includes(':') && !s.includes('(')) valid.add(s);
    }
  }
  return valid;
}

function auditXmlAndDataSources() {
  const issues = [];
  for (const rel of ['app/sitemap-images.xml/route.js', 'app/sitemap-video.xml/route.js']) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) { issues.push(`Missing ${rel}`); continue; }
    const src = fs.readFileSync(full, 'utf8');
    for (const m of src.matchAll(/\$\{SITE_URL\}(\/(?:images|videos)\/[A-Za-z0-9_.\-/]+\.(?:webp|png|jpe?g|svg|gif|mp4|webm))/gi)) {
      const assetRel = m[1].replace(/^\//, '');
      if (!fs.existsSync(path.join(PUBLIC_DIR, assetRel))) {
        issues.push(`${rel} references missing asset /${assetRel}`);
      }
    }
  }
  const feedPath = path.join(ROOT, 'app', 'feed.xml', 'route.js');
  if (fs.existsSync(feedPath)) {
    const feedSrc = fs.readFileSync(feedPath, 'utf8');
    if (/lastBuildDate>\$\{new Date\(\)\.toUTCString\(\)\}/.test(feedSrc)) {
      issues.push('app/feed.xml/route.js uses non-deterministic new Date().toUTCString() for lastBuildDate');
    }
  } else {
    issues.push('Missing app/feed.xml/route.js');
  }

  const strSrcPath = path.join(ROOT, 'app', 'service-areas', 'atlanta-str-compliance', 'page.js');
  const strSrcLeaks = fs.existsSync(strSrcPath)
    ? (fs.readFileSync(strSrcPath, 'utf8').match(/\$395|\$495/g) || []).length
    : 0;

  return { xmlDataIssues: issues, strSrcLeaks };
}

export function runCoreSeoAudit() {
  if (!fs.existsSync(SERVER_APP_DIR)) {
    throw new Error('Missing .next/server/app directory. Run `npm run build` before `npm run seo:audit`.');
  }
  const queuePath = path.join(ROOT, 'data', 'striking-distance-queue.json');
  const queue = fs.existsSync(queuePath) ? JSON.parse(fs.readFileSync(queuePath, 'utf8')) : { freezeLockedUrls: [] };
  const freezeLockedUrls = new Set(queue.freezeLockedUrls || []);

  const htmlFiles = walkFiles(SERVER_APP_DIR, '.html');
  const routeToFile = new Map();
  for (const f of htmlFiles) {
    const route = htmlPathToRoute(f);
    if (!SKIP_HTML_ROUTES.has(route)) routeToFile.set(route, f);
  }
  const validTargets = loadValidInternalTargets(routeToFile.keys());
  const { xmlDataIssues, strSrcLeaks } = auditXmlAndDataSources();

  const buckets = {
    nonFrozenTitleOver60: [],
    descOutOfBounds: [],
    missingOgImage: [],
    excessOgImage: [],
    httpSchemaOrg: [],
    insecureHttpLinks: [],
    duplicateBreadcrumbs: [],
    headingSkips: [],
    brokenInternalLinks: [],
    frozenDrifts: [],
    strPricingLeaks: [],
    xmlDataIssues,
  };
  if (strSrcLeaks > 0) buckets.strPricingLeaks.push(`source:app/service-areas/atlanta-str-compliance/page.js (${strSrcLeaks} hits)`);

  let indexedCount = 0;
  for (const [route, fullPath] of routeToFile.entries()) {
    const html = fs.readFileSync(fullPath, 'utf8');
    const meta = parsePageMeta(html);
    const isFrozen = freezeLockedUrls.has(route);
    if (!meta.noindex) indexedCount++;

    if (!meta.noindex) {
      if (!isFrozen && meta.title.length > 60) {
        buckets.nonFrozenTitleOver60.push(`${route} (${meta.title.length}: ${meta.title})`);
      }
      if (!meta.description || meta.description.length < 70 || meta.description.length > 160) {
        buckets.descOutOfBounds.push(`${route} (${meta.description.length})`);
      }
      if (meta.ogImageCount === 0) buckets.missingOgImage.push(route);
    }
    if (meta.ogImageCount > 2) buckets.excessOgImage.push(`${route} (${meta.ogImageCount})`);
    if (/http:\/\/schema\.org/i.test(html)) buckets.httpSchemaOrg.push(route);

    const domNoScripts = stripTagBlocks(stripTagBlocks(html, 'script'), 'style');
    for (const m of domNoScripts.matchAll(/<a\b[^>]*?\bhref=["'](http:\/\/[^"']+)["']/gi)) {
      if (!/^http:\/\/localhost/i.test(m[1])) buckets.insecureHttpLinks.push(`${route} -> ${m[1]}`);
    }
    const bcCount = countBreadcrumbSchemas(html);
    if (bcCount > 1) buckets.duplicateBreadcrumbs.push(`${route} (${bcCount})`);

    const skips = findHeadingSkips(meta.mainHtml);
    if (skips.length > 0) buckets.headingSkips.push(`${route} (${skips.join(', ')})`);

    for (const m of domNoScripts.matchAll(/<a\b[^>]*?\bhref=["']([^"']+)["']/gi)) {
      let href = m[1].trim();
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue;
      if (/^https?:\/\//i.test(href)) {
        if (!/^https?:\/\/(?:www\.)?fhinspectionsatl\.com/i.test(href)) continue;
        href = href.replace(/^https?:\/\/(?:www\.)?fhinspectionsatl\.com/i, '') || '/';
      }
      if (!href.startsWith('/')) continue;
      const clean = href.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
      if (clean.startsWith('/_next/') || clean.startsWith('/api/') || clean.startsWith('/.well-known/') || clean.endsWith('/opengraph-image')) continue;
      if (!validTargets.has(clean)) buckets.brokenInternalLinks.push(`${route} -> ${clean}`);
    }

    if (route === '/service-areas/atlanta-str-compliance' && /\$395|\$495/.test(domNoScripts)) {
      buckets.strPricingLeaks.push(`built:${route}`);
    }
    if (isFrozen) {
      if (!meta.title || !meta.h1) buckets.frozenDrifts.push(`${route} (missing title or h1)`);
      const anchor = FROZEN_ANCHORS[route];
      if (anchor) {
        if (meta.title !== anchor.title) buckets.frozenDrifts.push(`${route} title drift: "${meta.title}"`);
        if (meta.h1 !== anchor.h1) buckets.frozenDrifts.push(`${route} h1 drift: "${meta.h1}"`);
      }
    }
  }

  for (const lockedUrl of freezeLockedUrls) {
    if (!routeToFile.has(lockedUrl)) buckets.frozenDrifts.push(`${lockedUrl} (missing built HTML)`);
  }

  const penalties = [
    ['nonFrozenTitleOver60', 10], ['descOutOfBounds', 10], ['missingOgImage', 10],
    ['excessOgImage', 8], ['httpSchemaOrg', 8], ['insecureHttpLinks', 8],
    ['duplicateBreadcrumbs', 8], ['headingSkips', 10], ['brokenInternalLinks', 12],
    ['frozenDrifts', 12], ['strPricingLeaks', 8], ['xmlDataIssues', 4],
  ];
  let score = 100;
  for (const [key, weight] of penalties) {
    if (buckets[key].length > 0) score -= weight;
  }
  score = Math.max(0, score);
  const totalFailures = penalties.reduce((sum, [k]) => sum + buckets[k].length, 0);
  const passed = score >= 95 && totalFailures === 0;

  return { scannedPages: routeToFile.size, indexedPages: indexedCount, freezeLockedCount: freezeLockedUrls.size, score, passed, buckets };
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const report = runCoreSeoAudit();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`\nCore SEO Audit: ${report.score}/100 (${report.scannedPages} pages scanned, ${report.indexedPages} indexed, ${report.freezeLockedCount} freeze-locked)\n`);
    for (const [key, items] of Object.entries(report.buckets)) {
      const icon = items.length === 0 ? 'PASS' : 'FAIL';
      console.log(`  [${icon}] ${key}: ${items.length}`);
      for (const sample of items.slice(0, 5)) console.log(`         - ${sample}`);
      if (items.length > 5) console.log(`         ... and ${items.length - 5} more`);
    }
    console.log(`\nResult: ${report.passed ? 'PASSED (>=95/100, 0 critical violations)' : 'FAILED'}\n`);
  }
  process.exit(report.passed ? 0 : 1);
}
