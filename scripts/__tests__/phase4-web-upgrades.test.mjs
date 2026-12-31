import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  extractCompetitorAdHooks,
  extractSocialEngagerSignals,
} from '../lib/competitor-hook-spy.mjs';
import { resolvePropertyContext } from '../../lib/propertyContext.js';
import { GET as propertyContextGET } from '../../app/api/property-context/route.js';
import {
  findMatchingCityVideo,
  buildVideoObjectSchema,
} from '../../lib/youtubeCityMatch.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, '..', '..');
const truth = JSON.parse(fs.readFileSync(path.join(WEB_ROOT, 'data', 'truth.json'), 'utf8'));

test('extractCompetitorAdHooks drops unsourced rows and enforces truth copy + slogan', () => {
  const records = [
    { title: 'Missing date', source_url: 'https://example.com/a', excerpt: 'cheap quote $250' },
    { title: 'Missing url', retrieved_on: '2026-12-29', excerpt: 'thermal imaging' },
    {
      author: 'Sample Rival Inspection',
      title: 'New construction pre-drywall checklist',
      excerpt: 'Faster drone and FLIR checks with HomeGauge F404 audit notes',
      source_url: 'https://example.com/new-build',
      retrieved_on: '2026-12-29',
    },
    {
      author: 'Local Thread',
      title: 'Crawlspace moisture and drainage after rain',
      source_url: 'https://example.com/crawlspace',
      retrieved_on: '2026-12-29',
    },
    {
      author: 'Buyer FAQ',
      title: 'Cheap home inspection price fee quote comparison',
      source_url: 'https://example.com/price',
      retrieved_on: '2026-12-29',
    },
    {
      author: 'Thermal Post',
      title: 'Infrared camera roof leak scan upcharge',
      source_url: 'https://example.com/thermal',
      retrieved_on: '2026-12-29',
    },
    {
      author: 'Warranty Thread',
      title: '90-day warranty guarantee protection fine print',
      source_url: 'https://example.com/warranty',
      retrieved_on: '2026-12-29',
    },
    {
      author: 'Agent Post',
      title: 'Tight Georgia due diligence closing amendment',
      source_url: 'https://example.com/realtor',
      retrieved_on: '2026-12-29',
    },
    {
      author: 'Speed Post',
      title: 'Same-day fast report turnaround guarantee',
      source_url: 'https://example.com/speed',
      retrieved_on: '2026-12-29',
    },
  ];

  const hooks = extractCompetitorAdHooks(records, truth);
  assert.equal(hooks.length, 7);

  const cats = new Set(hooks.map((h) => h.category));
  for (const expected of [
    'new_construction',
    'crawlspace_moisture',
    'pricing',
    'thermal_aerial',
    'warranty',
    'realtor_speed',
    'turnaround',
  ]) {
    assert.ok(cats.has(expected), `missing category ${expected}`);
  }

  for (const h of hooks) {
    assert.ok(h.source_url.startsWith('https://'));
    assert.equal(h.retrieved_on, '2026-12-29');
    assert.ok(h.counter_hook.endsWith('Hindsight is expensive... call Foresight!'));
    assert.ok(!/\b(drone|FLIR|RSMeans|HomeGauge|F404|F201|audit|delve|tapestry|game-changer|seamlessly|seamless)\b/i.test(h.counter_hook));
    assert.ok(!/\$0\b|\$10,000\b|\$25,000\b/.test(h.counter_hook), `bare disallowed dollar amount in ${h.category}: ${h.counter_hook}`);
    assert.ok(h.counter_hook.includes('$35,000'));
    assert.ok(h.counter_hook.includes('$345'));
  }
});

test('extractSocialEngagerSignals scores 0-100 and enforces strict suppression', () => {
  const suppressedSet = new Set(['blocked@example.com', 'spammer agent']);
  const records = [
    {
      platform: 'reddit',
      author: 'AtlantaHomeBuyer',
      title: 'Looking for home inspector recommendation in Marietta for due diligence new build',
      excerpt: 'Under contract, closing soon, need crawlspace and radon check',
      is_fresh_72h: true,
      source_url: 'https://reddit.com/r/atlanta/1',
      retrieved_on: '2026-12-29',
    },
    {
      platform: 'linkedin',
      author: 'Ansley Agent',
      email: 'agent@ansleyre.com',
      title: 'Need home inspector recommendation',
      source_url: 'https://linkedin.com/posts/ansley1',
      retrieved_on: '2026-12-29',
    },
    {
      platform: 'linkedin',
      author: 'Amy Fuchs',
      email: 'amy@ansleyatlanta.com',
      title: 'Atlanta due diligence',
      source_url: 'https://linkedin.com/posts/ansley2',
      retrieved_on: '2026-12-29',
    },
    {
      platform: 'linkedin',
      author: 'Chapman Group',
      title: 'Pre-listing inspection tips',
      source_url: 'https://linkedin.com/posts/chapman',
      retrieved_on: '2026-12-29',
    },
    {
      platform: 'facebook',
      author: 'AmeriSpec Atlanta',
      title: 'Book AmeriSpec home inspection',
      source_url: 'https://facebook.com/amerispec-atl',
      retrieved_on: '2026-12-29',
    },
    {
      platform: 'reddit',
      author: 'BlockedUser',
      email: 'blocked@example.com',
      title: 'Need home inspector',
      source_url: 'https://reddit.com/r/atlanta/blocked',
      retrieved_on: '2026-12-29',
    },
    {
      platform: 'tiktok',
      author: 'Spammer Agent',
      title: 'Home inspection Atlanta',
      source_url: 'https://tiktok.com/@spammer/1',
      retrieved_on: '2026-12-29',
    },
    {
      platform: 'youtube',
      author: 'Foresight Home Inspections',
      title: 'Our inspection walkthrough',
      source_url: 'https://www.youtube.com/@fhinspectionsatl/1',
      retrieved_on: '2026-12-29',
    },
    {
      platform: 'reddit',
      author: 'NoDateUser',
      title: 'Atlanta inspection',
      source_url: 'https://reddit.com/r/atlanta/nodate',
    },
  ];

  const signals = extractSocialEngagerSignals(records, { suppressedSet });
  assert.equal(signals.length, 1);
  assert.equal(signals[0].author, 'AtlantaHomeBuyer');
  assert.ok(signals[0].score >= 80 && signals[0].score <= 100);
  assert.equal(signals[0].recommended_action, 'priority_cmi_reply_draft');
  assert.equal(signals[0].source_url, 'https://reddit.com/r/atlanta/1');
  assert.equal(signals[0].retrieved_on, '2026-12-29');
});

test('resolvePropertyContext flags vintage 50+, crawlspace/basement, and DeKalb Tax District verification', () => {
  const dekalb = resolvePropertyContext({
    city: 'Decatur',
    yearBuilt: 1968,
    sqft: 2200,
    foundation: 'crawlspace',
    serviceType: 'buyer',
    addons: { lowFlow: true },
    isRealtor: true,
    currentYear: 2026,
  });

  assert.equal(dekalb.location.county, 'DeKalb');
  assert.equal(dekalb.property.isVintage50Plus, true);
  assert.equal(dekalb.quote.base, 465); // 2,001-2,500 SF
  assert.equal(dekalb.quote.extra, 150); // +$75 vintage + $75 crawlspace
  assert.equal(dekalb.quote.fixedAddonTotal, 75); // DeKalb low-flow bundled
  assert.equal(dekalb.quote.discountAmount, 25); // Realtor courtesy
  assert.equal(dekalb.quote.total, 665);

  const codes = dekalb.flags.map((f) => f.code);
  assert.ok(codes.includes('vintage_50_plus'));
  assert.ok(codes.includes('unfinished_crawlspace'));
  assert.ok(codes.includes('dekalb_low_flow_tax_district_check'));

  const lfFlag = dekalb.flags.find((f) => f.code === 'dekalb_low_flow_tax_district_check');
  assert.equal(lfFlag.bundledFee, '$75');
  assert.equal(lfFlag.standaloneFee, '$125');
  assert.equal(lfFlag.verificationRequired, true);
  assert.match(lfFlag.note, /unincorporated DeKalb/i);
  assert.match(lfFlag.note, /Tax District verification/i);
  assert.match(lfFlag.note, /never.*mailing city name alone|mailing city name alone never/i);

  assert.ok(dekalb.quoteUrl.startsWith('/quote?'));
  assert.ok(dekalb.quoteUrl.includes('county=DeKalb'));
  assert.ok(dekalb.quoteUrl.includes('ageTier=over-50'));
  assert.ok(dekalb.quoteUrl.includes('discount=realtor'));
  assert.ok(dekalb.countyContext && dekalb.countyContext.county === 'DeKalb');

  // Non-DeKalb newer slab condo should omit vintage, crawlspace, and DeKalb flags
  const condo = resolvePropertyContext({
    city: 'Alpharetta',
    yearBuilt: 2015,
    sqft: 1200,
    foundation: 'crawlspace',
    propertyType: 'condo',
    serviceType: 'buyer',
    currentYear: 2026,
  });
  assert.equal(condo.location.county, 'Fulton');
  assert.equal(condo.quote.extra, 0);
  assert.equal(condo.flags.length, 0);
});

test('GET /api/property-context sets private no-store cache headers and ignores PII', async () => {
  const req = new Request(
    'https://www.fhinspectionsatl.com/api/property-context?city=Marietta&yearBuilt=1970&sqft=1800&foundation=basement&name=Jane+Doe&email=jane@example.com&address=123+Main+St'
  );
  const res = await propertyContextGET(req);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'private, no-store');
  const body = await res.json();
  const raw = JSON.stringify(body);
  assert.equal(body.location.county, 'Cobb');
  assert.equal(body.property.isVintage50Plus, true);
  assert.ok(!raw.includes('Jane Doe'));
  assert.ok(!raw.includes('jane@example.com'));
  assert.ok(!raw.includes('123 Main St'));

  const badRes = await propertyContextGET(
    new Request('https://www.fhinspectionsatl.com/api/property-context?sqft=10')
  );
  assert.equal(badRes.status, 400);
  assert.equal(badRes.headers.get('cache-control'), 'private, no-store');
});

test('CityYouTubeProofCard matching returns null on empty fixture, validates live embeds, and ranks city+service first', () => {
  assert.equal(
    findMatchingCityVideo({ embedsData: { videos: [], byCity: {}, byService: {} }, citySlug: 'atlanta', serviceSlug: 'buyer-inspection' }),
    null
  );

  const liveEmbeds = JSON.parse(fs.readFileSync(path.join(WEB_ROOT, 'data', 'youtube-city-embeds.json'), 'utf8'));
  assert.ok(Array.isArray(liveEmbeds.videos));
  for (const v of liveEmbeds.videos) {
    assert.match(String(v.videoId || ''), /^[A-Za-z0-9_-]{11}$/);
    assert.match(String(v.source_url || ''), /^https?:\/\/\S+/i);
    assert.ok(String(v.retrieved_on || '').length >= 8);
  }
  const liveAtlanta = findMatchingCityVideo({ embedsData: liveEmbeds, citySlug: 'atlanta', serviceSlug: 'buyer-inspection' });
  if (liveEmbeds.videos.length > 0 && liveEmbeds.byCity?.atlanta?.length > 0) {
    assert.ok(liveAtlanta && /^[A-Za-z0-9_-]{11}$/.test(liveAtlanta.videoId));
  }

  const fixture = {
    videos: [
      { videoId: 'AbCdEfGh123', title: 'Atlanta Buyer Walkthrough', uploadDate: '2026-12-01', serviceSlugs: ['buyer-inspection'] },
      { videoId: 'ZyXwVuTs987', title: 'Sewer Scope Overview', uploadDate: '2026-12-02', serviceSlugs: ['sewer-scope-inspection'] },
      { videoId: 'LegacySvc01', title: 'Legacy Services Field', uploadDate: '2026-12-02', services: ['pre-drywall-inspection'] },
      { videoId: 'bad-id', title: 'Invalid ID', uploadDate: '2026-12-03' },
    ],
    byCity: { atlanta: ['AbCdEfGh123'], roswell: ['LegacySvc01'] },
    byService: { 'sewer-scope-inspection': ['ZyXwVuTs987'] },
  };

  const exact = findMatchingCityVideo({ embedsData: fixture, citySlug: 'atlanta', serviceSlug: 'buyer-inspection' });
  assert.equal(exact?.videoId, 'AbCdEfGh123');
  assert.equal(exact?.matchType, 'city_and_service');

  const exactLegacy = findMatchingCityVideo({ embedsData: fixture, citySlug: 'roswell', serviceSlug: 'pre-drywall-inspection' });
  assert.equal(exactLegacy?.videoId, 'LegacySvc01');
  assert.equal(exactLegacy?.matchType, 'city_and_service');

  const svcOnly = findMatchingCityVideo({ embedsData: fixture, citySlug: 'canton', serviceSlug: 'sewer-scope-inspection' });
  assert.equal(svcOnly?.videoId, 'ZyXwVuTs987');
  assert.equal(svcOnly?.matchType, 'service');

  const schema = buildVideoObjectSchema(exact, 'Atlanta');
  assert.equal(schema?.['@type'], 'VideoObject');
  assert.equal(schema?.embedUrl, 'https://www.youtube-nocookie.com/embed/AbCdEfGh123');
  assert.equal(schema?.uploadDate, '2026-12-01');

  const cardSrc = fs.readFileSync(path.join(WEB_ROOT, 'app', 'components', 'CityYouTubeProofCard.js'), 'utf8');
  assert.ok(!cardSrc.includes('next/script'));
  assert.ok(!cardSrc.includes('application/ld+json'));
  assert.ok(!cardSrc.includes('<iframe'));
  assert.ok(cardSrc.includes('YouTubeFacade'));
  assert.ok(cardSrc.includes('aspectRatio'));

  const facadeSrc = fs.readFileSync(path.join(WEB_ROOT, 'app', 'components', 'YouTubeFacade.js'), 'utf8');
  assert.ok(facadeSrc.includes("'use client'"));
  assert.ok(facadeSrc.includes('loading="lazy"'));

  const pageSrc = fs.readFileSync(path.join(WEB_ROOT, 'app', 'services', '[service]', '[city]', 'page.js'), 'utf8');
  assert.ok(pageSrc.includes('<CityYouTubeProofCard'));
});
