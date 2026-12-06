import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCountyOutreachEmail } from '../lib/county-outreach-templates.mjs';

const SEGMENTS = {
  res_unincorporated_dekalb_lowflow: { priority: 1, realtor: true },
  res_dekalb_homeowner_projects: { priority: 1, realtor: false },
  res_cherokee_and_metro_homes: { priority: 1, realtor: true },
  res_county_realtor_lender_partner: { priority: 2, realtor: true },
  mf_multifamily_backfill: { priority: 3, realtor: false },
  comm_pca_backfill: { priority: 4, realtor: false }
};

const BANNED_WORDS = [
  'delve', 'tapestry', 'testament', 'pivotal', 'seamless', 'robust', 'leverage', 'unlock',
  'unleash', 'elevate', 'empower', 'game-changer', 'premier', 'best', 'unmatched', 'world-class',
  'unrivaled', 'second-to-none', 'white-glove', 'catch every issue', 'worry-free', '100% guaranteed'
];
const LEGACY_TERMS = ['FLIR', 'HomeGauge', 'GAR Form F404', 'F201', 'RSMeans', '1816 South Deshon Road'];

function sample(segment) {
  return {
    email: 'sample.person@example.com',
    first_name: 'Dana',
    segment,
    priority: SEGMENTS[segment].priority,
    city: 'Lithonia',
    address: '123 Sample Street',
    permit_type: 'Residential Alteration',
    company: 'Sample Realty Group',
    is_realtor: SEGMENTS[segment].realtor,
    source_url: 'https://example.com/source',
    retrieved_on: '2026-12-05'
  };
}

function allText(msg) {
  return `${msg.subject}\n${msg.text}\n${msg.html}`;
}

for (const segment of Object.keys(SEGMENTS)) {
  test(`template ${segment}: shape, Tri-Logo PNG header, footer`, () => {
    const msg = buildCountyOutreachEmail(sample(segment));
    assert.ok(msg.subject && msg.text && msg.html, 'subject, text, html all present');
    assert.match(msg.html, /border-bottom:3px solid #d4af37/);
    assert.match(msg.html, /background-color:#ffffff|background:#ffffff/i);
    assert.match(msg.html, /images\/Logopng\.png/);
    assert.match(msg.html, /<img[^>]*Logopng\.png[^>]*height="78"[^>]*filter:none;background:#FFFFFF;/i);
    assert.match(msg.html, /images\/cmi_logo\.png/);
    assert.match(msg.html, /images\/cpi_logo\.png/);
    assert.match(msg.html, /cmi_logo\.png[^>]*width="78"[^>]*height="78"/);
    assert.match(msg.html, /cpi_logo\.png[^>]*width="78"[^>]*height="78"/);
    assert.doesNotMatch(msg.html, /\.webp|\.svg/i);
    const footer = 'Serving Metro Atlanta | (678) 480-2110 | https://www.fhinspectionsatl.com | Reply stop anytime to opt out.';
    assert.ok(msg.text.includes(footer), 'text footer');
    assert.ok(msg.html.includes(footer), 'html footer');
  });

  test(`template ${segment}: zero asterisks, em-dashes, banned words, legacy terms`, () => {
    const msg = buildCountyOutreachEmail(sample(segment));
    const blob = allText(msg);
    assert.ok(!blob.includes('*'), 'no asterisk');
    assert.ok(!blob.includes('\u2014'), 'no em-dash');
    const lower = blob.toLowerCase();
    for (const w of BANNED_WORDS) {
      const re = new RegExp(`(^|[^a-z])${w.replace(/[-]/g, '\\-')}([^a-z]|$)`, 'i');
      assert.ok(!re.test(lower), `banned word present: ${w}`);
    }
    for (const t of LEGACY_TERMS) assert.ok(!blob.includes(t), `legacy term present: ${t}`);
  });

  test(`template ${segment}: leads with recipient property, sentence length, protection facts`, () => {
    const msg = buildCountyOutreachEmail(sample(segment));
    const firstBody = msg.text.split('\n').filter(Boolean)[1] || '';
    assert.doesNotMatch(firstBody, /^(we|foresight|our|i am|i'm)\b/i, 'must not lead with our company');
    const sentences = msg.text.split(/(?<=[.!?])\s+/).filter((s) => s.split(/\s+/).length > 1);
    for (const s of sentences) assert.ok(s.split(/\s+/).length <= 35, `sentence too long: ${s}`);
    assert.match(msg.text, /Two Certified Master Inspectors/i);
    assert.match(msg.text, /same-day interactive digital report/i);
    assert.match(msg.text, /\$35,000/);
    assert.match(msg.text, /\$10,000 Elite Master Warranty/);
    assert.match(msg.text, /\$25,000 InterNACHI Honor Guarantee/);
  });
}

const GREC_LINE = 'Verified Licensed Georgia Realtors only (active GREC License # required)';
const ALLOWED_DOLLARS = new Set(['0', '345', '295', '275', '400', '35,000', '10,000', '25,000', '25']);

for (const [segment, meta] of Object.entries(SEGMENTS)) {
  test(`template ${segment}: locked pricing only`, () => {
    const msg = buildCountyOutreachEmail(sample(segment));
    for (const m of allText(msg).matchAll(/\$(\d+(?:,\d{3})*)/g)) {
      assert.ok(ALLOWED_DOLLARS.has(m[1]), `unlocked price in copy: $${m[1]}`);
    }
    if (segment.startsWith('mf_') || segment.startsWith('comm_')) {
      assert.match(msg.text, /Call \(678\) 480-2110 for Quote/);
      assert.doesNotMatch(msg.text, /From \$\d/);
    } else {
      assert.match(msg.text, /From \$345/);
    }
    if (segment === 'res_unincorporated_dekalb_lowflow') {
      assert.match(msg.text, /Low-Flow[^.]*Call \(678\) 480-2110 for Quote/i);
    }
  });

  test(`template ${segment}: GREC courtesy discount scope`, () => {
    const msg = buildCountyOutreachEmail(sample(segment));
    if (meta.realtor) {
      assert.ok(msg.text.includes('-$25 courtesy discount'), 'realtor segment carries -$25');
      assert.ok(msg.text.includes(GREC_LINE), 'GREC qualifier present');
      assert.ok(msg.html.includes(GREC_LINE), 'GREC qualifier present in html');
    } else {
      assert.doesNotMatch(allText(msg), /discount|courtesy|GREC/i);
    }
  });
}

test('lender contact in realtor partner segment never receives the Realtor discount', () => {
  const item = { ...sample('res_county_realtor_lender_partner'), is_realtor: false, role: 'loan officer' };
  const msg = buildCountyOutreachEmail(item);
  assert.doesNotMatch(allText(msg), /discount|GREC/i);
  assert.match(msg.text, /From \$345/);
});

test('template names the recipient property or permit city first, falls back safely', () => {
  const msg = buildCountyOutreachEmail(sample('res_dekalb_homeowner_projects'));
  assert.ok(msg.text.includes('123 Sample Street'), 'address appears in text');
  const bare = buildCountyOutreachEmail({ email: 'a@example.com', segment: 'res_cherokee_and_metro_homes', priority: 1 });
  assert.match(bare.text, /^Hi there,/);
  assert.doesNotMatch(bare.text, /undefined|null/);
});

test('unknown segment throws instead of sending a generic email', () => {
  assert.throws(() => buildCountyOutreachEmail({ email: 'a@example.com', segment: 'nope' }), /segment/i);
});

test('SUPRA eKEY is mentioned in the Realtor and homebuyer facing segments', () => {
  for (const seg of ['res_unincorporated_dekalb_lowflow', 'res_cherokee_and_metro_homes', 'res_county_realtor_lender_partner']) {
    assert.match(buildCountyOutreachEmail(sample(seg)).text, /SUPRA eKEY/);
  }
});

// ---- Pulse runner: selection, priority order, cooldown, ceiling ----
const { selectBatch, computeCapacity, COOLDOWN_MS } = await import('../county-records-outreach-pulse.mjs');

function q(n, priority, segment, prefix) {
  return Array.from({ length: n }, (_, i) => ({
    email: `${prefix}${i + 1}@example.com`, first_name: 'Sample', segment, priority, city: 'Lithonia'
  }));
}
const NOW = Date.parse('2026-12-07T15:00:00Z');
const never = () => false;

test('priority order: P4 and P3 are shuffled to the front of the file but P1 then P2 still dispatch first', () => {
  const queue = [
    ...q(3, 4, 'comm_pca_backfill', 'p4-'), ...q(3, 3, 'mf_multifamily_backfill', 'p3-'),
    ...q(3, 2, 'res_county_realtor_lender_partner', 'p2-'), ...q(3, 1, 'res_dekalb_homeowner_projects', 'p1-')
  ];
  const { batch } = selectBatch({ queue, state: {}, recentTo: new Set(), isSuppressed: never, limit: 12, nowMs: NOW });
  assert.deepEqual(batch.map((b) => b.priority), [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4]);
});

test('queue order is preserved inside one priority tier', () => {
  const queue = [...q(2, 2, 'res_county_realtor_lender_partner', 'b-'), ...q(2, 1, 'res_cherokee_and_metro_homes', 'a-'),
    ...q(2, 1, 'res_dekalb_homeowner_projects', 'c-')];
  const { batch } = selectBatch({ queue, state: {}, recentTo: new Set(), isSuppressed: never, limit: 12, nowMs: NOW });
  assert.deepEqual(batch.map((b) => b.email), ['a-1@example.com', 'a-2@example.com', 'c-1@example.com', 'c-2@example.com', 'b-1@example.com', 'b-2@example.com']);
});

test('P3 and P4 are excluded entirely when P1 and P2 fill the batch', () => {
  const queue = [...q(5, 4, 'comm_pca_backfill', 'p4-'), ...q(5, 3, 'mf_multifamily_backfill', 'p3-'),
    ...q(8, 1, 'res_dekalb_homeowner_projects', 'p1-'), ...q(6, 2, 'res_county_realtor_lender_partner', 'p2-')];
  const { batch } = selectBatch({ queue, state: {}, recentTo: new Set(), isSuppressed: never, limit: 12, nowMs: NOW });
  assert.equal(batch.length, 12);
  assert.ok(batch.every((b) => b.priority <= 2), 'only residential leads in a full batch');
  assert.equal(batch.filter((b) => b.priority === 1).length, 8);
});

test('items without a priority sort last', () => {
  const queue = [{ email: 'x@example.com', segment: 'comm_pca_backfill' }, ...q(1, 4, 'comm_pca_backfill', 'p4-')];
  const { batch } = selectBatch({ queue, state: {}, recentTo: new Set(), isSuppressed: never, limit: 5, nowMs: NOW });
  assert.equal(batch[0].email, 'p4-1@example.com');
});

test('14-day cooldown: IMAP recentTo and state.lastSentByEmail both block a recipient', () => {
  const queue = q(4, 1, 'res_dekalb_homeowner_projects', 'p1-');
  const state = { lastSentByEmail: { 'p1-2@example.com': new Date(NOW - 3 * 86400000).toISOString() } };
  const recentTo = new Set(['p1-3@example.com']);
  const { batch, skipped } = selectBatch({ queue, state, recentTo, isSuppressed: never, limit: 12, nowMs: NOW });
  assert.deepEqual(batch.map((b) => b.email), ['p1-1@example.com', 'p1-4@example.com']);
  assert.equal(skipped.cooldown, 2);
  assert.equal(COOLDOWN_MS, 14 * 86400000);
});

test('cooldown expires after 14 days', () => {
  const state = { lastSentByEmail: { 'p1-1@example.com': new Date(NOW - 15 * 86400000).toISOString() } };
  const { batch } = selectBatch({ queue: q(1, 1, 'res_dekalb_homeowner_projects', 'p1-'), state, recentTo: new Set(), isSuppressed: never, limit: 5, nowMs: NOW });
  assert.equal(batch.length, 1);
});

test('suppression predicate and duplicate emails are excluded', () => {
  const queue = [...q(2, 1, 'res_dekalb_homeowner_projects', 'p1-'), { ...q(1, 1, 'res_dekalb_homeowner_projects', 'p1-')[0], email: 'P1-1@Example.com' }];
  const { batch, skipped } = selectBatch({ queue, state: {}, recentTo: new Set(), isSuppressed: (i) => i.email === 'p1-2@example.com', limit: 12, nowMs: NOW });
  assert.deepEqual(batch.map((b) => b.email), ['p1-1@example.com']);
  assert.equal(skipped.suppressed, 1);
  assert.equal(skipped.duplicate, 1);
});

test('batch never exceeds the limit', () => {
  const { batch } = selectBatch({ queue: q(30, 1, 'res_dekalb_homeowner_projects', 'p1-'), state: {}, recentTo: new Set(), isSuppressed: never, limit: 12, nowMs: NOW });
  assert.equal(batch.length, 12);
});

test('1700 shared ceiling: capacity clamps to governor and remaining daily headroom', () => {
  const open = { max24h: 1700, allowSend: true };
  assert.equal(computeCapacity({ sentTodayCount: 0, governor: open, limit: 12 }), 12);
  assert.equal(computeCapacity({ sentTodayCount: 1695, governor: open, limit: 12 }), 5);
  assert.equal(computeCapacity({ sentTodayCount: 1700, governor: open, limit: 12 }), 0);
  assert.equal(computeCapacity({ sentTodayCount: 1800, governor: open, limit: 12 }), 0);
  assert.equal(computeCapacity({ sentTodayCount: 10, governor: { max24h: 500, allowSend: true }, limit: 12 }), 12);
  assert.equal(computeCapacity({ sentTodayCount: 495, governor: { max24h: 500, allowSend: true }, limit: 12 }), 5);
  assert.equal(computeCapacity({ sentTodayCount: 0, governor: { max24h: 9999, allowSend: true }, limit: 5000 }), 1700);
  assert.equal(computeCapacity({ sentTodayCount: 0, governor: { max24h: 1700, allowSend: false }, limit: 12 }), 0);
});

// ---- Guard exclusions (real guard module, temp fixture root) ----
const fs = await import('node:fs');
const os = await import('node:os');
const path = await import('node:path');
const guard = await import('../lib/county-outreach-guard.mjs');

function fixtureRoot() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'county-guard-'));
  fs.mkdirSync(path.join(root, 'data'), { recursive: true });
  fs.writeFileSync(path.join(root, 'data', 'unsubscribed_contacts.json'), JSON.stringify([{ email: 'optout@example.com' }]));
  fs.writeFileSync(path.join(root, 'data', 'sheet-outreach-queue.json'), JSON.stringify([{ email: 'sheet.owner@example.com' }]));
  return root;
}

test('guard: Ansley, Amy Fuchs, Joe Chapman and trade or expediter contacts are blocked', () => {
  const none = new Set();
  const block = (c) => guard.isSuppressedContact(c, none, none);
  assert.equal(block({ email: 'agent@ansleyre.com' }), true);
  assert.equal(block({ email: 'agent@ansleyatlanta.com' }), true);
  assert.equal(block({ email: 'amy@example.com', name: 'Amy Fuchs' }), true);
  assert.equal(block({ email: 'joe@example.com', name: 'Joe Chapman' }), true);
  assert.equal(block({ email: 'bids@acmeplumbing.com', org: 'Acme Plumbing LLC' }), true);
  assert.equal(block({ email: 'desk@permitexpediters.com', org: 'Permit Expediter Services' }), true);
  assert.equal(block({ email: 'dana@example.com', name: 'Dana Sample' }), false);
});

test('guard: unsubscribe list and extra queue (sheet-outreach-queue.json) are loaded', () => {
  const root = fixtureRoot();
  const extra = path.join(root, 'data', 'sheet-outreach-queue.json');
  const ctx = guard.loadOutreachGuardContext(root, { extraQueueFiles: [extra] });
  assert.ok(ctx.suppressedEmails.has('optout@example.com'));
  assert.ok(ctx.ownedByOtherQueues.has('sheet.owner@example.com'));
  assert.equal(ctx.cooldownMs, 14 * 86400000);
  fs.rmSync(root, { recursive: true, force: true });
});

test('pulse isSuppressed combines guard suppression, other-queue ownership, and name cleaning', async () => {
  const { buildSuppressionCheck } = await import('../county-records-outreach-pulse.mjs');
  const root = fixtureRoot();
  const extra = path.join(root, 'data', 'sheet-outreach-queue.json');
  const ctx = guard.loadOutreachGuardContext(root, { extraQueueFiles: [extra] });
  const check = buildSuppressionCheck(ctx);
  assert.equal(check({ email: 'optout@example.com', first_name: 'A' }), true);
  assert.equal(check({ email: 'sheet.owner@example.com', first_name: 'B' }), true);
  assert.equal(check({ email: 'x@ansleyre.com', first_name: 'C' }), true);
  assert.equal(check({ email: 'amy.f@example.com', full_name: 'Amy Fuchs' }), true);
  assert.equal(check({ email: 'clean.person@example.com', full_name: 'Dana Sample' }), false);
  ctx.prSent.add('pr.contact@example.com');
  assert.equal(check({ email: 'pr.contact@example.com', full_name: 'PR Contact' }), true);
  fs.rmSync(root, { recursive: true, force: true });
});

test('workflow: schedule-only triggers, shared concurrency group, no inline secrets', () => {
  const yml = fs.readFileSync(new URL('../../.github/workflows/county-records-outreach-pulse.yml', import.meta.url), 'utf8');
  assert.match(yml, /- cron: '10 17 \* \* 1-5'/);
  assert.match(yml, /- cron: '20 20 \* \* 1-5'/);
  assert.match(yml, /workflow_dispatch:/);
  assert.doesNotMatch(yml, /^\s*(push|pull_request):/m);
  assert.match(yml, /group: foresight-main-branch-commit\s+cancel-in-progress: false/);
  assert.match(yml, /county-records-outreach-pulse\.mjs --refresh-on-monday/);
  assert.match(yml, /\[skip ci\]/);
  assert.match(yml, /data\/county-records-outreach-queue\.json/);
  assert.match(yml, /data\/county-records-outreach-state\.json/);
  assert.doesNotMatch(yml, /EMAIL_PASSWORD:\s*(?!\$\{\{)\S/);
});

test('template suppresses banned hype words in company field and falls back to city', () => {
  const item = { ...sample('res_county_realtor_lender_partner'), company: 'Batiste Premier Realty Inc.', city: 'Jonesboro' };
  const msg = buildCountyOutreachEmail(item);
  assert.doesNotMatch(allText(msg), /\bpremier\b/i);
  assert.ok(msg.text.includes('Your clients in Jonesboro lean on you'));
});

test('every lead in data/county-records-outreach-queue.json renders cleanly with zero tells and locked pricing', () => {
  const qPath = new URL('../../data/county-records-outreach-queue.json', import.meta.url);
  if (!fs.existsSync(qPath)) return;
  const queue = JSON.parse(fs.readFileSync(qPath, 'utf8'));
  assert.ok(Array.isArray(queue) && queue.length > 0, 'queue populated');
  for (let i = 0; i < queue.length; i++) {
    const msg = buildCountyOutreachEmail(queue[i]);
    const blob = allText(msg);
    assert.ok(!blob.includes('*'), `idx ${i} has asterisk`);
    assert.ok(!blob.includes('\u2014'), `idx ${i} has em-dash`);
    const lower = blob.toLowerCase();
    for (const w of BANNED_WORDS) {
      const re = new RegExp(`(^|[^a-z])${w.replace(/[-]/g, '\\-')}([^a-z]|$)`, 'i');
      assert.ok(!re.test(lower), `idx ${i} (${queue[i].segment}) has banned word: ${w}`);
    }
    for (const t of LEGACY_TERMS) assert.ok(!blob.includes(t), `idx ${i} has legacy term: ${t}`);
    for (const m of blob.matchAll(/\$(\d+(?:,\d{3})*)/g)) {
      assert.ok(ALLOWED_DOLLARS.has(m[1]), `idx ${i} unlocked price: $${m[1]}`);
    }
  }
});
