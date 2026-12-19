import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateQuoteDetails } from '../../lib/pricing.js';

test('Single-family tiers match canonical schedule up to 6,000 sq ft', () => {
  const cases = [
    [900, 345],
    [1000, 345],
    [1250, 385],
    [1500, 385],
    [2000, 425],
    [2400, 465],
    [3000, 505],
    [3500, 550],
    [4000, 595],
    [4500, 650],
    [5000, 725],
    [5500, 810],
    [6000, 895],
  ];
  for (const [sqft, expected] of cases) {
    const q = calculateQuoteDetails({ propertyType: 'single-family', serviceType: 'buyer', sqft });
    assert.equal(q.isCustomQuote, false, `sqft ${sqft} should not be custom`);
    assert.equal(q.base, expected, `base mismatch at ${sqft} sq ft`);
    assert.equal(q.total, expected, `total mismatch at ${sqft} sq ft`);
  }
});

test('Estates > 6,000 sq ft return custom estate estimate starting floor', () => {
  const q = calculateQuoteDetails({ propertyType: 'single-family', serviceType: 'buyer', sqft: 9000 });
  assert.equal(q.isCustomQuote, true);
  assert.equal(q.isEstateEstimate, true);
  assert.equal(q.base, 1495); // 895 + (3000 * 0.20)
  assert.equal(q.estimatedStarting, 1495);
  assert.match(q.total, /Est\. from \$1,495/);
  assert.equal(q.deposit, 'Confirmed upon office quote');

  const qWithExtras = calculateQuoteDetails({
    propertyType: 'single-family',
    serviceType: 'buyer',
    sqft: 9000,
    foundation: 'crawlspace',
    ageTier: 'over-50',
    addons: { airQuality: true, lowFlow: true, repairEstimates: true, sewer: true, radon: true },
    discount: 'realtor',
  });
  // 1495 + 75 (crawl) + 75 (age) + 295 (mold) + 75 (lowFlow) + 85 (repair) - 25 (realtor) = 2075
  assert.equal(qWithExtras.estimatedStarting, 2075);
  assert.equal(qWithExtras.fixedAddonTotal, 455);
  assert.equal(qWithExtras.hasVariableAddons, true);
});

test('Condo, townhome, new construction, and pre-drywall schedules', () => {
  assert.equal(calculateQuoteDetails({ propertyType: 'condo', serviceType: 'buyer', sqft: 1000 }).base, 295);
  assert.equal(calculateQuoteDetails({ propertyType: 'condo', serviceType: 'buyer', sqft: 1400 }).base, 335);
  assert.equal(calculateQuoteDetails({ propertyType: 'condo', serviceType: 'buyer', sqft: 2000 }).base, 375);
  assert.equal(calculateQuoteDetails({ propertyType: 'condo', serviceType: 'buyer', sqft: 2600 }).base, 465); // 375 + ceil(600/500)*45

  // Townhomes share Single-Family schedule
  assert.equal(calculateQuoteDetails({ propertyType: 'townhome', serviceType: 'buyer', sqft: 2000 }).base, 425);
  assert.equal(
    calculateQuoteDetails({ propertyType: 'townhome', serviceType: 'buyer', sqft: 2000, foundation: 'crawlspace' }).extra,
    75
  );

  // Final New Construction unified with Single-Family
  assert.equal(calculateQuoteDetails({ propertyType: 'single-family', serviceType: 'new-construction', sqft: 4000 }).base, 595);

  // Pre-drywall tiers
  assert.equal(calculateQuoteDetails({ propertyType: 'single-family', serviceType: 'drywall', sqft: 2500 }).base, 275);
  assert.equal(calculateQuoteDetails({ propertyType: 'single-family', serviceType: 'drywall', sqft: 3500 }).base, 325);
  assert.equal(calculateQuoteDetails({ propertyType: 'single-family', serviceType: 'drywall', sqft: 5000 }).base, 375);
  const bigDrywall = calculateQuoteDetails({ propertyType: 'single-family', serviceType: 'drywall', sqft: 6000 });
  assert.equal(bigDrywall.isCustomQuote, true);
  assert.equal(bigDrywall.isEstateEstimate, true);
  assert.equal(bigDrywall.estimatedStarting, 425);
});

test('In-house fixed add-ons add to total; subcontracted/variable add-ons do not', () => {
  const q = calculateQuoteDetails({
    propertyType: 'single-family',
    serviceType: 'buyer',
    sqft: 2000,
    addons: {
      airQuality: true,
      lowFlow: true,
      repairEstimates: true,
      radon: true,
      sewer: true,
      termite: true,
      pool: true,
      detachedBuilding: true,
      buildfax: true,
    },
  });
  assert.equal(q.base, 425);
  assert.equal(q.fixedAddonTotal, 295 + 75 + 85);
  assert.equal(q.total, 425 + 455);
  assert.equal(q.deposit, Math.round((425 + 455) / 2));
  assert.equal(q.hasVariableAddons, true);

  const variableItems = q.addonBreakdown.filter((a) => !a.isFixed);
  assert.equal(variableItems.length, 6);
  for (const item of variableItems) {
    assert.equal(item.amount, null);
    assert.match(item.price, /Call/);
  }
  const sewer = variableItems.find((a) => a.key === 'sewer');
  assert.match(sewer.price, /cleanout access \/ plumbing removal/);
  const radon = variableItems.find((a) => a.key === 'radon');
  assert.match(radon.price, /From \$175.*Distance/);
});

test('STR compliance stays custom quote', () => {
  const q = calculateQuoteDetails({ serviceType: 'str', sqft: 2000 });
  assert.equal(q.isCustomQuote, true);
  assert.equal(q.isEstateEstimate, false);
  assert.match(q.total, /Call \(678\) 480-2110/);
});
