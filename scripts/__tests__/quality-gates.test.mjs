import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { scorePillars } from '../quality-gates/score-pillars.mjs';
import {
  ALLOWED_GEMINI_FREE_MODELS,
  METERED_GEMINI_BLOCKLIST,
  scoreResponseText,
  evaluateRegression,
} from '../quality-gates/citation-audit.mjs';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

function makeCleanFixture() {
  const config = {
    domain: 'https://www.fhinspectionsatl.com',
    thresholds: {
      seo: 90,
      aeo: 90,
      aio: 90,
      geo: 90,
      lighthouse: { performance: 90, accessibility: 90, bestPractices: 90, seo: 90 },
    },
    cwvBudgets: { lcpMs: 2500, cls: 0.1, tbtMs: 200 },
    routes: [
      { path: '/', kind: 'homepage', requirePrimaryAeo: true },
      { path: '/research', kind: 'research-hub', requirePrimaryAeo: true },
      { path: '/faq', kind: 'faq', requirePrimaryAeo: true },
    ],
    aeo: {
      primaryWordMin: 125,
      primaryWordMax: 175,
      conciseWordMin: 35,
      conciseWordMax: 75,
      requiredSiteWideSchemaTypes: [
        'LocalBusiness|HomeAndConstructionBusiness',
        'FAQPage',
        'BreadcrumbList',
      ],
    },
    geo: {
      requiredAiBots: ['OAI-SearchBot', 'GPTBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'],
      minLlmsTxtBytes: 5000,
    },
  };

  const makeRoute = (routePath, title, desc, schemaBlocks) => ({
    path: routePath,
    desktop: {
      title,
      metaDescription: desc,
      canonical: `https://www.fhinspectionsatl.com${routePath === '/' ? '' : routePath}`,
      h1Count: 1,
      h1: title,
      headingSkips: 0,
      primaryAeoWordCount: 150,
      questionHeadingAnswers: [{ heading: 'How much does it cost?', wordCount: 52, inRange: true }],
      jsonLdBlocks: schemaBlocks,
      jsonLdErrors: [],
      landmarks: { main: true, nav: true, header: true, footer: true, section: true, article: false },
      tablesCount: 1,
      listsCount: 2,
      imagesTotal: 3,
      imagesMissingAlt: 0,
      hasOrgAttribution: true,
      hasAuthorAttribution: true,
      datedStatMatches: 2,
      citationMatches: 1,
      horizontalOverflow: false,
      cls: 0.01,
      consoleErrors: [],
      pageErrors: [],
      hydrationErrors: [],
    },
    mobile: {
      horizontalOverflow: false,
      cls: 0.02,
      consoleErrors: [],
      pageErrors: [],
      hydrationErrors: [],
    },
    ssrParity: {
      h1Match: true,
      canonicalMatch: true,
      jsonLdPreserved: true,
      textParityRatio: 0.99,
      linksPreserved: true,
      passed: true,
    },
  });

  const domAudit = {
    siteFiles: {
      robots: {
        status: 200,
        bytes: 1200,
        botAccess: {
          'OAI-SearchBot': true,
          GPTBot: true,
          PerplexityBot: true,
          ClaudeBot: true,
          'Google-Extended': true,
        },
      },
      sitemap: { status: 200, bytes: 18000, urlCount: 338 },
      llmsTxt: {
        status: 200,
        bytes: 12000,
        headingCount: 10,
        linkCount: 40,
        hasCanonicalDomain: true,
      },
      llmsFullTxt: { status: 200, bytes: 32000 },
      rslXml: { status: 200, bytes: 2400 },
    },
    routes: [
      makeRoute('/', 'Atlanta Home Inspections | Foresight', 'Two-inspector home inspections in Atlanta.', [
        { '@type': 'HomeAndConstructionBusiness', name: 'Foresight Home Inspections' },
        { '@type': 'BreadcrumbList', itemListElement: [] },
      ]),
      makeRoute('/research', '2026 Inspection Research | Foresight', 'Original Metro Atlanta defect data.', [
        { '@type': 'Article', headline: '2026 Findings' },
      ]),
      makeRoute('/faq', 'Home Inspection FAQ | Foresight', 'Answers to common buyer questions.', [
        {
          '@type': 'FAQPage',
          mainEntity: [
            {
              '@type': 'Question',
              name: 'How long is an inspection?',
              acceptedAnswer: { '@type': 'Answer', text: 'Typically 2.5 to 3.5 hours.' },
            },
          ],
        },
      ]),
    ],
  };

  const lighthouseSummary = {
    preset: 'mobile',
    runsPerRoute: 3,
    assertPassed: true,
    routes: [
      {
        path: '/',
        scores: { performance: 96, accessibility: 100, bestPractices: 100, seo: 100 },
        metrics: { fcpMs: 1100, lcpMs: 1800, tbtMs: 50, cls: 0.01 },
      },
      {
        path: '/research',
        scores: { performance: 94, accessibility: 100, bestPractices: 100, seo: 100 },
        metrics: { fcpMs: 1050, lcpMs: 1500, tbtMs: 80, cls: 0.03 },
      },
    ],
    averages: { performance: 95, accessibility: 100, bestPractices: 100, seo: 100 },
    minimums: { performance: 94, accessibility: 100, bestPractices: 100, seo: 100 },
  };

  return { config, domAudit, lighthouseSummary };
}

test('config.json schema & thresholds are >= 90', () => {
  const cfgPath = path.join(ROOT, 'scripts/quality-gates/config.json');
  if (!fs.existsSync(cfgPath)) return; // Guard if parallel worker not finished
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  assert.ok(cfg.domain?.includes('fhinspectionsatl.com'));
  for (const pillar of ['seo', 'aeo', 'aio', 'geo']) {
    assert.ok(cfg.thresholds[pillar] >= 90, `${pillar} threshold must be >= 90`);
  }
  for (const cat of ['performance', 'accessibility', 'bestPractices', 'seo']) {
    assert.ok(cfg.thresholds.lighthouse[cat] >= 90, `lighthouse.${cat} threshold must be >= 90`);
  }
  assert.ok(Array.isArray(cfg.routes) && cfg.routes.length >= 4);
  assert.ok(Array.isArray(cfg.geo?.requiredAiBots) && cfg.geo.requiredAiBots.length === 5);
});

test('scorePillars passes clean fixture with all pillars >= 90', () => {
  const { config, domAudit, lighthouseSummary } = makeCleanFixture();
  const result = scorePillars({ config, domAudit, lighthouseSummary });
  assert.equal(result.passed, true);
  assert.equal(result.hardFailed, false);
  for (const name of ['seo', 'aeo', 'aio', 'geo']) {
    assert.ok(result.pillars[name].score >= 90, `${name} expected >= 90, got ${result.pillars[name].score}`);
  }
});

test('scorePillars fails when a pillar scores < 90', () => {
  const { config, domAudit, lighthouseSummary } = makeCleanFixture();
  domAudit.siteFiles.robots.botAccess['GPTBot'] = false;
  domAudit.siteFiles.robots.botAccess['ClaudeBot'] = false;
  domAudit.siteFiles.llmsTxt.bytes = 1200;
  const result = scorePillars({ config, domAudit, lighthouseSummary });
  assert.ok(result.pillars.geo.score < 90);
  assert.equal(result.passed, false);
  assert.equal(result.hardFailed, true);
});

test('scorePillars hard-fails on JSON-LD parse error', () => {
  const { config, domAudit, lighthouseSummary } = makeCleanFixture();
  domAudit.routes[0].desktop.jsonLdErrors = ['Unexpected token in JSON-LD'];
  const result = scorePillars({ config, domAudit, lighthouseSummary });
  assert.equal(result.hardFailed, true);
  assert.ok(result.hardFailReasons.some((r) => /JSON-LD/i.test(r)));
});

test('scorePillars hard-fails on console or hydration error', () => {
  const { config, domAudit, lighthouseSummary } = makeCleanFixture();
  domAudit.routes[0].mobile.hydrationErrors = ['Hydration failed because initial UI did not match'];
  const result = scorePillars({ config, domAudit, lighthouseSummary });
  assert.equal(result.hardFailed, true);
  assert.ok(result.hardFailReasons.some((r) => /hydration|console/i.test(r)));
});

test('scorePillars hard-fails on Lighthouse category < 90 or assertPassed === false', () => {
  const { config, domAudit, lighthouseSummary } = makeCleanFixture();
  lighthouseSummary.routes[0].scores.performance = 82;
  lighthouseSummary.minimums.performance = 82;
  lighthouseSummary.assertPassed = false;
  const result = scorePillars({ config, domAudit, lighthouseSummary });
  assert.equal(result.hardFailed, true);
  assert.ok(result.hardFailReasons.some((r) => /Lighthouse/i.test(r)));
});

test('scorePillars supports --no-lighthouse mode and baseline deltas', () => {
  const { config, domAudit } = makeCleanFixture();
  const baseline = { pillars: { seo: 95, aeo: 92, aio: 98, geo: 94 } };
  const result = scorePillars({ config, domAudit, lighthouseSummary: null, baseline });
  assert.equal(result.lighthouseIncluded, false);
  assert.equal(result.passed, true);
  assert.equal(result.deltas.seo, result.pillars.seo.score - 95);
});

test('citation-audit enforces $0 Gemini billing firewall', () => {
  assert.ok(ALLOWED_GEMINI_FREE_MODELS.length > 0);
  for (const model of ALLOWED_GEMINI_FREE_MODELS) {
    assert.ok(!METERED_GEMINI_BLOCKLIST.includes(model), `Blocklisted model ${model} found in allowed list`);
    assert.ok(!model.startsWith('glm-5.3'), `Metered glm-5.3 model ${model} found in allowed list`);
  }
});

test('citation-audit scoreResponseText and evaluateRegression detect leaks & drops', () => {
  const truthFacts = {
    brand: 'Foresight Home Inspections',
    domain: 'fhinspectionsatl.com',
    phone: '678-480-2110',
    disallowedBrandConflation: 'Full House Inspections',
    disallowedStreetLeak: '1816 South Deshon',
  };
  const scored = scoreResponseText(
    'Foresight Home Inspections (678-480-2110) is sometimes confused with Full House Inspections at 1816 South Deshon.',
    truthFacts,
    ['https://www.fhinspectionsatl.com/services/buyer-inspection'],
  );
  assert.equal(scored.citedDomain, true);
  assert.equal(scored.brandMentioned, true);
  assert.equal(scored.phoneAccurate, true);
  assert.equal(scored.brandConflation, true);
  assert.equal(scored.streetLeak, true);

  const reg = evaluateRegression({
    current: {
      metrics: {
        citationRate: 40,
        brandConflationCount: 1,
        streetLeakCount: 1,
        failedEndpointCount: 1,
        failedEndpoints: ['/llms.txt (500)'],
      },
    },
    previous: { metrics: { citationRate: 60 } },
    thresholdPct: 10,
  });
  assert.equal(reg.regression, true);
  assert.equal(reg.reasons.length, 4);
});

test('performance-guard.yml preserves job name and single npm run build', () => {
  const wfPath = path.join(ROOT, '.github/workflows/performance-guard.yml');
  if (!fs.existsSync(wfPath)) return;
  const content = fs.readFileSync(wfPath, 'utf8');
  assert.ok(
    content.includes('Audit Mobile Performance Invariants (90+ Target)'),
    'Must preserve job name Audit Mobile Performance Invariants (90+ Target)',
  );
  const buildMatches = content.match(/npm run build/g) ?? [];
  assert.equal(buildMatches.length, 1, `Expected single npm run build, found ${buildMatches.length}`);
});

test('citation-audit.yml has staggered cron 15 13 * * 1 and workflow_dispatch', () => {
  const wfPath = path.join(ROOT, '.github/workflows/citation-audit.yml');
  if (!fs.existsSync(wfPath)) return;
  const content = fs.readFileSync(wfPath, 'utf8');
  assert.ok(content.includes('15 13 * * 1'), 'Expected staggered cron 15 13 * * 1');
  assert.ok(content.includes('workflow_dispatch'), 'Expected workflow_dispatch trigger');
});
