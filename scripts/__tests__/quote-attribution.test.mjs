import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseQuoteAttribution, sanitizeQuoteAttribution, mergeQuoteAttribution, toGa4AttributionParams,
  formatCampaignTag, captureQuoteAttribution, QUOTE_ATTRIBUTION_STORAGE_KEY
} from '../../lib/quoteAttribution.js';

// Shape matches scripts/export-subdivision-mail-batches.mjs QR links + campaign-links.mjs withUtm (fictional example values).
const QR = '?service=new-construction&sub=Example%20Lakes&zip=30058-1234&prop=123%20Example%20St%2C%20Lithonia&utm_source=postcard&utm_medium=qr&utm_campaign=ring1-t1';

test('parseQuoteAttribution: captures service, sub, zip, prop and utm_* from the URL', () => {
  assert.deepEqual(parseQuoteAttribution(QR), {
    service: 'new-construction', sub: 'example-lakes', zip: '30058', prop: '123 Example St, Lithonia',
    utm_source: 'postcard', utm_medium: 'qr', utm_campaign: 'ring1-t1'
  });
  assert.deepEqual(parseQuoteAttribution('address=9%20Demo%20Rd'), { prop: '9 Demo Rd' }, 'address alias');
  assert.deepEqual(parseQuoteAttribution(''), {});
  assert.deepEqual(parseQuoteAttribution(new URLSearchParams('utm_source=PERMIT&utm_campaign=PRE_DRYWALL-t2')), { utm_source: 'permit', utm_campaign: 'pre_drywall-t2' });
});

test('sanitizeQuoteAttribution: strips markup, URLs, bad zips and unknown keys', () => {
  assert.deepEqual(sanitizeQuoteAttribution({ zip: 'abc', utm_source: '<script>x</script>', prop: 'Lot 4 <b> https://spam.example.com/x', evil: '1' }),
    { utm_source: 'script-x-script', prop: 'Lot 4' });
  assert.deepEqual(sanitizeQuoteAttribution(null), {});
  assert.ok(sanitizeQuoteAttribution({ utm_campaign: 'x'.repeat(500) }).utm_campaign.length <= 100);
});

test('mergeQuoteAttribution: URL wins; a new utm set replaces the stored one entirely', () => {
  const stored = { sub: 'old-sub', utm_source: 'warranty', utm_content: 'cta-a' };
  assert.deepEqual(mergeQuoteAttribution({ utm_source: 'permit' }, stored), { sub: 'old-sub', utm_source: 'permit' });
  assert.deepEqual(mergeQuoteAttribution({ zip: '30038' }, stored), { ...stored, zip: '30038' });
});

test('toGa4AttributionParams: never sends the street address to GA4', () => {
  const p = toGa4AttributionParams(parseQuoteAttribution(QR));
  assert.deepEqual(p, {
    quote_service: 'new-construction', quote_sub: 'example-lakes', quote_zip: '30058', quote_has_prop: 'yes',
    lead_utm_source: 'postcard', lead_utm_medium: 'qr', lead_utm_campaign: 'ring1-t1'
  });
  assert.ok(!JSON.stringify(p).includes('Example St'));
  assert.deepEqual(toGa4AttributionParams({}), { quote_has_prop: 'no' });
});

test('formatCampaignTag: compact source tag without the address', () => {
  assert.equal(formatCampaignTag(parseQuoteAttribution(QR)), '[Campaign: source=postcard medium=qr campaign=ring1-t1 service=new-construction sub=example-lakes zip=30058]');
  assert.equal(formatCampaignTag({ prop: '1 A St' }), '');
});

test('captureQuoteAttribution: persists to sessionStorage and survives a param-less reload', () => {
  const store = new Map();
  const sessionStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const first = captureQuoteAttribution({ location: { search: '?utm_source=vip&utm_medium=email&utm_campaign=vip_agent-t1' }, sessionStorage });
  assert.equal(first.utm_source, 'vip');
  assert.ok(store.has(QUOTE_ATTRIBUTION_STORAGE_KEY));
  assert.deepEqual(captureQuoteAttribution({ location: { search: '' }, sessionStorage }), first);
  assert.deepEqual(captureQuoteAttribution(null), {});
  const broken = { location: { search: '?zip=30058' }, sessionStorage: { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); } } };
  assert.deepEqual(captureQuoteAttribution(broken), { zip: '30058' });
});
