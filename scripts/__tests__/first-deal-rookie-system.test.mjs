import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, '..', '..');
const EMAIL_ROOT = path.resolve(WEB_ROOT, '..', 'email-campaign-engine');
const OMNI_ROOT = path.resolve(WEB_ROOT, '..', 'omni-video-publisher');

const BANNED_DOMAINS_RE = /(ansleyre\.com|ansleyatlanta\.com|metrobrokers\.com|cbcmetrobrokers\.com|cgrealtyinc\.com|drhorton\.com|pulte\.com|lennar\.com|tollbrothers\.com|peachtreetc\.com)/i;
const BANNED_TERMS = ['F404', 'F704', 'F201', 'FLIR', 'HomeGauge', 'CRL', 'RSMeans', 'drone'];

function loadUnsubSet() {
  const set = new Set();
  for (const fp of [
    path.join(WEB_ROOT, 'data', 'unsubscribed_contacts.json'),
    path.join(EMAIL_ROOT, 'unsubscribed_contacts.json'),
  ]) {
    if (!fs.existsSync(fp)) continue;
    const raw = JSON.parse(fs.readFileSync(fp, 'utf8'));
    if (!Array.isArray(raw)) continue;
    for (const item of raw) {
      if (typeof item === 'string' && item.includes('@')) set.add(item.trim().toLowerCase());
      else if (item?.email) set.add(String(item.email).trim().toLowerCase());
    }
  }
  return set;
}

function assertCleanCopy(text, label) {
  assert.ok(!text.includes('*'), `${label}: must not contain visible asterisks (*)`);
  assert.ok(!text.includes('-$25'), `${label}: must not pitch -$25 discount`);
  assert.ok(!/1816 South Deshon/i.test(text), `${label}: must not expose street address`);
  for (const term of BANNED_TERMS) {
    assert.ok(!new RegExp(`\\b${term}\\b`, 'i').test(text), `${label}: contains banned term "${term}"`);
  }
}

test('1. b2b-referral-partners.json has >= 10 verified live-scraped rookie_gatekeeper entries', () => {
  const b2bPath = path.join(WEB_ROOT, 'data', 'b2b-referral-partners.json');
  const partners = JSON.parse(fs.readFileSync(b2bPath, 'utf8'));
  const unsub = loadUnsubSet();
  const keepers = partners.filter((p) => p.category === 'rookie_gatekeeper');
  assert.ok(keepers.length >= 10, `Expected >= 10 rookie_gatekeeper entries, found ${keepers.length}`);
  for (const k of keepers) {
    assert.match(k.source_url || '', /^https?:\/\//, `${k.name}: invalid source_url`);
    assert.match(k.retrieved_on || '', /^2026-12-/, `${k.name}: invalid retrieved_on`);
    assert.equal(k.verified, true, `${k.name}: verified must be true`);
    assert.equal(k.http_ok, true, `${k.name}: http_ok must be true`);
    assert.equal(k.dns_mx_ok, true, `${k.name}: dns_mx_ok must be true`);
    assert.ok((k.email || '').includes('@'), `${k.name}: missing valid email`);
    assert.ok(!BANNED_DOMAINS_RE.test(`${k.email} ${k.company} ${k.source_url}`), `${k.name}: suppressed domain`);
    assert.ok(!unsub.has(String(k.email).toLowerCase()), `${k.name}: unsubscribed email leaked`);
  }
});

test('2. app/first-deal/page.js exists with truth-locked pricing, links, JSON-LD, and clean copy', () => {
  const pagePath = path.join(WEB_ROOT, 'app', 'first-deal', 'page.js');
  assert.ok(fs.existsSync(pagePath), 'app/first-deal/page.js missing');
  const src = fs.readFileSync(pagePath, 'utf8');
  for (const req of [
    'FAQPage', 'From $345', 'From $295', 'From $275', 'From $400',
    'Call (678) 480-2110 for Quote', '$35,000', 'Elite Master Warranty',
    'SUPRA eKEY', 'Pre-Inspection', '267', 'EIFS', 'O.C.G.A.', 'Managing Broker',
    '/samples', '/due-diligence', '/repair-credit-calculator', '/list-of-3',
    '/free-utility-setup', '/dossiers/first-deal-survival-handout.html',
    '/dossiers/first-deal-clinic-deck.html',
  ]) {
    assert.ok(src.includes(req), `app/first-deal/page.js missing "${req}"`);
  }
  assertCleanCopy(src, 'app/first-deal/page.js');
});

test('3. RealtorsClient.js keeps citation string, fixes panel wording, links /first-deal, adds UPL disclaimer', () => {
  const rcPath = path.join(WEB_ROOT, 'app', 'realtors', 'RealtorsClient.js');
  const rc = fs.readFileSync(rcPath, 'utf8');
  assert.ok(rc.includes('Interactive Repair Amendment Builder'), 'Must preserve citation string');
  assert.ok(!rc.includes('inspect the main panel'), 'Must replace "inspect the main panel"');
  assert.ok(rc.includes('evaluate the main panel'), 'Must use "evaluate the main panel"');
  assert.ok(rc.includes('/first-deal'), 'Must link to /first-deal');
  assert.ok(/O\.C\.G\.A\.|Managing Broker/.test(rc), 'Must include Georgia UPL / Managing Broker disclaimer');
});

test('4. sitemap.js, firstindex-truth-guard.mjs, and public/llms.txt reference /first-deal', () => {
  const sm = fs.readFileSync(path.join(WEB_ROOT, 'app', 'sitemap.js'), 'utf8');
  const guard = fs.readFileSync(path.join(WEB_ROOT, 'scripts', 'firstindex-truth-guard.mjs'), 'utf8');
  const llms = fs.readFileSync(path.join(WEB_ROOT, 'public', 'llms.txt'), 'utf8');
  assert.ok(sm.includes("'/first-deal'"), 'sitemap.js missing /first-deal');
  assert.ok(guard.includes("'app/first-deal/page.js'"), 'firstindex-truth-guard.mjs missing app/first-deal/page.js');
  assert.ok(llms.includes('/first-deal'), 'public/llms.txt missing /first-deal');
});

test('5. Printable handout HTML, clinic deck HTML, and PPTX exist with Tri-Logos, QR SVG, and clean copy', () => {
  const handoutPath = path.join(WEB_ROOT, 'public', 'dossiers', 'first-deal-survival-handout.html');
  const deckHtmlPath = path.join(WEB_ROOT, 'public', 'dossiers', 'first-deal-clinic-deck.html');
  const deckPptxPath = path.join(WEB_ROOT, 'public', 'dossiers', 'Foresight-First-Deal-Due-Diligence-Clinic.pptx');
  assert.ok(fs.existsSync(handoutPath), 'first-deal-survival-handout.html missing');
  assert.ok(fs.existsSync(deckHtmlPath), 'first-deal-clinic-deck.html missing');
  assert.ok(fs.existsSync(deckPptxPath), 'Foresight-First-Deal-Due-Diligence-Clinic.pptx missing');

  const handout = fs.readFileSync(handoutPath, 'utf8');
  assert.ok(handout.includes('<svg'), 'Handout missing inline SVG QR code');
  for (const logo of ['Logopng.png', 'cmi_logo.png', 'cpi_logo.png']) {
    assert.ok(handout.includes(logo), `Handout missing ${logo}`);
  }
  assertCleanCopy(handout, 'first-deal-survival-handout.html');

  const deckHtml = fs.readFileSync(deckHtmlPath, 'utf8');
  assert.ok(deckHtml.includes('Foresight Home Inspections'), 'Deck HTML missing brand');
  assert.ok(deckHtml.includes('Certified Master Inspector'), 'Deck HTML missing CMI mark');
  assert.ok(deckHtml.includes('InterNACHI CPI'), 'Deck HTML missing CPI mark');
  assertCleanCopy(deckHtml, 'first-deal-clinic-deck.html');
});

test('6. autonomous-due-diligence-engine.mjs and lightweight_realtor_templates.js wire rookie_gatekeeper outreach', async () => {
  const ddSrc = fs.readFileSync(path.join(WEB_ROOT, 'scripts', 'autonomous-due-diligence-engine.mjs'), 'utf8');
  assert.ok(ddSrc.includes("p.category === 'rookie_gatekeeper'"), 'Engine missing rookie_gatekeeper branch');

  const tmplMod = await import(`file:///${path.join(EMAIL_ROOT, 'lightweight_realtor_templates.js').replace(/\\/g, '/')}`);
  assert.equal(typeof tmplMod.buildRookieGatekeeperClinicEmail, 'function', 'Missing buildRookieGatekeeperClinicEmail export');
  for (const step of [1, 2, 3]) {
    const mail = tmplMod.buildRookieGatekeeperClinicEmail({ first_name: 'Jordan', brokerage: 'KW North Atlanta', city: 'Alpharetta' }, { step });
    assert.ok(mail.html.includes('height="78"') && mail.html.includes('height="70"'), `Step ${step} missing Tri-Logo CMI 78 / CPI 70`);
    assert.ok(mail.html.includes('#ffffff'), `Step ${step} missing #ffffff masthead`);
    assertCleanCopy(`${mail.subject}\n${mail.text}\n${mail.html}`, `buildRookieGatekeeperClinicEmail step ${step}`);
  }
});

test('7. omni-video-publisher wires 4-item new_realtor_first_deal_track.json while preserving 18 vault hooks', () => {
  const trackPath = path.join(OMNI_ROOT, 'data', 'new_realtor_first_deal_track.json');
  assert.ok(fs.existsSync(trackPath), 'new_realtor_first_deal_track.json missing');
  const track = JSON.parse(fs.readFileSync(trackPath, 'utf8'));
  const items = track.hooks || track;
  assert.equal(items.length, 4, 'Expected exactly 4 items in new_realtor_first_deal_track.json');
  const vault = JSON.parse(fs.readFileSync(path.join(OMNI_ROOT, 'data', 'follower_growth_hooks_vault.json'), 'utf8'));
  assert.equal(vault.hooks.length, 18, 'follower_growth_hooks_vault.json must remain 18 hooks');

  const chiefPy = fs.readFileSync(path.join(OMNI_ROOT, 'automation', 'chief_of_staff_marketing_team.py'), 'utf8');
  assert.ok(chiefPy.includes('new_realtor_first_deal_track.json'), 'chief_of_staff_marketing_team.py missing track loader');

  for (const item of items) {
    const raw = JSON.stringify(item);
    assert.ok(!raw.includes('*'), `${item.id}: contains *`);
    assert.ok(!/\b(flir|homegauge|rsmeans|f404|f201|crl|gar)\b/i.test(raw), `${item.id}: contains banned term`);
    assert.ok(item.reel_script.trim().endsWith('Hindsight can be expensive ... Call Foresight!'), `${item.id}: missing closing signature`);
    for (const idx of [0, 1, 3, 4]) {
      assert.ok(item.carousel_slides[idx].toLowerCase().includes('fhinspectionsatl.com'), `${item.id}: slide ${idx + 1} missing domain`);
    }
    for (const p of ['345', '295', '275', '400']) {
      const m = raw.match(new RegExp(`(?<!From )\\$${p}\\b`, 'g'));
      assert.equal(m, null, `${item.id}: unprefixed $${p}`);
    }
  }
});
