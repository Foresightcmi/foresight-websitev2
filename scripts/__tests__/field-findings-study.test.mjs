import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const JSON_PATH = path.join(ROOT, 'data', 'field-findings-2026.json');
const CSV_PATH = path.join(ROOT, 'public', 'research', 'atlanta-home-inspection-findings-2026.csv');

test('field-findings study JSON and CSV exist and meet n >= 100', () => {
  assert.ok(fs.existsSync(JSON_PATH), 'data/field-findings-2026.json missing');
  assert.ok(fs.existsSync(CSV_PATH), 'public/research/atlanta-home-inspection-findings-2026.csv missing');
  const data = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
  assert.ok(data.methodology?.studyN >= 100, `Expected studyN >= 100, got ${data.methodology?.studyN}`);
  assert.ok(data.overall?.topCategories?.length >= 8, 'Expected at least 8 issue categories');
  assert.ok(data.byCounty?.length >= 3, 'Expected at least 3 counties with n >= 10');
});

test('all published subgroups and category counts obey n >= 10 suppression', () => {
  const data = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
  for (const cat of data.overall.topCategories) {
    assert.ok(cat.homesFlagged === null || cat.homesFlagged >= 10, `Category ${cat.category} below n=10: ${cat.homesFlagged}`);
    assert.ok(!('homesRepairOrReplace' in cat), `Unused null field homesRepairOrReplace should be removed from ${cat.category}`);
  }
  for (const y of data.byYear) assert.ok(y.n >= 10, `Year ${y.year} below n=10`);
  for (const a of data.byAgeBucket) assert.ok(a.n >= 10, `Age bucket ${a.ageBucket} below n=10`);
  for (const t of data.byPropertyType) assert.ok(t.n >= 10, `Property type ${t.propertyType} below n=10`);
  for (const c of data.byCounty) {
    assert.ok(c.n >= 10, `County ${c.county} below n=10`);
    for (const tc of c.top5Categories) {
      assert.ok(tc.homesFlagged === null || tc.homesFlagged >= 10, `County ${c.county} category ${tc.category} below n=10`);
    }
  }
  if (data.byBuildStatus.newConstruction) assert.ok(data.byBuildStatus.newConstruction.n >= 10);
  if (data.byBuildStatus.resale) assert.ok(data.byBuildStatus.resale.n >= 10);
});

test('zero PII (emails, phones, street addresses, Deshon Road) in JSON or CSV outputs', () => {
  const rawJson = fs.readFileSync(JSON_PATH, 'utf8');
  const rawCsv = fs.readFileSync(CSV_PATH, 'utf8');
  for (const [label, txt] of [['JSON', rawJson], ['CSV', rawCsv]]) {
    assert.ok(!/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(txt), `${label} contains an email address`);
    assert.ok(!/\b\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/.test(txt), `${label} contains a phone number`);
    assert.ok(!/1816\s+South\s+Deshon/i.test(txt), `${label} leaks SAB street address`);
    assert.ok(
      !/\b\d{2,5}\s+[A-Z][a-z]+\s+(St|Street|Rd|Road|Ave|Avenue|Dr|Drive|Ln|Lane|Ct|Court|Blvd|Pkwy|Way|Pl|Place|Cir|Circle|Ter|Terrace)\b/.test(txt),
      `${label} matches a street-address pattern`
    );
  }
});
