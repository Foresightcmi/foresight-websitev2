import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  selectRecipients, runMailer, idempotencyKey, buildQuoteUrl, isIndividualOwner, parseOwnerName,
  buildPostcardPayload, parseCsv, addressKey
} from '../postcard-mailer.mjs';
import { visibleCopyText } from '../lib/postcard-design.mjs';

const TODAY = '2026-12-25';
const HEADER = 'ring,distance_miles,stage,subdivision,county,city,zip,property_address,owner_name,mailing_address,qr_url,target_deadline';

function row(o = {}) {
  const r = {
    ring: '1', distance_miles: '1.1', stage: 'ELEVEN_MONTH_WARRANTY', subdivision: 'Champions Run', county: 'Dekalb',
    city: 'Lithonia', zip: '30058', property_address: '100 Main Street', owner_name: 'SMITH JOHN A',
    mailing_address: '', qr_url: '', target_deadline: '2027-02-10', ...o
  };
  return HEADER.split(',').map((k) => (/[",]/.test(r[k]) ? `"${String(r[k]).replace(/"/g, '""')}"` : r[k])).join(',');
}

function fixtureRows() {
  return [
    row({ property_address: '101 Oak Lane', owner_name: 'SMITH JOHN A', target_deadline: '2027-02-10' }), // ok (47d)
    row({ property_address: '102 Oak Lane', owner_name: 'DOE JANE & DOE RICK', target_deadline: '2027-01-20' }), // ok (26d)
    row({ property_address: '103 Oak Lane', owner_name: 'SUNNY616 LLC' }), // entity
    row({ property_address: '104 Oak Lane', owner_name: 'D R HORTON INC' }), // builder
    row({ property_address: '105 Oak Lane', owner_name: 'GREEN FAMILY TRUST' }), // trust
    row({ property_address: '106 Oak Lane', owner_name: 'BROWN ALAN', target_deadline: '2027-01-05' }), // 11d, too soon
    row({ property_address: '107 Oak Lane', owner_name: 'BROWN ALAN', target_deadline: '2027-04-30' }), // 126d, too far
    row({ property_address: '108 Oak Lane', owner_name: 'KING MARY', ring: '2', city: 'Monroe', zip: '30655' }), // ring 2
    row({ property_address: '109 Oak Lane', owner_name: 'LEE ANN', stage: 'PRE_DRYWALL' }), // stage
    row({ property_address: 'Oak Lane', owner_name: 'POE EDGAR' }), // no house number
    row({ property_address: '101 Oak Ln', owner_name: 'SMITH JOHN A' }), // duplicate address
    row({ property_address: '110 Oak Lane', owner_name: 'MAILED ALREADY' }), // in live log
    row({ property_address: '111 Oak Lane', owner_name: 'OPTED OUTPERSON' }), // suppressed by email
    row({ property_address: '112 Oak Lane', owner_name: '', target_deadline: '2027-02-01' }), // owner from deeds
    row({ property_address: '113 Oak Lane', owner_name: 'TESTED ONLY', target_deadline: '2027-02-02' }) // test-mode log only
  ];
}

const DEEDS = [
  { address: '111 Oak Lane', postalCode: '30058', ownerName: 'OPTED OUTPERSON', ownerEmail: 'optout@example.com', warrantyExpirationDate: '2027-02-05' },
  { address: '112 Oak Lane', postalCode: '30058', ownerName: 'WALKER TINA', warrantyExpirationDate: '2027-02-01' },
  { address: '101 Oak Lane', postalCode: '30058', ownerName: 'SMITH JOHN A', warrantyExpirationDate: '2027-02-12' }
];
const LOG = [
  { id: 'x', addressKey: addressKey('110 Oak Lane', '30058'), mode: 'live', sentAt: '2026-11-01T00:00:00Z' },
  { id: 'y', addressKey: addressKey('113 Oak Lane', '30058'), mode: 'test', sentAt: '2026-12-20T00:00:00Z' }
];

function select(extra = {}) {
  return selectRecipients({
    rows: parseCsv([HEADER, ...fixtureRows()].join('\n')), deeds: DEEDS, log: LOG,
    suppressed: ['optout@example.com'], today: TODAY, ...extra
  });
}

function tmpWorkspace() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'postcard-'));
  const paths = {
    csv: path.join(dir, 'drop.csv'), deeds: path.join(dir, 'deeds.json'), log: path.join(dir, 'log.json'),
    suppress: path.join(dir, 'unsub.json'), preview: path.join(dir, 'preview.csv'), proofs: path.join(dir, 'proofs.json'), envFile: null
  };
  fs.writeFileSync(paths.csv, [HEADER, ...fixtureRows()].join('\n'));
  fs.writeFileSync(paths.deeds, JSON.stringify(DEEDS));
  fs.writeFileSync(paths.log, JSON.stringify(LOG));
  fs.writeFileSync(paths.suppress, JSON.stringify(['optout@example.com']));
  return paths;
}

function mockFetch() {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init });
    const n = calls.length;
    return {
      ok: true, status: 200,
      json: async () => ({ id: `psc_${n}`, expected_delivery_date: '2027-01-02', url: `https://lob.example/psc_${n}.pdf`, thumbnails: [{ large: `https://lob.example/psc_${n}_large.png` }] })
    };
  };
  fn.calls = calls;
  return fn;
}
const quiet = { log: () => {} };

test('selection keeps only ring-1 individual owners in the 21-75 day window, deduped and unsuppressed', () => {
  const { eligible, skipped } = select();
  const streets = eligible.map((r) => r.street).sort();
  assert.deepEqual(streets, ['101 Oak Lane', '102 Oak Lane', '112 Oak Lane', '113 Oak Lane']);
  assert.equal(skipped.not_individual_owner, 3);
  assert.equal(skipped.deadline_window, 2);
  assert.equal(skipped.not_ring1, 1);
  assert.equal(skipped.stage, 1);
  assert.equal(skipped.incomplete_address, 1);
  assert.equal(skipped.duplicate_address, 1);
  assert.equal(skipped.already_mailed, 1);
  assert.equal(skipped.suppressed, 1);
  const walker = eligible.find((r) => r.street === '112 Oak Lane');
  assert.equal(walker.firstName, 'Tina');
  assert.equal(walker.fullName, 'Tina Walker');
  // deed date wins over CSV date
  assert.equal(eligible.find((r) => r.street === '101 Oak Lane').deadline, '2027-02-12');
  // soonest deadline first
  assert.equal(eligible[0].street, '102 Oak Lane');
});

test('caps: max per run and monthly cap (live entries this month count against it)', () => {
  assert.equal(select({ maxPerRun: 2 }).selected.length, 2);
  const log = [...LOG, { addressKey: 'a|1', mode: 'live', sentAt: '2026-12-02T00:00:00Z' }, { addressKey: 'b|1', mode: 'live', sentAt: '2026-12-03T00:00:00Z' }];
  const r = select({ log, monthlyCap: 3 });
  assert.equal(r.monthlyUsed, 2);
  assert.equal(r.selected.length, 1);
  assert.equal(select({ log, monthlyCap: 2 }).selected.length, 0);
});

test('owner screening', () => {
  assert.equal(isIndividualOwner('JONES BLAKE NATHANIEL'), true);
  assert.equal(isIndividualOwner('JMB ATLANTA'), false);
  assert.equal(isIndividualOwner('Breeze Bay Homeowner'), false);
  assert.equal(isIndividualOwner('PULTE HOME CO'), false);
  assert.equal(isIndividualOwner('LENNARGA'), false);
  assert.equal(parseOwnerName('PITTS DA NEIL A JR'), null);
  assert.deepEqual(parseOwnerName('DENU MATTHIAS T & VIVIANNE B'), { firstName: 'Matthias', fullName: 'Matthias Denu' });
});

test('dry run makes zero API calls and writes a preview CSV', async () => {
  const paths = tmpWorkspace();
  const f = mockFetch();
  const r = await runMailer({ mode: 'dry-run', env: { LOB_API_KEY_LIVE: 'live_x', POSTCARD_LIVE_APPROVED: 'yes' }, paths, fetchImpl: f, today: TODAY, logger: quiet });
  assert.equal(f.calls.length, 0);
  assert.equal(r.selected, 4);
  assert.equal(r.estCost, 3.64);
  const lines = fs.readFileSync(paths.preview, 'utf8').trim().split('\n');
  assert.equal(lines.length, 5);
  assert.deepEqual(JSON.parse(fs.readFileSync(paths.log, 'utf8')), LOG);
});

test('live refuses without both the live key and POSTCARD_LIVE_APPROVED=yes', async () => {
  const paths = tmpWorkspace();
  const f = mockFetch();
  const base = { mode: 'live', paths, fetchImpl: f, today: TODAY, logger: quiet };
  await assert.rejects(runMailer({ ...base, env: { POSTCARD_LIVE_APPROVED: 'yes' } }), /LOB_API_KEY_LIVE/);
  await assert.rejects(runMailer({ ...base, env: { LOB_API_KEY_LIVE: 'live_abc' } }), /POSTCARD_LIVE_APPROVED/);
  await assert.rejects(runMailer({ ...base, env: { LOB_API_KEY_LIVE: 'live_abc', POSTCARD_LIVE_APPROVED: 'true' } }), /POSTCARD_LIVE_APPROVED/);
  await assert.rejects(runMailer({ ...base, env: { LOB_API_KEY_LIVE: 'test_abc', POSTCARD_LIVE_APPROVED: 'yes' } }), /LOB_API_KEY_LIVE/);
  assert.equal(f.calls.length, 0);
});

test('live send: auth, idempotency header, payload, and log entries', async () => {
  const paths = tmpWorkspace();
  const f = mockFetch();
  const r = await runMailer({
    mode: 'live', env: { LOB_API_KEY_LIVE: 'live_abc', POSTCARD_LIVE_APPROVED: 'yes', POSTCARD_MAX_PER_RUN: '2' },
    paths, fetchImpl: f, today: TODAY, logger: quiet, now: () => new Date('2026-12-28T15:00:00Z')
  });
  assert.equal(f.calls.length, 2);
  assert.equal(r.sent.length, 2);
  const { url, init } = f.calls[0];
  assert.equal(url, 'https://api.lob.com/v1/postcards');
  assert.equal(init.headers.Authorization, `Basic ${Buffer.from('live_abc:').toString('base64')}`);
  const body = JSON.parse(init.body);
  assert.equal(init.headers['Idempotency-Key'], idempotencyKey(r.sent[0].addressKey, 'live'));
  assert.equal(body.size, '4x6');
  assert.equal(body.use_type, 'marketing');
  assert.equal(body.mail_type, 'usps_first_class');
  assert.equal(body.from.address_line1, '1816 S Deshon Rd');
  assert.equal(body.to.address_line1, '102 Oak Lane');
  assert.equal(body.to.name, 'Jane Doe');
  assert.deepEqual(body.merge_variables, { first_name: 'Jane', subdivision: 'Champions Run', deadline_month: 'January', short_url: 'fhinspectionsatl.com/quote' });
  assert.equal(body.qr_code.pages, 'back');
  assert.ok(body.qr_code.width >= 1);
  assert.match(body.qr_code.redirect_url, /utm_source=postcard/);
  const log = JSON.parse(fs.readFileSync(paths.log, 'utf8'));
  assert.equal(log.length, LOG.length + 2);
  const e = log[log.length - 1];
  for (const k of ['id', 'addressKey', 'lobId', 'expectedDeliveryDate', 'mode', 'costEstimate', 'sentAt']) assert.ok(k in e, k);
  assert.equal(e.mode, 'live');
  assert.equal(e.costEstimate, 0.909);
  assert.equal(e.lobId, 'psc_2');
  // mailed addresses drop out of the next run
  const again = await runMailer({ mode: 'dry-run', env: {}, paths, fetchImpl: f, today: TODAY, logger: quiet });
  assert.equal(again.selected, 2);
});

test('test mode sends 3 cards with the test key and saves proof URLs', async () => {
  const paths = tmpWorkspace();
  const f = mockFetch();
  await assert.rejects(runMailer({ mode: 'test', env: {}, paths, fetchImpl: f, today: TODAY, logger: quiet }), /LOB_API_KEY_TEST/);
  const r = await runMailer({ mode: 'test', env: { LOB_API_KEY_TEST: 'test_abc' }, paths, fetchImpl: f, today: TODAY, logger: quiet });
  assert.equal(f.calls.length, 3);
  assert.equal(r.sent.every((e) => e.mode === 'test' && e.costEstimate === 0), true);
  const proofs = JSON.parse(fs.readFileSync(paths.proofs, 'utf8')).proofs;
  assert.equal(proofs.length, 3);
  assert.match(proofs[0].thumbnails[0].large, /psc_1_large/);
});

test('idempotency key is stable per address and mode', () => {
  const k = addressKey('101 Oak Lane', '30058');
  assert.equal(idempotencyKey(k, 'live'), idempotencyKey(k, 'live'));
  assert.notEqual(idempotencyKey(k, 'live'), idempotencyKey(addressKey('102 Oak Lane', '30058'), 'live'));
  assert.notEqual(idempotencyKey(k, 'live'), idempotencyKey(k, 'test'));
  assert.equal(addressKey('101 Oak Ln', '30058'), k);
});

test('UTM link on the QR target', () => {
  const u = new URL(buildQuoteUrl({ subSlug: 'champions-run', zip: '30058' }));
  assert.equal(u.origin + u.pathname, 'https://www.fhinspectionsatl.com/quote');
  assert.equal(u.searchParams.get('service'), '11-month-warranty');
  assert.equal(u.searchParams.get('sub'), 'champions-run');
  assert.equal(u.searchParams.get('zip'), '30058');
  assert.equal(u.searchParams.get('utm_source'), 'postcard');
  assert.equal(u.searchParams.get('utm_medium'), 'qr');
  assert.equal(u.searchParams.get('utm_campaign'), 'eleven-month-test');
});

test('creative: no asterisks, required lines present, address block clear', () => {
  const text = visibleCopyText();
  assert.equal(text.includes('*'), false);
  for (const s of ['11-Month Builder Warranty Inspection From $345', 'Two Certified Master Inspectors', 'Independent inspector. Not affiliated with your builder.']) {
    assert.ok(text.includes(s), s);
  }
  const payload = buildPostcardPayload(select().eligible[0]);
  assert.ok(payload.back.includes('(678) 480-2110'));
  assert.ok(payload.front.includes('Logopng.png'));
  assert.ok(payload.front.length < 10000 && payload.back.length < 10000);
  // QR sits above the ink-free block (which starts 1.625in from the top)
  assert.ok(payload.qr_code.top + payload.qr_code.width < 1.625);
});
