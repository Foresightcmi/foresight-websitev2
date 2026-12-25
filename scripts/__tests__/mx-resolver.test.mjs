import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolveMxWithFallback } from '../lib/mx-resolver.mjs';
import { verifyMxDomains } from '../harvest-11month-builder-warranty.mjs';
import { isDeliverableRecipient } from '../autonomous-due-diligence-engine.mjs';

function makeDnsErr(code) {
  const err = new Error(code);
  err.code = code;
  return err;
}

test('local DNS EREFUSED falls back to Cloudflare DoH and returns valid OK', async () => {
  const calls = [];
  const res = await resolveMxWithFallback('example.com', {
    resolveMx: async () => {
      throw makeDnsErr('EREFUSED');
    },
    fetchImpl: async (url) => {
      calls.push(url);
      return {
        ok: true,
        json: async () => ({
          Status: 0,
          Answer: [{ type: 15, data: '10 mx1.example.com.' }]
        })
      };
    }
  });
  assert.deepEqual(res, { status: 'OK', valid: true, via: 'doh-cloudflare' });
  assert.equal(calls.length, 1);
  assert.match(calls[0], /cloudflare-dns\.com/);
});

test('local DNS ETIMEOUT falls back from failing Cloudflare DoH to Google DoH', async () => {
  const calls = [];
  const res = await resolveMxWithFallback('example.org', {
    resolveMx: async () => {
      throw makeDnsErr('ETIMEOUT');
    },
    fetchImpl: async (url) => {
      calls.push(url);
      if (url.includes('cloudflare-dns.com')) {
        return { ok: false, status: 503, json: async () => ({}) };
      }
      return {
        ok: true,
        json: async () => ({
          Status: 0,
          Answer: [{ type: 15, data: '5 alt.example.org.' }]
        })
      };
    }
  });
  assert.deepEqual(res, { status: 'OK', valid: true, via: 'doh-google' });
  assert.equal(calls.length, 2);
  assert.match(calls[1], /dns\.google/);
});

test('local DNS ENOTFOUND returns NXDOMAIN without calling DoH', async () => {
  let fetchCalled = false;
  const res = await resolveMxWithFallback('missing.invalid', {
    resolveMx: async () => {
      throw makeDnsErr('ENOTFOUND');
    },
    fetchImpl: async () => {
      fetchCalled = true;
      throw new Error('should not call DoH');
    }
  });
  assert.deepEqual(res, { status: 'NXDOMAIN', valid: false, via: 'dns' });
  assert.equal(fetchCalled, false);
});

test('local DNS ENODATA returns NO_MX', async () => {
  const res = await resolveMxWithFallback('nomx.example.com', {
    resolveMx: async () => {
      throw makeDnsErr('ENODATA');
    },
    fetchImpl: async () => {
      throw new Error('should not call DoH');
    }
  });
  assert.deepEqual(res, { status: 'NO_MX', valid: false, via: 'dns' });
});

test('DoH Status 3 returns NXDOMAIN and empty Status 0 returns NO_MX', async () => {
  const nxd = await resolveMxWithFallback('gone.example.com', {
    resolveMx: async () => {
      throw makeDnsErr('EREFUSED');
    },
    fetchImpl: async () => ({
      ok: true,
      json: async () => ({ Status: 3 })
    })
  });
  assert.deepEqual(nxd, { status: 'NXDOMAIN', valid: false, via: 'doh-cloudflare' });

  const empty = await resolveMxWithFallback('parked.example.com', {
    resolveMx: async () => {
      throw makeDnsErr('EREFUSED');
    },
    fetchImpl: async () => ({
      ok: true,
      json: async () => ({ Status: 0, Answer: [] })
    })
  });
  assert.deepEqual(empty, { status: 'NO_MX', valid: false, via: 'doh-cloudflare' });
});

test('both DoH endpoints failing returns TRANSIENT and harvester keeps email', async () => {
  const res = await resolveMxWithFallback('flaky.example.com', {
    resolveMx: async () => {
      throw makeDnsErr('EREFUSED');
    },
    fetchImpl: async () => {
      throw new Error('network down');
    }
  });
  assert.deepEqual(res, { status: 'TRANSIENT', valid: false, via: null });

  const leads = [
    { email: 'a@good.example.com', buyerAgentEmail: 'a@good.example.com', ownerEmail: null },
    { email: 'b@flaky.example.com', buyerAgentEmail: 'b@flaky.example.com', ownerEmail: null },
    { email: 'c@dead.example.com', buyerAgentEmail: 'c@dead.example.com', ownerEmail: null },
    { email: 'd@nomx.example.com', buyerAgentEmail: null, ownerEmail: 'd@nomx.example.com' }
  ];

  const stats = await verifyMxDomains(leads, {
    resolver: async (domain) => {
      if (domain === 'good.example.com') return { status: 'OK', valid: true, via: 'doh-cloudflare' };
      if (domain === 'flaky.example.com') return { status: 'TRANSIENT', valid: false, via: null };
      if (domain === 'dead.example.com') return { status: 'NXDOMAIN', valid: false, via: 'dns' };
      return { status: 'NO_MX', valid: false, via: 'doh-google' };
    }
  });

  assert.equal(leads[0].buyerAgentEmail, 'a@good.example.com');
  assert.equal(leads[0].dns_mx_ok, true);
  assert.equal(leads[1].buyerAgentEmail, 'b@flaky.example.com');
  assert.equal(leads[1].email, 'b@flaky.example.com');
  assert.equal(leads[1].dns_mx_ok, null);
  assert.equal(leads[2].buyerAgentEmail, null);
  assert.equal(leads[2].email, null);
  assert.equal(leads[3].ownerEmail, null);
  assert.equal(leads[3].email, null);
  assert.equal(stats.transientDomains, 1);
  assert.equal(stats.droppedDomains, 2);
});

test('isDeliverableRecipient fails open on TRANSIENT without caching, drops NXDOMAIN', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fhi-mx-dd-'));
  const cacheFile = path.join(tmpDir, 'mx-cache.json');
  try {
    const keepTransient = await isDeliverableRecipient('user@flaky.example.com', 1000, {
      cacheFile,
      resolveMx: async () => { throw makeDnsErr('EREFUSED'); },
      fetchImpl: async () => { throw new Error('offline'); }
    });
    assert.equal(keepTransient, true);
    const cacheAfterTransient = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};
    assert.equal(cacheAfterTransient['flaky.example.com'], undefined);

    const dropNxd = await isDeliverableRecipient('user@gone.example.com', 1000, {
      cacheFile,
      resolveMx: async () => { throw makeDnsErr('ENOTFOUND'); },
      fetchImpl: async () => { throw new Error('unused'); }
    });
    assert.equal(dropNxd, false);
    const cacheAfterNxd = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
    assert.equal(cacheAfterNxd['gone.example.com'].valid, false);
    assert.equal(cacheAfterNxd['gone.example.com'].code, 'NXDOMAIN');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
