#!/usr/bin/env node
/**
 * Lighthouse CI Runner & Summary Writer
 * Runs @lhci/cli collect, assert, upload and writes reports/quality-gates/lighthouse-summary.json
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { withProductionServer } from './lib/server.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function parseArgs(argv) {
  const args = {
    baseUrl: null,
    runs: Number(process.env.QG_LH_RUNS || 3),
    preset: process.env.QG_LH_PRESET === 'desktop' ? 'desktop' : 'mobile',
    configPath: path.join(ROOT, 'scripts', 'quality-gates', 'config.json'),
    outDir: null,
  };
  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--base-url' && argv[i + 1]) {
      args.baseUrl = argv[++i].replace(/\/+$/, '');
    } else if (arg === '--runs' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n) && n > 0) args.runs = Math.round(n);
    } else if (arg === '--preset' && argv[i + 1]) {
      const val = argv[++i].toLowerCase();
      args.preset = val === 'desktop' ? 'desktop' : 'mobile';
    } else if (arg === '--config' && argv[i + 1]) {
      args.configPath = path.resolve(argv[++i]);
    } else if (arg === '--out-dir' && argv[i + 1]) {
      args.outDir = path.resolve(argv[++i]);
    }
  }
  return args;
}

async function detectChromePath() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }

  try {
    const { chromium } = await import('playwright');
    const pwPath = chromium.executablePath();
    if (pwPath && fs.existsSync(pwPath)) {
      return pwPath;
    }
  } catch {
    // Playwright executable not installed; continue to system Chrome lookup.
  }

  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return undefined;
}

function runLhci(subcommand, lhciBin, env) {
  console.log(`[lighthouse-audit] Running lhci ${subcommand}...`);
  const result = spawnSync(process.execPath, [lhciBin, subcommand], {
    cwd: ROOT,
    env,
    stdio: 'inherit',
  });
  return result.status ?? 1;
}

function roundScore(val) {
  if (typeof val !== 'number' || Number.isNaN(val)) return 0;
  return Math.round(val * 100);
}

function roundMs(val) {
  if (typeof val !== 'number' || Number.isNaN(val)) return 0;
  return Math.round(val);
}

function roundCls(val) {
  if (typeof val !== 'number' || Number.isNaN(val)) return 0;
  return Number(val.toFixed(4));
}

function avg(nums) {
  if (!nums.length) return 0;
  return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 100) / 100;
}

function pickRepresentativeEntry(entries) {
  const marked = entries.find((e) => e.isRepresentativeRun);
  if (marked) return marked;
  const sorted = [...entries].sort(
    (a, b) => (a.summary?.performance ?? 0) - (b.summary?.performance ?? 0)
  );
  return sorted[Math.floor(sorted.length / 2)];
}

function buildSummary(manifestPath, preset, runsPerRoute, assertPassed) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const byPath = new Map();

  for (const entry of manifest) {
    let routePath = '/';
    try {
      routePath = new URL(entry.url).pathname || '/';
    } catch {
      routePath = entry.url;
    }
    if (!byPath.has(routePath)) byPath.set(routePath, []);
    byPath.get(routePath).push(entry);
  }

  const routes = [];
  for (const [routePath, entries] of byPath.entries()) {
    const rep = pickRepresentativeEntry(entries);
    const resolvedJsonPath = rep?.jsonPath
      ? path.isAbsolute(rep.jsonPath)
        ? rep.jsonPath
        : path.resolve(path.dirname(manifestPath), rep.jsonPath)
      : '';
    if (!resolvedJsonPath || !fs.existsSync(resolvedJsonPath)) {
      throw new Error(`Missing Lighthouse JSON report for ${routePath}: ${rep?.jsonPath}`);
    }
    const lhr = JSON.parse(fs.readFileSync(resolvedJsonPath, 'utf8'));
    const cats = lhr.categories || {};
    const audits = lhr.audits || {};

    routes.push({
      path: routePath,
      scores: {
        performance: roundScore(cats.performance?.score),
        accessibility: roundScore(cats.accessibility?.score),
        bestPractices: roundScore(cats['best-practices']?.score),
        seo: roundScore(cats.seo?.score),
      },
      metrics: {
        fcpMs: roundMs(audits['first-contentful-paint']?.numericValue),
        lcpMs: roundMs(audits['largest-contentful-paint']?.numericValue),
        tbtMs: roundMs(audits['total-blocking-time']?.numericValue),
        cls: roundCls(audits['cumulative-layout-shift']?.numericValue),
      },
    });
  }

  const perfScores = routes.map((r) => r.scores.performance);
  const a11yScores = routes.map((r) => r.scores.accessibility);
  const bpScores = routes.map((r) => r.scores.bestPractices);
  const seoScores = routes.map((r) => r.scores.seo);

  const averages = {
    performance: avg(perfScores),
    accessibility: avg(a11yScores),
    bestPractices: avg(bpScores),
    seo: avg(seoScores),
  };

  const minimums = {
    performance: perfScores.length ? Math.min(...perfScores) : 0,
    accessibility: a11yScores.length ? Math.min(...a11yScores) : 0,
    bestPractices: bpScores.length ? Math.min(...bpScores) : 0,
    seo: seoScores.length ? Math.min(...seoScores) : 0,
  };

  return {
    generatedAt: new Date().toISOString(),
    preset,
    runsPerRoute,
    assertPassed,
    routes,
    averages,
    minimums,
  };
}

async function runLighthouse(baseUrl, args, config) {
  const lhciBin = path.join(ROOT, 'node_modules', '@lhci', 'cli', 'src', 'cli.js');
  if (!fs.existsSync(lhciBin)) {
    throw new Error(`@lhci/cli binary not found at ${lhciBin}.`);
  }

  const reportDir = args.outDir || path.resolve(ROOT, config.reportDir || 'reports/quality-gates');
  const lhOutputDir = path.join(reportDir, 'lighthouse');
  const lhTempDir = path.join(ROOT, '.lighthouseci');
  fs.rmSync(lhOutputDir, { recursive: true, force: true });
  fs.rmSync(lhTempDir, { recursive: true, force: true });
  fs.mkdirSync(lhOutputDir, { recursive: true });

  const chromePath = await detectChromePath();
  if (chromePath) {
    console.log(`[lighthouse-audit] Using CHROME_PATH=${chromePath}`);
  } else {
    console.log('[lighthouse-audit] Using default Chrome discovery');
  }

  const env = {
    ...process.env,
    QG_LH_BASE_URL: baseUrl,
    QG_LH_RUNS: String(args.runs),
    QG_LH_PRESET: args.preset,
    ...(chromePath ? { CHROME_PATH: chromePath } : {}),
  };
  // Prevent @lhci/cli yargs .env('LHCI') from misparsing unrelated LHCI_* vars (e.g. LHCI_PRESET=mobile).
  delete env.LHCI_BASE_URL;
  delete env.LHCI_RUNS;
  delete env.LHCI_PRESET;

  const collectCode = runLhci('collect', lhciBin, env);
  if (collectCode !== 0) {
    throw new Error(`lhci collect failed with exit code ${collectCode}`);
  }

  const assertCode = runLhci('assert', lhciBin, env);
  const assertPassed = assertCode === 0;
  if (!assertPassed) {
    console.warn(`[lighthouse-audit] lhci assert returned exit code ${assertCode}; continuing to write summary.`);
  }

  const uploadCode = runLhci('upload', lhciBin, env);
  if (uploadCode !== 0) {
    throw new Error(`lhci upload failed with exit code ${uploadCode}`);
  }

  const manifestPath = path.join(lhOutputDir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Expected Lighthouse manifest not found at ${manifestPath}`);
  }

  const summary = buildSummary(manifestPath, args.preset, args.runs, assertPassed);
  const summaryPath = path.join(reportDir, 'lighthouse-summary.json');
  fs.writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
  console.log(`[lighthouse-audit] Wrote ${summaryPath} (assertPassed=${assertPassed})`);

  if (!assertPassed) {
    process.exitCode = 1;
  }
}

async function main() {
  const args = parseArgs(process.argv);
  const config = JSON.parse(fs.readFileSync(args.configPath, 'utf8'));

  if (args.baseUrl) {
    await runLighthouse(args.baseUrl, args, config);
  } else {
    await withProductionServer((baseUrl) => runLighthouse(baseUrl, args, config), { cwd: ROOT });
  }
}

main().catch((err) => {
  console.error(`[lighthouse-audit] FATAL: ${err.stack || err.message}`);
  process.exit(1);
});
