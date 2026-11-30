// Run: node --test scripts/__tests__/repeat-agent-track.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  rankRepeatAgents, selectRepeatAgentBatch, buildRepeatAgentEmail, dispatchRepeatAgentBatch, respaViolations, bannedWordHits,
  exclusionReason, MAX_TOUCHES_PER_WEEKDAY, CALCULATOR_URL
} from '../lib/repeat-agent-track.mjs';

const job = (email, iso, extra = {}) => ({
  agentEmail: email, agentName: extra.agentName || 'Sample Agent', agentBrokerage: extra.agentBrokerage || 'Sample Realty',
  agentRole: extra.agentRole || 'Buyer Agent', completedAt: iso, service: extra.service || 'PRE-PURCHASE (BUYERS) HOME INSPECTION',
  address: '100 Sample Oak Dr', clientName: 'Pat Buyer', city: 'Decatur', reportId: `r-${email}-${iso}`
});
const NOW = new Date('2026-12-01T16:00:00Z'); // Tue 11:00 AM ET
const WEEKDAY_11AM = { ok: true, easternWeekdayNum: 2, easternMinutes: 660, easternDateStr: '2026-12-01' };

test('ranks by job count with recency weighting and requires 2+ jobs', () => {
  const recs = [
    job('a@x.com', '2026-10-01T12:00:00Z'), job('a@x.com', '2026-06-01T12:00:00Z'), job('a@x.com', '2025-03-01T12:00:00Z'),
    job('b@x.com', '2026-11-01T12:00:00Z'), job('b@x.com', '2026-09-01T12:00:00Z'),
    job('old@x.com', '2022-03-01T12:00:00Z'), job('old@x.com', '2022-04-01T12:00:00Z'), job('old@x.com', '2022-05-01T12:00:00Z'),
    job('one@x.com', '2026-11-10T12:00:00Z')
  ];
  const { ranked } = rankRepeatAgents(recs, { now: NOW });
  assert.deepEqual(ranked.map((r) => r.email), ['a@x.com', 'b@x.com', 'old@x.com']);
  assert.equal(ranked[0].jobCount, 3);
  assert.equal(ranked[0].lastJobMonth, '2026-10');
});

test('excludes listing agents, Ansley domains, unsubscribed, hard bounces, and non-agent entities', () => {
  const recs = [];
  for (const em of ['list@x.com', 'jo@ansleyre.com', 'kim@ansleyatlanta.com', 'unsub@x.com', 'bounce@x.com', 'gov@x.com', 'ok@x.com']) {
    const extra = em === 'list@x.com' ? { agentRole: 'Listing Agent' } : em === 'gov@x.com' ? { agentName: 'Gwinnett County', agentBrokerage: 'CDBG Homeowner Rehabilitation Program' } : {};
    recs.push(job(em, '2026-10-01T12:00:00Z', extra), job(em, '2026-08-01T12:00:00Z', extra));
  }
  const { ranked, excluded } = rankRepeatAgents(recs, { now: NOW, suppressedSet: new Set(['unsub@x.com']), hardBounceSet: new Set(['bounce@x.com']) });
  assert.deepEqual(ranked.map((r) => r.email), ['ok@x.com']);
  const reasons = Object.fromEntries(excluded.map((e) => [e.email, e.reason]));
  assert.equal(reasons['jo@ansleyre.com'], 'ansley_or_permanent_block');
  assert.equal(reasons['kim@ansleyatlanta.com'], 'ansley_or_permanent_block');
  assert.equal(reasons['unsub@x.com'], 'unsubscribed');
  assert.equal(reasons['bounce@x.com'], 'hard_bounce');
  assert.equal(reasons['gov@x.com'], 'non_agent_entity');
  assert.equal(exclusionReason(job('list@x.com', '2026-10-01', { agentRole: 'Listing Agent' })), 'listing_agent');
});

test('cadence: 30-day per-agent cooldown, <=5 per weekday, 9-6 ET weekday window, fail closed without network clock', () => {
  const ranked = Array.from({ length: 9 }, (_, i) => ({ email: `a${i}@x.com`, jobCount: 3 }));
  const touchLog = [{ email: 'a0@x.com', at: '2026-11-15T15:00:00Z' }, { email: 'a1@x.com', at: '2026-10-20T15:00:00Z' }];
  const res = selectRepeatAgentBatch({ ranked, touchLog, now: NOW, clock: WEEKDAY_11AM });
  assert.equal(res.batch.length, MAX_TOUCHES_PER_WEEKDAY);
  assert.ok(!res.batch.some((r) => r.email === 'a0@x.com'), '16 days ago is inside the 30-day cooldown');
  assert.ok(res.batch.some((r) => r.email === 'a1@x.com'), '42 days ago is outside the cooldown');
  const sentToday = [1, 2, 3].map((i) => ({ email: `z${i}@x.com`, at: '2026-12-01T14:30:00Z' }));
  assert.equal(selectRepeatAgentBatch({ ranked, touchLog: sentToday, now: NOW, clock: WEEKDAY_11AM }).batch.length, 2);
  assert.equal(selectRepeatAgentBatch({ ranked, now: NOW, clock: { ...WEEKDAY_11AM, easternMinutes: 18 * 60 + 5 } }).batch.length, 0);
  assert.equal(selectRepeatAgentBatch({ ranked, now: NOW, clock: { ...WEEKDAY_11AM, easternWeekdayNum: 6 } }).batch.length, 0);
  assert.equal(selectRepeatAgentBatch({ ranked, now: NOW, clock: { ok: false } }).reason, 'network_clock_unavailable');
  // Other Foresight campaigns' touches count toward the 30-day cooldown but not this track's 5/weekday cap
  const cross = [{ email: 'a2@x.com', at: '2026-12-01T14:00:00Z' }, { email: 'a3@x.com', at: '2026-12-01T14:00:00Z' }];
  const crossRes = selectRepeatAgentBatch({ ranked, crossTouchLog: cross, now: NOW, clock: WEEKDAY_11AM });
  assert.equal(crossRes.batch.length, 5);
  assert.ok(!crossRes.batch.some((r) => ['a2@x.com', 'a3@x.com'].includes(r.email)));
});

const AGENT = { email: 'sam@samplerealty.example', name: 'Sam Sample', brokerage: 'Sample Realty', jobCount: 7, firstJobAt: '2023-04-10T12:00:00Z', lastJobAt: '2026-10-05T12:00:00Z', lastJobMonth: '2026-10', newBuildCount: 0 };

test('RESPA guard flags gifts, incentives, referral fees, kickbacks, and dollar-off offers', () => {
  assert.ok(respaViolations('We will send a gift card for every referral').length > 0);
  assert.ok(respaViolations('Referral fee of $50 paid monthly').length > 0);
  assert.ok(respaViolations('Get $25 off your next client inspection').length > 0);
  assert.ok(respaViolations('A small incentive and kickback for partners').length > 0);
  assert.ok(respaViolations('Lunch is on us this Friday').length > 0);
  assert.deepEqual(respaViolations(`Here is the repair credit calculator: ${CALCULATOR_URL}`), []);
});

test('banned-word guard catches hype and brand tokens with word boundaries', () => {
  assert.deepEqual(bannedWordHits('We are the best and premier team using HomeGauge'), ['best', 'premier', 'HomeGauge']);
  assert.deepEqual(bannedWordHits('Mixed-use homes and digital reports'), []);
});

test('every variant email: RESPA-clean, banned-word-free, asterisk-free, no client data, Tri-Logo png header, CAN-SPAM footer', () => {
  const variants = [
    { agent: AGENT, now: new Date('2026-10-15T15:00:00Z') },
    { agent: { ...AGENT, newBuildCount: 2 }, now: new Date('2026-10-15T15:00:00Z') },
    { agent: AGENT, now: new Date('2026-12-15T15:00:00Z') }
  ];
  const items = new Set();
  for (const { agent, now } of variants) {
    const m = buildRepeatAgentEmail(agent, { now });
    items.add(m.usefulItem);
    for (const s of [m.subject, m.text, m.html]) {
      assert.deepEqual(respaViolations(s), [], `RESPA: ${s.slice(0, 80)}`);
      assert.deepEqual(bannedWordHits(s), [], 'banned words');
      assert.ok(!s.includes('*'), 'zero asterisks');
      assert.ok(!/Pat Buyer|100 Sample Oak/i.test(s), 'no client names or addresses');
    }
    assert.ok(m.text.includes('7 '), 'references job count');
    assert.ok(/Sam\b/.test(m.text));
    assert.ok(/STOP|unsubscribe/i.test(m.text) && m.text.includes('Lithonia, GA 30058'), 'CAN-SPAM opt-out + postal address');
    for (const logo of ['Logopng.png', 'cmi_logo.png', 'cpi_logo.png']) assert.ok(m.html.includes(`https://www.fhinspectionsatl.com/images/${logo}`));
    assert.ok(!/\.webp|\.svg|invert\(/i.test(m.html), 'email-safe png logos, never inverted');
    assert.ok(!/\$\d/.test(m.text) || /From \$345/.test(m.text), 'pricing only as From $345');
  }
  assert.deepEqual([...items].sort(), ['builder_warranty', 'repair_credit_calculator', 'winter_atlanta_note']);
});

test('cleans .hr5 XML entities and ALL-CAPS names; recent prior season reads "this past"', () => {
  const recs = [
    job('caps@x.com', '2026-10-01T12:00:00Z', { agentName: 'TAMIKO PRESSLEY', agentBrokerage: 'Better Homes &amp; Gardens' }),
    job('caps@x.com', '2026-09-01T12:00:00Z', { agentName: 'TAMIKO PRESSLEY', agentBrokerage: 'Better Homes &amp; Gardens' })
  ];
  const [a] = rankRepeatAgents(recs, { now: NOW }).ranked;
  assert.equal(a.name, 'Tamiko Pressley');
  assert.equal(a.brokerage, 'Better Homes & Gardens');
  const m = buildRepeatAgentEmail(a, { now: NOW });
  assert.ok(m.text.startsWith('Hi Tamiko,'));
  assert.ok(m.text.includes('2 times this past fall'), m.text.split('\n')[2]);
});

test('excludes MetroBrokers/Barracuda domains, blocks holidays, and dispatches live batch with List-Unsubscribe + quota cap', async () => {
  assert.equal(exclusionReason(job('n@metrobrokers.com', '2026-10-01')), 'ansley_or_permanent_block');
  assert.equal(exclusionReason(job('n@cbcmetrobrokers.com', '2026-10-01')), 'ansley_or_permanent_block');
  assert.equal(exclusionReason(job('n@peachtreetc.com', '2026-10-01')), 'ansley_or_permanent_block');
  assert.equal(selectRepeatAgentBatch({ ranked: [AGENT], now: NOW, clock: { ...WEEKDAY_11AM, easternDateStr: '2026-12-25' } }).reason, 'holiday_blackout');

  const sent = [];
  const persisted = [];
  const batch = [
    { ...AGENT, email: 'one@samplerealty.example', name: 'One Sample' },
    { ...AGENT, email: 'two@samplerealty.example', name: 'Two Sample' },
    { ...AGENT, email: 'three@samplerealty.example', name: 'Three Sample' }
  ];
  const res = await dispatchRepeatAgentBatch({
    batch,
    now: NOW,
    fromEmail: 'inspect@foresightcmi.com',
    remainingQuota24h: 2,
    sleepMs: 0,
    sendFn: async (opts) => { sent.push(opts); },
    onSent: (entry) => { persisted.push(entry); }
  });
  assert.equal(res.sentCount, 2, 'stops at remainingQuota24h=2');
  assert.equal(sent.length, 2);
  assert.equal(sent[0].headers['List-Unsubscribe'], '<mailto:inspect@foresightcmi.com?subject=unsubscribe>');
  assert.equal(persisted.length, 2);
  assert.equal(persisted[0].email, 'one@samplerealty.example');
});
