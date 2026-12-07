import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { mergePermitLeads } from '../permit-radar.mjs';
import {
  selectActionableNewConstructionLeads,
  isLocalPcActiveWithin5h,
  getSharedCooldown,
  setSharedCooldown,
  isDeliverableRecipient,
  SMTP_COOLDOWN_ERROR_RX
} from '../new-construction-outreach.mjs';
import { dispatchSmartphoneAlert } from '../permit-outreach-engine.mjs';
import { normalizeLfBytes, pruneRedundantUntrackedFiles } from '../sync-cloud-ledgers.mjs';

test('mergePermitLeads keeps ownerEmail leads first, deduplicates by recordId, and enforces 1,500+ non-eviction cap', () => {
  const existing = [];
  for (let i = 1; i <= 1550; i++) {
    existing.push({
      recordId: `EX-${i}`,
      ownerEmail: i <= 122 ? `owner${i}@example.com` : null,
      address: `${i} Main St`
    });
  }
  const newlyDiscovered = [
    { recordId: 'NEW-1', ownerEmail: null, address: '1 New Ave' },
    { recordId: 'NEW-2', ownerEmail: 'fresh@example.com', address: '2 New Ave' },
    { recordId: 'EX-10', ownerEmail: 'owner10@example.com', address: '10 Main St' }
  ];

  const merged = mergePermitLeads(newlyDiscovered, existing, 400);
  assert.equal(merged.length, 1500, 'caps at 1,500 when allHarvested.length <= 1,500');

  const ids = new Set(merged.map((l) => l.recordId));
  assert.equal(ids.size, merged.length, 'deduplicates by recordId');

  // All 123 email leads (122 existing + 1 new) must be retained first with zero evictions
  const emailLeads = merged.filter((l) => l.ownerEmail);
  assert.equal(emailLeads.length, 123);
  assert.equal(merged[0].recordId, 'NEW-2', 'newly discovered email lead placed first');
  assert.equal(merged.slice(0, 123).every((l) => Boolean(l.ownerEmail)), true);
  assert.equal(merged.slice(123).every((l) => !l.ownerEmail), true);

  // Never caps below allHarvested.length when harvest exceeds 1,500
  const expanded = mergePermitLeads(newlyDiscovered, existing, 1552);
  assert.equal(expanded.length, 1552, 'cap never shrinks below allHarvested.length');
});

test('isLocalPcActiveWithin5h enforces 5-hour PC-primary Cloud Failover Guard only in GITHUB_ACTIONS', () => {
  const nowMs = Date.parse('2026-12-07T19:00:00.000Z');
  const recentNc = [{ recordId: 'NC-1', sentAt: '2026-12-07T16:30:00.000Z' }]; // 2.5h ago
  const staleNc = [{ recordId: 'NC-2', sentAt: '2026-12-07T13:00:00.000Z' }];  // 6h ago
  const recentDd = [{ key: 'DD-1', timestamp: '2026-12-07T15:00:00.000Z' }];   // 4h ago
  const staleDd = [{ key: 'DD-2', timestamp: '2026-12-07T12:00:00.000Z' }];    // 7h ago

  // Local PC (not GITHUB_ACTIONS) is never blocked by failover guard
  assert.equal(
    isLocalPcActiveWithin5h({ isGithubActions: false, ncOutreachLog: recentNc, ddOutreachLog: recentDd, nowMs }),
    false
  );
  // In GitHub Actions, recent NC log (<5h) triggers failover guard
  assert.equal(
    isLocalPcActiveWithin5h({ isGithubActions: true, ncOutreachLog: recentNc, ddOutreachLog: staleDd, nowMs }),
    true
  );
  // In GitHub Actions, recent DD log (<5h) also triggers failover guard
  assert.equal(
    isLocalPcActiveWithin5h({ isGithubActions: true, ncOutreachLog: staleNc, ddOutreachLog: recentDd, nowMs }),
    true
  );
  // In GitHub Actions, when both logs are >=5h old, Cloud failover is allowed to send
  assert.equal(
    isLocalPcActiveWithin5h({ isGithubActions: true, ncOutreachLog: staleNc, ddOutreachLog: staleDd, nowMs }),
    false
  );
});

test('shared smtp_cooldown_state.json circuit breaker blocks active cooldowns and writes 24.25h cooldown on SMTP errors', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fhi-nc-cooldown-'));
  const cooldownFile = path.join(tmp, 'smtp_cooldown_state.json');
  const nowMs = Date.parse('2026-12-07T19:00:00.000Z');

  assert.equal(getSharedCooldown(nowMs, cooldownFile).active, false);

  const written = setSharedCooldown('550 Daily user sending limit exceeded', nowMs, cooldownFile);
  assert.ok(written);
  const expectedUntilMs = nowMs + 24.25 * 3600 * 1000;
  assert.equal(Date.parse(written.cooldownUntil), expectedUntilMs);

  // Active 1h later, inactive after 24.5h
  assert.equal(getSharedCooldown(nowMs + 3600 * 1000, cooldownFile).active, true);
  assert.equal(getSharedCooldown(nowMs + 24.5 * 3600 * 1000, cooldownFile).active, false);

  for (const msg of ['454 4.7.0 Too many login attempts', '550 5.4.5 Daily user sending limit exceeded', '534-5.7.14 WebLoginRequired']) {
    assert.equal(SMTP_COOLDOWN_ERROR_RX.test(msg), true, `should match: ${msg}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('selectActionableNewConstructionLeads enforces 14-day cross-engine dedup across DD log and master_realtor_database', () => {
  const nowMs = Date.parse('2026-12-07T19:00:00.000Z');
  const leads = [
    { recordId: 'NC-1', ownerEmail: 'recent.dd@example.com' },
    { recordId: 'NC-2', ownerEmail: 'old.dd@example.com' },
    { recordId: 'NC-3', ownerEmail: 'recent.master@example.com' },
    { recordId: 'NC-4', ownerEmail: 'old.master@example.com' },
    { recordId: 'NC-5', ownerEmail: 'fresh.owner@example.com' },
    { recordId: 'NC-6', ownerEmail: 'sales@drhorton.com' }
  ];
  const dueDiligenceLog = [
    { email: 'RECENT.DD@example.com', timestamp: '2026-12-01T15:00:00.000Z' }, // 6d ago -> blocked
    { email: 'old.dd@example.com', timestamp: '2026-11-15T15:00:00.000Z' }     // 22d ago -> allowed
  ];
  const masterRealtorDb = {
    contacts: {
      'recent.master@example.com': {
        email: 'recent.master@example.com',
        campaigns: { campaign_1: { sent: true, timestamp: '2026-11-28T15:00:00.000Z' } } // 9d ago -> blocked
      },
      'old.master@example.com': {
        email: 'old.master@example.com',
        last_contacted: '2026-11-10T15:00:00.000Z',
        campaigns: { campaign_1: { sent: true, timestamp: '2026-11-10T15:00:00.000Z' } } // 27d ago -> allowed
      }
    }
  };

  const selected = selectActionableNewConstructionLeads({
    leads,
    outreachLog: [],
    suppressedEmails: new Set(),
    dueDiligenceLog,
    masterRealtorDb,
    nowMs
  });
  assert.deepEqual(
    selected.map((l) => l.recordId),
    ['NC-2', 'NC-4', 'NC-5'],
    'blocks <14d cross-engine contacts and builder domains while keeping >=14d and fresh owners'
  );
});

test('isDeliverableRecipient caches MX checks to disk for 7 days and rejects NXDOMAIN', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fhi-nc-mx-'));
  const cacheFile = path.join(tmp, 'private', 'mx-cache.json');
  const nowMs = Date.parse('2026-12-07T19:00:00.000Z');
  let calls = 0;
  const mockResolve = async (domain) => {
    calls++;
    if (domain === 'good.test') return [{ exchange: 'mx.good.test', priority: 10 }];
    const err = new Error('not found');
    err.code = 'ENOTFOUND';
    throw err;
  };

  assert.equal(await isDeliverableRecipient('a@good.test', nowMs, { cacheFile, resolveMx: mockResolve }), true);
  assert.equal(await isDeliverableRecipient('b@good.test', nowMs + 3600 * 1000, { cacheFile, resolveMx: mockResolve }), true);
  assert.equal(calls, 1, 'second lookup within 7d should hit disk cache');

  assert.equal(await isDeliverableRecipient('x@bad.test', nowMs, { cacheFile, resolveMx: mockResolve }), false);
  const diskCache = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
  assert.equal(diskCache['good.test'].valid, true);
  assert.equal(diskCache['bad.test'].valid, false);
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('dispatchSmartphoneAlert returns false without --push and normalizeLfBytes equates CRLF and LF', async () => {
  const res = await dispatchSmartphoneAlert({ ownerName: 'Test', ownerEmail: 't@example.com', address: '1 Main' }, { dossierUrl: 'https://example.com/d.html' });
  assert.equal(res, false);
  assert.equal(normalizeLfBytes(Buffer.from('a\r\nb\r\nc')).equals(normalizeLfBytes(Buffer.from('a\nb\nc'))), true);
});

test('dispatchSmartphoneAlert returns true only when --push is set and fetch resp.ok is true', async () => {
  const origFetch = globalThis.fetch;
  const origArgv = [...process.argv];
  try {
    process.argv = [...origArgv, '--push'];
    globalThis.fetch = async () => ({ ok: true });
    const okRes = await dispatchSmartphoneAlert(
      { ownerName: 'Jane', ownerEmail: 'jane@example.com', address: '100 Main St', jobValue: 400000 },
      { dossierUrl: 'https://www.fhinspectionsatl.com/dossiers/DKB-1.html' }
    );
    assert.equal(okRes, true);

    globalThis.fetch = async () => ({ ok: false });
    const failRes = await dispatchSmartphoneAlert(
      { ownerName: 'Jane', ownerEmail: 'jane@example.com', address: '100 Main St', jobValue: 400000 },
      { dossierUrl: 'https://www.fhinspectionsatl.com/dossiers/DKB-1.html' }
    );
    assert.equal(failRes, false);
  } finally {
    globalThis.fetch = origFetch;
    process.argv = origArgv;
  }
});

test('pruneRedundantUntrackedFiles removes only LF-identical untracked copies in origin/main and allows autostash rebase', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fhi-sync-untracked-'));
  const remoteDir = path.join(tmp, 'remote.git');
  const localDir = path.join(tmp, 'local');
  const otherDir = path.join(tmp, 'other');
  const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' });

  try {
    git(tmp, 'init', '--bare', remoteDir);
    git(tmp, 'clone', remoteDir, localDir);
    git(localDir, 'config', 'user.email', 'test@example.com');
    git(localDir, 'config', 'user.name', 'Test');
    git(localDir, 'checkout', '-b', 'main');
    fs.mkdirSync(path.join(localDir, 'app'), { recursive: true });
    fs.writeFileSync(path.join(localDir, 'app', 'page.tsx'), 'export default 1;\n');
    git(localDir, 'add', 'app/page.tsx');
    git(localDir, 'commit', '-m', 'init');
    git(localDir, 'push', '-u', 'origin', 'main');

    // Simulate GitHub Actions pushing two dossiers to origin/main
    git(tmp, 'clone', '-b', 'main', remoteDir, otherDir);
    git(otherDir, 'config', 'user.email', 'bot@example.com');
    git(otherDir, 'config', 'user.name', 'Bot');
    fs.mkdirSync(path.join(otherDir, 'public', 'dossiers'), { recursive: true });
    fs.writeFileSync(path.join(otherDir, 'public', 'dossiers', 'DKB-1.html'), '<h1>Dossier</h1>\n<p>Line 2</p>\n');
    fs.writeFileSync(path.join(otherDir, 'public', 'dossiers', 'DIFF-1.html'), '<h1>Remote</h1>\n');
    git(otherDir, 'add', 'public/dossiers/DKB-1.html', 'public/dossiers/DIFF-1.html');
    git(otherDir, 'commit', '-m', 'add dossiers');
    git(otherDir, 'push', 'origin', 'main');

    // Local has an uncommitted app/ edit, a redundant CRLF copy of DKB-1.html, a differing DIFF-1.html, and a unique file
    fs.writeFileSync(path.join(localDir, 'app', 'page.tsx'), 'export default 2;\n');
    fs.mkdirSync(path.join(localDir, 'public', 'dossiers'), { recursive: true });
    fs.writeFileSync(path.join(localDir, 'public', 'dossiers', 'DKB-1.html'), '<h1>Dossier</h1>\r\n<p>Line 2</p>\r\n');
    fs.writeFileSync(path.join(localDir, 'public', 'dossiers', 'DIFF-1.html'), '<h1>Local Modified</h1>\n');
    fs.writeFileSync(path.join(localDir, 'public', 'dossiers', 'LOCAL-ONLY.html'), '<h1>Local</h1>\n');

    git(localDir, 'fetch', 'origin', 'main', '--quiet');
    const removed = pruneRedundantUntrackedFiles(localDir);
    assert.deepEqual(removed, ['public/dossiers/DKB-1.html']);
    assert.equal(fs.existsSync(path.join(localDir, 'public', 'dossiers', 'DIFF-1.html')), true, 'differing file kept');
    assert.equal(fs.existsSync(path.join(localDir, 'public', 'dossiers', 'LOCAL-ONLY.html')), true, 'local-only file kept');

    // Remove differing test fixture so rebase can complete, then verify autostash rebase preserves app/page.tsx edits
    fs.unlinkSync(path.join(localDir, 'public', 'dossiers', 'DIFF-1.html'));
    git(localDir, 'pull', '--rebase', '--autostash', '-X', 'theirs', 'origin', 'main');
    assert.equal(fs.readFileSync(path.join(localDir, 'app', 'page.tsx'), 'utf8').replace(/\r\n/g, '\n'), 'export default 2;\n');
    assert.equal(fs.existsSync(path.join(localDir, 'public', 'dossiers', 'DKB-1.html')), true);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
