import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { withUtm, CAMPAIGN_SOURCES } from '../lib/campaign-links.mjs';
import {
  STAGE_CADENCE,
  GLOBAL_FOLLOWUP_DAILY_CAP,
  HOLIDAY_BLACKOUT_DATES,
  nextTouch,
  isSequenceStopped,
  computeNcBatchSize,
  countGlobalFollowUpsToday,
  readBounceMetrics7d
} from '../lib/nurture-sequences.mjs';
import {
  buildConstructionEmail,
  buildSTREmail,
  buildFollowUpEmail,
  routePermitLead
} from '../permit-email-templates.mjs';
import { buildWarrantyEmailHtml } from '../autonomous-warranty-email-engine.mjs';

const DAY_MS = 86400000;

function stripHtml(html) {
  return String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

test('withUtm preserves existing params, avoids duplicate UTM keys, and supports relative URLs', () => {
  assert.ok(CAMPAIGN_SOURCES.has('permit'));
  assert.ok(CAMPAIGN_SOURCES.has('newconstruction'));
  assert.ok(CAMPAIGN_SOURCES.has('warranty'));
  assert.ok(CAMPAIGN_SOURCES.has('vip'));
  assert.ok(CAMPAIGN_SOURCES.has('postcard'));
  assert.ok(CAMPAIGN_SOURCES.has('county'));

  const once = withUtm('https://www.fhinspectionsatl.com/quote?service=pre-drywall&zip=30058', {
    source: 'permit',
    medium: 'email',
    campaign: 'pre_drywall-t2',
    content: 'quote'
  });
  const u = new URL(once);
  assert.equal(u.searchParams.get('service'), 'pre-drywall');
  assert.equal(u.searchParams.get('zip'), '30058');
  assert.equal(u.searchParams.get('utm_source'), 'permit');
  assert.equal(u.searchParams.get('utm_medium'), 'email');
  assert.equal(u.searchParams.get('utm_campaign'), 'pre_drywall-t2');
  assert.equal(u.searchParams.get('utm_content'), 'quote');

  // Re-applying must never duplicate UTM parameters
  const twice = withUtm(once, { source: 'vip', medium: 'email', campaign: 'vip_agent-t3' });
  const u2 = new URL(twice);
  assert.deepEqual(u2.searchParams.getAll('utm_source'), ['vip']);
  assert.deepEqual(u2.searchParams.getAll('utm_campaign'), ['vip_agent-t3']);
  assert.equal(u2.searchParams.get('zip'), '30058');

  // Relative URL support
  const rel = withUtm('/quote?sub=oak-estates', { source: 'postcard', medium: 'qr', campaign: 'ring1' });
  assert.equal(rel, '/quote?sub=oak-estates&utm_source=postcard&utm_medium=qr&utm_campaign=ring1');
});

test('STAGE_CADENCE matches contract and nextTouch enforces timing, max 3 touches, 45d cap, and warranty day 350 stop', () => {
  assert.deepEqual(STAGE_CADENCE, {
    PRE_DRYWALL: [0, 4, 10],
    FINAL_NEW_CONSTRUCTION: [0, 5, 14],
    ELEVEN_MONTH_WARRANTY: [0, 7, 21],
    VIP_AGENT: [0, 6, 16]
  });
  assert.equal(GLOBAL_FOLLOWUP_DAILY_CAP, 20);
  assert.ok(HOLIDAY_BLACKOUT_DATES.has('2026-12-25'));
  assert.ok(HOLIDAY_BLACKOUT_DATES.has('2027-01-01'));

  const t1Ms = Date.parse('2026-12-01T15:00:00.000Z');
  const lead = { recordId: 'DKB-1', ownerEmail: 'buyer@example.com' };
  const h1 = [{ recordId: 'DKB-1', recipientEmail: 'buyer@example.com', touch: 1, dispatchedAt: new Date(t1Ms).toISOString() }];

  // Too early for PRE_DRYWALL touch 2 (day 3 < day 4)
  assert.equal(nextTouch(lead, h1, t1Ms + 3 * DAY_MS, { stage: 'PRE_DRYWALL' }), null);

  // Day 4 -> touch 2 due
  const plan2 = nextTouch(lead, h1, t1Ms + 4 * DAY_MS, { stage: 'PRE_DRYWALL' });
  assert.deepEqual(plan2, {
    touch: 2,
    dueAtMs: t1Ms + 4 * DAY_MS,
    templateKey: 'pre_drywall_t2'
  });

  // After touch 2, wait until day 10 for touch 3
  const h2 = [...h1, { recordId: 'DKB-1', recipientEmail: 'buyer@example.com', touch: 2, dispatchedAt: new Date(t1Ms + 4 * DAY_MS).toISOString() }];
  assert.equal(nextTouch(lead, h2, t1Ms + 9 * DAY_MS, { stage: 'PRE_DRYWALL' }), null);
  const plan3 = nextTouch(lead, h2, t1Ms + 10 * DAY_MS, { stage: 'PRE_DRYWALL' });
  assert.equal(plan3.touch, 3);
  assert.equal(plan3.templateKey, 'pre_drywall_t3');

  // After touch 3 -> never schedules touch 4
  const h3 = [...h2, { recordId: 'DKB-1', recipientEmail: 'buyer@example.com', touch: 3, dispatchedAt: new Date(t1Ms + 10 * DAY_MS).toISOString() }];
  assert.equal(nextTouch(lead, h3, t1Ms + 20 * DAY_MS, { stage: 'PRE_DRYWALL' }), null);

  // Touch 1 older than 45 days -> suppressed so old Nov sends do not flood
  assert.equal(nextTouch(lead, h1, t1Ms + 46 * DAY_MS, { stage: 'FINAL_NEW_CONSTRUCTION' }), null);

  // ELEVEN_MONTH_WARRANTY stops at warrantyDay >= 350
  assert.equal(nextTouch(lead, h1, t1Ms + 7 * DAY_MS, { stage: 'ELEVEN_MONTH_WARRANTY', warrantyDay: 350 }), null);
  assert.equal(nextTouch(lead, h1, t1Ms + 7 * DAY_MS, { stage: 'ELEVEN_MONTH_WARRANTY', warrantyDay: 360 }), null);
  assert.equal(nextTouch(lead, h1, t1Ms + 7 * DAY_MS, { stage: 'ELEVEN_MONTH_WARRANTY', warrantyDay: 349 })?.touch, 2);

  // VIP_AGENT cadence [0, 6, 16]
  assert.equal(nextTouch(lead, h1, t1Ms + 5 * DAY_MS, { stage: 'VIP_AGENT' }), null);
  assert.equal(nextTouch(lead, h1, t1Ms + 6 * DAY_MS, { stage: 'VIP_AGENT' })?.touch, 2);
});

test('isSequenceStopped halts on replies, unsubscribes, hard bounces, and bookings', () => {
  const signals = {
    replies: new Set(['replied@example.com']),
    unsubscribes: ['unsub@example.com'],
    bounces: new Set(['bounced@example.com']),
    bookings: new Set(['booked@example.com'])
  };
  assert.equal(isSequenceStopped('REPLIED@example.com', signals), true);
  assert.equal(isSequenceStopped('unsub@example.com', signals), true);
  assert.equal(isSequenceStopped('bounced@example.com', signals), true);
  assert.equal(isSequenceStopped('booked@example.com', signals), true);
  assert.equal(isSequenceStopped('fresh@example.com', signals), false);
  assert.equal(isSequenceStopped('', signals), true);

  const t1Ms = Date.parse('2026-12-01T15:00:00.000Z');
  const h1 = [{ recordId: 'X-1', recipient: 'booked@example.com', sentAt: new Date(t1Ms).toISOString() }];
  assert.equal(nextTouch({ recordId: 'X-1', ownerEmail: 'booked@example.com' }, h1, t1Ms + 10 * DAY_MS, { stage: 'PRE_DRYWALL', stopSignals: signals }), null);
});

test('computeNcBatchSize gates 15 strictly on 7d bounce < 2% for 7 consecutive clean days', () => {
  assert.equal(computeNcBatchSize({ bounceRate7d: 0.015, cleanDays: 7 }), 15);
  assert.equal(computeNcBatchSize({ bounceRate7d: 0.019, cleanDays: 8 }), 15);
  assert.equal(computeNcBatchSize({ bounceRate7d: 0.02, cleanDays: 7 }), 5);
  assert.equal(computeNcBatchSize({ bounceRate7d: 0.01, cleanDays: 6 }), 5);
  assert.equal(computeNcBatchSize({ bounceRate7d: 0.06, cleanDays: 0 }), 5);
  assert.equal(computeNcBatchSize({ bounceRate7d: null, cleanDays: 0 }), 5);
  assert.equal(computeNcBatchSize({}), 5);
});

test('countGlobalFollowUpsToday counts only touch >= 2 rows on matching ET date across engines', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fhi-fu-count-'));
  try {
    fs.mkdirSync(path.join(tmp, 'data', 'private'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'data', 'permit-outreach-log.json'), JSON.stringify([
      { touch: 1, dispatchedAt: '2026-12-22T15:00:00.000Z' },
      { touch: 2, dispatchedAt: '2026-12-22T16:00:00.000Z' },
      { touch: 3, dispatchedAt: '2026-12-21T16:00:00.000Z' }
    ]));
    fs.writeFileSync(path.join(tmp, 'data', 'new-construction-outreach-log.json'), JSON.stringify([
      { touch: 2, sentAt: '2026-12-22T17:00:00.000Z' }
    ]));
    fs.writeFileSync(path.join(tmp, 'data', 'warranty-outreach-log.json'), JSON.stringify([
      { touch: 3, timestamp: '2026-12-22T18:00:00.000Z' }
    ]));
    fs.writeFileSync(path.join(tmp, 'data', 'private', 'vip-nurture-log.json'), JSON.stringify([
      { touch: 2, sentAt: '2026-12-22T19:00:00.000Z' }
    ]));
    assert.equal(countGlobalFollowUpsToday({ rootDir: tmp, easternDateStr: '2026-12-22' }), 4);
    assert.equal(countGlobalFollowUpsToday({ rootDir: tmp, easternDateStr: '2026-12-21' }), 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('buildFollowUpEmail & touch-1 builders enforce canonical facts, Tri-Logo header, UTM tags, and zero asterisks/banned terms', () => {
  const lead = {
    recordId: 'DKB-900',
    ownerName: 'Jordan Ellis',
    address: '2140 Pine Hollow Dr, Lithonia, GA 30058',
    jurisdiction: 'DeKalb County',
    permitType: 'New Construction'
  };

  const t1 = buildConstructionEmail(lead, { utmSource: 'newconstruction', stage: 'PRE_DRYWALL', touch: 1 });
  assert.ok(t1.trackedDossierUrl.includes('utm_source=newconstruction'));
  assert.ok(t1.trackedDossierUrl.includes('utm_campaign=pre_drywall-t1'));
  assert.ok(t1.quoteUrl.includes('utm_source=newconstruction'));

  const strT1 = buildSTREmail({ ...lead, recordId: 'STR-1', jurisdiction: 'City of Atlanta (Short-Term Rental)' });
  assert.ok(strT1.trackedDossierUrl.includes('utm_source=permit'));

  const routed = routePermitLead(lead, { utmSource: 'permit', stage: 'PRE_DRYWALL', touch: 1 });
  assert.ok(routed.trackedDossierUrl.includes('utm_source=permit'));

  const warrantyT1 = buildWarrantyEmailHtml({ ...lead, id: 'W-1', city: 'Lithonia', isBuyerAgent: true });
  assert.ok(warrantyT1.html.includes('utm_source=warranty'));
  assert.ok(warrantyT1.html.includes('utm_campaign=eleven_month_warranty-t1'));

  const bannedRx = /\b(?:best|premier|unmatched|unrivaled|world-class|white-glove|alarmist|non-alarmist|homegauge|rsmeans|flir|f404|f201)\b/i;

  for (const [touch, stage, source] of [
    [2, 'PRE_DRYWALL', 'permit'],
    [3, 'PRE_DRYWALL', 'permit'],
    [2, 'FINAL_NEW_CONSTRUCTION', 'newconstruction'],
    [3, 'ELEVEN_MONTH_WARRANTY', 'warranty'],
    [3, 'VIP_AGENT', 'vip']
  ]) {
    const built = buildFollowUpEmail(lead, { touch, stage, utmSource: source });
    assert.ok(built.html.includes('#ffffff'), `${stage} t${touch} white masthead`);
    assert.ok(built.html.includes('Logopng.png') && built.html.includes('cmi_logo.png') && built.html.includes('cpi_logo.png'));
    assert.ok(built.html.includes('$35,000'), `${stage} t${touch} $35,000`);
    assert.ok(built.html.includes('4.8'), `${stage} t${touch} 4.8`);
    assert.ok(built.html.includes('1816 S Deshon Rd'), `${stage} t${touch} postal`);
    assert.match(built.html, /unsubscribe/i);
    assert.ok(built.quoteUrl.includes(`utm_source=${source}`));
    assert.ok(built.quoteUrl.includes(`utm_campaign=${stage.toLowerCase()}-t${touch}`));
    assert.equal(stripHtml(built.html).includes('*'), false, `${stage} t${touch} zero asterisks`);
    assert.equal(bannedRx.test(built.bodyText), false, `${stage} t${touch} zero banned terms`);
    assert.equal(built.bodyText.includes('$100,000'), false);
    assert.equal(built.bodyText.includes('5.0'), false);
  }
});

test('readBounceMetrics7d excludes HIGH_BOUNCE_DOMAINS from filtered rate while reporting raw rate', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fhi-bounce-metrics-'));
  const dbPath = path.join(tmp, 'governor.sqlite');
  const nowMs = Date.parse('2026-12-25T16:00:00.000Z');
  try {
    const db = new DatabaseSync(dbPath);
    db.exec(`
      CREATE TABLE dispatches (dispatch_id TEXT PRIMARY KEY, ts_ms INTEGER NOT NULL, to_email TEXT NOT NULL);
      CREATE TABLE bounce_events (message_id TEXT PRIMARY KEY, ts_ms INTEGER NOT NULL, recipient TEXT);
    `);
    const insD = db.prepare('INSERT INTO dispatches (dispatch_id, ts_ms, to_email) VALUES (?, ?, ?)');
    const insB = db.prepare('INSERT INTO bounce_events (message_id, ts_ms, recipient) VALUES (?, ?, ?)');

    // 7 consecutive clean days of safe dispatches (10/day = 70 total, 0 safe bounces)
    // plus 30 high-bounce domain dispatches with 9 bounces (raw = 9/100 = 9%, filtered = 0/70 = 0%)
    let seq = 0;
    for (let day = 0; day < 7; day++) {
      const ts = nowMs - day * DAY_MS;
      for (let i = 0; i < 10; i++) {
        insD.run(`safe-${++seq}`, ts, `agent${seq}@exprealty.com`);
      }
    }
    for (let i = 0; i < 30; i++) {
      const dom = i % 2 === 0 ? 'kw.com' : 'harrynorman.com';
      insD.run(`hb-${i}`, nowMs, `old${i}@${dom}`);
      if (i < 9) {
        insB.run(`b-${i}`, nowMs, `old${i}@${dom}`);
      }
    }
    db.close();

    const m = await readBounceMetrics7d(dbPath, nowMs);
    assert.equal(m.available, true);
    assert.equal(m.rawDispatches7d, 100);
    assert.equal(m.rawBounces7d, 9);
    assert.equal(m.rawBounceRate7d, 0.09);
    assert.equal(m.dispatches7d, 70);
    assert.equal(m.bounces7d, 0);
    assert.equal(m.filteredBounceRate7d, 0);
    assert.equal(m.bounceRate7d, 0);
    assert.equal(m.excludedDispatches7d, 30);
    assert.equal(m.excludedBounces7d, 9);
    assert.equal(m.cleanDays, 7);
    assert.equal(computeNcBatchSize(m), 15);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
