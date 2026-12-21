import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('[1] apiSecurity rejects attacker *.vercel.app origins and compares secrets in constant time', async () => {
  const { verifyAllowedOrigin, safeEqualSecret } = await import('../../lib/apiSecurity.js');
  assert.equal(verifyAllowedOrigin('https://www.fhinspectionsatl.com').allowed, true);
  assert.equal(verifyAllowedOrigin('https://foresight-website-git-main.vercel.app').allowed, true);
  assert.equal(verifyAllowedOrigin('https://evil-attacker.vercel.app').allowed, false);
  assert.equal(verifyAllowedOrigin('https://foresight-website.evil.com').allowed, false);

  assert.equal(safeEqualSecret('super-secret-token-1234', 'super-secret-token-1234'), true);
  assert.equal(safeEqualSecret('super-secret-token-1234', 'super-secret-token-1235'), false);
  assert.equal(safeEqualSecret('short', 'much-longer-secret'), false);
  assert.equal(safeEqualSecret('', ''), false);
});

test('[2] Admin/PII routes gate GET/POST behind isAuthorizedAdminRequest and avoid shell exec', () => {
  const analytics = read('app/api/analytics/route.js');
  assert.ok(analytics.includes('isAuthorizedAdminRequest'));
  assert.ok(!/\bexec\s*\(/.test(analytics), 'analytics must not use shell exec()');
  assert.ok(analytics.includes('execFile'));

  for (const rel of [
    'app/api/open-sms/route.js',
    'app/api/studio/route.js',
    'app/api/indexnow/route.js',
    'app/api/keyword-check/route.js',
  ]) {
    const src = read(rel);
    assert.ok(src.includes('isAuthorizedAdminRequest'), `${rel} must gate behind isAuthorizedAdminRequest`);
  }
});

test('[3] inspector-jobs removes hardcoded sync key fallback and wildcard CORS', () => {
  const src = read('app/api/inspector-jobs/route.js');
  assert.equal(src.includes('fhi-cmi-sync-2026'), false, 'Hardcoded sync token fallback must be removed');
  assert.equal(src.includes("'Access-Control-Allow-Origin': '*'"), false, 'Wildcard CORS must be removed');
  assert.ok(src.includes('safeEqualSecret'));
  assert.ok(src.includes('checkSlidingRateLimit'));
});

test('[4] Public write/compute/dossier routes enforce rate limits, path containment, PDF check, and CSV neutralization', () => {
  const dossier = read('app/dossiers/[slug]/route.js');
  assert.ok(dossier.includes('SAFE_SLUG_RE') && dossier.includes('path.resolve') && dossier.includes('startsWith'));
  assert.ok(dossier.includes('X-Content-Type-Options'));

  const exp = read('app/api/export/route.js');
  assert.ok(exp.includes('enforceApiSecurity'));
  assert.ok(exp.includes('csvCell') && exp.includes('/^[=+\\-@\\t\\r]/'));

  const analyze = read('app/api/analyze/route.js');
  assert.ok(analyze.includes('enforceApiSecurity'));
  assert.ok(analyze.includes("'%PDF-'"));

  for (const rel of [
    'app/api/contact/route.js',
    'app/api/lead-capture/route.js',
    'app/api/checkout/route.js',
    'app/api/voice/token/route.js',
  ]) {
    assert.ok(read(rel).includes('enforceApiSecurity'), `${rel} must call enforceApiSecurity`);
  }
});

test('[5] next.config.mjs prevents CDN caching of private/dynamic routes and hardens CSP', () => {
  const cfg = read('next.config.mjs');
  assert.ok(cfg.includes("source: '/((?!api/|dashboard|studio|dossiers/|checkout/|sample-report(?:-townhome|-estate|-traditional)?|images/|videos/|audio/|_next/static/).*)'"));
  assert.ok(cfg.includes("source: '/(dashboard|studio|checkout)(/.*)?'"));
  assert.ok(cfg.includes('Vercel-CDN-Cache-Control') && cfg.includes('private, no-store'));
  assert.ok(cfg.includes("object-src 'none'; base-uri 'self'"));
});
