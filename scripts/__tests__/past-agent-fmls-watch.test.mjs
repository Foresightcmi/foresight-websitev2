// Run: node --test scripts/__tests__/past-agent-fmls-watch.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { collectAllPastBuyerAgents, matchPastAgentsToLiveDeals, buildPastAgentDealEmail } from '../lib/past-agent-fmls-watch.mjs';
import { respaViolations, bannedWordHits } from '../lib/repeat-agent-track.mjs';

const NOW_MS = Date.parse('2026-12-04T15:00:00Z');
const rec = (email, extra = {}) => ({
  agentEmail: email, agentName: extra.name || 'Jordan Sample', agentBrokerage: extra.brokerage || 'Sample Realty',
  agentRole: extra.role || 'Buyer Agent', completedAt: '2026-09-15T12:00:00Z',
  service: 'PRE-PURCHASE HOME INSPECTION', reportId: `r-${email}`
});

test('collectAllPastBuyerAgents includes 1-job past buyer agents and excludes blocked/unsubscribed', () => {
  const recs = [rec('onejob@kw.com'), rec('blocked@ansleyre.com'), rec('unsub@kw.com'), rec('list@kw.com', { role: 'Listing Agent' })];
  const map = collectAllPastBuyerAgents(recs, { suppressedSet: new Set(['unsub@kw.com']), hardBounceSet: new Set() });
  assert.equal(map.has('onejob@kw.com'), true);
  assert.equal(map.get('onejob@kw.com').jobCount, 1);
  assert.equal(map.has('blocked@ansleyre.com'), false);
  assert.equal(map.has('unsub@kw.com'), false);
  assert.equal(map.has('list@kw.com'), false);
});

test('matchPastAgentsToLiveDeals respects 14d crossTouchLog, dueDiligenceLog (same addr & 14d), and cap=5', () => {
  const pastAgents = collectAllPastBuyerAgents([
    rec('one@kw.com'), rec('cool@kw.com'), rec('cross@kw.com'), rec('dd14@kw.com'), rec('ddaddr@kw.com'), rec('warr@kw.com'), rec('old@kw.com')
  ]);
  const matches = matchPastAgentsToLiveDeals({
    pastAgents,
    nowMs: NOW_MS,
    watchLog: [{ dealKey: 'UC_done_one@kw.com', email: 'cool@kw.com', at: '2026-11-28T12:00:00Z' }],
    crossTouchLog: [{ email: 'cross@kw.com', at: '2026-12-01T12:00:00Z' }],
    dueDiligenceLog: [
      { email: 'dd14@kw.com', address: '900 Any Rd', timestamp: '2026-11-29T12:00:00Z' },
      { email: 'ddaddr@kw.com', address: '600 Same St', timestamp: '2026-10-01T12:00:00Z' }
    ],
    underContract: [
      { id: 'done', email: 'one@kw.com', address: '100 Main St', city: 'Decatur', pending_timestamp: '2026-12-03T12:00:00Z' },
      { id: 'fresh', email: 'one@kw.com', address: '200 Oak Dr', city: 'Tucker', pending_timestamp: '2026-12-03T12:00:00Z' },
      { id: 'cool1', email: 'cool@kw.com', address: '300 Pine Ct', city: 'Conyers', pending_timestamp: '2026-12-03T12:00:00Z' },
      { id: 'cr1', email: 'cross@kw.com', address: '310 Elm Ct', city: 'Conyers', pending_timestamp: '2026-12-03T12:00:00Z' },
      { id: 'dd1', email: 'dd14@kw.com', address: '320 Ash Ct', city: 'Conyers', pending_timestamp: '2026-12-03T12:00:00Z' },
      { id: 'dd2', email: 'ddaddr@kw.com', address: '600  Same St', city: 'Conyers', pending_timestamp: '2026-12-03T12:00:00Z' },
      { id: 'stale', email: 'old@kw.com', address: '400 Elm Way', city: 'Atlanta', pending_timestamp: '2026-11-20T12:00:00Z' }
    ],
    warranty11m: [
      { id: 'w1', cohort: 'URGENT_10_TO_12_MONTHS', buyerAgentEmail: 'warr@kw.com', address: '500 Maple Ave', city: 'Lithonia' }
    ]
  });
  assert.deepEqual(matches.map((m) => m.email), ['one@kw.com', 'warr@kw.com']);
  assert.equal(matches[0].address, '200 Oak Dr');
  assert.equal(matches[1].serviceParam, '11-month-warranty');
});

test('buildPastAgentDealEmail includes buyer-safe /quote link (no discount=realtor lock), listing-aware copy, Tri-Logo, and passes guards', () => {
  const mail = buildPastAgentDealEmail({
    email: 'one@kw.com', name: 'Jordan Sample', jobCount: 1, dealType: 'UNDER_CONTRACT',
    serviceParam: 'buyer', address: '200 Oak Dr', city: 'Tucker'
  });
  assert.ok(mail.text.includes('https://www.fhinspectionsatl.com/quote?prop=200%20Oak%20Dr&service=buyer'));
  assert.ok(!mail.text.includes('discount=realtor'));
  assert.ok(mail.text.includes('From $345') && mail.text.includes('SUPRA eKEY') && mail.text.includes('Lithonia, GA 30058'));
  assert.ok(!mail.text.includes('*') && !mail.html.includes('*'));
  assert.deepEqual(respaViolations(`${mail.subject}\n${mail.text}`), []);
  assert.deepEqual(bannedWordHits(`${mail.subject}\n${mail.text}`), []);
  for (const logo of ['Logopng.png', 'cmi_logo.png', 'cpi_logo.png']) {
    assert.ok(mail.html.includes(`https://www.fhinspectionsatl.com/images/${logo}`));
  }
  const pdMail = buildPastAgentDealEmail({
    email: 'g@kw.com', name: 'Gwen Sample', jobCount: 4, dealType: 'PRICE_DROP',
    serviceParam: 'seller', address: '4550 Jolyn Place', city: 'Sandy Springs'
  });
  assert.ok(pdMail.text.includes('pre-listing check'));
});
