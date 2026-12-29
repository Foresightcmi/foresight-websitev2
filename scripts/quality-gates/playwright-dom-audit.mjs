#!/usr/bin/env node
/**
 * Playwright DOM, SSR Parity, AI Crawler Files & Hydration Audit
 * Writes reports/quality-gates/dom-audit.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withProductionServer } from './lib/server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

const HYDRATION_ERROR_RE = /Hydration failed|did not match|Minified React error #(418|423|425)/i;

function parseArgs(argv) {
  const args = {
    baseUrl: null,
    configPath: path.join(ROOT, 'scripts', 'quality-gates', 'config.json'),
    outPath: null,
  };
  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--base-url' && argv[i + 1]) {
      args.baseUrl = argv[++i].replace(/\/+$/, '');
    } else if (arg === '--config' && argv[i + 1]) {
      args.configPath = path.resolve(argv[++i]);
    } else if (arg === '--out' && argv[i + 1]) {
      args.outPath = path.resolve(argv[++i]);
    }
  }
  return args;
}

function decodeHtmlEntities(str = '') {
  return String(str)
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    });
}

function normalizeText(str = '') {
  return decodeHtmlEntities(str).replace(/\s+/g, ' ').trim();
}

function stripTags(html = '') {
  return normalizeText(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<\/?(?:br|hr|p|div|li|ul|ol|h[1-6]|tr|td|th|section|article|header|footer|nav|main|aside|blockquote|pre|figure|figcaption|dt|dd|summary|details|option|label)\b[^>]*>/gi, ' ')
      .replace(/<[^>]+>/g, '')
  );
}

function normalizeForParity(str = '') {
  return normalizeText(str).replace(/\s+([:,.;!?])/g, '$1');
}

function extractAttr(tagHtml, attrName) {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const match = tagHtml.match(re);
  return match ? decodeHtmlEntities(match[1] ?? match[2] ?? match[3] ?? '').trim() : '';
}

function parseSsrHtml(html, status, config) {
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? normalizeText(titleMatch[1]) : '';

  let metaDescription = '';
  const metaTags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of metaTags) {
    if (extractAttr(tag, 'name').toLowerCase() === 'description') {
      metaDescription = extractAttr(tag, 'content');
      if (metaDescription) break;
    }
  }

  let canonical = '';
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of linkTags) {
    const rel = extractAttr(tag, 'rel').toLowerCase();
    if (rel.split(/\s+/).includes('canonical')) {
      canonical = extractAttr(tag, 'href');
      if (canonical) break;
    }
  }

  const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const h1 = h1Match ? stripTags(h1Match[1]) : '';

  const jsonLdMatches = html.match(/<script\b[^>]*type\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json'|application\/ld\+json)[^>]*>[\s\S]*?<\/script>/gi) || [];
  const primaryId = (config.aeo?.primarySelector || '#aeo-direct-answer').replace(/^#/, '');
  const primaryIdRe = new RegExp(`\\bid\\s*=\\s*(?:"${primaryId}"|'${primaryId}'|${primaryId}\\b)`, 'i');
  const hasPrimaryAeo = primaryIdRe.test(html);

  const canonicalHost = (() => {
    try {
      return new URL(config.domain).hostname.replace(/^www\./i, '').toLowerCase();
    } catch {
      return '';
    }
  })();

  let internalLinkCount = 0;
  const anchorTags = html.match(/<a\b[^>]*>/gi) || [];
  for (const tag of anchorTags) {
    const href = extractAttr(tag, 'href');
    if (!href || href.startsWith('#') || /^(mailto|tel|javascript):/i.test(href)) continue;
    if (href.startsWith('/') && !href.startsWith('//')) {
      internalLinkCount += 1;
      continue;
    }
    try {
      const u = new URL(href);
      if (canonicalHost && u.hostname.replace(/^www\./i, '').toLowerCase() === canonicalHost) {
        internalLinkCount += 1;
      }
    } catch {
      // Relative non-slash href ignored here to keep SSR/DOM comparison deterministic.
    }
  }

  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const visibleTextLength = stripTags(bodyMatch ? bodyMatch[1] : html).length;

  return {
    status,
    title,
    metaDescription,
    canonical,
    h1,
    jsonLdCount: jsonLdMatches.length,
    hasPrimaryAeo,
    internalLinkCount,
    visibleTextLength,
  };
}

/**
 * RFC 9309-compliant robots.txt parser supporting multiple consecutive User-agent lines per group.
 */
function parseRobotsGroups(content) {
  const groups = [];
  let current = null;
  let seenRule = false;

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) {
      if (current && seenRule) {
        groups.push(current);
        current = null;
        seenRule = false;
      }
      continue;
    }
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const field = line.slice(0, colonIdx).trim().toLowerCase();
    const value = line.slice(colonIdx + 1).trim();

    if (field === 'user-agent') {
      if (current && seenRule) {
        groups.push(current);
        current = null;
        seenRule = false;
      }
      if (!current) {
        current = { agents: [], rules: [] };
      }
      if (value) current.agents.push(value.toLowerCase());
    } else if (current && (field === 'allow' || field === 'disallow')) {
      seenRule = true;
      current.rules.push({ type: field, path: value });
    }
  }

  if (current) {
    groups.push(current);
  }
  return groups;
}

function robotsRuleMatchesPath(pattern, targetPath) {
  if (!pattern) return false;
  let regexStr = '^';
  for (let i = 0; i < pattern.length; i += 1) {
    const ch = pattern[i];
    if (ch === '*') {
      regexStr += '.*';
    } else if (ch === '$' && i === pattern.length - 1) {
      regexStr += '$';
    } else {
      regexStr += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
  }
  try {
    return new RegExp(regexStr).test(targetPath);
  } catch {
    return targetPath.startsWith(pattern);
  }
}

function checkBotAccess(groups, botName, targetPath = '/') {
  const botLower = botName.toLowerCase();
  let matchedGroups = [];
  let bestAgentLen = 0;

  for (const group of groups) {
    for (const agent of group.agents) {
      if (agent === '*') continue;
      if (botLower === agent || botLower.includes(agent)) {
        if (agent.length > bestAgentLen) {
          bestAgentLen = agent.length;
          matchedGroups = [group];
        } else if (agent.length === bestAgentLen) {
          matchedGroups.push(group);
        }
      }
    }
  }

  let matchedAgent = bestAgentLen > 0 ? botName : '*';
  if (matchedGroups.length === 0) {
    matchedGroups = groups.filter((g) => g.agents.includes('*'));
  }

  if (matchedGroups.length === 0) {
    return { allowed: true, matchedAgent: 'none', rule: 'default-allow' };
  }

  const allRules = matchedGroups.flatMap((g) => g.rules).filter((r) => r.path !== '');
  let bestRule = null;
  for (const rule of allRules) {
    if (!robotsRuleMatchesPath(rule.path, targetPath)) continue;
    if (!bestRule) {
      bestRule = rule;
    } else if (rule.path.length > bestRule.path.length) {
      bestRule = rule;
    } else if (rule.path.length === bestRule.path.length && rule.type === 'allow' && bestRule.type === 'disallow') {
      // RFC 9309: Allow wins on equal pattern length.
      bestRule = rule;
    }
  }

  if (!bestRule) {
    return { allowed: true, matchedAgent, rule: 'allow (no matching disallow)' };
  }
  return {
    allowed: bestRule.type === 'allow',
    matchedAgent,
    rule: `${bestRule.type}: ${bestRule.path}`,
  };
}

async function fetchText(url) {
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
      headers: { 'user-agent': 'ForesightQualityGate/1.0' },
    });
    const text = await res.text();
    return { status: res.status, text, bytes: Buffer.byteLength(text, 'utf8') };
  } catch (err) {
    return { status: 0, text: '', bytes: 0, error: err.message };
  }
}

async function auditSiteFiles(baseUrl, config) {
  const requiredBots = config.geo?.requiredAiBots || [];
  const canonicalHost = (() => {
    try {
      return new URL(config.domain).hostname.replace(/^www\./i, '').toLowerCase();
    } catch {
      return 'fhinspectionsatl.com';
    }
  })();

  const [robotsRes, sitemapRes, llmsRes, llmsFullRes, rslRes] = await Promise.all([
    fetchText(`${baseUrl}/robots.txt`),
    fetchText(`${baseUrl}/sitemap.xml`),
    fetchText(`${baseUrl}/llms.txt`),
    fetchText(`${baseUrl}/llms-full.txt`),
    fetchText(`${baseUrl}/rsl.xml`),
  ]);

  const groups = parseRobotsGroups(robotsRes.text);
  const botAccess = {};
  const botDetails = {};
  for (const bot of requiredBots) {
    const result = checkBotAccess(groups, bot, '/');
    botAccess[bot] = robotsRes.status === 200 ? result.allowed : false;
    botDetails[bot] = result;
  }

  const sitemapUrlCount = (sitemapRes.text.match(/<loc>/gi) || []).length;
  const llmsHeadingCount = (llmsRes.text.match(/^#{1,6}\s+\S/gm) || []).length;
  const llmsLinkCount = (llmsRes.text.match(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g) || []).length;
  const llmsHasCanonicalDomain = llmsRes.text.toLowerCase().includes(canonicalHost);

  return {
    robots: {
      status: robotsRes.status,
      bytes: robotsRes.bytes,
      botAccess,
      botDetails,
    },
    sitemap: {
      status: sitemapRes.status,
      bytes: sitemapRes.bytes,
      urlCount: sitemapUrlCount,
    },
    llmsTxt: {
      status: llmsRes.status,
      bytes: llmsRes.bytes,
      headingCount: llmsHeadingCount,
      linkCount: llmsLinkCount,
      hasCanonicalDomain: llmsHasCanonicalDomain,
    },
    llmsFullTxt: {
      status: llmsFullRes.status,
      bytes: llmsFullRes.bytes,
    },
    rslXml: {
      status: rslRes.status,
      bytes: rslRes.bytes,
    },
  };
}

async function launchBrowser() {
  const { chromium } = await import('playwright');
  try {
    return await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });
  } catch (err) {
    console.warn(`[playwright-dom-audit] Bundled Chromium unavailable (${err.message}); falling back to system Chrome.`);
    return await chromium.launch({
      headless: true,
      channel: 'chrome',
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    });
  }
}

async function createClsTrackedContext(browser, options) {
  const context = await browser.newContext(options);
  await context.addInitScript(() => {
    window.__qgCls = 0;
    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            window.__qgCls += entry.value || 0;
          }
        }
      });
      observer.observe({ type: 'layout-shift', buffered: true });
    } catch {
      // Unsupported PerformanceObserver type in older browser builds.
    }
  });
  return context;
}

function attachErrorCollectors(page) {
  const consoleErrors = [];
  const pageErrors = [];
  const hydrationErrors = [];

  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    consoleErrors.push(text);
    if (HYDRATION_ERROR_RE.test(text)) {
      hydrationErrors.push(text);
    }
  });

  page.on('pageerror', (err) => {
    const text = err?.message || String(err);
    pageErrors.push(text);
    if (HYDRATION_ERROR_RE.test(text)) {
      hydrationErrors.push(text);
    }
  });

  return { consoleErrors, pageErrors, hydrationErrors };
}

async function navigateAndSettle(page, url) {
  const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 });
  } catch {
    // Allow slow third-party analytics/fonts to time out without aborting the audit.
  }
  await page.waitForTimeout(300);
  return response ? response.status() : 0;
}

async function auditRoute(browser, baseUrl, routeConfig, config) {
  const url = `${baseUrl}${routeConfig.path}`;
  const ssrRes = await fetchText(url);
  const ssr = parseSsrHtml(ssrRes.text, ssrRes.status, config);

  const canonicalHost = (() => {
    try {
      return new URL(config.domain).hostname.replace(/^www\./i, '').toLowerCase();
    } catch {
      return '';
    }
  })();

  // Desktop audit (1440x900)
  const desktopContext = await createClsTrackedContext(browser, {
    viewport: { width: 1440, height: 900 },
    userAgent: 'ForesightQualityGate/1.0 Desktop',
  });
  const desktopPage = await desktopContext.newPage();
  const desktopErrors = attachErrorCollectors(desktopPage);
  const desktopStatus = await navigateAndSettle(desktopPage, url);

  const desktopData = await desktopPage.evaluate(
    ({ primarySelector, conciseWordMin, conciseWordMax, orgName, authorName, canonicalHostValue }) => {
      const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();
      const countWords = (s) => {
        const t = clean(s);
        return t ? t.split(/\s+/).length : 0;
      };

      const title = clean(document.title);
      const metaDescEl = document.querySelector('meta[name="description"]');
      const metaDescription = clean(metaDescEl?.getAttribute('content') || '');
      const canonicalEl = document.querySelector('link[rel="canonical"]');
      const canonical = clean(canonicalEl?.getAttribute('href') || '');

      const h1Els = Array.from(document.querySelectorAll('h1'));
      const h1Count = h1Els.length;
      const h1 = h1Els.length > 0 ? clean(h1Els[0].innerText || h1Els[0].textContent) : '';

      // Heading hierarchy skips
      const headingEls = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
      let headingSkips = 0;
      let prevLevel = 0;
      for (const el of headingEls) {
        const level = Number(el.tagName.slice(1));
        if (prevLevel > 0 && level > prevLevel + 1) {
          headingSkips += 1;
        }
        prevLevel = level;
      }

      // Question-style H2/H3 followed by concise answer blocks
      const questionHeadingAnswers = [];
      const qHeadings = Array.from(document.querySelectorAll('h2, h3'));
      for (const heading of qHeadings) {
        const text = clean(heading.innerText || heading.textContent);
        if (!text.endsWith('?')) continue;

        let answerEl = heading.nextElementSibling;
        let wordCount = 0;
        let scanned = 0;
        while (answerEl && scanned < 3) {
          const tag = answerEl.tagName.toLowerCase();
          if (/^h[1-6]$/.test(tag)) break;
          if (tag === 'p' || tag === 'div' || tag === 'ul' || tag === 'ol') {
            const candidate = clean(answerEl.innerText || answerEl.textContent);
            const wc = countWords(candidate);
            if (wc > 0) {
              wordCount = wc;
              break;
            }
          }
          answerEl = answerEl.nextElementSibling;
          scanned += 1;
        }

        questionHeadingAnswers.push({
          heading: text,
          wordCount,
          matchesConciseRange: wordCount >= conciseWordMin && wordCount <= conciseWordMax,
        });
      }

      // Primary AEO direct answer block
      const primaryEl = primarySelector ? document.querySelector(primarySelector) : null;
      const primaryAeoWordCount = primaryEl ? countWords(primaryEl.innerText || primaryEl.textContent) : null;

      // JSON-LD extraction and syntax validation
      const jsonLdBlocks = [];
      const jsonLdErrors = [];
      const jsonLdScripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
      jsonLdScripts.forEach((script, index) => {
        const raw = (script.textContent || '').trim();
        if (!raw) {
          jsonLdErrors.push({ index, error: 'Empty JSON-LD script tag', snippet: '' });
          return;
        }
        try {
          const parsed = JSON.parse(raw);
          jsonLdBlocks.push(parsed);
        } catch (err) {
          jsonLdErrors.push({
            index,
            error: err.message,
            snippet: raw.slice(0, 160),
          });
        }
      });

      // Semantic landmarks
      const landmarks = {
        main: document.querySelectorAll('main').length,
        nav: document.querySelectorAll('nav').length,
        header: document.querySelectorAll('header').length,
        footer: document.querySelectorAll('footer').length,
        section: document.querySelectorAll('section').length,
        article: document.querySelectorAll('article').length,
      };

      const mainRoot = document.querySelector('main') || document.body;
      const tablesCount = document.querySelectorAll('table').length;
      const listsCount = mainRoot ? mainRoot.querySelectorAll('ul, ol').length : 0;

      const imgs = Array.from(document.querySelectorAll('img'));
      const imagesTotal = imgs.length;
      const imagesMissingAlt = imgs.filter((img) => {
        const hasAlt = img.hasAttribute('alt');
        const alt = (img.getAttribute('alt') || '').trim();
        const isDecorative =
          img.getAttribute('aria-hidden') === 'true' ||
          img.getAttribute('role') === 'presentation' ||
          img.getAttribute('role') === 'none';
        if (!hasAlt) return true;
        if (alt === '' && !isDecorative) return true;
        return false;
      }).length;

      const bodyText = clean(document.body?.innerText || '');
      const bodyLower = bodyText.toLowerCase();
      const jsonLdString = JSON.stringify(jsonLdBlocks).toLowerCase();
      const metaAuthor = (document.querySelector('meta[name="author"]')?.getAttribute('content') || '').toLowerCase();

      const hasOrgAttribution =
        !orgName || bodyLower.includes(orgName.toLowerCase()) || jsonLdString.includes(orgName.toLowerCase());
      const hasAuthorAttribution =
        !authorName ||
        bodyLower.includes(authorName.toLowerCase()) ||
        jsonLdString.includes(authorName.toLowerCase()) ||
        metaAuthor.includes(authorName.toLowerCase());

      // Dated stats and citations
      const datedStatPattern =
        /\b(?:202[3-9]|2030)\b|\b\d+(?:\.\d+)?%|\bn\s*=\s*\d[\d,]*|\$\d[\d,]*(?:\.\d+)?|\b\d[\d,]+\+?\s+(?:inspections|homes|reports|counties|municipalities|defects|findings|reviews|years|cities)\b/gi;
      const datedStatSet = new Set((bodyText.match(datedStatPattern) || []).map((m) => m.toLowerCase()));
      const datedStatMatches = datedStatSet.size;

      const anchors = Array.from(document.querySelectorAll('a[href]'));
      let externalAuthorityLinks = 0;
      let internalLinkCount = 0;
      for (const a of anchors) {
        const href = (a.getAttribute('href') || '').trim();
        if (!href || href.startsWith('#') || /^(mailto|tel|javascript):/i.test(href)) continue;
        if (href.startsWith('/') && !href.startsWith('//')) {
          internalLinkCount += 1;
          continue;
        }
        try {
          const u = new URL(href, window.location.origin);
          const host = u.hostname.replace(/^www\./i, '').toLowerCase();
          if (u.origin === window.location.origin || (canonicalHostValue && host === canonicalHostValue)) {
            internalLinkCount += 1;
          } else if (/\.(gov|edu|org)$/i.test(host) || /doi\.org|internachi|epa\.gov|cdc\.gov/i.test(href)) {
            externalAuthorityLinks += 1;
          }
        } catch {
          // Ignore malformed hrefs.
        }
      }

      const citationKeywordMatches = (
        bodyText.match(/\b(?:source|sources|methodology|citation|cite|dataset|csv|epa|internachi|cdc|georgia\s+dca|fema|nachi\d+|micb-\d+)\b/gi) ||
        []
      ).length;
      const citationMatches = externalAuthorityLinks + citationKeywordMatches;

      const visibleTextLength = bodyText.length;
      const horizontalOverflow = document.documentElement.scrollWidth > window.innerWidth + 1;
      const cls = Number((window.__qgCls || 0).toFixed(4));

      return {
        title,
        metaDescription,
        canonical,
        h1Count,
        h1,
        headingSkips,
        questionHeadingAnswers,
        hasPrimaryAeo: Boolean(primaryEl),
        primaryAeoWordCount,
        jsonLdBlocks,
        jsonLdErrors,
        landmarks,
        tablesCount,
        listsCount,
        imagesTotal,
        imagesMissingAlt,
        hasOrgAttribution,
        hasAuthorAttribution,
        datedStatMatches,
        citationMatches,
        internalLinkCount,
        visibleTextLength,
        horizontalOverflow,
        cls,
      };
    },
    {
      primarySelector: config.aeo?.primarySelector || '#aeo-direct-answer',
      conciseWordMin: config.aeo?.conciseWordMin ?? 35,
      conciseWordMax: config.aeo?.conciseWordMax ?? 75,
      orgName: config.brandAttribution?.organization || '',
      authorName: config.brandAttribution?.author || '',
      canonicalHostValue: canonicalHost,
    }
  );

  await desktopContext.close();

  const desktop = {
    status: desktopStatus,
    ...desktopData,
    consoleErrors: desktopErrors.consoleErrors,
    pageErrors: desktopErrors.pageErrors,
    hydrationErrors: desktopErrors.hydrationErrors,
  };

  // Mobile audit (390x844)
  const mobileContext = await createClsTrackedContext(browser, {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    userAgent:
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });
  const mobilePage = await mobileContext.newPage();
  const mobileErrors = attachErrorCollectors(mobilePage);
  await navigateAndSettle(mobilePage, url);

  const mobileLayout = await mobilePage.evaluate(() => ({
    horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    cls: Number((window.__qgCls || 0).toFixed(4)),
  }));

  await mobileContext.close();

  const mobile = {
    ...mobileLayout,
    consoleErrors: mobileErrors.consoleErrors,
    pageErrors: mobileErrors.pageErrors,
    hydrationErrors: mobileErrors.hydrationErrors,
  };

  // SSR-vs-rendered DOM parity
  const h1Match = Boolean(ssr.h1) && normalizeForParity(ssr.h1) === normalizeForParity(desktop.h1);
  const canonicalMatch =
    Boolean(ssr.canonical) && normalizeText(ssr.canonical) === normalizeText(desktop.canonical);
  const jsonLdPreserved =
    ssr.jsonLdCount > 0 && desktop.jsonLdBlocks.length + desktop.jsonLdErrors.length >= ssr.jsonLdCount;
  const textParityRatio =
    desktop.visibleTextLength > 0
      ? Number((ssr.visibleTextLength / desktop.visibleTextLength).toFixed(3))
      : 0;
  const linksPreserved =
    desktop.internalLinkCount > 0
      ? ssr.internalLinkCount / desktop.internalLinkCount >= 0.7
      : ssr.internalLinkCount === 0;

  const ssrParity = {
    h1Match,
    canonicalMatch,
    jsonLdPreserved,
    textParityRatio,
    linksPreserved,
    passed: h1Match && canonicalMatch && jsonLdPreserved && textParityRatio >= 0.5 && linksPreserved,
  };

  return {
    path: routeConfig.path,
    kind: routeConfig.kind,
    requirePrimaryAeo: Boolean(routeConfig.requirePrimaryAeo),
    ssr,
    desktop,
    mobile,
    ssrParity,
  };
}

async function runAudit(baseUrl, config, outPath) {
  console.log(`[playwright-dom-audit] Auditing ${config.routes.length} routes at ${baseUrl}`);
  const siteFiles = await auditSiteFiles(baseUrl, config);
  const browser = await launchBrowser();

  try {
    const routes = [];
    for (const routeConfig of config.routes) {
      const result = await auditRoute(browser, baseUrl, routeConfig, config);
      routes.push(result);
      console.log(
        `  ${routeConfig.path} | status=${result.desktop.status} h1=${result.desktop.h1Count} ` +
          `aeo=${result.desktop.primaryAeoWordCount ?? 'none'} jsonLd=${result.desktop.jsonLdBlocks.length} ` +
          `errors=${result.desktop.jsonLdErrors.length}/${result.desktop.consoleErrors.length}/${result.desktop.hydrationErrors.length} ` +
          `parity=${result.ssrParity.passed}`
      );
    }

    const report = {
      generatedAt: new Date().toISOString(),
      baseUrl,
      domain: config.domain,
      siteFiles,
      routes,
    };

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    console.log(`[playwright-dom-audit] Wrote ${outPath}`);
    return report;
  } finally {
    await browser.close();
  }
}

async function main() {
  const args = parseArgs(process.argv);
  const config = JSON.parse(fs.readFileSync(args.configPath, 'utf8'));
  const reportDir = path.resolve(ROOT, config.reportDir || 'reports/quality-gates');
  const outPath = args.outPath || path.join(reportDir, 'dom-audit.json');

  if (args.baseUrl) {
    await runAudit(args.baseUrl, config, outPath);
  } else {
    await withProductionServer((baseUrl) => runAudit(baseUrl, config, outPath), { cwd: ROOT });
  }
}

main().catch((err) => {
  console.error(`[playwright-dom-audit] FATAL: ${err.stack || err.message}`);
  process.exit(1);
});
