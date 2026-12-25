import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { aggregateVipNewBuildAgents } from '../build-new-build-vip-agents.mjs';
import {
  VIP_DAILY_CAP,
  VIP_MAX_BOUNCE_RATE_FOR_TOUCH1,
  isVipTouch1PausedByBounce,
  selectEligibleVipAgents,
  buildVipTouchEmail,
  writeVipCallListCsv,
} from '../vip-agent-nurture.mjs';
import {
  PRE_DRYWALL_FINAL_MIN_DAYS,
  PRE_DRYWALL_FINAL_MAX_DAYS,
  WARRANTY_CHECKIN_DAILY_CAP,
  mineWarmWarrantyAndFinalCohorts,
} from '../lib/warranty-checkin.mjs';

test('build-new-build-vip-agents flags builder-side offices, domains, and >70% subdivision share while keeping agents', () => {
  const records = [
    // Office match: Starlight Homes Georgia Realty LLC
    { buyerAgentEmail: 'a@example-starlight.test', buyerAgentName: 'Alice Rep', buyerOfficeName: 'Starlight Homes Georgia Realty LLC', city: 'Buford', county: 'Gwinnett', subdivision: 'Pinecrest', price: 380000, id: 's1' },
    { buyerAgentEmail: 'a@example-starlight.test', buyerAgentName: 'Alice Rep', buyerOfficeName: 'Starlight Homes Georgia Realty LLC', city: 'Dacula', county: 'Gwinnett', subdivision: 'Oakwood', price: 390000, id: 's2' },
    // Domain match: brockbuilt
    { buyerAgentEmail: 'sales@brockbuilt.com', buyerAgentName: 'Bob Rep', buyerOfficeName: 'Independent Office', city: 'Atlanta', county: 'Fulton', subdivision: 'Westside', price: 520000, id: 'b1' },
    // Single subdivision >70% (3/4 = 75%)
    { buyerAgentEmail: 'sub@normalrealty.test', buyerAgentName: 'Cara Sub', buyerOfficeName: 'Normal Realty LLC', city: 'Conyers', county: 'Rockdale', subdivision: 'Fairview Lake', price: 400000, id: 'f1' },
    { buyerAgentEmail: 'sub@normalrealty.test', buyerAgentName: 'Cara Sub', buyerOfficeName: 'Normal Realty LLC', city: 'Conyers', county: 'Rockdale', subdivision: 'Fairview Lake', price: 410000, id: 'f2' },
    { buyerAgentEmail: 'sub@normalrealty.test', buyerAgentName: 'Cara Sub', buyerOfficeName: 'Normal Realty LLC', city: 'Conyers', county: 'Rockdale', subdivision: 'Fairview Lake', price: 420000, id: 'f3' },
    { buyerAgentEmail: 'sub@normalrealty.test', buyerAgentName: 'Cara Sub', buyerOfficeName: 'Normal Realty LLC', city: 'Lithonia', county: 'DeKalb', subdivision: 'Deshon Creek', price: 395000, id: 'f4' },
    // Clean buyer agent: Virtual Properties Realty.com across multiple subdivisions
    { buyerAgentEmail: 'clean@vpr.test', buyerAgentName: 'Dan Buyer', buyerOfficeName: 'Virtual Properties Realty.com', city: 'Lawrenceville', county: 'Gwinnett', subdivision: 'Sub A', price: 450000, id: 'c1' },
    { buyerAgentEmail: 'clean@vpr.test', buyerAgentName: 'Dan Buyer', buyerOfficeName: 'Virtual Properties Realty.com', city: 'Buford', county: 'Gwinnett', subdivision: 'Sub B', price: 460000, id: 'c2' },
    { buyerAgentEmail: 'clean@vpr.test', buyerAgentName: 'Dan Buyer', buyerOfficeName: 'Virtual Properties Realty.com', city: 'Snellville', county: 'Gwinnett', subdivision: 'Sub C', price: 440000, id: 'c3' },
    // Single-deal agent should NOT be flagged just for 1 subdivision
    { buyerAgentEmail: 'solo@remax.test', buyerAgentName: 'Eve Solo', buyerOfficeName: 'RE/MAX Tru', city: 'Conyers', county: 'Rockdale', subdivision: 'Only One', price: 350000, id: 'e1' },
    // Allowlisted independent brokerage: Atlanta Communities
    { buyerAgentEmail: 'buyer@atlcomm.test', buyerAgentName: 'Fay Buyer', buyerOfficeName: 'Atlanta Communities', city: 'Alpharetta', county: 'Fulton', subdivision: 'Sub X', price: 500000, id: 'g1' },
    { buyerAgentEmail: 'buyer@atlcomm.test', buyerAgentName: 'Fay Buyer', buyerOfficeName: 'Atlanta Communities', city: 'Roswell', county: 'Fulton', subdivision: 'Sub Y', price: 520000, id: 'g2' },
  ];

  const agents = aggregateVipNewBuildAgents(records);
  const byEmail = new Map(agents.map((a) => [a.email, a]));

  assert.equal(byEmail.size, 6, 'flagged agents must remain in output');
  assert.equal(byEmail.get('a@example-starlight.test').builderSideFlag, true);
  assert.match(byEmail.get('a@example-starlight.test').builderSideReason, /^office:/);

  assert.equal(byEmail.get('sales@brockbuilt.com').builderSideFlag, true);
  assert.match(byEmail.get('sales@brockbuilt.com').builderSideReason, /^domain:/);

  assert.equal(byEmail.get('sub@normalrealty.test').builderSideFlag, true);
  assert.match(byEmail.get('sub@normalrealty.test').builderSideReason, /^single_subdivision:/);

  assert.equal(byEmail.get('clean@vpr.test').builderSideFlag, false);
  assert.equal(byEmail.get('clean@vpr.test').builderSideReason, null);
  assert.deepEqual(byEmail.get('clean@vpr.test').cityCounts, { Buford: 1, Lawrenceville: 1, Snellville: 1 });

  assert.equal(byEmail.get('solo@remax.test').builderSideFlag, false);
  assert.equal(byEmail.get('buyer@atlcomm.test').builderSideFlag, false);
});

test('vip-agent-nurture enforces tier, builder flag, 14d cooldown, follow-up sequence, cap 10, UTM copy, and Platinum CSV', () => {
  assert.equal(VIP_DAILY_CAP, 10);
  const nowMs = Date.parse('2026-12-26T16:00:00Z');
  const daysAgoIso = (d) => new Date(nowMs - d * 86400000).toISOString();

  const agents = [
    { email: 'plat-ok@broker.test', name: 'Pat Ok', phone: '404-555-0101', office: 'Local Realty', vipTier: 'PLATINUM', dealsCount: 12, closestRing: 1, builderSideFlag: false, cityCounts: { Lawrenceville: 7, Buford: 5 } },
    { email: 'plat-flagged@builder.test', name: 'Pat Builder', phone: '404-555-0102', office: 'Starlight Homes', vipTier: 'PLATINUM', dealsCount: 20, closestRing: 1, builderSideFlag: true, cityCounts: { Buford: 20 } },
    { email: 'plat-recent@broker.test', name: 'Pat Recent', phone: '404-555-0103', office: 'Local Realty', vipTier: 'PLATINUM', dealsCount: 9, closestRing: 1, builderSideFlag: false, cityCounts: { Conyers: 9 } },
    { email: 'gold-followup@broker.test', name: 'Gold Due', phone: '404-555-0104', office: 'Local Realty', vipTier: 'GOLD', dealsCount: 4, closestRing: 2, builderSideFlag: false, cityCounts: { Marietta: 4 } },
    { email: 'silver-skip@broker.test', name: 'Silver Skip', phone: '404-555-0105', office: 'Local Realty', vipTier: 'SILVER', dealsCount: 2, closestRing: 1, builderSideFlag: false, cityCounts: { Lithonia: 2 } },
    ...Array.from({ length: 12 }, (_, i) => ({
      email: `gold-${i}@broker.test`,
      name: `Gold ${i}`,
      phone: '404-555-0110',
      office: 'Local Realty',
      vipTier: 'GOLD',
      dealsCount: 3,
      closestRing: 2,
      builderSideFlag: false,
      cityCounts: { Decatur: 3 },
    })),
  ];

  const nurtureLog = [
    { email: 'gold-followup@broker.test', stage: 'VIP_AGENT', touch: 1, sentAt: daysAgoIso(7) },
  ];

  const eligible = selectEligibleVipAgents({
    agents,
    nurtureLog,
    recentlyContacted14d: new Set(['plat-recent@broker.test']),
    suppressedSet: new Set(),
    nowMs,
  });

  assert.equal(eligible.length, 10, 'must cap at 10 per day');
  assert.equal(eligible[0].agent.email, 'plat-ok@broker.test');
  assert.equal(eligible[0].touch, 1);
  assert.ok(!eligible.some((e) => e.agent.email === 'plat-flagged@builder.test'), 'builder-flagged excluded');
  assert.ok(!eligible.some((e) => e.agent.email === 'plat-recent@broker.test'), '14d cooldown respected');
  assert.ok(!eligible.some((e) => e.agent.email === 'silver-skip@broker.test'), 'silver excluded');

  const follow = eligible.find((e) => e.agent.email === 'gold-followup@broker.test');
  assert.ok(follow, 'day-7 VIP_AGENT follow-up should be due');
  assert.equal(follow.touch, 2);

  const rendered = buildVipTouchEmail(agents[0], 1);
  assert.match(rendered.text, /Lawrenceville: 7/);
  assert.match(rendered.text, /Buford: 5/);
  assert.match(rendered.text, /From \$275/);
  assert.match(rendered.text, /From \$345/);
  assert.match(rendered.text, /11-Month Builder Warranty/i);
  assert.match(rendered.text, /utm_source=vip/);
  assert.match(rendered.html, /Logopng\.png/);
  assert.match(rendered.html, /cmi_logo\.png/);
  assert.match(rendered.html, /cpi_logo\.png/);
  assert.match(rendered.html, /1816 S Deshon Rd, Lithonia, GA 30058/);
  assert.equal(/\*/.test(rendered.text), false, 'no visible asterisks');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fhi-vip-call-'));
  try {
    const csvPath = path.join(tmpDir, 'vip-call-list.csv');
    const res = writeVipCallListCsv(agents, csvPath);
    assert.equal(res.count, 2, 'Platinum non-flagged only');
    const csvText = fs.readFileSync(csvPath, 'utf8');
    assert.match(csvText, /^name,phone,office,deals,closest_ring,top_cities/);
    assert.match(csvText, /Pat Ok/);
    assert.equal(/Pat Builder/.test(csvText), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('warranty-checkin enforces 45-120 day pre-drywall window and closing-date 11-month clock', () => {
  assert.equal(PRE_DRYWALL_FINAL_MIN_DAYS, 45);
  assert.equal(PRE_DRYWALL_FINAL_MAX_DAYS, 120);
  assert.equal(WARRANTY_CHECKIN_DAILY_CAP, 4);

  const now = new Date('2026-12-25T15:00:00Z');
  const daysAgo = (d) => new Date(now.getTime() - d * 86400000).toISOString();

  const records = [
    { id: 'pd-35', name: 'Too Early', email: 'early35@example.com', address: '10 Oak Dr', city: 'Conyers', service: 'pre-drywall framing', completedAt: daysAgo(35), completionVerified: true },
    { id: 'pd-65', name: 'Right Window', email: 'ok65@example.com', address: '20 Oak Dr', city: 'Conyers', service: 'phase 1 pre-drywall', completedAt: daysAgo(65), completionVerified: true },
    { id: 'pd-130', name: 'Too Late', email: 'late130@example.com', address: '30 Oak Dr', city: 'Conyers', service: 'pre-drywall inspection', completedAt: daysAgo(130), completionVerified: true },
    { id: 'pd-closed', name: 'Closed Later', email: 'closed@example.com', address: '40 Oak Dr', city: 'Lithonia', service: 'pre-drywall inspection', completedAt: daysAgo(340), closingDate: daysAgo(300), completionVerified: true },
    { id: 'pd-no-close', name: 'No Close Date', email: 'noclose@example.com', address: '50 Oak Dr', city: 'Lithonia', service: 'pre-drywall inspection', completedAt: daysAgo(300), completionVerified: true },
  ];

  const { cohort11Month, cohortFinal } = mineWarmWarrantyAndFinalCohorts({ records, now });
  assert.deepEqual(cohortFinal.map((r) => r.id), ['pd-65']);
  assert.deepEqual(cohort11Month.map((r) => r.id), ['pd-closed']);
  assert.equal(cohort11Month[0].clockAnchor, 'closing_date');
});

test('vip-agent-nurture pauses touch 1 when 7d bounce rate >= 5% while allowing due follow-ups', () => {
  assert.equal(VIP_MAX_BOUNCE_RATE_FOR_TOUCH1, 0.05);
  assert.equal(isVipTouch1PausedByBounce(0.0601), true);
  assert.equal(isVipTouch1PausedByBounce(0.05), true);
  assert.equal(isVipTouch1PausedByBounce(0.0499), false);
  assert.equal(isVipTouch1PausedByBounce(null), false);

  const nowMs = Date.parse('2026-12-26T16:00:00Z');
  const daysAgoIso = (d) => new Date(nowMs - d * 86400000).toISOString();
  const agents = [
    { email: 'new-plat@broker.test', name: 'New Plat', vipTier: 'PLATINUM', dealsCount: 10, closestRing: 1, builderSideFlag: false },
    { email: 'engaged-gold@broker.test', name: 'Engaged Gold', vipTier: 'GOLD', dealsCount: 4, closestRing: 2, builderSideFlag: false },
  ];
  const nurtureLog = [
    { email: 'engaged-gold@broker.test', stage: 'VIP_AGENT', touch: 1, sentAt: daysAgoIso(8) },
  ];

  const eligible = selectEligibleVipAgents({
    agents,
    nurtureLog,
    suppressedSet: new Set(),
    nowMs,
    bounceRate7d: 0.0601,
  });

  assert.deepEqual(eligible.map((e) => [e.agent.email, e.touch]), [['engaged-gold@broker.test', 2]]);
});

test('vip-agent-nurture skips HIGH_BOUNCE_DOMAINS via isHighBounceRisk', () => {
  const nowMs = Date.parse('2026-12-26T16:00:00Z');
  const agents = [
    { email: 'agent@kw.com', name: 'KW Agent', vipTier: 'PLATINUM', dealsCount: 15, closestRing: 1, builderSideFlag: false },
    { email: 'agent@harrynorman.com', name: 'HN Agent', vipTier: 'GOLD', dealsCount: 4, closestRing: 2, builderSideFlag: false },
    { email: 'agent@gmail.com', name: 'Gmail Agent', vipTier: 'PLATINUM', dealsCount: 8, closestRing: 1, builderSideFlag: false },
  ];

  const eligible = selectEligibleVipAgents({
    agents,
    nurtureLog: [],
    suppressedSet: new Set(),
    nowMs,
    bounceRate7d: 0.015,
  });

  assert.deepEqual(eligible.map((e) => e.agent.email), ['agent@gmail.com']);
});
