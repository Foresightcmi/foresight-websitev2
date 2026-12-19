// Foresight Official Mathematical Pricing Engine
// Synchronized with data/truth.json, QuoteClient.js, /api/v1/quote, and /api/mcp

export const ADDON_PRICING = {
  // In-house fixed add-ons (included in automated quote total)
  airQuality: {
    key: 'airQuality',
    name: 'Mold & Indoor Air Quality Lab Testing (1 outdoor + 2 indoor; +$75/extra)',
    shortName: 'Mold & Air Quality Lab Testing',
    amount: 295,
    standaloneAmount: 395,
    priceLabel: '$295',
    isFixed: true,
    note: 'In-house collection with accredited lab report; +$75 per extra sample ($395 standalone).'
  },
  lowFlow: {
    key: 'lowFlow',
    name: 'DeKalb Low-Flow Compliance Certificate',
    shortName: 'DeKalb Low-Flow Compliance Certificate',
    amount: 75,
    standaloneAmount: 125,
    priceLabel: '$75',
    isFixed: true,
    note: 'In-house check for pre-1993 unincorporated DeKalb County transfers ($125 standalone).'
  },
  repairEstimates: {
    key: 'repairEstimates',
    name: 'Itemized Contractor Repair Cost Estimate',
    shortName: 'Contractor Repair Cost Estimates',
    amount: 85,
    standaloneAmount: 125,
    priceLabel: '$85',
    isFixed: true,
    note: 'Local contractor labor and material cost ranges for Georgia Repair Amendment negotiations ($125 standalone).'
  },
  // Subcontracted or variable add-ons (NOT added to automated quote total)
  radon: {
    key: 'radon',
    name: '48-Hr Continuous Radon Gas Test',
    shortName: '48-Hour Radon Gas Testing',
    amount: null,
    priceLabel: 'From $175 — Call to Confirm Distance',
    isFixed: false,
    note: 'In-house locally; contracted out on outer-ring Metro Atlanta distances.'
  },
  sewer: {
    key: 'sewer',
    name: 'HD Fiber-Optic Sewer Scope Camera',
    shortName: 'Sewer Scope Camera Inspection',
    amount: null,
    priceLabel: 'Call for Quote (depends on cleanout access / plumbing removal)',
    isFixed: false,
    note: 'Contracted out; pulling a toilet or plumbing trap changes the final cost.'
  },
  termite: {
    key: 'termite',
    name: 'Official Georgia Termite / WDO Report',
    shortName: 'Termite / WDO Clearance Letter',
    amount: null,
    priceLabel: 'Call for Quote (Partner-Performed)',
    isFixed: false,
    note: 'Contracted out to a licensed Georgia pest partner.'
  },
  wdo: {
    key: 'wdo',
    name: 'Official Georgia Termite / WDO Report',
    shortName: 'Termite / WDO Clearance Letter',
    amount: null,
    priceLabel: 'Call for Quote (Partner-Performed)',
    isFixed: false,
    note: 'Contracted out to a licensed Georgia pest partner.'
  },
  pool: {
    key: 'pool',
    name: 'Pool & Spa Inspection',
    shortName: 'Pool & Spa Inspection',
    amount: null,
    priceLabel: 'Call for Quote (Partner-Performed)',
    isFixed: false,
    note: 'Contracted out; pricing varies by pool equipment, attached spa, and shell.'
  },
  detachedBuilding: {
    key: 'detachedBuilding',
    name: 'Detached Building / Workshop Inspection',
    shortName: 'Detached Building Inspection',
    amount: null,
    priceLabel: 'From $150 — Call to Confirm Scope',
    isFixed: false,
    note: 'Custom quoted if over 600 sq ft or includes HVAC or a kitchen.'
  },
  buildfax: {
    key: 'buildfax',
    name: 'BuildFax Permit History Report',
    shortName: 'BuildFax History Report',
    amount: null,
    priceLabel: 'Call for Quote',
    isFixed: false,
    note: 'Historical municipal permit and renovation record report.'
  }
};

export function getSingleFamilyBase(sqft) {
  if (sqft <= 1000) return 345;
  if (sqft <= 1500) return 385;
  if (sqft <= 2000) return 425;
  if (sqft <= 2500) return 465;
  if (sqft <= 3000) return 505;
  if (sqft <= 3500) return 550;
  if (sqft <= 4000) return 595;
  if (sqft <= 4500) return 650;
  if (sqft <= 5000) return 725;
  if (sqft <= 5500) return 810;
  if (sqft <= 6000) return 895;
  return 895 + Math.round((sqft - 6000) * 0.20);
}

export function getCondoBase(sqft) {
  if (sqft <= 1000) return 295;
  if (sqft <= 1500) return 335;
  if (sqft <= 2000) return 375;
  return 375 + Math.ceil((sqft - 2000) / 500) * 45;
}

export function getPreDrywallBase(sqft) {
  if (sqft <= 2500) return 275;
  if (sqft <= 4000) return 325;
  if (sqft <= 5500) return 375;
  return 425;
}

export function calculateQuoteDetails({
  propertyType = 'single-family',
  serviceType = 'buyer',
  sqft = 2000,
  foundation = 'slab',
  ageTier = 'under-50',
  addons = {},
  discount = 'none'
} = {}) {
  const rawSqft = Number(sqft);
  const parsedSqft = Number.isFinite(rawSqft) && rawSqft > 0 ? Math.round(rawSqft) : 2000;
  const normalizedProperty = String(propertyType || 'single-family').toLowerCase();
  const normalizedService = String(serviceType || 'buyer').toLowerCase();
  const normalizedFoundation = String(foundation || 'slab').toLowerCase();
  const normalizedAge = String(ageTier || 'under-50').toLowerCase();
  const discountAmount = discount === 'realtor' ? 25 : 0;

  if (normalizedService === 'str') {
    return {
      isCustomQuote: true,
      isEstateEstimate: false,
      customReason: 'STR Compliance pricing is confirmed by municipality and property layout.',
      base: 'Call (678) 480-2110 for Quote',
      extra: 0,
      fixedAddonTotal: 0,
      discountAmount: 0,
      total: 'Call (678) 480-2110 for Quote',
      estimatedStarting: null,
      deposit: 'Confirmed upon office quote',
      depositRequired: 'Confirmed upon office quote',
      balanceDue: 'Confirmed upon office quote',
      addonBreakdown: [],
      hasVariableAddons: false,
      sqft: parsedSqft,
      propertyType: normalizedProperty,
      serviceType: normalizedService,
      foundation: normalizedFoundation,
      ageTier: normalizedAge
    };
  }

  // Only true condo units (interior / HOA-managed exterior) use Condo schedule.
  // Townhomes share the Single-Family schedule.
  const isCondo = normalizedProperty === 'condo' || normalizedService === 'condo';
  const isSingleFamilyOrTownhome = !isCondo;

  let base = 345;
  let isEstateEstimate = false;
  let customReason = null;

  if (normalizedService === 'drywall') {
    base = getPreDrywallBase(parsedSqft);
    if (parsedSqft > 5500) {
      isEstateEstimate = true;
      customReason = 'Pre-drywall framing over 5,500 sq ft requires scope confirmation based on stories, trusses, and rough-in systems.';
    }
  } else if (isCondo) {
    base = getCondoBase(parsedSqft);
  } else {
    // Unified Single-Family & Townhome schedule (Buyer, Pre-Listing, 11-Month Warranty, Final New Construction)
    base = getSingleFamilyBase(parsedSqft);
    if (parsedSqft > 6000) {
      isEstateEstimate = true;
      customReason = 'Estates over 6,000 sq ft require scope confirmation (HVAC units, electrical subpanels, roof complexity, and detached structures).';
    }
  }

  let extra = 0;
  if (normalizedAge === 'over-50') extra += 75;
  if (isSingleFamilyOrTownhome && (normalizedFoundation === 'crawlspace' || normalizedFoundation === 'basement')) {
    extra += 75;
  }

  const addonBreakdown = [];
  let fixedAddonTotal = 0;
  let hasVariableAddons = false;

  const normalizedAddons = {
    airQuality: Boolean(addons?.airQuality || addons?.mold),
    lowFlow: Boolean(addons?.lowFlow || addons?.low_flow || addons?.dekalb_low_flow),
    repairEstimates: Boolean(addons?.repairEstimates),
    radon: Boolean(addons?.radon || addons?.has_radon),
    sewer: Boolean(addons?.sewer || addons?.has_sewer_scope || addons?.sewerScope),
    termite: Boolean(addons?.termite || addons?.has_termite || addons?.wdo),
    pool: Boolean(addons?.pool || addons?.has_pool),
    detachedBuilding: Boolean(addons?.detachedBuilding),
    buildfax: Boolean(addons?.buildfax)
  };

  const orderedKeys = [
    'repairEstimates',
    'airQuality',
    'lowFlow',
    'sewer',
    'radon',
    'pool',
    'termite',
    'detachedBuilding',
    'buildfax'
  ];

  for (const key of orderedKeys) {
    if (!normalizedAddons[key]) continue;
    const def = ADDON_PRICING[key];
    if (!def) continue;
    addonBreakdown.push({
      key: def.key,
      name: def.name,
      price: def.priceLabel,
      amount: def.amount,
      isFixed: def.isFixed
    });
    if (def.isFixed && typeof def.amount === 'number') {
      fixedAddonTotal += def.amount;
    } else {
      hasVariableAddons = true;
    }
  }

  const numericTotal = Math.max(0, base + extra + fixedAddonTotal - discountAmount);

  if (isEstateEstimate) {
    const labelSuffix = normalizedService === 'drywall' ? 'Confirm Large-Build Scope' : 'Confirm Estate Scope';
    return {
      isCustomQuote: true,
      isEstateEstimate: true,
      customReason,
      base,
      extra,
      fixedAddonTotal,
      discountAmount,
      total: `Est. from $${numericTotal.toLocaleString('en-US')} — ${labelSuffix}`,
      estimatedStarting: numericTotal,
      deposit: 'Confirmed upon office quote',
      depositRequired: 'Confirmed upon office quote',
      balanceDue: 'Confirmed upon office quote',
      addonBreakdown,
      hasVariableAddons,
      sqft: parsedSqft,
      propertyType: normalizedProperty,
      serviceType: normalizedService,
      foundation: normalizedFoundation,
      ageTier: normalizedAge
    };
  }

  const deposit = Math.round(numericTotal / 2);
  return {
    isCustomQuote: false,
    isEstateEstimate: false,
    customReason: null,
    base,
    extra,
    fixedAddonTotal,
    discountAmount,
    total: numericTotal,
    estimatedStarting: null,
    deposit,
    depositRequired: deposit,
    balanceDue: numericTotal - deposit,
    addonBreakdown,
    hasVariableAddons,
    sqft: parsedSqft,
    propertyType: normalizedProperty,
    serviceType: normalizedService,
    foundation: normalizedFoundation,
    ageTier: normalizedAge
  };
}
