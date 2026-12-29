import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calculateQuoteDetails } from './pricing.js';

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(MODULE_DIR, '..');

let cache = null;

function readJsonSafe(relPath, fallback) {
  const candidates = [
    path.join(process.cwd(), relPath),
    path.join(REPO_ROOT, relPath),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      try {
        return JSON.parse(fs.readFileSync(p, 'utf8'));
      } catch {}
    }
  }
  return fallback;
}

function loadDatasets() {
  if (cache) return cache;
  cache = {
    cities: readJsonSafe('data/cities.json', []),
    countyCensus: readJsonSafe('data/county-census-2024.json', []),
    truth: readJsonSafe('data/truth.json', {}),
  };
  return cache;
}

function normalizeBareCounty(raw = '') {
  return String(raw || '').replace(/\s+County$/i, '').trim();
}

function normalizeAddons(addons) {
  if (!addons) return {};
  if (Array.isArray(addons)) {
    const obj = {};
    for (const k of addons) {
      const clean = String(k || '').trim();
      if (clean) obj[clean] = true;
    }
    return obj;
  }
  if (typeof addons === 'string') {
    const obj = {};
    for (const k of addons.split(',')) {
      const clean = k.trim();
      if (clean) obj[clean] = true;
    }
    return obj;
  }
  return { ...addons };
}

function normalizePropertyAndService(serviceTypeRaw = 'buyer', propertyTypeRaw = 'single-family') {
  const normServiceInput = String(serviceTypeRaw || 'buyer').trim().toLowerCase();
  const normPropInput = String(propertyTypeRaw || 'single-family').trim().toLowerCase();
  let serviceType = normServiceInput;
  let propertyType = normPropInput;
  if (normServiceInput === 'condo') {
    propertyType = 'condo';
    serviceType = 'buyer';
  } else if (normServiceInput === 'townhome') {
    propertyType = 'townhome';
    serviceType = 'buyer';
  } else if (normServiceInput === 'pre-drywall') {
    serviceType = 'drywall';
  } else if (normServiceInput === 'pre-listing') {
    serviceType = 'seller';
  } else if (normServiceInput === '11-month-warranty') {
    serviceType = 'warranty';
  }
  if (!['single-family', 'condo', 'townhome'].includes(propertyType)) {
    propertyType = 'single-family';
  }
  if (!['buyer', 'seller', 'new-construction', 'warranty', 'str', 'drywall'].includes(serviceType)) {
    serviceType = 'buyer';
  }
  return { serviceType, propertyType };
}

/**
 * Resolves 1-to-1 property context against cities.json, county-census-2024.json,
 * lib/pricing.js, and data/truth.json with zero PII storage.
 */
export function resolvePropertyContext({
  city = '',
  county = '',
  zip = '',
  yearBuilt = null,
  sqft = 2000,
  foundation = 'slab',
  serviceType = 'buyer',
  propertyType = 'single-family',
  addons = {},
  isRealtor = false,
  currentYear = new Date().getUTCFullYear(),
} = {}) {
  const { cities, countyCensus, truth } = loadDatasets();
  const cleanCity = String(city || '').trim();
  const cleanZip = String(zip || '').trim().slice(0, 10);
  const normCityLower = cleanCity.toLowerCase();

  const matchedCity =
    cities.find(
      (c) =>
        (normCityLower && (String(c['City Name'] || '').toLowerCase() === normCityLower || String(c.Slug || '').toLowerCase() === normCityLower)) ||
        (cleanZip && String(c.Zip || '').trim() === cleanZip)
    ) || null;

  const resolvedCityName = matchedCity ? matchedCity['City Name'] : cleanCity || null;
  const resolvedCitySlug = matchedCity ? matchedCity.Slug : null;
  const resolvedCounty = normalizeBareCounty(county || matchedCity?.County || '');
  const resolvedZip = cleanZip || matchedCity?.Zip || null;

  const censusRow = resolvedCounty
    ? countyCensus.find((r) => normalizeBareCounty(r.county || r.name).toLowerCase() === resolvedCounty.toLowerCase()) || null
    : null;

  const parsedYear = yearBuilt !== null && yearBuilt !== '' && Number.isFinite(Number(yearBuilt))
    ? Math.round(Number(yearBuilt))
    : null;
  const validYear = parsedYear && parsedYear >= 1750 && parsedYear <= currentYear + 2 ? parsedYear : null;
  const ageYears = validYear !== null ? Math.max(0, currentYear - validYear) : null;
  const isVintage50Plus = ageYears !== null && ageYears >= 50;
  const ageTier = isVintage50Plus ? 'over-50' : 'under-50';

  const parsedSqft = Number.isFinite(Number(sqft)) && Number(sqft) > 0 ? Math.round(Number(sqft)) : 2000;
  const normFoundation = ['slab', 'crawlspace', 'basement'].includes(String(foundation || 'slab').toLowerCase())
    ? String(foundation).toLowerCase()
    : 'slab';

  const { serviceType: normService, propertyType: normProperty } = normalizePropertyAndService(serviceType, propertyType);
  const normAddons = normalizeAddons(addons);
  const discount = isRealtor ? 'realtor' : 'none';

  const quote = calculateQuoteDetails({
    propertyType: normProperty,
    serviceType: normService,
    sqft: parsedSqft,
    foundation: normFoundation,
    ageTier,
    addons: normAddons,
    discount,
  });

  const flags = [];
  if (isVintage50Plus) {
    flags.push({
      code: 'vintage_50_plus',
      label: `50+ Year Vintage Home (${validYear}, ~${ageYears} yrs)`,
      surcharge: truth?.pricing?.vintageHome50PlusFee || '+$75',
      surchargeApplied: true,
      note: 'Homes 50 years or older add +$75 for aging electrical, plumbing, and framing review.',
    });
  }

  const isSfOrTownhome = normProperty !== 'condo';
  if (isSfOrTownhome && (normFoundation === 'crawlspace' || normFoundation === 'basement')) {
    flags.push({
      code: `unfinished_${normFoundation}`,
      label: normFoundation === 'crawlspace' ? 'Unfinished Crawlspace Access' : 'Unfinished Basement / Sub-Level',
      surcharge: truth?.pricing?.[`unfinished${normFoundation === 'crawlspace' ? 'Crawlspace' : 'Basement'}Fee`] || '+$75',
      surchargeApplied: true,
      note: `Unfinished ${normFoundation} evaluations add +$75 on single-family and townhome inspections.`,
    });
  }

  const isDeKalb = resolvedCounty.toLowerCase() === 'dekalb';
  const isPre1993 = validYear !== null && validYear < 1993;
  if (isDeKalb && (isPre1993 || validYear === null)) {
    flags.push({
      code: 'dekalb_low_flow_tax_district_check',
      label: 'Unincorporated DeKalb Pre-1993 Low-Flow Certificate Check',
      bundledFee: '$75',
      standaloneFee: '$125',
      surchargeApplied: Boolean(normAddons.lowFlow || normAddons.low_flow || normAddons.dekalb_low_flow),
      verificationRequired: true,
      note: 'Applies ONLY to pre-1993 properties inside unincorporated DeKalb County. Tax District verification is required; mailing city name alone never makes this certificate mandatory ($75 bundled / $125 standalone).',
    });
  }

  const params = new URLSearchParams();
  if (resolvedCityName) params.set('city', resolvedCityName);
  if (resolvedCounty) params.set('county', resolvedCounty);
  if (resolvedZip) params.set('zip', resolvedZip);
  if (validYear !== null) params.set('yearBuilt', String(validYear));
  params.set('sqft', String(parsedSqft));
  params.set('foundation', normFoundation);
  params.set('ageTier', ageTier);
  params.set('propertyType', normProperty);
  params.set('serviceType', normService);
  if (isRealtor) params.set('discount', 'realtor');
  const activeAddonKeys = Object.keys(normAddons).filter((k) => normAddons[k]);
  if (activeAddonKeys.length > 0) params.set('addons', activeAddonKeys.join(','));

  const quoteUrl = `/quote?${params.toString()}`;
  const domain = truth?.business?.domain || 'https://www.fhinspectionsatl.com';

  return {
    location: {
      city: resolvedCityName,
      citySlug: resolvedCitySlug,
      county: resolvedCounty || null,
      zip: resolvedZip,
      inServiceDirectory: Boolean(matchedCity),
    },
    property: {
      yearBuilt: validYear,
      ageYears,
      isVintage50Plus,
      sqft: parsedSqft,
      foundation: normFoundation,
      propertyType: normProperty,
      serviceType: normService,
      isRealtor: Boolean(isRealtor),
    },
    countyContext: censusRow
      ? {
          county: censusRow.county,
          medianYearBuilt: censusRow.medianYearBuilt,
          medianHomeValue: censusRow.medianHomeValue,
          pctBuiltBefore1980: censusRow.pctBuiltBefore1980,
          pctBuiltBefore1960: censusRow.pctBuiltBefore1960,
          acsYear: censusRow.acsYear,
          source_url: censusRow.source_url,
          retrieved_on: censusRow.retrieved_on,
        }
      : null,
    flags,
    quote,
    quoteUrl,
    quoteUrlAbsolute: `${domain}${quoteUrl}`,
    phone: truth?.business?.phone || '678-480-2110',
    warranties: truth?.business?.warranties || {
      eliteMasterWarranty: '$10,000',
      internachiHonorGuarantee: '$25,000',
      combinedProtection: '$35,000',
      deductible: '$0',
    },
    servicesNotOffered: truth?.business?.servicesNotOffered || [
      'ADA assessments and ADA compliance inspections',
      'EIFS inspections',
      'Synthetic stucco inspections',
      'Hard-coat stucco inspections',
    ],
  };
}
