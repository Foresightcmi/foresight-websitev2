import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  LITHONIA_ORIGIN,
  MAX_RADIUS_MILES,
  haversineMiles,
  normalizeStreetKey,
  scoreLithoniaRing
} from '../lib/lithonia-radius-scoring.mjs';
import {
  computeRollingWarrantyWindow,
  computeTiming
} from '../harvest-11month-builder-warranty.mjs';
import {
  buildWarrantyEmailHtml,
  classifyWarrantyChannel
} from '../autonomous-warranty-email-engine.mjs';
import { aggregateVipNewBuildAgents } from '../build-new-build-vip-agents.mjs';
import {
  parseCsvText,
  classifyGoraStage,
  importGoraDirectory
} from '../import-gora-county-csvs.mjs';
import { buildSubdivisionMailBatches } from '../export-subdivision-mail-batches.mjs';

function stripHtmlAndStyles(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------------------------------------------------------------------------
// 1. Lithonia radius scoring & street key normalization
// ---------------------------------------------------------------------------
test('lithonia-radius-scoring classifies Rings 1-3 and rejects out-of-radius cities', () => {
  assert.deepEqual(LITHONIA_ORIGIN, { lat: 33.7258, lng: -84.0955 });
  assert.equal(MAX_RADIUS_MILES, 50);
  assert.equal(haversineMiles(33.7258, -84.0955, 33.7258, -84.0955), 0);

  for (const city of ['Lithonia', 'Stonecrest', 'Conyers', 'Snellville', 'McDonough', 'Lawrenceville', 'Atlanta']) {
    const res = scoreLithoniaRing({ city });
    assert.equal(res.inRadius, true, `${city} should be inRadius`);
    assert.equal(res.ring, 1, `${city} (${res.distanceMiles} mi) should be Ring 1 (<=20 mi straight-line)`);
    assert.ok(res.distanceMiles !== null && res.distanceMiles <= 20, `${city} distance <= 20`);
    assert.equal(res.priorityScore, 40, `${city} base priorityScore should be 40`);
  }

  for (const city of ['Alpharetta', 'Marietta', 'Cumming']) {
    const res = scoreLithoniaRing({ city });
    assert.equal(res.inRadius, true, `${city} should be inRadius`);
    assert.equal(res.ring, 2, `${city} (${res.distanceMiles} mi) should be Ring 2 (20-35 mi straight-line)`);
    assert.ok(res.distanceMiles > 20 && res.distanceMiles <= 35, `${city} distance 20-35`);
    assert.equal(res.priorityScore, 25, `${city} base priorityScore should be 25`);
  }

  for (const city of ['Canton']) {
    const res = scoreLithoniaRing({ city });
    assert.equal(res.inRadius, true, `${city} should be inRadius`);
    assert.equal(res.ring, 3, `${city} (${res.distanceMiles} mi) should be Ring 3 (35-50 mi straight-line)`);
    assert.ok(res.distanceMiles > 35 && res.distanceMiles <= 50, `${city} distance 35-50`);
    assert.equal(res.priorityScore, 10, `${city} base priorityScore should be 10`);
  }

  for (const city of ['Savannah', 'Macon']) {
    const res = scoreLithoniaRing({
      city,
      jobValue: 950000,
      hasEmail: true,
      hasPhone: true,
      hasMailingAddress: true
    });
    assert.equal(res.inRadius, false, `${city} should be out-of-radius`);
    assert.equal(res.ring, null, `${city} ring should be null`);
    assert.equal(res.priorityScore, 0, `${city} priorityScore must be 0 even with contactability`);
    assert.ok(res.distanceMiles > 50, `${city} distance > 50`);
  }
});

test('lithonia-radius-scoring applies Ring 3 >= $500k bonus, contactability bonuses, and normalizeStreetKey', () => {
  const ring3Low = scoreLithoniaRing({ city: 'Canton', jobValue: 399000 });
  const ring3High = scoreLithoniaRing({ city: 'Canton', jobValue: 500000 });
  assert.equal(ring3Low.ring, 3);
  assert.equal(ring3Low.priorityScore, 10);
  assert.equal(ring3High.priorityScore, 20);

  const ring1Contactable = scoreLithoniaRing({
    city: 'Lithonia',
    hasEmail: true,
    hasPhone: true,
    hasMailingAddress: true
  });
  // Ring 1 base (40) + email (30) + phone (15) + mailing (10) = 95
  assert.equal(ring1Contactable.priorityScore, 95);

  const ring2Partial = scoreLithoniaRing({
    city: 'Alpharetta',
    hasEmail: false,
    hasPhone: true,
    hasMailingAddress: true
  });
  // Ring 2 base (25) + phone (15) + mailing (10) = 50
  assert.equal(ring2Partial.priorityScore, 50);

  assert.equal(normalizeStreetKey('1816 S. Deshon Rd, Lithonia, GA 30058'), '1816 s deshon');
  assert.equal(normalizeStreetKey('450 Peachtree Parkway, Suite 2, Cumming, GA 30041'), '450 peachtree');
  assert.equal(normalizeStreetKey('1200 Maple Creek Boulevard, Conyers, GA 30012'), '1200 maple creek');
  assert.equal(normalizeStreetKey('77 Oak Ridge Court, Snellville, GA 30078'), '77 oak ridge');
});

// ---------------------------------------------------------------------------
// 2. Rolling 11-month builder warranty window & relative timing
// ---------------------------------------------------------------------------
test('harvest-11month-builder-warranty rolls window dynamically for arbitrary dates', () => {
  const win1 = computeRollingWarrantyWindow(Date.parse('2026-12-24T12:00:00Z'));
  const win2 = computeRollingWarrantyWindow(Date.parse('2027-04-15T12:00:00Z'));

  assert.equal(win1.retrievedOn, '2026-12-24');
  assert.equal(win2.retrievedOn, '2027-04-15');
  assert.notEqual(win1.gisStartIso, win2.gisStartIso);
  assert.notEqual(win1.gisEndIso, win2.gisEndIso);

  for (const win of [win1, win2]) {
    assert.ok(win.refDate instanceof Date);
    assert.ok(win.gisStartDate instanceof Date);
    assert.ok(win.gisEndDate instanceof Date);
    const startDeltaDays = Math.round((win.refDate.getTime() - win.gisStartMs) / 86400000);
    const endDeltaDays = Math.round((win.refDate.getTime() - win.gisEndMs) / 86400000);
    assert.equal(startDeltaDays, 400);
    assert.equal(endDeltaDays, 180);
    assert.ok(win.gisStartIso < win.gisEndIso);
    assert.ok(win.gisEndIso < win.retrievedOn);
  }
});

test('computeTiming assigns urgent vs upcoming cohorts relative to passed refDate', () => {
  const refA = new Date('2026-12-24T12:00:00Z');
  const urgentCloseA = computeTiming('2026-01-25', false, refA); // ~11 months prior
  const upcomingCloseA = computeTiming('2026-05-10', false, refA); // ~7.5 months prior

  assert.ok(urgentCloseA, 'urgent closing should return timing');
  assert.equal(urgentCloseA.cohort, 'URGENT_10_TO_12_MONTHS');

  assert.ok(upcomingCloseA, 'upcoming closing should return timing');
  assert.equal(upcomingCloseA.cohort, 'UPCOMING_6_TO_9_MONTHS');

  // Advance refDate by 112 days: the 2026-05-10 closing becomes ~11.1 months old (urgent)
  const refB = new Date('2027-04-15T12:00:00Z');
  const flipped = computeTiming('2026-05-10', false, refB);
  assert.ok(flipped, 'same closing evaluated at later refDate should still be valid');
  assert.equal(flipped.cohort, 'URGENT_10_TO_12_MONTHS');
  assert.ok(flipped.monthsElapsed > upcomingCloseA.monthsElapsed);
});

// ---------------------------------------------------------------------------
// 3. Autonomous warranty email HTML & channel routing
// ---------------------------------------------------------------------------
test('buildWarrantyEmailHtml renders compliant Tri-Logo header, canonical facts, and zero forbidden text', () => {
  const built = buildWarrantyEmailHtml({
    address: '2140 Pine Hollow Dr, Lithonia, GA 30058',
    city: 'Lithonia',
    county: 'DeKalb',
    ownerName: 'Jordan Ellis',
    warrantyExpirationDate: '2027-01-30',
    daysUntilWarrantyExpiry: 37,
    cohort: 'URGENT_10_TO_12_MONTHS',
    isWarmClient: true
  });

  assert.ok(built && typeof built.subject === 'string' && built.subject.length > 0);
  assert.ok(typeof built.html === 'string' && built.html.length > 200);

  const html = built.html;
  assert.match(html, /#ffffff/i, 'Tri-Logo header must use pure #ffffff background');
  assert.ok(html.includes('Logopng.png'), 'must include Logopng.png');
  assert.ok(html.includes('cmi_logo.png'), 'must include cmi_logo.png');
  assert.ok(html.includes('cpi_logo.png'), 'must include cpi_logo.png');
  assert.ok(html.includes('$35,000'), 'must state $35,000 combined protection');
  assert.ok(html.includes('4.8'), 'must state 4.8 Google rating');
  assert.ok(html.includes('From $345'), 'must state From $345');
  assert.ok(html.includes('1816 S Deshon Rd'), 'must include physical postal address');
  assert.match(html, /unsubscribe/i, 'must include unsubscribe link/instruction');

  assert.equal(html.includes('$100,000'), false, 'must NOT contain stale $100,000 claim');
  assert.equal(html.includes('5.0★'), false, 'must NOT contain stale 5.0★ claim');

  const visibleText = stripHtmlAndStyles(html);
  assert.equal(visibleText.includes('*'), false, 'must contain zero visible asterisks');
});

test('classifyWarrantyChannel routes cold homeowners to mail queue by default and permits warm/agent email', () => {
  const coldHomeowner = { address: '100 Main St, Conyers, GA 30012', ownerEmail: 'homeowner@example.com' };
  const warmClient = { address: '101 Main St, Conyers, GA 30012', ownerEmail: 'past@example.com', isWarmClient: true };
  const buyerAgent = { address: '102 Main St, Conyers, GA 30012', buyerAgentEmail: 'agent@example.com', isBuyerAgent: true };

  const coldDefault = classifyWarrantyChannel(coldHomeowner);
  assert.notEqual(coldDefault, 'email', 'cold homeowner must NOT default to email');
  assert.match(String(coldDefault), /mail/i, 'cold homeowner should route to mail queue');

  const coldOverride = classifyWarrantyChannel(coldHomeowner, { allowConsumerColdEmail: true });
  assert.equal(coldOverride, 'email', 'allowConsumerColdEmail override should permit email');

  assert.equal(classifyWarrantyChannel(warmClient), 'email');
  assert.equal(classifyWarrantyChannel(buyerAgent), 'email');
});

// ---------------------------------------------------------------------------
// 4. Repeat new-build VIP buyer's agent aggregation
// ---------------------------------------------------------------------------
test('aggregateVipNewBuildAgents ranks by dealsCount DESC then closestRing ASC, strips suppressed/builders, assigns tiers', () => {
  const records = [
    // Platinum agent (5 deals, Ring 2: Alpharetta ~26.7 mi)
    ...Array.from({ length: 5 }, (_, i) => ({
      buyerAgentEmail: 'platinum@boutiquerealty.com',
      buyerAgentName: 'Pat Platinum',
      buyerAgentPhone: '404-555-0101',
      buyerAgentOffice: 'Boutique Realty',
      city: 'Alpharetta',
      county: 'Fulton',
      price: 500000 + i * 10000,
      cohort: 'URGENT_10_TO_12_MONTHS'
    })),
    // Gold agent (3 deals, Ring 3: Canton ~41.9 mi)
    ...Array.from({ length: 3 }, () => ({
      buyerAgentEmail: 'gold@northmetro.com',
      buyerAgentName: 'Gabe Gold',
      city: 'Canton',
      county: 'Cherokee',
      price: 650000
    })),
    // Silver agent A (2 deals, Ring 1: Conyers) -> must rank ahead of Silver B
    ...Array.from({ length: 2 }, () => ({
      buyerAgentEmail: 'silver-r1@eastside.com',
      buyerAgentName: 'Sam RingOne',
      city: 'Conyers',
      county: 'Rockdale',
      price: 400000
    })),
    // Silver agent B (2 deals, Ring 2: Marietta ~30.4 mi)
    ...Array.from({ length: 2 }, () => ({
      buyerAgentEmail: 'silver-r2@midmetro.com',
      buyerAgentName: 'Sue RingTwo',
      city: 'Marietta',
      county: 'Cobb',
      price: 900000
    })),
    // Single agent (1 deal, Ring 1)
    {
      buyerAgentEmail: 'single@soloagent.com',
      buyerAgentName: 'Solo Agent',
      city: 'Stonecrest',
      county: 'DeKalb',
      price: 380000
    },
    // Suppressed email (should be stripped)
    {
      buyerAgentEmail: 'blocked@optout.com',
      buyerAgentName: 'Blocked Person',
      city: 'Lithonia',
      county: 'DeKalb',
      price: 420000
    },
    // Builder / excluded brokerage domains (should be stripped)
    {
      buyerAgentEmail: 'sales@drhorton.com',
      buyerAgentName: 'DR Horton Sales',
      city: 'McDonough',
      county: 'Henry',
      price: 390000
    },
    {
      buyerAgentEmail: 'agent@ansleyre.com',
      buyerAgentName: 'Ansley Agent',
      city: 'Atlanta',
      county: 'Fulton',
      price: 1200000
    }
  ];

  const suppressed = new Set(['blocked@optout.com']);
  const agents = aggregateVipNewBuildAgents(records, suppressed);

  assert.equal(agents.length, 5, 'suppressed and builder/excluded domains must be stripped');
  assert.deepEqual(
    agents.map((a) => a.email),
    [
      'platinum@boutiquerealty.com',
      'gold@northmetro.com',
      'silver-r1@eastside.com',
      'silver-r2@midmetro.com',
      'single@soloagent.com'
    ]
  );
  assert.equal(agents[0].vipTier, 'PLATINUM');
  assert.equal(agents[0].dealsCount, 5);
  assert.equal(agents[0].closestRing, 2);

  assert.equal(agents[1].vipTier, 'GOLD');
  assert.equal(agents[1].dealsCount, 3);
  assert.equal(agents[1].closestRing, 3);

  assert.equal(agents[2].vipTier, 'SILVER');
  assert.equal(agents[2].closestRing, 1);

  assert.equal(agents[3].vipTier, 'SILVER');
  assert.equal(agents[3].closestRing, 2);

  assert.equal(agents[4].vipTier, 'SINGLE');
  assert.equal(agents[4].dealsCount, 1);
});

// ---------------------------------------------------------------------------
// 5. GORA county CSV importer
// ---------------------------------------------------------------------------
test('import-gora-county-csvs parses RFC-4180 CSV, classifies stages, and scores Lithonia rings', () => {
  const parsed = parseCsvText('name,note\r\n"Doe, Jane","Said ""hello"""\r\n');
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].name, 'Doe, Jane');
  assert.equal(parsed[0].note, 'Said "hello"');

  const nowMs = Date.parse('2026-12-24T12:00:00Z');
  const daysAgoIso = (days) => new Date(nowMs - days * 86400000).toISOString().slice(0, 10);

  assert.equal(classifyGoraStage({ issue_date: daysAgoIso(20), co_date: '' }, nowMs), 'PRE_DRYWALL');
  assert.equal(classifyGoraStage({ issue_date: daysAgoIso(150), co_date: '' }, nowMs), 'FINAL_NEW_CONSTRUCTION');
  assert.equal(classifyGoraStage({ issue_date: daysAgoIso(360), co_date: daysAgoIso(300) }, nowMs), 'ELEVEN_MONTH_WARRANTY');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'fhi-gora-fixture-'));
  try {
    const csv = [
      'permit_number,address,city,county,zip,subdivision,issue_date,co_date,owner_name,valuation,status',
      `GW-100,"410 Cedar Run Dr",Lawrenceville,Gwinnett,30043,"Cedar Run",${daysAgoIso(30)},,"Owner One",465000,"Framing"`,
      `HN-200,"820 South Park Ln",McDonough,Henry,30253,"South Park",${daysAgoIso(150)},,"Owner Two",410000,"Rough Complete"`,
      `RK-300,"1900 Salem Glen Way",Conyers,Rockdale,30013,"Salem Glen",${daysAgoIso(380)},${daysAgoIso(310)},"Owner Three",390000,"CO Issued"`
    ].join('\r\n');
    fs.writeFileSync(path.join(tmpDir, 'metro-gora-fixture.csv'), csv, 'utf8');

    const imported = importGoraDirectory(tmpDir, { nowMs, skipLocalMls: true });
    const rows = Array.isArray(imported) ? imported : imported.leads || imported.records || [];
    assert.equal(rows.length, 3, 'should import all 3 fixture county rows');

    const byId = new Map(rows.map((r) => [r.recordId || r.permitNumber, r]));
    const gw = byId.get('GW-100');
    const hn = byId.get('HN-200');
    const rk = byId.get('RK-300');

    assert.ok(gw && hn && rk, 'all 3 permit IDs should be present');
    assert.equal(gw.stage, 'PRE_DRYWALL');
    assert.equal(hn.stage, 'FINAL_NEW_CONSTRUCTION');
    assert.equal(rk.stage, 'ELEVEN_MONTH_WARRANTY');

    // Exact straight-line haversine distances from Lithonia HQ (33.7258, -84.0955):
    // Lawrenceville ~17.1 mi (Ring 1), McDonough ~19.5 mi (Ring 1), Conyers ~6.0 mi (Ring 1)
    assert.equal(gw.lithoniaRing ?? gw.ring, 1);
    assert.equal(hn.lithoniaRing ?? hn.ring, 1);
    assert.equal(rk.lithoniaRing ?? rk.ring, 1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// 6. Subdivision mail batch exporter
// ---------------------------------------------------------------------------
test('export-subdivision-mail-batches groups by subdivision+ZIP, builds QR URLs, and honors radius/value/suppression rules', () => {
  const records = [
    {
      address: '101 Meadow View Dr, Conyers, GA 30012',
      city: 'Conyers',
      county: 'Rockdale',
      zip: '30012',
      subdivision: 'Meadow View',
      ownerName: 'Alice Home',
      stage: 'ELEVEN_MONTH_WARRANTY',
      jobValue: 380000
    },
    {
      address: '103 Meadow View Dr, Conyers, GA 30012',
      city: 'Conyers',
      county: 'Rockdale',
      zip: '30012',
      subdivision: 'Meadow View',
      ownerName: 'Bob Home',
      stage: 'ELEVEN_MONTH_WARRANTY',
      jobValue: 390000
    },
    // Ring 2 pre-drywall (Alpharetta ~26.7 mi)
    {
      address: '215 Oak Estates Ln, Alpharetta, GA 30004',
      city: 'Alpharetta',
      county: 'Fulton',
      zip: '30004',
      subdivision: 'Oak Estates',
      ownerName: 'Cara Build',
      stage: 'PRE_DRYWALL',
      jobValue: 450000
    },
    // Ring 3 >= $500k (Canton ~41.9 mi -> MUST be included)
    {
      address: '500 Summit Ridge Ct, Canton, GA 30114',
      city: 'Canton',
      county: 'Cherokee',
      zip: '30114',
      subdivision: 'Summit Ridge',
      ownerName: 'Dan Luxury',
      stage: 'ELEVEN_MONTH_WARRANTY',
      jobValue: 650000
    },
    // Ring 3 < $500k (Canton ~41.9 mi -> MUST be excluded)
    {
      address: '502 Summit Ridge Ct, Canton, GA 30114',
      city: 'Canton',
      county: 'Cherokee',
      zip: '30114',
      subdivision: 'Summit Ridge',
      ownerName: 'Eve UnderCap',
      stage: 'ELEVEN_MONTH_WARRANTY',
      jobValue: 395000
    },
    // Out-of-radius > 50 mi (MUST be excluded)
    {
      address: '10 River St, Savannah, GA 31401',
      city: 'Savannah',
      county: 'Chatham',
      zip: '31401',
      subdivision: 'Historic District',
      ownerName: 'Frank Coastal',
      stage: 'ELEVEN_MONTH_WARRANTY',
      jobValue: 950000
    },
    // Suppressed email (MUST be excluded)
    {
      address: '105 Meadow View Dr, Conyers, GA 30012',
      city: 'Conyers',
      county: 'Rockdale',
      zip: '30012',
      subdivision: 'Meadow View',
      ownerName: 'Grace OptOut',
      ownerEmail: 'optout@example.com',
      stage: 'ELEVEN_MONTH_WARRANTY',
      jobValue: 390000
    }
  ];

  const suppressed = new Set(['optout@example.com']);
  const result = buildSubdivisionMailBatches(records, suppressed);
  const rows = result.rows || result.postcardRows || result.records || [];
  const cohorts = result.cohorts || result.summary || [];

  assert.equal(rows.length, 4, 'only 2 Ring 1 + 1 Ring 2 + 1 Ring 3 (>= $500k) rows should remain');

  const names = new Set(rows.map((r) => r.ownerName || r.owner_name));
  assert.equal(names.has('Alice Home'), true);
  assert.equal(names.has('Bob Home'), true);
  assert.equal(names.has('Cara Build'), true);
  assert.equal(names.has('Dan Luxury'), true);
  assert.equal(names.has('Eve UnderCap'), false, 'Ring 3 < $500k must be excluded');
  assert.equal(names.has('Frank Coastal'), false, 'out-of-radius > 50mi must be excluded');
  assert.equal(names.has('Grace OptOut'), false, 'suppressed lead must be excluded');

  // Check cohort grouping by subdivision + ZIP
  const meadowCohort = cohorts.find((c) => /meadow view/i.test(c.subdivision || '') && String(c.zip) === '30012');
  assert.ok(meadowCohort, 'Meadow View 30012 cohort must exist');
  assert.equal(meadowCohort.homesCount ?? meadowCohort.count ?? meadowCohort.leadCount ?? meadowCohort.leads, 2);

  // Validate QR URLs
  for (const row of rows) {
    const qrUrl = row.qrUrl || row.qr_url;
    assert.ok(qrUrl && /^https:\/\/www\.fhinspectionsatl\.com\/quote\?/.test(qrUrl), `valid QR URL expected, got: ${qrUrl}`);
    const parsedUrl = new URL(qrUrl);
    if (/pre_drywall/i.test(row.stage || '')) {
      assert.equal(parsedUrl.searchParams.get('service'), 'pre-drywall');
    } else {
      assert.equal(parsedUrl.searchParams.get('service'), '11-month-warranty');
    }
    assert.ok(parsedUrl.searchParams.get('sub'), 'QR URL must include sub slug');
    assert.ok(parsedUrl.searchParams.get('zip'), 'QR URL must include zip');
  }
});
