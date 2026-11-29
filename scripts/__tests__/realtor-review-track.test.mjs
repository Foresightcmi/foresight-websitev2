import test from 'node:test';
import assert from 'node:assert/strict';

import {
  extractBuyerRealtorFromHr5Xml,
  selectEligibleRealtorReviewBatch,
  buildRealtorReviewEmail
} from '../lib/realtor-review-track.mjs';

const SAMPLE_HR5_BUYER_AND_LISTING = `
<Report>
  <prop name="RIUploaded" type="0">1</prop>
  <prop name="RIAddress1" type="0">412 Sample Peachtree Way</prop>
  <prop name="RICity" type="0">Alpharetta</prop>
  <prop name="RIZip" type="0">30009</prop>
  <prop name="RIDate" type="0">2026-11-20</prop>
  <prop name="CFName1" type="0">Jordan</prop>
  <prop name="CLName1" type="0">Buyer</prop>
  <prop name="CEmail" type="0">jordan.buyer@example.com</prop>
  <SName>Residential Buyer Home Inspection</SName>
  <Comment>Sample finding</Comment>
  <Person>
    <PFName> Elena </PFName>
    <PLName> Vance </PLName>
    <PEmail>Elena.Vance@kw.com</PEmail>
    <PMobilePhone>(404) 555-0144</PMobilePhone>
    <PCompany>Keller Williams North Atlanta</PCompany>
    <PRole>Buyer Agent</PRole>
  </Person>
  <Person>
    <PFName>Listing</PFName>
    <PLName>Rep</PLName>
    <PEmail>seller.rep@compass.com</PEmail>
    <PCompany>Compass</PCompany>
    <PRole>Listing Agent</PRole>
  </Person>
</Report>`;

test('Realtor Track 1: extracts Buyer Agent from .hr5 XML and strictly ignores Listing Agent & unuploaded drafts', () => {
  const rec = extractBuyerRealtorFromHr5Xml(SAMPLE_HR5_BUYER_AND_LISTING, 'rep_101');
  assert.ok(rec, 'Should extract verified Buyer Agent record');
  assert.equal(rec.agentName, 'Elena Vance');
  assert.equal(rec.agentEmail, 'elena.vance@kw.com');
  assert.equal(rec.agentBrokerage, 'Keller Williams North Atlanta');
  assert.equal(rec.city, 'Alpharetta');

  const draftXml = SAMPLE_HR5_BUYER_AND_LISTING.replace('>1</prop>', '>0</prop>');
  assert.equal(extractBuyerRealtorFromHr5Xml(draftXml, 'rep_draft'), null);

  const listingOnlyXml = SAMPLE_HR5_BUYER_AND_LISTING.replace('<PRole>Buyer Agent</PRole>', '<PRole>Listing Agent</PRole>');
  assert.equal(extractBuyerRealtorFromHr5Xml(listingOnlyXml, 'rep_listing'), null);
});

test('Realtor Track 2: enforces T+24h delay, 1-ask-per-agent lifetime dedup, Ansley/MetroBrokers/cancel & 7d outreach guards', () => {
  const now = new Date('2026-11-29T15:00:00Z');
  const jobs = [
    { reportId: 'r1', address: '10 Oak St', city: 'Decatur', completedAt: '2026-11-29T05:00:00Z', agentName: 'Too Soon', agentEmail: 'soon@compass.com', completionVerified: true },
    { reportId: 'r2', address: '20 Pine St', city: 'Marietta', completedAt: '2026-11-27T14:00:00Z', agentName: 'Ansley Agent', agentEmail: 'rep@ansleyre.com', agentBrokerage: 'Ansley Real Estate', completionVerified: true },
    { reportId: 'r3', address: '30 Elm St', city: 'Roswell', completedAt: '2026-11-26T14:00:00Z', agentName: 'Metro Agent', agentEmail: 'rep@metrobrokers.com', completionVerified: true },
    { reportId: 'r4', address: '40 Maple Dr', city: 'Smyrna', completedAt: '2026-11-25T14:00:00Z', agentName: 'Dana Carter', agentEmail: 'dana@harrynorman.com', clientName: 'Sam Patel', completionVerified: true },
    { reportId: 'r5', address: '50 Cedar Ln', city: 'Milton', completedAt: '2026-11-10T14:00:00Z', agentName: 'Dana Carter', agentEmail: 'dana@harrynorman.com', clientName: 'Other Buyer', completionVerified: true },
    { reportId: 'r6', address: '60 Birch Ct', city: 'Cumming', completedAt: '2026-11-24T14:00:00Z', agentName: 'Recent Cold', agentEmail: 'recent@coldwell.com', completionVerified: true },
    { reportId: 'r7', address: '70 Canceled Rd', city: 'Buford', completedAt: '2026-11-24T14:00:00Z', agentName: 'Canceled Deal', agentEmail: 'valid@kw.com', completionVerified: true }
  ];

  const batch = selectEligibleRealtorReviewBatch({
    records: jobs,
    cancellations: [{ address: '70 Canceled Rd', canceledAt: '2026-11-24T16:00:00Z' }],
    suppressedSet: new Set(),
    sentAgentEmails: new Set(),
    recentOutreachByEmail: new Map([['recent@coldwell.com', Date.parse('2026-11-26T12:00:00Z')]]),
    now,
    limit: 5
  });

  assert.deepEqual(batch.map((b) => b.reportId), ['r4']);
  const mail = buildRealtorReviewEmail(batch[0], 'https://g.page/r/CaK5MZOz_FBtEBM/review');
  assert.ok(!/\*/.test(mail.text) && !/\*/.test(mail.subject), 'Zero visible asterisks');
  assert.ok(!/1816\s+South\s+Deshon/i.test(mail.html), 'Hide SAB street address');
  assert.ok(!/\$25|discount|gift|credit|incentive/i.test(mail.text), '100% RESPA compliant — zero review incentives');
  assert.match(mail.html, /height="78" width="78"/, 'Tri-Logo 78x78 CMI == CPI optical parity');
  assert.match(mail.text, /Reply STOP/i);
});
