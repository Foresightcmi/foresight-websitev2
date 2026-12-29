#!/usr/bin/env node
/**
 * SEO / AEO / AIO / GEO 4-pillar scorer and PR summary generator.
 *
 * Exports `scorePillars({ config, domAudit, lighthouseSummary, baseline })`
 * for direct unit testing, and runs as a CLI when invoked directly.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DEFAULT_THRESHOLDS = {
  seo: 90,
  aeo: 90,
  aio: 90,
  geo: 90,
  lighthouse: {
    performance: 90,
    accessibility: 90,
    bestPractices: 90,
    seo: 90,
  },
};

const DEFAULT_CWV_BUDGETS = {
  lcpMs: 2500,
  cls: 0.1,
  tbtMs: 200,
};

const ARTICLE_STUDY_TYPES = [
  'Article',
  'ScholarlyArticle',
  'TechArticle',
  'Report',
  'BlogPosting',
  'NewsArticle',
  'Study',
];

function roundScore(value) {
  return Math.round(Math.max(0, Math.min(100, value)));
}

function asCount(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (Array.isArray(value)) return value.length;
  return 0;
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function collectSchemaTypes(node, types = new Set()) {
  if (!node || typeof node !== 'object') return types;
  if (Array.isArray(node)) {
    for (const item of node) collectSchemaTypes(item, types);
    return types;
  }
  const rawType = node['@type'];
  if (typeof rawType === 'string' && rawType.trim()) {
    types.add(rawType.trim());
  } else if (Array.isArray(rawType)) {
    for (const t of rawType) {
      if (typeof t === 'string' && t.trim()) types.add(t.trim());
    }
  }
  if (Array.isArray(node['@graph'])) {
    collectSchemaTypes(node['@graph'], types);
  }
  for (const val of Object.values(node)) {
    if (val && typeof val === 'object') collectSchemaTypes(val, types);
  }
  return types;
}

function parseBlockObject(block) {
  if (!block) return null;
  if (typeof block === 'object') return block;
  if (typeof block === 'string') {
    try {
      return JSON.parse(block);
    } catch {
      return null;
    }
  }
  return null;
}

function hasValidFaqPageEntity(node) {
  if (!node || typeof node !== 'object') return false;
  if (Array.isArray(node)) return node.some((item) => hasValidFaqPageEntity(item));
  const rawType = node['@type'];
  const isFaq =
    rawType === 'FAQPage' || (Array.isArray(rawType) && rawType.includes('FAQPage'));
  if (isFaq && Array.isArray(node.mainEntity) && node.mainEntity.length > 0) {
    return node.mainEntity.some((q) => {
      if (!q || typeof q !== 'object') return false;
      const name = typeof q.name === 'string' ? q.name.trim() : '';
      const answer = q.acceptedAnswer;
      const answerText =
        answer && typeof answer === 'object' && typeof answer.text === 'string'
          ? answer.text.trim()
          : '';
      return name.length > 0 && answerText.length > 0;
    });
  }
  if (Array.isArray(node['@graph']) && hasValidFaqPageEntity(node['@graph'])) {
    return true;
  }
  return false;
}

function normalizeBotAllowed(value) {
  if (value === true) return true;
  if (value === false || value == null) return false;
  if (typeof value === 'string') {
    const lower = value.toLowerCase();
    return lower === 'allow' || lower === 'allowed';
  }
  if (typeof value === 'object') {
    if (typeof value.allowed === 'boolean') return value.allowed;
    if (typeof value.status === 'string') {
      const lower = value.status.toLowerCase();
      return lower === 'allow' || lower === 'allowed';
    }
  }
  return false;
}

function getRouteMeta(config, route) {
  const cfgRoutes = asArray(config?.routes);
  const found = cfgRoutes.find((r) => r.path === route.path);
  return {
    kind: route.kind ?? found?.kind ?? 'page',
    requirePrimaryAeo:
      typeof route.requirePrimaryAeo === 'boolean'
        ? route.requirePrimaryAeo
        : typeof found?.requirePrimaryAeo === 'boolean'
          ? found.requirePrimaryAeo
          : false,
  };
}

function computePillarScore(checks) {
  const active = checks.filter((c) => !c.skipped);
  const maxWeight = active.reduce((sum, c) => sum + c.weight, 0);
  if (maxWeight === 0) return 0;
  const earnedWeight = active.reduce((sum, c) => sum + c.earned, 0);
  return roundScore((earnedWeight / maxWeight) * 100);
}

function getLhCategoryMins(lh) {
  const routes = asArray(lh?.routes);
  const categories = ['performance', 'accessibility', 'bestPractices', 'seo'];
  const mins = {};
  for (const cat of categories) {
    if (typeof lh?.minimums?.[cat] === 'number') {
      mins[cat] = lh.minimums[cat];
      continue;
    }
    const vals = routes
      .map((r) => r?.scores?.[cat])
      .filter((v) => typeof v === 'number' && Number.isFinite(v));
    mins[cat] = vals.length > 0 ? Math.min(...vals) : null;
  }
  return mins;
}

function getLhCategoryAvgs(lh) {
  const routes = asArray(lh?.routes);
  const categories = ['performance', 'accessibility', 'bestPractices', 'seo'];
  const avgs = {};
  for (const cat of categories) {
    if (typeof lh?.averages?.[cat] === 'number') {
      avgs[cat] = lh.averages[cat];
      continue;
    }
    const vals = routes
      .map((r) => r?.scores?.[cat])
      .filter((v) => typeof v === 'number' && Number.isFinite(v));
    avgs[cat] =
      vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  }
  return avgs;
}

/**
 * Pure scorer across SEO, AEO, AIO, and GEO pillars.
 */
export function scorePillars({ config = {}, domAudit = {}, lighthouseSummary = null, baseline = null }) {
  const thresholds = {
    seo: config.thresholds?.seo ?? DEFAULT_THRESHOLDS.seo,
    aeo: config.thresholds?.aeo ?? DEFAULT_THRESHOLDS.aeo,
    aio: config.thresholds?.aio ?? DEFAULT_THRESHOLDS.aio,
    geo: config.thresholds?.geo ?? DEFAULT_THRESHOLDS.geo,
    lighthouse: {
      ...DEFAULT_THRESHOLDS.lighthouse,
      ...(config.thresholds?.lighthouse ?? {}),
    },
  };
  const cwv = {
    ...DEFAULT_CWV_BUDGETS,
    ...(config.cwvBudgets ?? {}),
  };
  const aeoCfg = {
    primaryWordMin: config.aeo?.primaryWordMin ?? 125,
    primaryWordMax: config.aeo?.primaryWordMax ?? 175,
    conciseWordMin: config.aeo?.conciseWordMin ?? 35,
    conciseWordMax: config.aeo?.conciseWordMax ?? 75,
    requiredSiteWideSchemaTypes: asArray(config.aeo?.requiredSiteWideSchemaTypes).length
      ? config.aeo.requiredSiteWideSchemaTypes
      : ['LocalBusiness|HomeAndConstructionBusiness', 'FAQPage', 'BreadcrumbList'],
  };
  const geoCfg = {
    requiredAiBots: asArray(config.geo?.requiredAiBots).length
      ? config.geo.requiredAiBots
      : ['OAI-SearchBot', 'GPTBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'],
    minLlmsTxtBytes: config.geo?.minLlmsTxtBytes ?? 5000,
  };

  const routes = asArray(domAudit?.routes);
  const siteFiles = domAudit?.siteFiles ?? {};
  const hasLighthouse = lighthouseSummary != null;

  // Aggregate runtime & JSON-LD errors
  const runtimeIssues = [];
  const jsonLdIssueRoutes = [];
  for (const r of routes) {
    const desk = r.desktop ?? {};
    const mob = r.mobile ?? {};
    const deskConsole = asArray(desk.consoleErrors);
    const deskPage = asArray(desk.pageErrors);
    const deskHydration = asArray(desk.hydrationErrors);
    const mobConsole = asArray(mob.consoleErrors);
    const mobPage = asArray(mob.pageErrors);
    const mobHydration = asArray(mob.hydrationErrors);

    if (deskConsole.length || deskPage.length || deskHydration.length) {
      runtimeIssues.push(
        `${r.path} (desktop): console=${deskConsole.length}, page=${deskPage.length}, hydration=${deskHydration.length}`,
      );
    }
    if (mobConsole.length || mobPage.length || mobHydration.length) {
      runtimeIssues.push(
        `${r.path} (mobile): console=${mobConsole.length}, page=${mobPage.length}, hydration=${mobHydration.length}`,
      );
    }

    const ldErrs = asCount(desk.jsonLdErrors);
    if (ldErrs > 0) {
      jsonLdIssueRoutes.push(`${r.path}: ${ldErrs} JSON-LD error(s)`);
    }
  }

  // ==================== SEO PILLAR (100) ====================
  const lhMins = hasLighthouse ? getLhCategoryMins(lighthouseSummary) : {};
  const lhAvgs = hasLighthouse ? getLhCategoryAvgs(lighthouseSummary) : {};
  const lhRoutes = hasLighthouse ? asArray(lighthouseSummary?.routes) : [];

  const seoChecks = [];

  // 1. Lighthouse SEO >= 90 (20)
  if (!hasLighthouse) {
    seoChecks.push({
      id: 'seo-lh-seo',
      label: `Lighthouse SEO >= ${thresholds.lighthouse.seo}`,
      passed: true,
      skipped: true,
      weight: 20,
      earned: 0,
      detail: 'Skipped (--no-lighthouse)',
    });
  } else {
    const seoMin = lhMins.seo;
    const passed = typeof seoMin === 'number' && seoMin >= thresholds.lighthouse.seo;
    seoChecks.push({
      id: 'seo-lh-seo',
      label: `Lighthouse SEO >= ${thresholds.lighthouse.seo}`,
      passed,
      weight: 20,
      earned: passed ? 20 : 0,
      detail:
        typeof seoMin === 'number'
          ? `min=${seoMin}, avg=${lhAvgs.seo ?? seoMin}`
          : 'Missing Lighthouse SEO score',
    });
  }

  // 2. Lighthouse Perf / A11y / BP >= 90 (20)
  if (!hasLighthouse) {
    seoChecks.push({
      id: 'seo-lh-core-cats',
      label: 'Lighthouse Perf / A11y / Best Practices >= 90',
      passed: true,
      skipped: true,
      weight: 20,
      earned: 0,
      detail: 'Skipped (--no-lighthouse)',
    });
  } else {
    const cats = [
      ['performance', thresholds.lighthouse.performance],
      ['accessibility', thresholds.lighthouse.accessibility],
      ['bestPractices', thresholds.lighthouse.bestPractices],
    ];
    let passingCount = 0;
    const parts = [];
    for (const [cat, minReq] of cats) {
      const val = lhMins[cat];
      const ok = typeof val === 'number' && val >= minReq;
      if (ok) passingCount += 1;
      parts.push(`${cat}=${val ?? 'n/a'}`);
    }
    seoChecks.push({
      id: 'seo-lh-core-cats',
      label: 'Lighthouse Perf / A11y / Best Practices >= 90',
      passed: passingCount === cats.length,
      weight: 20,
      earned: Math.round((passingCount / cats.length) * 20),
      detail: `mins: ${parts.join(', ')}`,
    });
  }

  // 3. CWV budgets LCP<=2500 / CLS<=0.1 / TBT<=200 (10)
  if (!hasLighthouse) {
    seoChecks.push({
      id: 'seo-cwv-budgets',
      label: `CWV budgets (LCP<=${cwv.lcpMs}ms, CLS<=${cwv.cls}, TBT<=${cwv.tbtMs}ms)`,
      passed: true,
      skipped: true,
      weight: 10,
      earned: 0,
      detail: 'Skipped (--no-lighthouse)',
    });
  } else {
    const cwvFails = [];
    let totalChecks = 0;
    let passedChecks = 0;
    for (const r of lhRoutes) {
      const m = r.metrics ?? {};
      totalChecks += 3;
      if (typeof m.lcpMs === 'number' && m.lcpMs <= cwv.lcpMs) passedChecks += 1;
      else cwvFails.push(`${r.path} LCP=${m.lcpMs ?? 'n/a'}ms`);
      if (typeof m.cls === 'number' && m.cls <= cwv.cls) passedChecks += 1;
      else cwvFails.push(`${r.path} CLS=${m.cls ?? 'n/a'}`);
      if (typeof m.tbtMs === 'number' && m.tbtMs <= cwv.tbtMs) passedChecks += 1;
      else cwvFails.push(`${r.path} TBT=${m.tbtMs ?? 'n/a'}ms`);
    }
    const ok = totalChecks > 0 && cwvFails.length === 0;
    seoChecks.push({
      id: 'seo-cwv-budgets',
      label: `CWV budgets (LCP<=${cwv.lcpMs}ms, CLS<=${cwv.cls}, TBT<=${cwv.tbtMs}ms)`,
      passed: ok,
      weight: 10,
      earned: totalChecks > 0 ? Math.round((passedChecks / totalChecks) * 10) : 0,
      detail: ok
        ? `All ${lhRoutes.length} route(s) within CWV budgets`
        : cwvFails.join('; '),
    });
  }

  // 4. Unique non-empty titles & meta descriptions (10)
  {
    const titles = new Map();
    const descs = new Map();
    const issues = [];
    for (const r of routes) {
      const title = (r.desktop?.title ?? '').trim();
      const desc = (r.desktop?.metaDescription ?? '').trim();
      if (!title) issues.push(`${r.path}: missing title`);
      else if (titles.has(title)) issues.push(`${r.path}: duplicate title with ${titles.get(title)}`);
      else titles.set(title, r.path);

      if (!desc) issues.push(`${r.path}: missing meta description`);
      else if (descs.has(desc)) issues.push(`${r.path}: duplicate meta description with ${descs.get(desc)}`);
      else descs.set(desc, r.path);
    }
    const passed = routes.length > 0 && issues.length === 0;
    seoChecks.push({
      id: 'seo-titles-descriptions',
      label: 'Unique non-empty titles & meta descriptions',
      passed,
      weight: 10,
      earned: passed ? 10 : routes.length > 0 ? Math.max(0, 10 - issues.length * 2) : 0,
      detail: passed ? `${routes.length}/${routes.length} routes unique & non-empty` : issues.join('; '),
    });
  }

  // 5. Canonical tags on all routes (10)
  {
    const missing = routes
      .filter((r) => !(typeof r.desktop?.canonical === 'string' && r.desktop.canonical.trim().startsWith('http')))
      .map((r) => r.path);
    const passed = routes.length > 0 && missing.length === 0;
    seoChecks.push({
      id: 'seo-canonicals',
      label: 'Canonical tags present on all routes',
      passed,
      weight: 10,
      earned:
        routes.length > 0
          ? Math.round(((routes.length - missing.length) / routes.length) * 10)
          : 0,
      detail: passed ? `${routes.length}/${routes.length} valid canonicals` : `Missing/invalid: ${missing.join(', ')}`,
    });
  }

  // 6. robots.txt + sitemap.xml valid (10)
  {
    const robotsOk = siteFiles.robots?.status === 200 && (siteFiles.robots?.bytes ?? 0) > 0;
    const sitemapOk = siteFiles.sitemap?.status === 200 && (siteFiles.sitemap?.urlCount ?? 0) > 0;
    const earned = (robotsOk ? 5 : 0) + (sitemapOk ? 5 : 0);
    seoChecks.push({
      id: 'seo-robots-sitemap',
      label: 'robots.txt & sitemap.xml HTTP 200 and valid',
      passed: robotsOk && sitemapOk,
      weight: 10,
      earned,
      detail: `robots=${siteFiles.robots?.status ?? 'n/a'} (${siteFiles.robots?.bytes ?? 0}B), sitemap=${siteFiles.sitemap?.status ?? 'n/a'} (${siteFiles.sitemap?.urlCount ?? 0} URLs)`,
    });
  }

  // 7. Single H1 & zero heading skips (10)
  {
    const issues = [];
    for (const r of routes) {
      const h1Count = r.desktop?.h1Count ?? (r.desktop?.h1 ? 1 : 0);
      const skips = asCount(r.desktop?.headingSkips);
      if (h1Count !== 1) issues.push(`${r.path}: h1Count=${h1Count}`);
      if (skips > 0) issues.push(`${r.path}: headingSkips=${skips}`);
    }
    const passed = routes.length > 0 && issues.length === 0;
    seoChecks.push({
      id: 'seo-headings',
      label: 'Single H1 & zero heading skips on all routes',
      passed,
      weight: 10,
      earned: passed ? 10 : routes.length > 0 ? Math.max(0, 10 - issues.length * 2) : 0,
      detail: passed ? `${routes.length}/${routes.length} routes clean` : issues.join('; '),
    });
  }

  // 8. img alt coverage + zero console/hydration errors (10)
  {
    const missingAltRoutes = routes
      .filter((r) => asCount(r.desktop?.imagesMissingAlt) > 0)
      .map((r) => `${r.path} (${asCount(r.desktop?.imagesMissingAlt)})`);
    const altOk = routes.length > 0 && missingAltRoutes.length === 0;
    const runtimeOk = runtimeIssues.length === 0;
    const earned = (altOk ? 5 : 0) + (runtimeOk ? 5 : 0);
    const details = [];
    if (!altOk) details.push(`missing alt: ${missingAltRoutes.join(', ')}`);
    if (!runtimeOk) details.push(`runtime errors: ${runtimeIssues.join('; ')}`);
    seoChecks.push({
      id: 'seo-alt-and-errors',
      label: 'Image alt coverage & zero console/hydration errors',
      passed: altOk && runtimeOk,
      weight: 10,
      earned,
      detail: details.length ? details.join(' | ') : '100% alt coverage, 0 console/page/hydration errors',
    });
  }

  // ==================== AEO PILLAR (100) ====================
  const aeoChecks = [];

  // 1. Zero JSON-LD parse errors across all routes (25)
  {
    const passed = routes.length > 0 && jsonLdIssueRoutes.length === 0;
    aeoChecks.push({
      id: 'aeo-jsonld-valid',
      label: 'Zero JSON-LD parse errors across all routes',
      passed,
      weight: 25,
      earned: passed ? 25 : 0,
      detail: passed
        ? `0 errors across ${routes.length} routes`
        : jsonLdIssueRoutes.join('; '),
    });
  }

  // 2. Site-wide required schema types + Article/Study schema (25)
  {
    const foundTypes = new Set();
    let hasValidFaqSchema = false;
    for (const r of routes) {
      for (const raw of asArray(r.desktop?.jsonLdBlocks)) {
        const obj = parseBlockObject(raw);
        if (!obj) continue;
        collectSchemaTypes(obj, foundTypes);
        if (hasValidFaqPageEntity(obj)) hasValidFaqSchema = true;
      }
    }
    const groups = [
      ...aeoCfg.requiredSiteWideSchemaTypes.map((spec) => ({
        label: spec,
        alternatives: spec.split('|').map((s) => s.trim()).filter(Boolean),
      })),
      {
        label: 'Article|Study',
        alternatives: ARTICLE_STUDY_TYPES,
      },
    ];
    let met = 0;
    const missing = [];
    for (const g of groups) {
      if (g.alternatives.some((t) => foundTypes.has(t))) {
        met += 1;
      } else {
        missing.push(g.label);
      }
    }
    const passed = met === groups.length;
    aeoChecks.push({
      id: 'aeo-required-schema',
      label: 'Site-wide required schema types (incl. Article/Study)',
      passed,
      weight: 25,
      earned: Math.round((met / groups.length) * 25),
      detail: passed
        ? `All ${groups.length} required schema groups found`
        : `Missing: ${missing.join(', ')} (found: ${[...foundTypes].slice(0, 10).join(', ') || 'none'})`,
    });

    // 3. Primary #aeo-direct-answer word count on required routes (25)
    const reqRoutes = routes.filter((r) => getRouteMeta(config, r).requirePrimaryAeo);
    const badPrimary = [];
    for (const r of reqRoutes) {
      const wc = r.desktop?.primaryAeoWordCount;
      if (typeof wc !== 'number' || wc < aeoCfg.primaryWordMin || wc > aeoCfg.primaryWordMax) {
        badPrimary.push(`${r.path}=${wc ?? 'missing'}`);
      }
    }
    const primaryPassed = reqRoutes.length > 0 && badPrimary.length === 0;
    aeoChecks.push({
      id: 'aeo-primary-direct-answer',
      label: `Primary #aeo-direct-answer (${aeoCfg.primaryWordMin}-${aeoCfg.primaryWordMax} words)`,
      passed: primaryPassed,
      weight: 25,
      earned:
        reqRoutes.length > 0
          ? Math.round(((reqRoutes.length - badPrimary.length) / reqRoutes.length) * 25)
          : 0,
      detail: primaryPassed
        ? `${reqRoutes.length}/${reqRoutes.length} required routes within ${aeoCfg.primaryWordMin}-${aeoCfg.primaryWordMax} words`
        : `Out of range: ${badPrimary.join(', ')}`,
    });

    // 4. Concise direct-answer blocks under question-style H2/H3 (35-75 words) OR valid FAQPage Q&A (25)
    let totalConcise = 0;
    let inRangeConcise = 0;
    for (const r of routes) {
      const qha = r.desktop?.questionHeadingAnswers;
      if (Array.isArray(qha)) {
        for (const item of qha) {
          totalConcise += 1;
          const wc = item?.wordCount;
          const ok =
            item?.inRange === true ||
            (typeof wc === 'number' &&
              wc >= aeoCfg.conciseWordMin &&
              wc <= aeoCfg.conciseWordMax);
          if (ok) inRangeConcise += 1;
        }
      } else if (qha && typeof qha === 'object') {
        totalConcise += asCount(qha.total);
        inRangeConcise += asCount(qha.inRange);
      } else if (typeof qha === 'number' && qha > 0) {
        totalConcise += qha;
        inRangeConcise += qha;
      }
    }
    const hasConciseAnswers = inRangeConcise > 0;
    const concisePassed = hasConciseAnswers || hasValidFaqSchema;
    const detailParts = [];
    if (hasConciseAnswers) {
      detailParts.push(`concise Q&A blocks=${inRangeConcise}/${totalConcise} in ${aeoCfg.conciseWordMin}-${aeoCfg.conciseWordMax}w`);
    } else {
      detailParts.push(`concise Q&A blocks=0/${totalConcise}`);
    }
    detailParts.push(`valid FAQPage Q&A=${hasValidFaqSchema}`);

    aeoChecks.push({
      id: 'aeo-concise-qa',
      label: `Concise Q&A blocks (${aeoCfg.conciseWordMin}-${aeoCfg.conciseWordMax}w) or valid FAQPage Q&A`,
      passed: concisePassed,
      weight: 25,
      earned: concisePassed ? 25 : 0,
      detail: detailParts.join(', '),
    });
  }

  // ==================== AIO PILLAR (100) ====================
  const aioChecks = [];

  // 1. Entity & author/org attribution (25)
  {
    const missingOrg = routes.filter((r) => !r.desktop?.hasOrgAttribution).map((r) => r.path);
    const authorPresentCount = routes.filter((r) => Boolean(r.desktop?.hasAuthorAttribution)).length;
    const orgScore =
      routes.length > 0
        ? Math.round(((routes.length - missingOrg.length) / routes.length) * 15)
        : 0;
    const authorScore = authorPresentCount > 0 ? 10 : 0;
    const passed = missingOrg.length === 0 && authorPresentCount > 0 && routes.length > 0;
    aioChecks.push({
      id: 'aio-attribution',
      label: 'Entity & author/org attribution',
      passed,
      weight: 25,
      earned: orgScore + authorScore,
      detail: `org=${routes.length - missingOrg.length}/${routes.length} routes, author=${authorPresentCount}/${routes.length} routes`,
    });
  }

  // 2. Semantic landmarks (main, nav, header, footer, section/article) (20)
  {
    const badLandmarks = [];
    for (const r of routes) {
      const lm = r.desktop?.landmarks ?? {};
      const missing = [];
      for (const req of ['main', 'nav', 'header', 'footer']) {
        if (!lm[req]) missing.push(req);
      }
      if (!lm.section && !lm.article) missing.push('section|article');
      if (missing.length > 0) badLandmarks.push(`${r.path} (${missing.join(',')})`);
    }
    const passed = routes.length > 0 && badLandmarks.length === 0;
    aioChecks.push({
      id: 'aio-landmarks',
      label: 'Semantic landmarks (main, nav, header, footer, section/article)',
      passed,
      weight: 20,
      earned:
        routes.length > 0
          ? Math.round(((routes.length - badLandmarks.length) / routes.length) * 20)
          : 0,
      detail: passed
        ? `${routes.length}/${routes.length} routes complete`
        : `Missing: ${badLandmarks.join('; ')}`,
    });
  }

  // 3. Extractable tables and lists (20)
  {
    const structuredRoutes = routes.filter(
      (r) => (r.desktop?.tablesCount ?? 0) > 0 || (r.desktop?.listsCount ?? 0) > 0,
    );
    const totalTables = routes.reduce((sum, r) => sum + (r.desktop?.tablesCount ?? 0), 0);
    const totalLists = routes.reduce((sum, r) => sum + (r.desktop?.listsCount ?? 0), 0);
    const coverageScore =
      routes.length > 0 ? Math.round((structuredRoutes.length / routes.length) * 10) : 0;
    const varietyScore = (totalTables > 0 ? 5 : 0) + (totalLists > 0 ? 5 : 0);
    const passed =
      routes.length > 0 &&
      structuredRoutes.length === routes.length &&
      totalTables > 0 &&
      totalLists > 0;
    aioChecks.push({
      id: 'aio-tables-lists',
      label: 'Extractable HTML tables and lists',
      passed,
      weight: 20,
      earned: coverageScore + varietyScore,
      detail: `routes with table/list=${structuredRoutes.length}/${routes.length}, tables=${totalTables}, lists=${totalLists}`,
    });
  }

  // 4. SSR-vs-rendered DOM parity (20)
  {
    const failedParity = routes.filter((r) => !r.ssrParity?.passed).map((r) => r.path);
    const passed = routes.length > 0 && failedParity.length === 0;
    aioChecks.push({
      id: 'aio-ssr-parity',
      label: 'SSR-vs-rendered DOM parity',
      passed,
      weight: 20,
      earned:
        routes.length > 0
          ? Math.round(((routes.length - failedParity.length) / routes.length) * 20)
          : 0,
      detail: passed
        ? `${routes.length}/${routes.length} routes passed SSR parity`
        : `Failed: ${failedParity.join(', ')}`,
    });
  }

  // 5. Desktop & mobile layout stability (no overflow, CLS <= 0.1) (15)
  {
    const badLayout = [];
    for (const r of routes) {
      const d = r.desktop ?? {};
      const m = r.mobile ?? {};
      const issues = [];
      if (d.horizontalOverflow) issues.push('desktop-overflow');
      if (typeof d.cls === 'number' && d.cls > cwv.cls) issues.push(`desktop-cls=${d.cls}`);
      if (m.horizontalOverflow) issues.push('mobile-overflow');
      if (typeof m.cls === 'number' && m.cls > cwv.cls) issues.push(`mobile-cls=${m.cls}`);
      if (issues.length > 0) badLayout.push(`${r.path} (${issues.join(',')})`);
    }
    const passed = routes.length > 0 && badLayout.length === 0;
    aioChecks.push({
      id: 'aio-layout-stability',
      label: `Desktop & mobile layout stability (no overflow, CLS <= ${cwv.cls})`,
      passed,
      weight: 15,
      earned:
        routes.length > 0
          ? Math.round(((routes.length - badLayout.length) / routes.length) * 15)
          : 0,
      detail: passed
        ? `${routes.length}/${routes.length} routes stable`
        : badLayout.join('; '),
    });
  }

  // ==================== GEO PILLAR (100) ====================
  const geoChecks = [];

  // 1. All 5 AI bots allowed in robots.txt (30)
  {
    const botAccess = siteFiles.robots?.botAccess ?? {};
    const blocked = [];
    let allowedCount = 0;
    for (const bot of geoCfg.requiredAiBots) {
      if (normalizeBotAllowed(botAccess[bot])) allowedCount += 1;
      else blocked.push(bot);
    }
    const passed = allowedCount === geoCfg.requiredAiBots.length;
    geoChecks.push({
      id: 'geo-ai-bots',
      label: `All ${geoCfg.requiredAiBots.length} AI bots allowed in robots.txt`,
      passed,
      weight: 30,
      earned: Math.round((allowedCount / geoCfg.requiredAiBots.length) * 30),
      detail: passed
        ? `Allowed: ${geoCfg.requiredAiBots.join(', ')}`
        : `Blocked/missing: ${blocked.join(', ')}`,
    });
  }

  // 2. /llms.txt HTTP 200 valid & >= minLlmsTxtBytes with headings & canonical domain (25)
  {
    const lt = siteFiles.llmsTxt ?? {};
    const okStatus = lt.status === 200;
    const okBytes = (lt.bytes ?? 0) >= geoCfg.minLlmsTxtBytes;
    const okHeadings = (lt.headingCount ?? 0) > 0;
    const okDomain = lt.hasCanonicalDomain === true;
    const parts = [okStatus, okBytes, okHeadings, okDomain];
    const met = parts.filter(Boolean).length;
    const passed = met === parts.length;
    geoChecks.push({
      id: 'geo-llms-txt',
      label: `/llms.txt valid (>= ${geoCfg.minLlmsTxtBytes}B, headings, canonical domain)`,
      passed,
      weight: 25,
      earned: Math.round((met / parts.length) * 25),
      detail: `status=${lt.status ?? 'n/a'}, bytes=${lt.bytes ?? 0}, headings=${lt.headingCount ?? 0}, hasCanonicalDomain=${Boolean(lt.hasCanonicalDomain)}`,
    });
  }

  // 3. /rsl.xml & /llms-full.txt HTTP 200 (15)
  {
    const rslOk = siteFiles.rslXml?.status === 200;
    const fullOk = siteFiles.llmsFullTxt?.status === 200;
    const earned = (rslOk ? 8 : 0) + (fullOk ? 7 : 0);
    geoChecks.push({
      id: 'geo-rsl-llms-full',
      label: '/rsl.xml & /llms-full.txt HTTP 200',
      passed: rslOk && fullOk,
      weight: 15,
      earned,
      detail: `/rsl.xml=${siteFiles.rslXml?.status ?? 'n/a'} (${siteFiles.rslXml?.bytes ?? 0}B), /llms-full.txt=${siteFiles.llmsFullTxt?.status ?? 'n/a'} (${siteFiles.llmsFullTxt?.bytes ?? 0}B)`,
    });
  }

  // 4. Quotable dated facts/stats & citations on core + research routes (30)
  {
    const coreKinds = new Set([
      'homepage',
      'service',
      'service-city',
      'research-hub',
      'research-study',
    ]);
    const targetRoutes = routes.filter((r) => coreKinds.has(getRouteMeta(config, r).kind));
    const evalRoutes = targetRoutes.length > 0 ? targetRoutes : routes;
    const withFacts = evalRoutes.filter((r) => asCount(r.desktop?.datedStatMatches) > 0);
    const withCitations = evalRoutes.filter((r) => asCount(r.desktop?.citationMatches) > 0);
    const factsPts =
      evalRoutes.length > 0 ? Math.round((withFacts.length / evalRoutes.length) * 15) : 0;
    const citPts =
      evalRoutes.length > 0 ? Math.round((withCitations.length / evalRoutes.length) * 15) : 0;
    const passed =
      evalRoutes.length > 0 &&
      withFacts.length === evalRoutes.length &&
      withCitations.length === evalRoutes.length;
    geoChecks.push({
      id: 'geo-quotable-facts',
      label: 'Quotable dated facts/stats & citations on core + research routes',
      passed,
      weight: 30,
      earned: factsPts + citPts,
      detail: `datedFacts=${withFacts.length}/${evalRoutes.length}, citations=${withCitations.length}/${evalRoutes.length}`,
    });
  }

  const pillars = {
    seo: {
      score: computePillarScore(seoChecks),
      threshold: thresholds.seo,
      checks: seoChecks,
    },
    aeo: {
      score: computePillarScore(aeoChecks),
      threshold: thresholds.aeo,
      checks: aeoChecks,
    },
    aio: {
      score: computePillarScore(aioChecks),
      threshold: thresholds.aio,
      checks: aioChecks,
    },
    geo: {
      score: computePillarScore(geoChecks),
      threshold: thresholds.geo,
      checks: geoChecks,
    },
  };

  for (const p of Object.values(pillars)) {
    p.passed = p.score >= p.threshold;
  }

  // Hard-fail checks
  const hardFailReasons = [];
  for (const [name, p] of Object.entries(pillars)) {
    if (p.score < p.threshold) {
      hardFailReasons.push(`Pillar ${name.toUpperCase()} score ${p.score} < threshold ${p.threshold}`);
    }
  }
  if (jsonLdIssueRoutes.length > 0) {
    hardFailReasons.push(`JSON-LD syntax/parse error(s): ${jsonLdIssueRoutes.join('; ')}`);
  }
  if (runtimeIssues.length > 0) {
    hardFailReasons.push(`Console/page/hydration error(s): ${runtimeIssues.join('; ')}`);
  }
  if (hasLighthouse) {
    for (const [cat, minReq] of Object.entries(thresholds.lighthouse)) {
      const val = lhMins[cat];
      if (typeof val !== 'number' || val < minReq) {
        hardFailReasons.push(`Lighthouse ${cat} min ${val ?? 'missing'} < ${minReq}`);
      }
    }
    if (lighthouseSummary.assertPassed === false) {
      hardFailReasons.push('Lighthouse CI assertPassed === false');
    }
  }

  const hardFailed = hardFailReasons.length > 0;
  const passed = !hardFailed;

  // Baseline deltas
  const deltas = {};
  for (const name of ['seo', 'aeo', 'aio', 'geo']) {
    const prev = baseline?.pillars?.[name];
    deltas[name] = typeof prev === 'number' ? pillars[name].score - prev : null;
  }

  const failures = [];
  for (const [pillarName, p] of Object.entries(pillars)) {
    for (const c of p.checks) {
      if (!c.skipped && !c.passed) {
        failures.push({ pillar: pillarName.toUpperCase(), id: c.id, label: c.label, detail: c.detail });
      }
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    passed,
    hardFailed,
    hardFailReasons,
    lighthouseIncluded: hasLighthouse,
    pillars,
    deltas,
    lighthouse: hasLighthouse
      ? {
          preset: lighthouseSummary.preset ?? 'mobile',
          runsPerRoute: lighthouseSummary.runsPerRoute ?? null,
          assertPassed: lighthouseSummary.assertPassed ?? null,
          averages: lhAvgs,
          minimums: lhMins,
          routes: lhRoutes,
        }
      : null,
    domSummary: {
      routeCount: routes.length,
      runtimeIssueCount: runtimeIssues.length,
      jsonLdIssueCount: jsonLdIssueRoutes.length,
      ssrParityPassed: routes.filter((r) => r.ssrParity?.passed).length,
      routes: routes.map((r) => ({
        path: r.path,
        consoleErrors:
          asArray(r.desktop?.consoleErrors).length + asArray(r.mobile?.consoleErrors).length,
        pageErrors: asArray(r.desktop?.pageErrors).length + asArray(r.mobile?.pageErrors).length,
        hydrationErrors:
          asArray(r.desktop?.hydrationErrors).length + asArray(r.mobile?.hydrationErrors).length,
        jsonLdErrors: asCount(r.desktop?.jsonLdErrors),
        ssrParityPassed: Boolean(r.ssrParity?.passed),
      })),
    },
    failures,
  };
}

function formatDelta(delta) {
  if (typeof delta !== 'number') return '—';
  if (delta === 0) return '0';
  return delta > 0 ? `+${delta}` : `${delta}`;
}

export function renderPrSummaryMarkdown(summary) {
  const lines = [
    '<!-- foresight-quality-gates-summary -->',
    `## SEO / AEO / AIO / GEO Quality Gates — ${summary.passed ? 'PASS' : 'FAIL'}`,
    '',
    `Generated: \`${summary.generatedAt}\` | Lighthouse: \`${summary.lighthouseIncluded ? summary.lighthouse?.preset ?? 'included' : 'skipped (--no-lighthouse)'}\``,
    '',
    '### Pillar Scores',
    '',
    '| Pillar | Score | Threshold | Baseline Delta | Status |',
    '| :--- | :---: | :---: | :---: | :---: |',
  ];

  for (const name of ['seo', 'aeo', 'aio', 'geo']) {
    const p = summary.pillars[name];
    lines.push(
      `| **${name.toUpperCase()}** | ${p.score}/100 | ${p.threshold} | ${formatDelta(summary.deltas?.[name])} | ${p.passed ? 'PASS' : 'FAIL'} |`,
    );
  }

  if (summary.lighthouse) {
    lines.push(
      '',
      `### Lighthouse (${summary.lighthouse.preset}, assertPassed: \`${summary.lighthouse.assertPassed}\`)`,
      '',
      '| Route | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS |',
      '| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |',
    );
    for (const r of asArray(summary.lighthouse.routes)) {
      const s = r.scores ?? {};
      const m = r.metrics ?? {};
      lines.push(
        `| \`${r.path}\` | ${s.performance ?? 'n/a'} | ${s.accessibility ?? 'n/a'} | ${s.bestPractices ?? 'n/a'} | ${s.seo ?? 'n/a'} | ${m.fcpMs ?? 'n/a'}ms | ${m.lcpMs ?? 'n/a'}ms | ${m.tbtMs ?? 'n/a'}ms | ${m.cls ?? 'n/a'} |`,
      );
    }
  }

  lines.push(
    '',
    '### Playwright Hydration, Console & SSR Parity',
    '',
    '| Route | Console Errors | Page Errors | Hydration Errors | JSON-LD Errors | SSR Parity |',
    '| :--- | :---: | :---: | :---: | :---: | :---: |',
  );
  for (const r of asArray(summary.domSummary?.routes)) {
    lines.push(
      `| \`${r.path}\` | ${r.consoleErrors} | ${r.pageErrors} | ${r.hydrationErrors} | ${r.jsonLdErrors} | ${r.ssrParityPassed ? 'PASS' : 'FAIL'} |`,
    );
  }

  if (summary.hardFailReasons?.length > 0 || summary.failures?.length > 0) {
    lines.push('', '### Failure Diagnostics', '');
    if (summary.hardFailReasons?.length > 0) {
      lines.push('**Hard-Fail Triggers:**');
      for (const reason of summary.hardFailReasons) {
        lines.push(`- ${reason}`);
      }
      lines.push('');
    }
    if (summary.failures?.length > 0) {
      lines.push('**Failed Checks:**');
      for (const f of summary.failures) {
        lines.push(`- **[${f.pillar}]** \`${f.id}\` — ${f.label}: ${f.detail}`);
      }
    }
  }

  lines.push('');
  return lines.join('\n');
}

function parseArgs(argv) {
  const args = {
    noLighthouse: false,
    updateBaseline: false,
    config: 'scripts/quality-gates/config.json',
    dom: 'reports/quality-gates/dom-audit.json',
    lighthouse: 'reports/quality-gates/lighthouse-summary.json',
    baseline: null,
    outDir: null,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--no-lighthouse') args.noLighthouse = true;
    else if (a === '--update-baseline') args.updateBaseline = true;
    else if (a === '--config') args.config = argv[++i];
    else if (a === '--dom') args.dom = argv[++i];
    else if (a === '--lighthouse') args.lighthouse = argv[++i];
    else if (a === '--baseline') args.baseline = argv[++i];
    else if (a === '--out-dir') args.outDir = argv[++i];
  }
  return args;
}

function readJsonIfExists(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function runCli() {
  const args = parseArgs(process.argv.slice(2));
  const config = readJsonIfExists(args.config);
  if (!config) {
    console.error(`Config file not found: ${args.config}`);
    process.exit(1);
  }
  const domAudit = readJsonIfExists(args.dom);
  if (!domAudit) {
    console.error(`DOM audit file not found: ${args.dom}`);
    process.exit(1);
  }

  let lighthouseSummary = null;
  if (!args.noLighthouse) {
    lighthouseSummary = readJsonIfExists(args.lighthouse);
    if (!lighthouseSummary) {
      console.error(
        `Lighthouse summary not found: ${args.lighthouse} (pass --no-lighthouse to skip)`,
      );
      process.exit(1);
    }
  }

  const baselinePath = args.baseline ?? config.baselinePath ?? 'data/quality-gates/baseline.json';
  const baseline = readJsonIfExists(baselinePath);
  const outDir = args.outDir ?? config.reportDir ?? 'reports/quality-gates';

  const summary = scorePillars({ config, domAudit, lighthouseSummary, baseline });
  const prSummaryMd = renderPrSummaryMarkdown(summary);

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
  fs.writeFileSync(path.join(outDir, 'pr-summary.md'), prSummaryMd);

  if (args.updateBaseline) {
    fs.mkdirSync(path.dirname(baselinePath), { recursive: true });
    const nextBaseline = {
      updatedAt: summary.generatedAt,
      pillars: {
        seo: summary.pillars.seo.score,
        aeo: summary.pillars.aeo.score,
        aio: summary.pillars.aio.score,
        geo: summary.pillars.geo.score,
      },
      lighthouse: summary.lighthouse
        ? {
            averages: summary.lighthouse.averages,
            minimums: summary.lighthouse.minimums,
          }
        : null,
    };
    fs.writeFileSync(baselinePath, JSON.stringify(nextBaseline, null, 2) + '\n');
  }

  console.log(
    `[quality-gates] SEO=${summary.pillars.seo.score} AEO=${summary.pillars.aeo.score} AIO=${summary.pillars.aio.score} GEO=${summary.pillars.geo.score} | ${summary.passed ? 'PASS' : 'FAIL'}`,
  );
  if (summary.hardFailReasons.length > 0) {
    for (const r of summary.hardFailReasons) console.error(`[hard-fail] ${r}`);
  }
  process.exit(summary.hardFailed ? 1 : 0);
}

const isMain =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  runCli();
}
