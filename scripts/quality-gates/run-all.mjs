#!/usr/bin/env node
/**
 * Unified SEO/AEO/AIO/GEO Quality Gates Orchestrator
 * Builds (unless --skip-build), boots one shared production server, runs Playwright DOM audit,
 * Lighthouse audit, and pillar scorer, and exits with the scorer exit code.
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
    skipBuild: false,
    updateBaseline: false,
    preset: null,
    runs: null,
  };
  for (let i = 2; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--skip-build') {
      args.skipBuild = true;
    } else if (arg === '--update-baseline') {
      args.updateBaseline = true;
    } else if (arg === '--preset' && argv[i + 1]) {
      const val = argv[++i].toLowerCase();
      if (val !== 'mobile' && val !== 'desktop') {
        throw new Error(`Invalid --preset value: ${val} (expected mobile|desktop)`);
      }
      args.preset = val;
    } else if (arg === '--runs' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n <= 0) {
        throw new Error(`Invalid --runs value: ${argv[i]}`);
      }
      args.runs = String(Math.round(n));
    }
  }
  return args;
}

function runStep(label, cmd, cmdArgs, options = {}) {
  console.log(`\n=== ${label} ===`);
  const result = spawnSync(cmd, cmdArgs, {
    cwd: ROOT,
    stdio: 'inherit',
    ...options,
  });
  return result.status ?? 1;
}

async function main() {
  const args = parseArgs(process.argv);

  if (!args.skipBuild) {
    const buildCode =
      process.platform === 'win32'
        ? runStep('Production Build', 'cmd.exe', ['/d', '/s', '/c', 'npm run build'])
        : runStep('Production Build', 'npm', ['run', 'build']);
    if (buildCode !== 0) {
      console.error(`[run-all] Build failed with exit code ${buildCode}`);
      process.exit(buildCode);
    }
  } else {
    console.log('[run-all] Skipping build (--skip-build)');
  }

  const configPath = path.join(ROOT, 'scripts', 'quality-gates', 'config.json');
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const reportDir = path.resolve(ROOT, config.reportDir || 'reports/quality-gates');

  const domScript = path.join(__dirname, 'playwright-dom-audit.mjs');
  const lhScript = path.join(__dirname, 'lighthouse-audit.mjs');
  const scoreScript = path.join(__dirname, 'score-pillars.mjs');

  const scorerExitCode = await withProductionServer(
    async (baseUrl) => {
      console.log(`[run-all] Shared production server ready at ${baseUrl}`);

      const domCode = runStep('Playwright DOM & SSR Parity Audit', process.execPath, [
        domScript,
        '--base-url',
        baseUrl,
      ]);
      if (domCode !== 0) {
        throw new Error(`playwright-dom-audit.mjs failed with exit code ${domCode}`);
      }

      const lhArgs = [lhScript, '--base-url', baseUrl];
      if (args.preset) lhArgs.push('--preset', args.preset);
      if (args.runs) lhArgs.push('--runs', args.runs);

      const lhCode = runStep('Lighthouse CI Audit', process.execPath, lhArgs);
      const lhSummaryPath = path.join(reportDir, 'lighthouse-summary.json');
      if (lhCode !== 0 && !fs.existsSync(lhSummaryPath)) {
        throw new Error(`lighthouse-audit.mjs failed with exit code ${lhCode} and produced no summary JSON`);
      }

      const scoreArgs = [scoreScript];
      if (args.updateBaseline) scoreArgs.push('--update-baseline');

      return runStep('Score SEO / AEO / AIO / GEO Pillars', process.execPath, scoreArgs);
    },
    { cwd: ROOT }
  );

  process.exit(scorerExitCode);
}

main().catch((err) => {
  console.error(`[run-all] FATAL: ${err.stack || err.message}`);
  process.exit(1);
});
