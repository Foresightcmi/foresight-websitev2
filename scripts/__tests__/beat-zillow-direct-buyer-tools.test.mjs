import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, '..', '..');

test('parseMetroAtlantaListingInput extracts street, city, zip, and county from Zillow/Redfin URLs and plain addresses without network calls', async () => {
  const modPath = path.join(WEB_ROOT, 'lib', 'listingUrlParser.js');
  assert.equal(fs.existsSync(modPath), true, 'lib/listingUrlParser.js must exist');
  const { parseMetroAtlantaListingInput } = await import(`file:///${modPath.replace(/\\/g, '/')}`);

  const zillow = parseMetroAtlantaListingInput('https://www.zillow.com/homedetails/520-Coventry-Way-McDonough-GA-30253/89123456_zpid/');
  assert.equal(zillow.county, 'henry');
  assert.match(zillow.address, /520 Coventry Way/i);
  assert.match(zillow.address, /McDonough/i);
  assert.equal(zillow.zip, '30253');

  const redfin = parseMetroAtlantaListingInput('https://www.redfin.com/GA/Alpharetta/1040-Mayfield-Rd-30009/home/246810');
  assert.equal(redfin.county, 'fulton');
  assert.match(redfin.address, /1040 Mayfield Rd/i);

  const dekalbPlain = parseMetroAtlantaListingInput('2145 Briarcliff Rd NE, Decatur, GA 30033');
  assert.equal(dekalbPlain.county, 'dekalb');
  assert.equal(dekalbPlain.isDeKalb, true);
});

test('QuoteClient pre-fills leadAddress from ?prop= and maps 11-month-warranty / pre-drywall URL params', () => {
  const quoteSrc = fs.readFileSync(path.join(WEB_ROOT, 'app', 'quote', 'QuoteClient.js'), 'utf8');
  assert.match(quoteSrc, /params\.get\(['"]prop['"]\)/, 'QuoteClient must parse ?prop= parameter');
  assert.match(quoteSrc, /11-month-warranty/, 'QuoteClient must map service=11-month-warranty');
});

test('RiskScannerClient integrates listing URL parser, DeKalb tax-district low-flow notice, and From starting-price transparency', () => {
  const scannerSrc = fs.readFileSync(path.join(WEB_ROOT, 'app', 'risk-scanner', 'RiskScannerClient.js'), 'utf8');
  assert.match(scannerSrc, /parseMetroAtlantaListingInput/, 'RiskScannerClient must use parseMetroAtlantaListingInput');
  assert.match(scannerSrc, /unincorporated DeKalb/i, 'RiskScannerClient must clarify unincorporated DeKalb tax-district rule');
  assert.match(scannerSrc, /From \$345/, 'RiskScannerClient must show From $345 starting price');
  assert.match(scannerSrc, /From \$275/, 'RiskScannerClient must show From $275 Pre-Drywall starting price');
  assert.match(scannerSrc, /Final New Construction.*From \$345/, 'RiskScannerClient must show From $345 Final New Construction starting price');
  assert.ok(!/radiometric thermal infrared/i.test(scannerSrc), 'Duplicate thermal typo must be cleaned');
});
