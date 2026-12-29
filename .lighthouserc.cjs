const fs = require('node:fs');
const path = require('node:path');

const configPath = path.join(__dirname, 'scripts', 'quality-gates', 'config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const baseUrl = (process.env.QG_LH_BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const runs = Number(process.env.QG_LH_RUNS || 3);
const preset = process.env.QG_LH_PRESET === 'desktop' ? 'desktop' : undefined;

module.exports = {
  ci: {
    collect: {
      url: config.lighthouseRoutes.map((route) => `${baseUrl}${route}`),
      numberOfRuns: Number.isFinite(runs) && runs > 0 ? runs : 3,
      settings: {
        chromeFlags: '--headless=new --no-sandbox --disable-dev-shm-usage',
        ...(preset ? { preset } : {}),
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.90, aggregationMethod: 'median-run' }],
        'categories:accessibility': ['error', { minScore: 0.90, aggregationMethod: 'median-run' }],
        'categories:best-practices': ['error', { minScore: 0.90, aggregationMethod: 'median-run' }],
        'categories:seo': ['error', { minScore: 0.90, aggregationMethod: 'median-run' }],
        'largest-contentful-paint': ['warn', { maxNumericValue: 2500, aggregationMethod: 'median-run' }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1, aggregationMethod: 'median-run' }],
        'total-blocking-time': ['warn', { maxNumericValue: 300, aggregationMethod: 'median-run' }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: 'reports/quality-gates/lighthouse',
    },
  },
};
