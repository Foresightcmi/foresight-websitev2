import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HIGH_BOUNCE_DOMAINS,
  WARM_EXEMPT_SOURCES,
  isHighBounceRisk,
  getBounceRiskReason
} from '../lib/bounce-risk-filter.mjs';

test('flags verified high-bounce corporate brokerage domains and subdomains', () => {
  assert.equal(HIGH_BOUNCE_DOMAINS.size, 18);
  assert.equal(isHighBounceRisk('agent@kw.com'), true);
  assert.equal(isHighBounceRisk('AGENT@HARRYNORMAN.COM'), true);
  assert.equal(isHighBounceRisk('team@mail.bhhsgeorgia.com'), true);
  assert.equal(isHighBounceRisk('rep@fathomrealty.com', { source: 'newconstruction' }), true);
  assert.equal(isHighBounceRisk('broker@evatlanta.com', { source: 'vip' }), true);
  assert.equal(isHighBounceRisk('user@reliantverified.com', { source: 'due_diligence' }), true);
  assert.equal(
    getBounceRiskReason('agent@compass.com', { source: 'permit' }),
    'high_bounce_corporate_domain:compass.com'
  );
});

test('allows personal webmail and low-bounce brokerage domains', () => {
  assert.equal(isHighBounceRisk('buyer@gmail.com'), false);
  assert.equal(isHighBounceRisk('agent@yahoo.com'), false);
  assert.equal(isHighBounceRisk('agent@dorseyalston.com'), false);
  assert.equal(isHighBounceRisk('agent@cbrealty.com'), false);
  assert.equal(isHighBounceRisk('agent@exprealty.com'), false);
  assert.equal(getBounceRiskReason('agent@dorseyalston.com'), null);
});

test('exempts warm/reply/repeat-agent sources even on high-bounce domains', () => {
  for (const src of WARM_EXEMPT_SOURCES) {
    assert.equal(isHighBounceRisk('past@harrynorman.com', { source: src }), false);
    assert.equal(getBounceRiskReason('past@kw.com', { source: src }), null);
  }
});

test('handles malformed or empty emails safely', () => {
  assert.equal(isHighBounceRisk(''), false);
  assert.equal(isHighBounceRisk(null), false);
  assert.equal(isHighBounceRisk('not-an-email'), false);
  assert.equal(isHighBounceRisk('notkw.com'), false);
  assert.equal(isHighBounceRisk('agent@notkw.com'), false);
});
