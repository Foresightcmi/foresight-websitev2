// Deterministic 2024 ACS Census + Repair-Engine Local Synthesis for Foresight pSEO
import fs from 'node:fs';
import path from 'node:path';
import { getRegionalMultiplier, getLenderConcessionCapPercent } from './repairEngine.js';

const ROOT = process.cwd();
const CACHE = {};

const DATA_DIR = path.join(ROOT, 'data');

function readJson(relPath, fallback = []) {
  if (CACHE[relPath]) return CACHE[relPath];
  try {
    const fileName = relPath.replace(/^data[\\/]/, '');
    const raw = fs.readFileSync(path.join(DATA_DIR, fileName), 'utf8');
    CACHE[relPath] = JSON.parse(raw);
    return CACHE[relPath];
  } catch {
    return fallback;
  }
}

function toSlug(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function normalizeServiceSlug(slug) {
  if (slug === 'termite-wdo-inspection') return 'termite-inspection';
  if (slug === 'pool-spa-inspection') return 'pool-inspection';
  if (slug === 'home-buyer-inspection') return 'buyer-inspection';
  return slug;
}

// FNV-1a 32-bit deterministic hash for reproducible prose angle selection
function hashIdx(seed, modulo) {
  let h = 2166136261;
  const s = String(seed || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0) % modulo;
}

const fmtNum = (n) => (n === null || n === undefined ? 'N/A' : Number(n).toLocaleString('en-US'));
const fmtMoney = (n) => (n === null || n === undefined ? 'N/A' : `$${Math.round(Number(n)).toLocaleString('en-US')}`);
const fmtPct = (n) => (n === null || n === undefined ? 'N/A' : `${Number(n).toFixed(1)}%`);

// Verified EPA Map of Radon Zones (Georgia)
const ZONE_1_COUNTIES = new Set([
  'Fulton', 'DeKalb', 'Gwinnett', 'Cobb', 'Forsyth',
  'Cherokee', 'Hall', 'Bartow', 'Paulding', 'Rockdale'
]);

// Trade assemblies mirrored from lib/repairEngine.js so credit figures stay 1:1 synced
const TRADE_SPECS = {
  roof_replacement: { label: 'Full Roof Shingle Replacement', codeRef: 'IRC R905.2', laborHours: 44, laborRate: 100, materialCost: 7120, permitCost: 350 },
  hvac_replacement: { label: 'Primary HVAC System Replacement', codeRef: 'GA Mechanical Code / IRC M1401', laborHours: 16, laborRate: 140, materialCost: 5350, permitCost: 250 },
  electrical_panel: { label: 'Main Electrical Panel Upgrade', codeRef: 'NEC 110.3(B) & NEC 408', laborHours: 14, laborRate: 140, materialCost: 1000, permitCost: 250 },
  polybutylene_plumbing: { label: 'Whole-Home Polybutylene Repipe', codeRef: 'GA Plumbing Code / IRC P2605', laborHours: 36, laborRate: 130, materialCost: 3800, permitCost: 250 },
  water_heater: { label: 'Water Heater Replacement', codeRef: 'IRC P2804', laborHours: 6, laborRate: 130, materialCost: 1350, permitCost: 150 },
  structural_foundation: { label: 'Foundation Stabilization & Piering', codeRef: 'IRC R403', laborHours: 32, laborRate: 135, materialCost: 4500, permitCost: 350 },
  deck_ledger: { label: 'Elevated Deck Ledger Retrofit', codeRef: 'IRC R507.9', laborHours: 12, laborRate: 105, materialCost: 550, permitCost: 200 },
  crawlspace_encapsulation: { label: 'Crawlspace Moisture Encapsulation', codeRef: 'IRC R408.3', laborHours: 24, laborRate: 110, materialCost: 3200, permitCost: 150 },
  sewer_lateral: { label: 'Main Sewer Lateral Repair or Replacement', codeRef: 'GA Plumbing Code / IRC P3002', laborHours: 22, laborRate: 135, materialCost: 3100, permitCost: 350 },
  radon_mitigation: { label: 'Active Sub-Slab Radon Mitigation', codeRef: 'EPA >= 4.0 pCi/L / IRC App. AF', laborHours: 8, laborRate: 125, materialCost: 780, permitCost: 100 },
  termite_wdo_damage: { label: 'Subterranean Termite Treatment & Sill Repair', codeRef: 'GA Structural Pest Control Act / IRC R318', laborHours: 10, laborRate: 120, materialCost: 950, permitCost: 0 },
  siding_stucco_windows: { label: 'Exterior Cladding & Flashing Remediation', codeRef: 'IRC R703', laborHours: 16, laborRate: 105, materialCost: 1450, permitCost: 0 }
};

function calcTradeRange(tradeId, zipCode, medianHomeValue) {
  const spec = TRADE_SPECS[tradeId] || TRADE_SPECS.roof_replacement;
  const reg = getRegionalMultiplier(zipCode);
  const labor = Math.round(spec.laborHours * (spec.laborRate * reg.multiplier));
  const mat = Math.round(spec.materialCost * reg.multiplier);
  const medianCost = labor + mat + spec.permitCost;
  const lowCost = Math.round(medianCost * 0.78);
  const highCost = Math.round(medianCost * 1.28);
  const pctOfMedianHome = medianHomeValue ? Number(((medianCost / medianHomeValue) * 100).toFixed(1)) : null;
  return {
    tradeId, label: spec.label, codeRef: spec.codeRef,
    lowCost, medianCost, highCost, pctOfMedianHome,
    rangeText: `${fmtMoney(lowCost)} to ${fmtMoney(highCost)}`,
    regionLabel: reg.region, multiplier: reg.multiplier
  };
}

const COUNTY_JURISDICTION = {
  Fulton: {
    permitting: 'Incorporated Fulton cities (including Atlanta, Alpharetta, Roswell, Sandy Springs, East Point, and South Fulton) issue their own residential building permits and enforce local tree, zoning, and historic district rules separately from Fulton County.',
    soil: 'Granite-bearing Piedmont ridges in North Fulton transition to older clay and creek-basin drainage corridors south of I-20.',
    waterRule: 'Older Intown Atlanta and Tri-Cities lots connect to aging municipal cast-iron or clay mains, while northern subdivisions run deeper PVC laterals.'
  },
  DeKalb: {
    permitting: 'DeKalb County enforces the Low-Flow Plumbing Retrofit Certificate strictly on qualifying pre-1993 sales inside unincorporated DeKalb County parcels, verified by the DeKalb Tax District field rather than mailing city name. Incorporated cities such as Decatur, Dunwoody, Brookhaven, Chamblee, Tucker, and Stonecrest run separate city permitting offices.',
    soil: 'Stone Mountain granite bedrock sits close to the surface across east and central DeKalb, raising soil-gas radon potential and creating shallow seasonal water tables.',
    waterRule: 'DeKalb Watershed Management oversees county water and sewer connections where mature tree canopies frequently invade older terracotta and cast-iron laterals.'
  },
  Gwinnett: {
    permitting: 'Unincorporated Gwinnett properties permit through Gwinnett Planning and Development, while cities including Lawrenceville, Duluth, Suwanee, Buford, Norcross, Snellville, and Peachtree Corners administer municipal inspections.',
    soil: 'Expansive Cecil red clay across Gwinnett slopes puts lateral pressure on poured basement walls and slab edges during heavy Georgia rain events.',
    waterRule: 'Many 1978-1995 Gwinnett subdivisions originally installed gray polybutylene supply lines and EIFS cladding, whereas post-2010 corridors rely on PEX and fiber-cement siding.'
  },
  Cobb: {
    permitting: 'Cobb County Community Development handles unincorporated East, West, and South Cobb permits, while Marietta, Smyrna, Kennesaw, Acworth, Powder Springs, and Austell maintain municipal building departments.',
    soil: 'Rolling Piedmont hills and shrink-swell red clay around Kennesaw Mountain and the Chattahoochee corridor drive basement moisture and footing movement.',
    waterRule: 'Mid-century Cobb ranches often pair cast-iron branch drains with older 100-amp or aluminum-wired subpanels.'
  },
  Cherokee: {
    permitting: 'Cherokee County Building Inspections governs unincorporated parcels around Lake Allatoona, while Woodstock and Canton manage city permitting and historic downtown overlays.',
    soil: 'Steep foothill grades and Etowah basin humidity push surface runoff directly toward crawlspace vents and terraced retaining walls.',
    waterRule: 'Rural and lakeside Cherokee homes frequently rely on private septic drain fields and booster-pumped supply lines alongside municipal sewer subdivisions.'
  },
  Forsyth: {
    permitting: 'Forsyth County Department of Building and Economic Development oversees nearly all residential development outside Cumming city limits, including Lake Lanier shoreline electrical checks.',
    soil: 'North Georgia granite formations and sloped Lake Lanier lots raise both soil-gas radon readings and multi-story foundation water pressure.',
    waterRule: 'Large custom Forsyth homes often feature multi-zone heat pumps, complex roof valleys, and auxiliary dock or irrigation electrical circuits.'
  },
  Henry: {
    permitting: 'Henry County Building Department oversees unincorporated South Metro growth corridors, while McDonough, Stockbridge, Hampton, and Locust Grove operate municipal offices.',
    soil: 'High-clay Southern Crescent soils expand and contract seasonally under post-tension slabs and crawlspace footings.',
    waterRule: 'Rapid subdivision grading can compact fill dirt over PVC sewer laterals, causing sags that hold standing waste water.'
  },
  Fayette: {
    permitting: 'Fayette County Building Safety and incorporated cities like Peachtree City, Fayetteville, and Tyrone apply strict lot-drainage, cart-path buffer, and exterior material guidelines.',
    soil: 'Wooded creek basins and rolling clay terrain create year-round crawlspace moisture and subterranean termite pressure.',
    waterRule: 'Acreage parcels in Tyrone, Brooks, and Woolsey commonly run private septic tanks and wells, while planned villages connect to municipal sewer.'
  },
  Clayton: {
    permitting: 'Clayton County Community Development enforces residential and rental safety compliance for unincorporated parcels, while Jonesboro, Morrow, and Forest Park run municipal permitting.',
    soil: 'Compact red clay near I-75 and I-285 holds surface water against 1950s-1980s block foundations and shallow crawlspaces.',
    waterRule: 'Older Clayton housing stock frequently reveals legacy breaker boxes, galvanized water lines, and clay sewer pipe offsets.'
  },
  Douglas: {
    permitting: 'Douglas County Development Services administers hillside erosion control and building permits outside Douglasville city limits.',
    soil: 'Sweetwater Creek slopes and steep west-metro ridges concentrate stormwater flow against daylight basement walls and crawlspace piers.',
    waterRule: 'Mixed 1980s subdivisions and recent builds require checking both older polybutylene transitions and modern builder lot grading.'
  },
  Coweta: {
    permitting: 'Coweta County Building Department governs unincorporated tracts, while Newnan, Senoia, and smaller towns like Sharpsburg, Turin, and Grantville coordinate municipal rules and historic overlays.',
    soil: 'West-south Piedmont red clay supports everything from century-old pier-and-beam cottages to newly graded I-85 corridor slabs.',
    waterRule: 'Rural Coweta lots frequently depend on private septic lines while fast-growing towns expand municipal sewer ties.'
  },
  Paulding: {
    permitting: 'Paulding County Building Inspections handles rapid residential growth around Dallas and Hiram under Georgia IRC energy and framing rules.',
    soil: 'Granite-influenced foothills and red clay soils combine Zone 1 radon potential with expansive slab and crawlspace movement.',
    waterRule: 'High-volume production builds commonly show missing kickout roof flashings, loose attic duct boots, and grading settlement.'
  }
};

Object.assign(COUNTY_JURISDICTION, {
  Rockdale: {
    permitting: 'Rockdale County Planning and Development permits unincorporated parcels, while Conyers manages municipal codes and historic Olde Town properties.',
    soil: 'Exposed granite gneiss shelves push Zone 1 radon upward and trap perched groundwater beneath crawlspaces and lower-level slabs.',
    waterRule: 'Established Rockdale subdivisions often pair original 1970s-1990s plumbing stacks with heavy tree canopies over main drain runs.'
  },
  Newton: {
    permitting: 'Newton County Building and Safety oversees unincorporated tracts, while Covington, Oxford, Porterdale, Mansfield, and Newborn apply local city and mill-district ordinances.',
    soil: 'Alcovy and Yellow River watershed humidity raises crawlspace wood moisture above the 19% decay threshold on unencapsulated lots.',
    waterRule: 'Historic Covington and Porterdale houses require close checking of masonry piers, cast-iron stacks, and modernized electrical subpanels.'
  },
  Walton: {
    permitting: 'Walton County Planning and Development permits rural acreage and fast-growing subdivisions, alongside municipal reviews in Monroe, Loganville, Walnut Grove, Between, Good Hope, and Jersey.',
    soil: 'High-plasticity east-metro red clay shifts under seasonal drought-and-rain cycles, stressing brick veneer lintels and slab joints.',
    waterRule: 'Many Walton tracts combine private wells and septic systems with newer production-built subdivisions along US-78.'
  },
  Hall: {
    permitting: 'Hall County Building Inspections and the City of Gainesville enforce residential codes plus Lake Lanier shoreline and hillside construction rules.',
    soil: 'Mountain-adjacent granite geology places Hall County in EPA Radon Zone 1 while steep lake slopes test deck ledgers and footing drains.',
    waterRule: 'Waterfront and ridge homes require checking both high-elevation roof valleys and crawlspace vapor barriers against lake humidity.'
  },
  Barrow: {
    permitting: 'Barrow County Building Department and the City of Winder oversee fast-expanding Highway 316 and I-85 residential subdivisions under Georgia IRC rules.',
    soil: 'Clay-heavy rolling parcels along the 316 corridor demand clean downspout routing and slab-edge drainage to avoid footing erosion.',
    waterRule: 'Newer Barrow subdivisions frequently need framing truss checks, attic duct sealing verification, and 11-month builder warranty reviews.'
  },
  Bartow: {
    permitting: 'Bartow County Community Development and the City of Cartersville manage residential permits across historic downtown neighborhoods and valley-ridge tracts.',
    soil: 'Mixed limestone and red clay geology creates localized differential settlement pockets plus EPA Radon Zone 1 soil-gas potential.',
    waterRule: 'Older Cartersville homes often show ungrounded circuits and attic thermal bypasses alongside newer hillside builds.'
  },
  Carroll: {
    permitting: 'Carroll County Community Development and the City of Carrollton regulate residential construction across university-area rentals and west-Georgia acreage.',
    soil: 'Deep west-Georgia red clay shrink-swell cycles drive pier settling, crawlspace moisture, and heavy subterranean termite pressure.',
    waterRule: 'Older timber crawlspaces and large rural septic lots benefit from moisture readings, termite checks, and main-line sewer video.'
  },
  Spalding: {
    permitting: 'Spalding County Community Development and the City of Griffin administer municipal codes and historic district property guidelines.',
    soil: 'Humid south-Piedmont clay holds rainwater against crawlspace foundation walls and historic brick piers.',
    waterRule: 'Pre-1970 Griffin homes regularly combine aging cast-iron drain piping with partial electrical remodels that need panel verification.'
  }
});

const COHORT_SPECS = {
  historic_pre1960: {
    label: 'Historic Pre-1960 Housing Stock',
    shortEra: 'pre-1960 masonry, bungalow, and early ranch eras',
    primarySystems: ['pier-and-beam crawlspace framing', 'aging cast-iron or clay sewer laterals', 'mixed-era electrical wiring and legacy panels', 'older masonry chimneys and roof flashing'],
    secondarySystems: ['galvanized or partially repiped supply lines', 'lath-and-plaster moisture concealment', 'ungrounded branch circuits'],
    trades: ['sewer_lateral', 'electrical_panel', 'crawlspace_encapsulation', 'structural_foundation', 'roof_replacement']
  },
  midcentury_1960_1979: {
    label: 'Mid-Century 1960-1979 Housing Stock',
    shortEra: '1960s and 1970s ranch, split-level, and early suburban builds',
    primarySystems: ['1965-1973 aluminum branch wiring or Federal Pacific and Zinsco panels', 'vented crawlspace humidity and joist moisture', 'clay or cast-iron main drain lines under mature trees', 'original brick veneer lintels and aged HVAC runs'],
    secondarySystems: ['pre-1978 renovation permit gaps', 'uninsulated attic bypasses', 'red-clay basement wall seepage'],
    trades: ['electrical_panel', 'sewer_lateral', 'crawlspace_encapsulation', 'hvac_replacement', 'roof_replacement']
  },
  boom_1980_1999: {
    label: '1980-1999 Suburban Expansion Stock',
    shortEra: '1980s and 1990s suburban subdivisions and townhome communities',
    primarySystems: ['1978-1995 gray polybutylene supply piping', 'synthetic stucco (EIFS) or hard-coat cladding moisture', '25-to-35-year-old roofs, heat pumps, and water heaters', 'aging deck ledger attachments and patio grading'],
    secondarySystems: ['red-clay driveway and foundation settlement', 'root-stressed sewer cleanouts', 'second-generation HVAC duct leaks'],
    trades: ['polybutylene_plumbing', 'roof_replacement', 'hvac_replacement', 'siding_stucco_windows', 'deck_ledger']
  },
  modern_2000_2019: {
    label: 'Modern 2000-2019 Residential Stock',
    shortEra: '2000s and 2010s master-planned subdivisions and townhomes',
    primarySystems: ['first-cycle roof shingle depletion (15 to 25 years old)', 'original HVAC compressors and water heaters nearing service life', 'kickout roof flashing and fiber-cement siding clearance', 'post-tension slab grading and crawlspace vapor barriers'],
    secondarySystems: ['builder-grade window seal failures', 'attic truss ventilation imbalance', 'settling PVC sewer laterals in fill dirt'],
    trades: ['roof_replacement', 'hvac_replacement', 'siding_stucco_windows', 'water_heater', 'sewer_lateral']
  },
  high_growth_2020plus: {
    label: 'High-Growth 2020+ New-Build Corridor',
    shortEra: 'recent 2020s production subdivisions and rapid infill builds',
    primarySystems: ['rushed framing notches, missing hurricane ties, and truss bracing', 'unsealed roof valleys, kickout flashings, and attic insulation gaps', 'unbalanced multi-zone HVAC ducting and condensate drainage', 'freshly graded lot drainage and crushed or bellied PVC sewer runs'],
    secondarySystems: ['11-month builder warranty punch-list items', 'unbonded exterior fixtures', 'improperly pitched gutters'],
    trades: ['roof_replacement', 'hvac_replacement', 'sewer_lateral', 'siding_stucco_windows', 'structural_foundation']
  }
};

const SERVICE_SPECS = {
  'buyer-inspection': {
    shortName: 'buyer home inspection',
    pricingLine: 'From $345 for single-family houses and From $295 for condos and townhomes',
    isCustomQuote: false,
    focusTrades: (cohortTrades) => cohortTrades.slice(0, 3),
    checkFocus: 'full structural, roof, electrical, plumbing, and HVAC systems with calibrated infrared thermal camera scans and 4K aerial roof views',
    buyerGoal: 'know what repairs sit behind the paint before your Georgia due diligence period ends'
  },
  'sewer-scope-inspection': {
    shortName: 'sewer scope camera inspection',
    pricingLine: 'Call (678) 480-2110 for Quote',
    isCustomQuote: true,
    focusTrades: () => ['sewer_lateral', 'structural_foundation', 'crawlspace_encapsulation'],
    checkFocus: 'a 200-foot self-leveling HD fiber-optic camera run from the house cleanout to the street main or septic inlet',
    buyerGoal: 'spot root intrusions, pipe bellies, cast-iron scaling, or crushed PVC buried out of sight before closing'
  },
  'radon-testing': {
    shortName: '48-hour electronic radon test',
    pricingLine: 'Call (678) 480-2110 for Quote',
    isCustomQuote: true,
    focusTrades: () => ['radon_mitigation', 'crawlspace_encapsulation', 'structural_foundation'],
    checkFocus: '48-hour continuous electronic radon monitoring under closed-house conditions with hourly pCi/L logs',
    buyerGoal: 'measure whether indoor radon sits at or above the 4.0 pCi/L EPA action level before your family moves in'
  },
  'termite-inspection': {
    shortName: 'termite and WDO inspection',
    pricingLine: 'Call (678) 480-2110 for Quote',
    isCustomQuote: true,
    focusTrades: () => ['termite_wdo_damage', 'crawlspace_encapsulation', 'siding_stucco_windows'],
    checkFocus: 'subterranean termite mud tubes, powderpost beetles, wood-decay fungus, and conducive soil-to-wood contact for the Official Georgia Wood Infestation Report',
    buyerGoal: 'satisfy lender closing clearance and catch hidden sill or floor-joist wood damage early'
  },
  'new-construction-inspection': {
    shortName: 'new construction final inspection',
    pricingLine: 'From $400 for Final New Construction (Phase 1 Pre-Drywall From $275)',
    isCustomQuote: false,
    focusTrades: () => ['roof_replacement', 'hvac_replacement', 'siding_stucco_windows'],
    checkFocus: 'independent two-inspector checks of roof flashings, attic insulation, HVAC airflow balance, grading, and panels ahead of your builder walkthrough',
    buyerGoal: 'hand the site superintendent a photo-backed punch list before you sign off at closing'
  },
  'pre-drywall-inspection': {
    shortName: 'pre-drywall framing inspection',
    pricingLine: 'From $275 (Final New Construction From $400)',
    isCustomQuote: false,
    focusTrades: () => ['structural_foundation', 'electrical_panel', 'siding_stucco_windows'],
    checkFocus: 'bare load-bearing studs, roof trusses, foundation sill bolts, nail plates, window pan flashing, and rough plumbing and wiring before drywall seals the walls',
    buyerGoal: 'catch framing notches, missing ties, and rough-in mistakes while the builder can still open and fix them easily'
  },
  '11-month-warranty-inspection': {
    shortName: '11-month builder warranty inspection',
    pricingLine: 'From $345 for single-family houses and From $295 for townhomes',
    isCustomQuote: false,
    focusTrades: () => ['roof_replacement', 'hvac_replacement', 'siding_stucco_windows'],
    checkFocus: 'first-year settlement cracks, roof flashing movement, attic condensation, grading erosion, and HVAC commissioning before day 365',
    buyerGoal: 'submit a documented warranty claim to your builder before one-year coverage expires'
  },
  'pre-listing-inspection': {
    shortName: 'pre-listing seller inspection',
    pricingLine: 'From $345 for single-family houses and From $295 for condos and townhomes',
    isCustomQuote: false,
    focusTrades: (cohortTrades) => cohortTrades.slice(0, 3),
    checkFocus: 'roof wear, safety hazards in the electrical panel, moisture behind walls, and aging mechanicals before photos and showings begin',
    buyerGoal: 'fix affordable defects on your own schedule instead of facing rushed buyer credit demands under contract'
  },
  'pool-inspection': {
    shortName: 'pool and spa inspection',
    pricingLine: 'Call (678) 480-2110 for Quote',
    isCustomQuote: true,
    focusTrades: () => ['electrical_panel', 'structural_foundation', 'deck_ledger'],
    checkFocus: 'pool shell plaster or liner condition, pumps, heaters, salt cells, NEC 680 GFCI electrical bonding, and perimeter barrier latches',
    buyerGoal: 'avoid hidden shock hazards and costly pump, heater, or shell repairs after move-in'
  },
  'mold-testing': {
    shortName: 'mold and indoor air quality test',
    pricingLine: 'Call (678) 480-2110 for Quote',
    isCustomQuote: true,
    focusTrades: () => ['crawlspace_encapsulation', 'siding_stucco_windows', 'hvac_replacement'],
    checkFocus: 'calibrated spore-trap air samples comparing indoor living rooms against an outdoor baseline alongside infrared moisture mapping',
    buyerGoal: 'confirm whether musty odors, damp crawlspaces, or past leaks have elevated indoor airborne spores'
  },
  'commercial-property-inspection': {
    shortName: 'commercial property condition assessment (PCA)',
    pricingLine: 'Call (678) 480-2110 for Quote',
    isCustomQuote: true,
    focusTrades: () => ['roof_replacement', 'hvac_replacement', 'electrical_panel'],
    checkFocus: 'ASTM E2018-15 evaluation of flat roof membranes, multi-zone rooftop HVAC, switchgear, drainage, and reserve timelines',
    buyerGoal: 'size immediate repairs and multi-year capital reserves before committing commercial acquisition funds'
  }
};

function getServiceEraChecks(svcSlug, cohortKey) {
  const cohort = COHORT_SPECS[cohortKey] || COHORT_SPECS.boom_1980_1999;
  const old = cohortKey === 'historic_pre1960' || cohortKey === 'midcentury_1960_1979';
  const modern = cohortKey === 'modern_2000_2019' || cohortKey === 'high_growth_2020plus';
  if (svcSlug === 'sewer-scope-inspection') {
    return old
      ? { primary: ['vitrified clay pipe joint separation', 'corroded cast-iron under-slab drains', 'mature tree-root intrusion'], secondary: ['channel bellies holding standing waste', 'deteriorated Orangeburg or street-tap offsets'] }
      : modern
        ? { primary: ['crushed or bellied Schedule 40 PVC from subdivision grading', 'unsealed lateral tie-ins at the street main', 'construction debris left inside drain runs'], secondary: ['settling backfill sags under driveways', 'missing or buried exterior cleanout caps'] }
        : { primary: ['cast-iron-to-PVC transition couplers', 'settling clay-backfill pipe bellies', 'maturing subdivision tree roots'], secondary: ['offset sewer joints near yard trees', 'grease scaling and low-slope drain sections'] };
  }
  if (svcSlug === 'radon-testing') {
    return old
      ? { primary: ['unsealed dirt crawlspace floors', 'block or stone foundation mortar cracks', 'stack-effect soil-gas draw into living rooms'], secondary: ['aging basement slab perimeter gaps', 'unvented crawlspace utility chases'] }
      : modern
        ? { primary: ['tight energy-code envelopes trapping indoor soil gas', 'finished daylight basement wall joints', 'unsealed sump crocks and slab penetrations'], secondary: ['unverified passive radon vent stacks', 'negative HVAC return pressure pulling sub-slab air'] }
        : { primary: ['finished walkout basement slab cracks', 'open sump basins and utility floor cuts', 'granite-soil gas migration beneath foundations'], secondary: ['crawlspace vapor-barrier gaps', 'seasonal winter heating stack effect'] };
  }
  if (svcSlug === 'termite-inspection') {
    return old
      ? { primary: ['untreated timber sill plates and band joists', 'low-clearance damp crawlspace piers', 'active mud tubes and wood-decay fungus'], secondary: ['wood porch steps touching red clay', 'past unverified spot chemical treatments'] }
      : modern
        ? { primary: ['landscaping mulch piled against siding trim', 'slab bath-trap and plumbing floor penetrations', 'buried builder scrap lumber near footings'], secondary: ['downspouts pooling moisture along foundations', 'unsealed garage expansion joints'] }
        : { primary: ['EIFS or stucco extending below soil grade', 'aged wood deck posts and crawlspace humidity', 'subterranean termite shelter tubes along foundation walls'], secondary: ['conducive wood-to-soil fence and lattice ties', 'damp basement sill corners'] };
  }
  if (svcSlug === 'mold-testing') {
    return old
      ? { primary: ['vented crawlspace wood moisture above 19%', 'hidden roof or chimney leaks behind plaster walls', 'older uninsulated HVAC duct sweating'], secondary: ['basement seepage along masonry blocks', 'stack-effect spore transfer into first-floor rooms'] }
      : { primary: ['humid crawlspace air migrating upstairs', 'trapped wall moisture behind stucco or siding', 'condensate pan leaks and attic bypass condensation'], secondary: ['past plumbing leaks under bathrooms', 'elevated indoor spore counts compared to outdoor air'] };
  }
  if (svcSlug === 'pool-inspection') {
    return old
      ? { primary: ['unbonded underwater light fixtures and aged GFCI breakers', 'cracked plaster shells and skimmer throats', 'corroded pool heaters and older PVC valves'], secondary: ['settled concrete pool decking over red clay', 'non-compliant self-closing perimeter gate latches'] }
      : { primary: ['NEC 680 electrical bonding and GFCI circuit protection', 'variable-speed pump seals, salt cells, and heater ignition', 'coping cracks and hydraulic filter pressure'], secondary: ['drain cover anti-entrapment compliance', 'safety fence latch and door alarm operation'] };
  }
  if (svcSlug === 'pre-drywall-inspection' || svcSlug === 'new-construction-inspection' || svcSlug === '11-month-warranty-inspection') {
    return {
      primary: ['load-bearing stud notches, truss bracing, and framing ties', 'kickout roof flashing, window pans, and attic insulation depth', 'HVAC static pressure, duct sealing, and lot grading slope'],
      secondary: ['first-year slab or drywall settlement cracks', 'unsealed roof penetrations and loose rough-in plumbing straps']
    };
  }
  if (svcSlug === 'commercial-property-inspection') {
    return {
      primary: ['flat TPO, EPDM, or modified-bitumen roof ponding and seams', 'multi-zone rooftop HVAC units and heat exchangers', 'commercial 3-phase switchgear and electrical load balance'],
      secondary: ['parking-lot stormwater drainage and ADA path slope', 'multi-year capital reserve replacement schedules']
    };
  }
  return { primary: cohort.primarySystems, secondary: cohort.secondarySystems };
}

function buildEraRows(rec) {
  const ec = rec.eraCounts || {};
  const es = rec.eraShares || {};
  const sum = (arr) => arr.reduce((acc, v) => acc + (v || 0), 0);
  return [
    { key: 'y2020Plus', label: '2020 or later', count: ec.y2020Plus ?? 0, sharePct: es.y2020Plus ?? 0 },
    { key: 'y2010_2019', label: '2010 to 2019', count: ec.y2010_2019 ?? 0, sharePct: es.y2010_2019 ?? 0 },
    { key: 'y2000_2009', label: '2000 to 2009', count: ec.y2000_2009 ?? 0, sharePct: es.y2000_2009 ?? 0 },
    { key: 'y1980_1999', label: '1980 to 1999', count: sum([ec.y1990_1999, ec.y1980_1989]), sharePct: es.y1980_1999 ?? 0 },
    { key: 'y1960_1979', label: '1960 to 1979', count: sum([ec.y1970_1979, ec.y1960_1969]), sharePct: es.y1960_1979 ?? 0 },
    { key: 'pre1960', label: 'Before 1960', count: sum([ec.y1950_1959, ec.y1940_1949, ec.y1939OrEarlier]), sharePct: es.pre1960 ?? 0 }
  ];
}

function classifyCohort(rec) {
  const medYr = rec.medianYearBuilt || 1990;
  const pre60 = rec.eraShares?.pre1960 || 0;
  const pre80 = rec.pctBuiltBefore1980 || 0;
  const y20 = rec.pctBuilt2020Plus || 0;
  if ((y20 >= 6.0 && medYr >= 1998) || y20 >= 10.0) return 'high_growth_2020plus';
  if (pre60 >= 30.0 || medYr < 1965) return 'historic_pre1960';
  if (medYr < 1985 || pre80 >= 40.0) return 'midcentury_1960_1979';
  if (medYr < 2000) return 'boom_1980_1999';
  return 'modern_2000_2019';
}

function getRadonInfo(countyName) {
  const isZone1 = ZONE_1_COUNTIES.has(countyName);
  return {
    radonZone: isZone1 ? 1 : 2,
    radonZoneLabel: isZone1 ? 'EPA Zone 1 (High Potential)' : 'EPA Zone 2 (Moderate Potential)',
    radonZoneGuidance: isZone1
      ? `${countyName} County sits in EPA Radon Zone 1 (predicted average indoor screening level above 4.0 pCi/L) due to underlying North Georgia granite geology.`
      : `${countyName} County sits in EPA Radon Zone 2 (moderate predicted average of 2.0 to 4.0 pCi/L), where individual basements and crawlspaces can still test above the 4.0 pCi/L action threshold.`
  };
}

export function buildCityHousingProfile(citySlug) {
  const slug = toSlug(citySlug);
  const cityCensus = readJson('data/city-census-2024.json', []);
  const rec = cityCensus.find((c) => c.slug === slug);
  if (!rec) return null;

  const countyCensus = readJson('data/county-census-2024.json', []);
  const countyRec = countyCensus.find((co) => co.county.toLowerCase() === String(rec.county || '').toLowerCase()) || null;
  const neighborhoods = readJson('data/neighborhoods-pseo.json', []);
  const telemetry = readJson('data/local-field-telemetry.json', {});

  const eraRows = buildEraRows(rec);
  const topEras = [...eraRows].sort((a, b) => b.sharePct - a.sharePct).slice(0, 2);
  const dominantCohort = classifyCohort(rec);
  const radon = getRadonInfo(rec.county);
  const attachedPct = rec.pctAttachedOrMultiUnit ?? 0;
  const ownerPct = rec.pctOwnerOccupied ?? 50;
  const medVal = rec.medianHomeValue ?? 300000;

  const housingStructureTier = attachedPct >= 50 ? 'dense_attached' : attachedPct >= 25 ? 'mixed_housing' : 'detached_dominant';
  const tenureProfile = ownerPct < 50 ? 'investor_heavy' : ownerPct < 70 ? 'balanced_tenure' : 'owner_majority';
  const valueTier = medVal < 275000 ? 'entry_value' : medVal < 450000 ? 'mid_market' : 'upper_market';

  const exactNeighborhoods = neighborhoods
    .filter((n) => n.city && n.city.toLowerCase() === rec.city.toLowerCase())
    .map((n) => ({ slug: n.slug, name: n.name, era: n.era || '', type: n.type || '' }));

  const countyCorridor = telemetry?.countyCorridors?.[rec.county] || null;
  const cityCompletedCount = Object.prototype.hasOwnProperty.call(telemetry?.cityCounts || {}, slug)
    ? telemetry.cityCounts[slug]
    : null;

  const countyDelta = countyRec ? {
    countyMedianYearBuilt: countyRec.medianYearBuilt,
    yearBuiltDiff: (rec.medianYearBuilt && countyRec.medianYearBuilt) ? rec.medianYearBuilt - countyRec.medianYearBuilt : null,
    countyMedianHomeValue: countyRec.medianHomeValue,
    valueDiffPct: (rec.medianHomeValue && countyRec.medianHomeValue)
      ? Number((((rec.medianHomeValue - countyRec.medianHomeValue) / countyRec.medianHomeValue) * 100).toFixed(1))
      : null,
    countyPctOwnerOccupied: countyRec.pctOwnerOccupied,
    ownerDiffPts: (rec.pctOwnerOccupied !== null && countyRec.pctOwnerOccupied !== null)
      ? Number((rec.pctOwnerOccupied - countyRec.pctOwnerOccupied).toFixed(1))
      : null,
    countyPopulation: countyRec.population
  } : null;

  const j = COUNTY_JURISDICTION[rec.county] || {
    permitting: `${rec.county} County administers residential permitting alongside local municipal offices.`,
    soil: 'Piedmont red clay soils create seasonal moisture and foundation settlement stress.',
    waterRule: 'Both older sewer laterals and newer subdivision lines benefit from verification before closing.'
  };

  return {
    slug: rec.slug, city: rec.city, county: rec.county, zip: rec.zip,
    acsName: rec.acsName, acsYear: rec.acsYear, retrievedOn: rec.retrieved_on,
    sourceUrl: rec.source_url, wikidataUri: rec.wikidataUri,
    population: rec.population, housingUnits: rec.housingUnits,
    medianYearBuilt: rec.medianYearBuilt, medianHomeValue: rec.medianHomeValue,
    medianGrossRent: rec.medianGrossRent, medianHouseholdIncome: rec.medianHouseholdIncome,
    pctOwnerOccupied: rec.pctOwnerOccupied, pctRenterOccupied: rec.pctRenterOccupied,
    pctSingleFamilyDetached: rec.pctSingleFamilyDetached, pctTownhomeAttached: rec.pctTownhomeAttached,
    pctMultiUnit: rec.pctMultiUnit, pctAttachedOrMultiUnit: rec.pctAttachedOrMultiUnit,
    pctBuiltBefore1980: rec.pctBuiltBefore1980, pctBuiltBefore1960: rec.pctBuiltBefore1960,
    pctBuilt2020Plus: rec.pctBuilt2020Plus,
    eraRows, topEras, ...radon, dominantCohort,
    cohortLabel: COHORT_SPECS[dominantCohort].label,
    housingStructureTier, tenureProfile, valueTier,
    regionalCost: getRegionalMultiplier(rec.zip),
    countyDelta, countyJurisdictionNote: j.permitting, countySoilNote: j.soil, countyWaterNote: j.waterRule,
    exactNeighborhoods,
    telemetry: {
      cityCompletedCount,
      countyCompletedCount: countyCorridor?.inspectedCount ?? null,
      highwayCorridors: countyCorridor?.highwayCorridors || null,
      primaryHousingEras: countyCorridor?.primaryHousingEras || null,
      topSystemFocus: countyCorridor?.topSystemFocus || null
    },
    sourceCitation: `U.S. Census Bureau, American Community Survey ${rec.acsYear} estimates for ${rec.acsName} (tables B01003, B19013, B25003, B25024, B25034, B25035, B25064, B25077), retrieved ${rec.retrieved_on}.`
  };
}

function describeCountyDelta(p) {
  const d = p.countyDelta;
  if (!d) return `${p.city} has ${fmtNum(p.housingUnits)} total housing units with a median value of ${fmtMoney(p.medianHomeValue)}.`;
  const valPhrase = d.valueDiffPct === null ? ''
    : d.valueDiffPct > 5 ? `${Math.abs(d.valueDiffPct)}% above ${p.county} County's ${fmtMoney(d.countyMedianHomeValue)} median`
    : d.valueDiffPct < -5 ? `${Math.abs(d.valueDiffPct)}% below ${p.county} County's ${fmtMoney(d.countyMedianHomeValue)} median`
    : `close to ${p.county} County's ${fmtMoney(d.countyMedianHomeValue)} median`;
  const agePhrase = d.yearBuiltDiff === null ? ''
    : d.yearBuiltDiff > 2 ? `${d.yearBuiltDiff} years newer than the countywide ${d.countyMedianYearBuilt} median`
    : d.yearBuiltDiff < -2 ? `${Math.abs(d.yearBuiltDiff)} years older than the countywide ${d.countyMedianYearBuilt} median`
    : `right alongside the countywide ${d.countyMedianYearBuilt} median`;
  return `${p.city}'s ${fmtMoney(p.medianHomeValue)} median home value sits ${valPhrase}, and its ${p.medianYearBuilt} median build year runs ${agePhrase}.`;
}

function buildServiceHeadline(p, svc, seed) {
  const top = p.topEras[0];
  const opts = [
    `Ordering a ${svc.shortName} in ${p.city}, GA starts with knowing the local housing stock: 2020-2024 Census figures show ${fmtNum(p.housingUnits)} housing units, a ${p.medianYearBuilt} median build year, and ${top.sharePct}% built ${top.label.toLowerCase()}. Foresight sends two certified inspectors so you ${svc.buyerGoal}.`,
    `In ${p.city} (${p.county} County), ${fmtPct(p.pctSingleFamilyDetached)} of the ${fmtNum(p.housingUnits)} homes are detached houses and the median property value is ${fmtMoney(p.medianHomeValue)}. Our ${svc.shortName} focuses on ${svc.checkFocus} so you ${svc.buyerGoal}.`,
    `Buying or selling in ${p.city} means inspecting a market of ${fmtNum(p.population)} residents where ${fmtPct(p.pctBuiltBefore1980)} of homes predate 1980 and ${fmtPct(p.pctOwnerOccupied)} are owner-occupied. Every Foresight ${svc.shortName} prioritizes ${svc.checkFocus}.`,
    `Across ${p.city}'s ${fmtNum(p.housingUnits)} residential units, the largest construction wave came ${top.label.toLowerCase()} (${fmtNum(top.count)} units). A two-inspector ${svc.shortName} helps you ${svc.buyerGoal} with pricing at ${svc.pricingLine}.`,
    `${p.city} properties carry a ${fmtMoney(p.medianHomeValue)} median value and a ${p.medianYearBuilt} median build year under 2024 ACS data. Before you sign off on due diligence, our ${svc.shortName} covers ${svc.checkFocus}.`,
    `With ${fmtNum(p.housingUnits)} homes spanning ${COHORT_SPECS[p.dominantCohort].shortEra}, ${p.city} buyers face distinct structural and mechanical checks. Foresight handles your ${svc.shortName} (${svc.pricingLine}) so you ${svc.buyerGoal}.`
  ];
  return opts[hashIdx(`${seed}|head`, opts.length)];
}

function buildEraParagraph(p, svcSlug, svc, cohort, seed) {
  const [e1, e2] = p.topEras;
  const eraChecks = getServiceEraChecks(svcSlug, p.dominantCohort);
  const sysList = eraChecks.primary.slice(0, 3).join(', ');
  const secList = eraChecks.secondary.slice(0, 2).join(' and ');
  const pre80Units = p.eraRows.filter((r) => r.key === 'y1960_1979' || r.key === 'pre1960').reduce((s, r) => s + r.count, 0);
  const newUnits = p.eraRows[0].count;
  const headings = [
    `What ${p.city}'s ${p.medianYearBuilt} Median Build Year Means for ${svc.shortName.replace(/^\w/, (c) => c.toUpperCase())}`,
    `Construction-Era Findings Across ${p.city}'s ${fmtNum(p.housingUnits)} Homes`,
    `Why ${p.city} Falls Into the ${cohort.label} Profile`,
    `How ${e1.label} and ${e2.label} Builds Shape Inspections in ${p.city}`,
    `Building-Age Patterns Our Inspectors Watch in ${p.city}, GA`,
    `Matching Your ${p.city} Inspection Scope to Local Build Years`
  ];
  const bodies = [
    `U.S. Census 2020-2024 tables place ${fmtNum(e1.count)} ${p.city} homes (${e1.sharePct}%) in the ${e1.label} era and ${fmtNum(e2.count)} units (${e2.sharePct}%) in ${e2.label}. Roughly ${fmtNum(pre80Units)} local dwellings were built before 1980, while ${fmtNum(newUnits)} arrived in 2020 or later. During a ${svc.shortName}, those dates steer our attention toward ${sysList}, along with ${secList}.`,
    `${p.city}'s housing inventory leans heavily into ${e1.label} construction (${e1.sharePct}% of all ${fmtNum(p.housingUnits)} units), followed by ${e2.label} (${e2.sharePct}%). That age distribution places ${p.city} in our ${cohort.label} bracket. On site, our two-inspector team checks closely for ${sysList} while flagging ${secList} before closing.`,
    `Age drives defect probability more than curb appeal. In ${p.city}, the median home dates to ${p.medianYearBuilt}, with ${fmtPct(p.pctBuiltBefore1960)} predating 1960 and ${fmtPct(p.pctBuilt2020Plus)} built since 2020. For a ${svc.shortName}, that profile directs us to verify ${sysList} and inspect for ${secList}.`,
    `Breaking down ${p.city}'s ${fmtNum(p.housingUnits)} units shows ${fmtNum(e1.count)} built ${e1.label.toLowerCase()} and ${fmtNum(e2.count)} built ${e2.label.toLowerCase()}. Homes from ${cohort.shortEra} routinely carry ${sysList}. Pairing visual testing with calibrated infrared thermal camera scans catches ${secList} early.`,
    `Compare ${p.city} to neighboring towns: ${describeCountyDelta(p)} Because ${e1.sharePct}% of units date to ${e1.label}, our ${svc.shortName} checklist prioritizes ${sysList} alongside ${secList}.`,
    `Across ${p.city}'s ${fmtNum(p.housingUnits)} dwellings, ${fmtPct(p.pctBuiltBefore1980)} were framed before 1980 and ${fmtNum(newUnits)} were completed from 2020 onward. That split tells our inspectors to focus your ${svc.shortName} on ${sysList}, while double-checking ${secList}.`
  ];
  const idx = hashIdx(`${seed}|era`, headings.length);
  return { heading: headings[idx], body: bodies[idx] };
}

function buildEconomicsParagraph(p, svc, scenarios, seed) {
  const topTrade = scenarios[0];
  const secTrade = scenarios[1];
  const convCap = getLenderConcessionCapPercent('conventional', 10);
  const maxConvDollars = p.medianHomeValue ? Math.round(p.medianHomeValue * convCap.capPercent) : null;
  const rentNote = p.medianGrossRent ? ` and median gross rent runs ${fmtMoney(p.medianGrossRent)}/month` : '';
  const incNote = p.medianHouseholdIncome ? ` (median household income: ${fmtMoney(p.medianHouseholdIncome)})` : '';
  const structLine = p.housingStructureTier === 'dense_attached'
    ? `${fmtPct(p.pctAttachedOrMultiUnit)} of ${p.city} housing sits in townhomes, condos, or multi-unit buildings (${fmtPct(p.pctSingleFamilyDetached)} detached)`
    : p.housingStructureTier === 'mixed_housing'
      ? `${fmtPct(p.pctSingleFamilyDetached)} of ${p.city} dwellings are detached single-family homes alongside ${fmtPct(p.pctTownhomeAttached)} attached townhomes and ${fmtPct(p.pctMultiUnit)} multi-unit structures`
      : `${fmtPct(p.pctSingleFamilyDetached)} of ${p.city} homes are detached single-family properties (${fmtPct(p.pctTownhomeAttached)} attached townhomes)`;
  const tenureLine = p.tenureProfile === 'investor_heavy'
    ? `Only ${fmtPct(p.pctOwnerOccupied)} of occupied homes are owner-occupied (${fmtPct(p.pctRenterOccupied)} renter-occupied${rentNote}), so landlords and investors often rank repairs by rent-ready cash flow.`
    : p.tenureProfile === 'owner_majority'
      ? `${fmtPct(p.pctOwnerOccupied)} of households own their home${incNote}, meaning buyers generally focus on long-term system life and lender-approved closing credits.`
      : `Ownership is split at ${fmtPct(p.pctOwnerOccupied)} owner-occupied and ${fmtPct(p.pctRenterOccupied)} renter-occupied${rentNote}, drawing both primary buyers and investors.`;

  const headings = [
    `Repair Amendment Credit Math for ${p.city}'s ${fmtMoney(p.medianHomeValue)} Market`,
    `Housing Structure Split and Seller Credit Economics in ${p.city}`,
    `What Major Defects Cost Relative to ${p.city} Home Prices`,
    `Condo, Townhome, and Detached Repair Context in ${p.city} (${p.zip})`,
    `Protecting Your Budget on a ${fmtMoney(p.medianHomeValue)} ${p.city} Purchase`,
    `ZIP ${p.zip} Trade Pricing vs. ${p.city} Property Values`
  ];
  const bodies = [
    `${structLine}. ${tenureLine} Using regional contractor cost data for ZIP ${p.zip} (${topTrade.regionLabel}), a ${topTrade.label.toLowerCase()} typically runs ${topTrade.rangeText}${topTrade.pctOfMedianHome ? ` (about ${topTrade.pctOfMedianHome}% of ${p.city}'s ${fmtMoney(p.medianHomeValue)} median value)` : ''}, while a ${secTrade.label.toLowerCase()} runs ${secTrade.rangeText}.`,
    `On a ${fmtMoney(p.medianHomeValue)} ${p.city} property, a single missed mechanical or drainage defect eats straight into move-in reserves. In ZIP ${p.zip}, typical trade allowances run ${topTrade.rangeText} for ${topTrade.label.toLowerCase()} and ${secTrade.rangeText} for ${secTrade.label.toLowerCase()}. ${tenureLine} Under 10%-down conventional financing, lender rules allow up to ${fmtMoney(maxConvDollars)} (6%) in seller closing credits.`,
    `In ${p.city}, ${structLine}. ${describeCountyDelta(p)} Documenting defects cleanly in your Georgia Repair Amendment helps buyers request realistic seller credits: in ZIP ${p.zip}, ${topTrade.label.toLowerCase()} averages ${fmtMoney(topTrade.medianCost)} (${topTrade.rangeText}) and ${secTrade.label.toLowerCase()} averages ${fmtMoney(secTrade.medianCost)}.`,
    `Whether you are buying a detached house (From $345) or an attached condo or townhome (From $295) in ${p.city}, trade pricing scales by local labor rates. Across ${topTrade.regionLabel} (ZIP ${p.zip}), ${topTrade.label.toLowerCase()} runs ${topTrade.rangeText}${topTrade.pctOfMedianHome ? `, equal to ${topTrade.pctOfMedianHome}% of the local ${fmtMoney(p.medianHomeValue)} median home price` : ''}. ${tenureLine}`,
    `Across ${p.city}, ${structLine}. ${tenureLine} When our interactive digital report documents a major finding, buyers use itemized scopes from our Digital Repair Request Builder to negotiate credits covering ${topTrade.label.toLowerCase()} (${topTrade.rangeText}) or ${secTrade.label.toLowerCase()} (${secTrade.rangeText}).`,
    `Pricing a ${svc.shortName} in ${p.city} (${svc.pricingLine}) against actual repair exposure puts the numbers in perspective. For ZIP ${p.zip}, regional contractor cost data places ${topTrade.label.toLowerCase()} at ${topTrade.rangeText} and ${secTrade.label.toLowerCase()} at ${secTrade.rangeText}. ${structLine}.`
  ];
  const idx = hashIdx(`${seed}|econ`, headings.length);
  return { heading: headings[idx], body: bodies[idx] };
}

function describeMunicipalStatus(p) {
  const isCdp = /\bCDP,/i.test(p.acsName || '');
  const isTown = /\btown,/i.test(p.acsName || '');
  if (p.county === 'DeKalb') {
    return isCdp
      ? `${p.city} is an unincorporated DeKalb County community (${fmtNum(p.population)} residents, ZIP ${p.zip}), so county permitting applies and qualifying pre-1993 sales verified in unincorporated DeKalb Tax Districts require a Low-Flow Plumbing Certificate (Call (678) 480-2110 for Quote).`
      : `${p.city} is an incorporated municipality in DeKalb County (${fmtNum(p.population)} residents, ZIP ${p.zip}); verify the DeKalb Tax District field on pre-1993 sales since the Low-Flow Plumbing Certificate applies strictly to unincorporated DeKalb parcels, not automatically by mailing city name.`;
  }
  if (isCdp) return `${p.city} (${fmtNum(p.population)} residents, ZIP ${p.zip}) permits through ${p.county} County's unincorporated building office.`;
  if (isTown) return `As an incorporated ${p.county} County town of ${fmtNum(p.population)} residents (ZIP ${p.zip}), ${p.city} pairs local town ordinances with ${p.county} County code enforcement.`;
  return `As an incorporated ${p.county} County city of ${fmtNum(p.population)} residents (ZIP ${p.zip}), ${p.city} coordinates municipal building permits alongside ${p.county} County property records.`;
}

function buildJurisdictionParagraph(p, svc, seed) {
  const muni = describeMunicipalStatus(p);
  const nbhdText = p.exactNeighborhoods.length
    ? `Local neighborhoods we inspect include ${p.exactNeighborhoods.slice(0, 4).map((n) => n.name).join(', ')}. `
    : '';
  const telText = p.telemetry.cityCompletedCount !== null
    ? `Foresight has logged ${p.telemetry.cityCompletedCount} completed evaluations in ${p.city} via ${p.telemetry.highwayCorridors || `${p.county} County corridors`}. `
    : (p.telemetry.highwayCorridors ? `Two-inspector teams dispatch into ${p.city} along ${p.telemetry.highwayCorridors}. ` : '');
  const radonShort = p.radonZone === 1
    ? `EPA Radon Zone 1 (high potential, >4.0 pCi/L predicted average) covers ${p.city} in ${p.county} County.`
    : `EPA Radon Zone 2 (moderate 2.0-4.0 pCi/L predicted average) applies across ${p.city}, where individual basements and crawlspaces can still test above 4.0 pCi/L.`;
  const headings = [
    `${p.city} Permitting, Soil Conditions, and EPA Radon Zone ${p.radonZone}`,
    `Local Drainage, Radon Zone ${p.radonZone}, and Municipal Rules in ${p.city}`,
    `What ${p.city} (${p.zip}) Buyers Check Under ${p.county} County Codes`,
    `Geology, Sewer Mains, and Permit Boundaries Serving ${p.city}, GA`,
    `Field Dispatch and Local Compliance Context for ${p.city}`,
    `Soil Pressure, Radon Screening, and Permit Rules in ${p.city}`
  ];
  const bodies = [
    `${muni} ${radonShort} ${p.countySoilNote} ${nbhdText}${telText}`.trim(),
    `${radonShort} Across ${p.city}'s ${fmtNum(p.housingUnits)} homes, site soils matter: ${p.countySoilNote} ${muni} ${nbhdText}${telText}`.trim(),
    `${nbhdText}${telText}${muni} On indoor air safety, ${radonShort} ${p.countyWaterNote}`.trim(),
    `Local geology and jurisdiction lines both guide your ${svc.shortName} in ${p.city}. ${muni} ${p.countyWaterNote} ${radonShort} ${nbhdText}${telText}`.trim(),
    `${telText}${p.countyWaterNote} ${muni} ${radonShort} ${nbhdText}`.trim(),
    `${p.city} buyers in ZIP ${p.zip} should weigh three site realities: ${p.radonZoneLabel}, clay runoff, and municipal permit boundaries. ${muni} ${p.countySoilNote} ${nbhdText}${telText}`.trim()
  ];
  const idx = hashIdx(`${seed}|jur`, headings.length);
  return { heading: headings[idx], body: bodies[idx] };
}

function buildDefectRiskMatrix(p, svcSlug, cohort, scenarios) {
  const pre80Share = fmtPct(p.pctBuiltBefore1980);
  const y20Share = fmtPct(p.pctBuilt2020Plus);
  const s = `${p.slug}|${svcSlug}`;
  const chk1 = [
    `Thermal camera sweep, digital moisture probes, and dual-inspector framing checks in ${p.city}`,
    `Parallel exterior-and-interior inspection using calibrated infrared imaging across ZIP ${p.zip}`,
    `Hands-on structural, electrical, and moisture testing by two certified inspectors`,
    `Infrared moisture mapping paired with full visual verification of accessible ${p.city} systems`
  ][hashIdx(`${s}|m1`, 4)];
  const chk2 = [
    `Dedicated mechanical, supply-pipe, and drainage testing documented with same-day photos`,
    `Pressure, temperature-split, and under-floor moisture readings tailored to ${p.medianYearBuilt}-era builds`,
    `Component-age verification and safety testing across plumbing, HVAC, and panels`,
    `Full functional load checks plus itemized photo notes for Georgia Repair Amendment requests`
  ][hashIdx(`${s}|m2`, 4)];
  const chk3 = [
    `48-hour continuous electronic radon monitor in ${p.city} (Call (678) 480-2110 for Quote)`,
    `Closed-house hourly EPA pCi/L logging plus crawlspace or basement vapor-barrier check`,
    `Continuous electronic soil-gas sampling paired with foundation drainage inspection`,
    `Hourly electronic radon tracking (Call (678) 480-2110 for Quote) and slab-crack scan`
  ][hashIdx(`${s}|m3`, 4)];
  const chk4 = svcSlug === 'sewer-scope-inspection'
    ? `200-foot HD fiber-optic sewer camera run with foot-by-foot distance markers in ${p.city}`
    : [
        `4K aerial roof drone scan, valley flashing review, and thermal envelope check`,
        `Elevated 4K drone shingle imaging paired with gutter, fascia, and kickout flashing verification`,
        `Aerial roof photography and calibrated infrared wall-moisture scanning around windows`,
        `Roof-covering drone evaluation, attic decking moisture check, and perimeter grade slope review`
      ][hashIdx(`${s}|m4`, 4)];
  const eraChecks = getServiceEraChecks(svcSlug, p.dominantCohort);
  return [
    {
      system: eraChecks.primary[0].replace(/^\w/, (c) => c.toUpperCase()),
      riskLevel: p.dominantCohort === 'historic_pre1960' || p.dominantCohort === 'midcentury_1960_1979' ? 'High' : 'Elevated',
      localTrigger: `${p.city}'s ${p.medianYearBuilt} median build year (${p.topEras[0].sharePct}% built ${p.topEras[0].label.toLowerCase()})`,
      inspectionCheck: chk1,
      repairCreditRange: scenarios[0].rangeText
    },
    {
      system: eraChecks.primary[1].replace(/^\w/, (c) => c.toUpperCase()),
      riskLevel: p.pctBuiltBefore1980 >= 35 ? 'High' : 'Moderate-to-High',
      localTrigger: `${pre80Share} of ${p.city}'s ${fmtNum(p.housingUnits)} units predate 1980`,
      inspectionCheck: chk2,
      repairCreditRange: scenarios[1].rangeText
    },
    {
      system: p.radonZone === 1 ? 'Granite-Belt Radon Gas (EPA Zone 1)' : 'Soil-Gas Radon & Subfloor Moisture (EPA Zone 2)',
      riskLevel: p.radonZone === 1 ? 'High' : 'Moderate',
      localTrigger: `${p.county} County (${p.radonZoneLabel}) with ${fmtPct(p.pctSingleFamilyDetached)} detached homes in ${p.city}`,
      inspectionCheck: chk3,
      repairCreditRange: calcTradeRange('radon_mitigation', p.zip, p.medianHomeValue).rangeText
    },
    {
      system: svcSlug === 'sewer-scope-inspection'
        ? 'Buried Main Sewer Lateral (Root Intrusion & Bellies)'
        : svcSlug === 'pre-drywall-inspection' || svcSlug === 'new-construction-inspection' || svcSlug === '11-month-warranty-inspection'
          ? 'Builder Flashing, Framing & Grading Compliance'
          : 'Roof Envelope, Drainage & Exterior Cladding',
      riskLevel: p.pctBuilt2020Plus >= 6 || p.pctBuiltBefore1980 >= 40 ? 'High' : 'Elevated',
      localTrigger: `${y20Share} built 2020+ alongside ${fmtPct(p.pctAttachedOrMultiUnit)} townhome/multi-unit stock in ${p.city}`,
      inspectionCheck: chk4,
      repairCreditRange: scenarios[2].rangeText
    }
  ];
}

function buildServiceCityFaqs(p, svcSlug, svc, cohort, scenarios, seed) {
  const top = p.topEras[0];
  const s0 = scenarios[0];
  const s1 = scenarios[1];
  const dekalbLine = p.county === 'DeKalb'
    ? ' For pre-1993 sales in unincorporated DeKalb County parcels (verified via the DeKalb Tax District field, not mailing city name), we also handle the Low-Flow Plumbing Certificate (Call (678) 480-2110 for Quote).'
    : '';
  const ageFeeNote = p.pctBuiltBefore1980 >= 25
    ? ` Because ${fmtPct(p.pctBuiltBefore1980)} of ${p.city} homes predate 1980, vintage properties 50+ years old add $75, and unfinished crawlspaces or basements add $75 each.`
    : ` Unfinished crawlspaces, unfinished basements, and homes 50+ years old add $75 each if present.`;

  const q1Pool = [
    `What does a ${svc.shortName} cost in ${p.city}, GA?`,
    `How is ${svc.shortName} pricing structured for ${p.city} (${p.zip}) properties?`,
    `What should I budget for a ${svc.shortName} in ${p.city}, ${p.county} County?`,
    `How much do ${p.city} buyers pay for a ${svc.shortName} with Foresight?`,
    `What are Foresight's current rates for a ${svc.shortName} in ${p.city}?`
  ];
  const a1Pool = [
    `In ${p.city}, our ${svc.shortName} is priced at ${svc.pricingLine}. Across ${p.city}'s ${fmtNum(p.housingUnits)} dwellings (${fmtPct(p.pctSingleFamilyDetached)} detached, ${fmtPct(p.pctAttachedOrMultiUnit)} attached or multi-unit), full buyer, pre-listing, and 11-month warranty inspections start From $345 for houses and From $295 for condos and townhomes.${ageFeeNote}`,
    `Pricing for a ${svc.shortName} in ${p.city} (${p.zip}) is ${svc.pricingLine}. Our full residential schedule starts From $345 for detached homes, From $295 for condos and townhomes, From $275 for Pre-Drywall, and From $400 for Final New Construction, while auxiliary and commercial services are Call (678) 480-2110 for Quote.${ageFeeNote}`,
    `Budget ${svc.pricingLine} for a ${svc.shortName} in ${p.city}. With a local median home value of ${fmtMoney(p.medianHomeValue)}, catching a single ${s0.label.toLowerCase()} issue (${s0.rangeText} in ZIP ${p.zip}) pays back the inspection fee many times over.${ageFeeNote}`,
    `Foresight quotes ${svc.pricingLine} for ${p.city} ${svc.shortName} appointments. Verified licensed Georgia Realtors receive a -$25 courtesy discount with an active GREC license number.${ageFeeNote}`,
    `A ${svc.shortName} in ${p.city} is ${svc.pricingLine}. Every full residential inspection dispatches two certified inspectors with calibrated infrared thermal camera scans, 4K drone roof photography, and same-day interactive digital report delivery.${ageFeeNote}`
  ];

  const q2Pool = [
    `Which construction-era issues appear most often during a ${svc.shortName} in ${p.city}?`,
    `How does ${p.city}'s ${p.medianYearBuilt} median build year affect a ${svc.shortName}?`,
    `What defects do inspectors watch for in ${p.city}'s ${top.label.toLowerCase()} housing stock?`,
    `Why does local building age change the ${svc.shortName} checklist in ${p.city}?`,
    `What hidden problems turn up in ${p.city} homes built ${top.label.toLowerCase()}?`
  ];
  const eraChecks = getServiceEraChecks(svcSlug, p.dominantCohort);
  const a2Pool = [
    `2020-2024 Census data puts ${p.city}'s median build year at ${p.medianYearBuilt}, with ${fmtNum(top.count)} units (${top.sharePct}%) built ${top.label.toLowerCase()}. That puts ${p.city} in the ${cohort.label} cohort, so during a ${svc.shortName} we target ${eraChecks.primary.slice(0, 3).join(', ')}.${dekalbLine}`,
    `Because ${fmtPct(p.pctBuiltBefore1980)} of ${p.city} dwellings were constructed before 1980 and ${fmtPct(p.pctBuilt2020Plus)} arrived from 2020 onward, our inspectors tailor every ${svc.shortName} around ${eraChecks.primary[0]}, ${eraChecks.primary[1]}, and ${eraChecks.secondary[0]}.${dekalbLine}`,
    `Across ${p.city}'s ${fmtNum(p.housingUnits)} homes, ${top.sharePct}% date to ${top.label}. Those ${cohort.shortEra} routinely develop ${eraChecks.primary.slice(0, 2).join(' and ')}, plus ${eraChecks.secondary.slice(0, 2).join(' and ')}.${dekalbLine}`,
    `${describeCountyDelta(p)} In a ${svc.shortName}, that age profile leads our two-inspector team to scrutinize ${eraChecks.primary[0]}, ${eraChecks.primary[1]}, and ${eraChecks.primary[2]}.${dekalbLine}`,
    `Houses in ${p.city} cluster heavily in ${top.label} (${fmtNum(top.count)} units). During a ${svc.shortName}, checking ${eraChecks.primary.slice(0, 3).join(', ')} protects you from post-closing surprises.${dekalbLine}`
  ];

  const q3Pool = [
    `How much repair amendment credit can ${p.city} buyers request from a ${svc.shortName}?`,
    `What do major repairs cost in ${p.city} (${p.zip}) relative to its ${fmtMoney(p.medianHomeValue)} median value?`,
    `Can findings from a ${p.city} ${svc.shortName} support a Georgia Repair Amendment credit?`,
    `How do ZIP ${p.zip} contractor rates affect closing-credit talks in ${p.city}?`,
    `What seller credit ranges are typical after a ${svc.shortName} in ${p.city}, GA?`
  ];
  const a3Pool = [
    `Regional contractor cost data for ZIP ${p.zip} (${s0.regionLabel}) puts ${s0.label.toLowerCase()} at ${s0.rangeText}${s0.pctOfMedianHome ? ` (${s0.pctOfMedianHome}% of ${p.city}'s ${fmtMoney(p.medianHomeValue)} median value)` : ''} and ${s1.label.toLowerCase()} at ${s1.rangeText}. Our Digital Repair Request Builder exports photo-backed line items directly for your Georgia Repair Amendment.`,
    `In ${p.city}, where the median home sits at ${fmtMoney(p.medianHomeValue)}, documenting ${s0.label.toLowerCase()} (${s0.rangeText}) or ${s1.label.toLowerCase()} (${s1.rangeText}) gives your agent concrete trade numbers for closing-credit negotiations during due diligence.`,
    `Yes. Our same-day interactive digital report pairs photos and thermal captures with clear scopes so you can request a seller credit or repair before deadlines close. In ZIP ${p.zip}, typical trade repairs run ${s0.rangeText} for ${s0.label.toLowerCase()} and ${s1.rangeText} for ${s1.label.toLowerCase()}.`,
    `Contractor pricing in ${s0.regionLabel} scales above or below statewide averages based on local labor demand. For ${p.city} buyers, a ${s0.label.toLowerCase()} averages ${fmtMoney(s0.medianCost)} (${s0.rangeText}), and ${s1.label.toLowerCase()} averages ${fmtMoney(s1.medianCost)} (${s1.rangeText}).`,
    `Seller credits depend on loan type and findings, with conventional 10%-down loans allowing up to 6% in closing concessions. In ${p.city} (${fmtMoney(p.medianHomeValue)} median value), a single finding like ${s0.label.toLowerCase()} (${s0.rangeText}) often exceeds your inspection cost by more than tenfold.`
  ];

  const q4Pool = [
    `Is ${p.city} (${p.county} County) in EPA Radon Zone 1 or Zone 2?`,
    `How do ${p.county} County soil and radon levels affect homes in ${p.city}?`,
    `Should ${p.city} buyers add radon or moisture diagnostics to a ${svc.shortName}?`,
    `What does ${p.radonZoneLabel} mean for ${p.city} foundations and basements?`,
    `How do local geology and ${p.county} County permitting impact a ${p.city} ${svc.shortName}?`
  ];
  const a4Pool = [
    `${p.radonZoneGuidance} ${p.countySoilNote} We offer 48-hour continuous electronic radon monitoring in ${p.city} (Call (678) 480-2110 for Quote) alongside calibrated infrared thermal camera moisture scans.`,
    `${p.city} falls under ${p.radonZoneLabel}. ${p.countySoilNote} ${p.countyJurisdictionNote} Testing with a 48-hour continuous monitor (Call (678) 480-2110 for Quote) is the only way to verify whether a specific ${p.city} home stays below 4.0 pCi/L.`,
    `In ${p.county} County (${p.radonZoneLabel}), soil gas and red-clay runoff can both enter slabs and crawlspaces. ${p.countyWaterNote} Call (678) 480-2110 for Quote to bundle radon, termite/WDO, mold, or sewer video testing with your appointment.`,
    `${p.radonZoneLabel} applies across ${p.county} County, including all ${fmtNum(p.housingUnits)} ${p.city} residential units. ${p.radonZoneGuidance} Active sub-slab radon mitigation in ZIP ${p.zip} typically costs ${calcTradeRange('radon_mitigation', p.zip, p.medianHomeValue).rangeText}.`,
    `${p.countyJurisdictionNote} On indoor air safety, ${p.radonZoneGuidance} Our team checks foundation drainage, vapor barriers, and thermal anomalies on every full residential visit.`
  ];

  const q5Pool = [
    `What protection and turnaround come with a Foresight ${svc.shortName} in ${p.city}?`,
    `Why does Foresight send two inspectors to ${p.city}, GA properties?`,
    `How fast will I get my ${p.city} ${svc.shortName} report during due diligence?`,
    `What warranties back a qualifying residential inspection in ${p.city}?`,
    `How does Foresight's two-inspector protocol work on ${p.city} homes?`
  ];
  const nbhdRef = p.exactNeighborhoods.length
    ? ` From ${p.exactNeighborhoods[0].name} to surrounding streets, `
    : ' ';
  const a5Pool = [
    `Foresight sends two certified inspectors led by Certified Master Inspector Christopher Boykin (CMI #MICB-1082) on every residential property, splitting structural and mechanical systems in parallel to prevent solo-inspector fatigue. Same-day interactive digital reports arrive within 24 hours, and qualifying full inspections include $35,000 in combined protection ($10,000 Elite Master Warranty with $0 deductible plus InterNACHI's $25,000 Honor Guarantee).`,
    `Two certified inspectors work in parallel on your ${p.city} property so roof, attic, crawlspace, electrical, plumbing, and HVAC systems all get dedicated attention without solo fatigue. You receive a same-day interactive digital report, plus $35,000 in combined protection ($10,000 Elite Master Warranty, $0 deductible, and $25,000 InterNACHI Honor Guarantee) on qualifying full inspections.`,
    `Most ${p.city} clients receive their interactive digital report the same day and always within 24 hours, keeping tight Georgia due diligence timelines on track.${nbhdRef}Two-inspector coverage pairs dedicated structural and mechanical checks with calibrated infrared thermal camera and 4K drone scans.`,
    `Qualifying full residential inspections in ${p.city} include our $10,000 Elite Master Warranty ($0 deductible) and InterNACHI's $25,000 Honor Guarantee ($35,000 combined protection). Active SUPRA eKEY access lets us coordinate smoothly with listing agents across ${p.county} County; Sunday slots are By Appointment Only.`,
    `Instead of one tired inspector rushing through a ${p.city} house, two certified inspectors divide exterior, roof, and foundation from interior, electrical, plumbing, and HVAC. Your same-day interactive digital report is ready for Georgia Repair Amendment requests, backed by $35,000 in combined warranty protection on full residential inspections.`
  ];

  return [
    { q: q1Pool[hashIdx(`${seed}|q1`, q1Pool.length)], a: a1Pool[hashIdx(`${seed}|a1`, a1Pool.length)] },
    { q: q2Pool[hashIdx(`${seed}|q2`, q2Pool.length)], a: a2Pool[hashIdx(`${seed}|a2`, a2Pool.length)] },
    { q: q3Pool[hashIdx(`${seed}|q3`, q3Pool.length)], a: a3Pool[hashIdx(`${seed}|a3`, a3Pool.length)] },
    { q: q4Pool[hashIdx(`${seed}|q4`, q4Pool.length)], a: a4Pool[hashIdx(`${seed}|a4`, a4Pool.length)] },
    { q: q5Pool[hashIdx(`${seed}|q5`, q5Pool.length)], a: a5Pool[hashIdx(`${seed}|a5`, a5Pool.length)] }
  ];
}

export function buildServiceCitySynthesis(serviceSlug, citySlug) {
  const normSvc = normalizeServiceSlug(serviceSlug);
  const svc = SERVICE_SPECS[normSvc];
  const profile = buildCityHousingProfile(citySlug);
  if (!svc || !profile) return null;

  const cohort = COHORT_SPECS[profile.dominantCohort];
  const seed = `${profile.slug}|${normSvc}`;
  const tradeIds = svc.focusTrades(cohort.trades);
  const repairCreditScenarios = tradeIds.map((tid) => {
    const r = calcTradeRange(tid, profile.zip, profile.medianHomeValue);
    return {
      ...r,
      negotiationNote: `Typical ZIP ${profile.zip} allowance (${r.rangeText})${r.pctOfMedianHome ? ` equals roughly ${r.pctOfMedianHome}% of ${profile.city}'s ${fmtMoney(profile.medianHomeValue)} median value` : ''}.`
    };
  });

  const fieldTelemetryNote = profile.telemetry.cityCompletedCount !== null
    ? `Verified field history: ${profile.telemetry.cityCompletedCount} completed Foresight inspections in ${profile.city} (${profile.county} County corridor: ${profile.telemetry.highwayCorridors}).`
    : (profile.telemetry.highwayCorridors
      ? `Two-inspector field coverage serves ${profile.city} via ${profile.telemetry.highwayCorridors} across ${profile.county} County.`
      : null);

  return {
    serviceSlug: normSvc,
    citySlug: profile.slug,
    city: profile.city,
    county: profile.county,
    profile,
    headlineSummary: buildServiceHeadline(profile, svc, seed),
    paragraphs: [
      buildEraParagraph(profile, normSvc, svc, cohort, seed),
      buildEconomicsParagraph(profile, svc, repairCreditScenarios, seed),
      buildJurisdictionParagraph(profile, svc, seed)
    ],
    defectRiskMatrix: buildDefectRiskMatrix(profile, normSvc, cohort, repairCreditScenarios),
    repairCreditScenarios,
    jurisdictionAndGeologyNote: `${profile.countyJurisdictionNote} ${profile.radonZoneGuidance}`,
    localNeighborhoodNames: profile.exactNeighborhoods.map((n) => n.name),
    fieldTelemetryNote,
    deCannibalizationLink: {
      href: `/services/buyer-inspection/${profile.slug}`,
      label: `${profile.city}, GA Buyer Home Inspection (From $345)`
    },
    faqs: buildServiceCityFaqs(profile, normSvc, svc, cohort, repairCreditScenarios, seed),
    sourceCitation: profile.sourceCitation
  };
}

export function buildCityGuideFaqs(citySlug) {
  const p = buildCityHousingProfile(citySlug);
  if (!p) return [];
  const cohort = COHORT_SPECS[p.dominantCohort];
  const seed = `${p.slug}|city-guide`;
  const [e1, e2] = p.topEras;
  const topTrade = calcTradeRange(cohort.trades[0], p.zip, p.medianHomeValue);
  const secTrade = calcTradeRange(cohort.trades[1], p.zip, p.medianHomeValue);
  const radonTrade = calcTradeRange('radon_mitigation', p.zip, p.medianHomeValue);
  const buyerHref = `/services/buyer-inspection/${p.slug}`;
  const dekalbNote = p.county === 'DeKalb'
    ? ' Remember that DeKalb County requires a Low-Flow Plumbing Certificate strictly on qualifying pre-1993 sales inside unincorporated DeKalb parcels (confirmed via the county Tax District field, not mailing city name); call (678) 480-2110 for a quote.'
    : '';
  const nbhdNote = p.exactNeighborhoods.length
    ? ` In areas such as ${p.exactNeighborhoods.slice(0, 3).map((n) => n.name).join(', ')}, `
    : ' Across local subdivisions, ';
  const telNote = p.telemetry.cityCompletedCount !== null
    ? ` Our inspectors have completed ${p.telemetry.cityCompletedCount} residential evaluations in ${p.city}.`
    : '';

  const q1 = [
    `What housing-age risks show up most often in ${p.city}, GA?`,
    `How does ${p.city}'s ${p.medianYearBuilt} median build year shape local home inspections?`,
    `Which construction-era systems need close attention across ${p.city}'s ${fmtNum(p.housingUnits)} homes?`,
    `What should ${p.city} buyers watch for given local 2020-2024 Census housing ages?`,
    `Why do ${e1.label} builds drive inspection checklists in ${p.city}?`
  ][hashIdx(`${seed}|q1`, 5)];
  const a1 = [
    `2020-2024 Census figures count ${fmtNum(p.housingUnits)} housing units in ${p.city} with a ${p.medianYearBuilt} median build year: ${e1.sharePct}% (${fmtNum(e1.count)} units) date to ${e1.label} and ${e2.sharePct}% to ${e2.label}. In that ${cohort.label} cohort, we check ${cohort.primarySystems.slice(0, 3).join(', ')}. Under contract on a house? Review our <a href="${buyerHref}">${p.city}, GA buyer home inspection page</a> (From $345 houses; From $295 condos and townhomes).`,
    `Across ${p.city} (${fmtNum(p.population)} residents), ${fmtPct(p.pctBuiltBefore1980)} of dwellings predate 1980 and ${fmtPct(p.pctBuilt2020Plus)} were completed from 2020 onward.${nbhdNote}those ${cohort.shortEra} routinely expose ${cohort.primarySystems.slice(0, 3).join(', ')}.${telNote} See full buyer due-diligence options on our <a href="${buyerHref}">${p.city} buyer inspection page</a>.`,
    `${describeCountyDelta(p)} Because ${fmtNum(e1.count)} local units come from ${e1.label}, our two-inspector team focuses closely on ${cohort.primarySystems[0]}, ${cohort.primarySystems[1]}, and ${cohort.secondarySystems[0]}. Buyers scheduling during due diligence can start on the <a href="${buyerHref}">${p.city} buyer home inspection guide</a>.`,
    `Age matters more than fresh paint in ${p.city}. With ${fmtPct(p.pctBuiltBefore1960)} of homes built before 1960 and a ${p.medianYearBuilt} midpoint, buyers commonly face ${cohort.primarySystems[0]}, ${cohort.primarySystems[1]}, and ${cohort.primarySystems[2]}.${telNote} Check scope and instant booking via our <a href="${buyerHref}">${p.city} buyer inspection page</a>.`,
    `Roughly ${e1.sharePct}% of ${p.city}'s ${fmtNum(p.housingUnits)} homes were framed ${e1.label.toLowerCase()}, followed by ${fmtNum(e2.count)} units from ${e2.label}.${nbhdNote}that age bracket points our checks toward ${cohort.primarySystems[0]}, ${cohort.primarySystems[2]}, and ${cohort.secondarySystems[1]}. Visit our <a href="${buyerHref}">${p.city}, GA home inspection page</a> when you go under contract.`
  ][hashIdx(`${seed}|a1`, 5)];

  const q2 = [
    `How much does a home inspection cost in ${p.city}, GA for houses vs. townhomes?`,
    `What is Foresight's pricing structure for ${p.city}'s housing stock (${fmtPct(p.pctSingleFamilyDetached)} detached)?`,
    `How do inspection fees work across single-family homes, condos, and new builds in ${p.city}?`,
    `What should I budget for residential or add-on inspections in ${p.city} (${p.zip})?`,
    `What do single-family and townhome inspections cost in ${p.city}?`
  ][hashIdx(`${seed}|q2`, 5)];
  const a2 = [
    `${p.city} has ${fmtPct(p.pctSingleFamilyDetached)} detached single-family homes and ${fmtPct(p.pctAttachedOrMultiUnit)} condos, townhomes, or multi-unit dwellings. Houses start From $345 (buyer, pre-listing, and 11-month warranty), condos and townhomes start From $295, Pre-Drywall starts From $275, and Final New Construction starts From $400. Sewer scopes, radon, termite/WDO, mold, pool/spa, and commercial PCA are Call (678) 480-2110 for Quote.`,
    `Detached home inspections in ${p.city} (${fmtPct(p.pctSingleFamilyDetached)} of units) start From $345, while condos and townhomes (${fmtPct(p.pctAttachedOrMultiUnit)} attached or multi-unit) start From $295. New-build phases run From $275 for Pre-Drywall and From $400 for Final New Construction. Specialized tests are custom-quoted at (678) 480-2110; unfinished crawlspaces, unfinished basements, and 50+ year vintage homes add $75 each.`,
    `Plan on From $345 for a detached ${p.city} house or From $295 for a condo or townhome. Pre-Drywall framing checks start From $275 and Final New Construction starts From $400; add $75 each if your home is 50+ years old or has an unfinished crawlspace or basement. Call (678) 480-2110 for Quote on radon, sewer video, WDO termite, mold, or pool testing.`,
    `Foresight keeps ${p.city} (${p.zip}) residential pricing straightforward: From $345 for buyer, pre-listing, or 11-month warranty inspections on single-family homes, From $295 for townhomes and condos, From $275 for Pre-Drywall, and From $400 for Final New Construction. Verified licensed Georgia Realtors receive a -$25 discount with an active GREC license number; all auxiliary services are Call (678) 480-2110 for Quote.`,
    `With ${fmtNum(p.housingUnits)} homes split ${fmtPct(p.pctSingleFamilyDetached)} detached and ${fmtPct(p.pctTownhomeAttached)} attached townhomes in ${p.city}, residential rates start From $345 for houses and From $295 for attached units. Pre-Drywall runs From $275, Final New Construction From $400, and auxiliary diagnostics (sewer, radon, termite/WDO, mold, pool/spa) are Call (678) 480-2110 for Quote.`
  ][hashIdx(`${seed}|a2`, 5)];

  const q3 = [
    `Is ${p.city} (${p.county} County) in EPA Radon Zone 1 or Zone 2?`,
    `Do homes in ${p.city}, GA need 48-hour electronic radon testing?`,
    `What is the official EPA Radon Zone rating for ${p.city} and ${p.county} County?`,
    `How serious is indoor radon risk under ${p.city} slabs and crawlspaces?`,
    `Should buyers order a continuous radon test in ${p.city} (${p.zip})?`
  ][hashIdx(`${seed}|q3`, 5)];
  const a3 = [
    `${p.radonZoneGuidance} Since readings vary widely between next-door houses, we run a 48-hour continuous electronic monitor on the lowest livable floor (Call (678) 480-2110 for Quote). Active mitigation in ZIP ${p.zip} averages ${radonTrade.rangeText} if levels hit 4.0 pCi/L.`,
    `${p.city} belongs to ${p.county} County, rated ${p.radonZoneLabel}. Our 48-hour electronic radon monitors log hourly pCi/L data under closed-house conditions (Call (678) 480-2110 for Quote) so you can negotiate mitigation (${radonTrade.rangeText} in ZIP ${p.zip}) before closing.`,
    `Under federal EPA maps, ${p.county} County is Zone ${p.radonZone} (${p.radonZone === 1 ? 'high potential over 4.0 pCi/L' : 'moderate 2.0-4.0 pCi/L predicted average'}). Testing is the only way to check an individual ${p.city} slab or crawlspace; call (678) 480-2110 for a 48-hour test quote.`,
    `Yes, testing makes sense across ${p.city}'s ${fmtNum(p.housingUnits)} properties because ${p.county} County carries an ${p.radonZoneLabel} rating. Continuous 48-hour monitoring (Call (678) 480-2110 for Quote) delivers an hourly chart ready for repair talks (typical ZIP ${p.zip} mitigation: ${radonTrade.rangeText}).`,
    `EPA Zone ${p.radonZone} covers ${p.city} and the rest of ${p.county} County. ${p.radonZone === 1 ? 'Granite-bearing geology elevates indoor gas risk across slabs and basements.' : 'Even in Zone 2, enclosed crawlspaces and lower levels can exceed 4.0 pCi/L.'} Call (678) 480-2110 for Quote on 48-hour continuous testing.`
  ][hashIdx(`${seed}|a3`, 5)];

  const muni = describeMunicipalStatus(p);
  const q4 = [
    `What repair credits do ${p.city} buyers typically negotiate on a ${fmtMoney(p.medianHomeValue)} home?`,
    `How do ZIP ${p.zip} contractor costs compare to ${p.city}'s median home value?`,
    `Should ${p.city} buyers add a sewer scope or crawlspace moisture check before closing?`,
    `Which hidden defects carry the biggest price tag in ${p.city}, GA?`,
    `How do local contractor estimates shape due-diligence credits in ${p.city}?`
  ][hashIdx(`${seed}|q4`, 5)];
  const a4 = [
    `${describeCountyDelta(p)} Regional contractor cost data for ZIP ${p.zip} (${topTrade.regionLabel}) puts ${topTrade.label.toLowerCase()} at ${topTrade.rangeText}${topTrade.pctOfMedianHome ? ` (${topTrade.pctOfMedianHome}% of the ${fmtMoney(p.medianHomeValue)} median price)` : ''} and ${secTrade.label.toLowerCase()} at ${secTrade.rangeText}. Our same-day interactive digital report hands your agent clean numbers for a Georgia Repair Amendment.`,
    `At ${p.city}'s ${fmtMoney(p.medianHomeValue)} median value, a hidden mechanical or drain line repair takes a real bite out of cash to close. In ZIP ${p.zip}, typical trade allowances run ${topTrade.rangeText} for ${topTrade.label.toLowerCase()} and ${secTrade.rangeText} for ${secTrade.label.toLowerCase()}. Bundle a sewer video scope or WDO check (Call (678) 480-2110 for Quote) with your <a href="${buyerHref}">${p.city} buyer inspection</a>.`,
    `In ZIP ${p.zip} (${topTrade.regionLabel}), replacing ${topTrade.label.toLowerCase()} averages ${fmtMoney(topTrade.medianCost)} (${topTrade.rangeText}), while ${secTrade.label.toLowerCase()} averages ${fmtMoney(secTrade.medianCost)} (${secTrade.rangeText}). Exporting photo-backed items through our Digital Repair Request Builder speeds up closing-credit agreements before due diligence expires.`,
    `Contractors working around ${p.city} quote roughly ${topTrade.rangeText} for ${topTrade.label.toLowerCase()} and ${secTrade.rangeText} for ${secTrade.label.toLowerCase()}. On a ${fmtMoney(p.medianHomeValue)} purchase, documenting those findings clearly often saves buyers thousands at closing.`,
    `Major trade repairs in ${p.city} (${p.zip}) routinely dwarf the From $345 house inspection fee: ${topTrade.label.toLowerCase()} runs ${topTrade.rangeText} and ${secTrade.label.toLowerCase()} runs ${secTrade.rangeText}. See how our two-inspector check documents repair scopes on the <a href="${buyerHref}">${p.city} buyer home inspection page</a>.`
  ][hashIdx(`${seed}|a4`, 5)];

  const q5 = [
    `How do ${p.county} County and municipal permitting rules affect ${p.city} properties?`,
    `What local soil, water-line, and jurisdiction factors apply in ${p.city}, GA?`,
    `What makes ${p.city} different from unincorporated ${p.county} County during due diligence?`,
    `What local code and drainage conditions do inspectors check in ${p.city}?`,
    `Do municipal boundaries change what buyers verify in ${p.city} (${p.zip})?`
  ][hashIdx(`${seed}|q5`, 5)];
  const a5 = [
    `${muni} ${p.countySoilNote} ${p.countyWaterNote}${dekalbNote}`,
    `Yes. ${muni} Our inspectors also look closely at local site drainage: ${p.countySoilNote}${telNote}${dekalbNote}`,
    `${muni} On buried piping and utilities: ${p.countyWaterNote}${dekalbNote}`,
    `Local red clay and municipal lines both shape due diligence in ${p.city}. ${muni} ${p.countySoilNote}${dekalbNote}`,
    `${p.countyWaterNote} ${muni}${telNote}${dekalbNote}`
  ][hashIdx(`${seed}|a5`, 5)];

  const q6 = [
    `Why do ${p.city} buyers and investors choose Foresight's two-inspector team?`,
    `What warranty and thermal imaging come with a residential inspection in ${p.city}?`,
    `How do ${p.city}'s ${fmtPct(p.pctOwnerOccupied)} owner-occupied and rental markets benefit from two inspectors?`,
    `What is included in every full residential inspection in ${p.city}, GA?`,
    `How fast are inspection reports and warranties delivered for ${p.city} closings?`
  ][hashIdx(`${seed}|q6`, 5)];
  const a6 = [
    `Across ${p.city}'s ${fmtPct(p.pctOwnerOccupied)} owner-occupied and ${fmtPct(p.pctRenterOccupied)} renter-occupied households, families and investors both want crisp answers fast. Certified Master Inspector Christopher Boykin (CMI #MICB-1082) leads a two-inspector crew dividing structural and mechanical work in parallel to prevent solo fatigue. Every full residential visit includes calibrated infrared thermal scans, 4K drone roof views, same-day digital delivery, and $35,000 in combined protection ($10,000 Elite Master Warranty, $0 deductible, plus InterNACHI's $25,000 Honor Guarantee).`,
    `Whether you're closing on a primary home (${fmtPct(p.pctOwnerOccupied)} of ${p.city} occupied units) or a rental (${fmtPct(p.pctRenterOccupied)} renter-occupied${p.medianGrossRent ? `, median rent ${fmtMoney(p.medianGrossRent)}/mo` : ''}), sending two certified inspectors means zero shortcuts from fatigue. Calibrated infrared cameras, 4K aerial roof drone scans, interactive digital reports within 24 hours, and $35,000 in combined warranty protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee) come included on qualifying full inspections.`,
    `One inspector climbing roofs and crawlspaces alone gets tired; two certified inspectors in ${p.city} split exterior, roof, and foundation from electrical, plumbing, and HVAC. You receive a same-day interactive digital report ready for your Georgia Repair Amendment, plus $35,000 combined protection ($10,000 Elite Master Warranty at $0 deductible and $25,000 InterNACHI Honor Guarantee). Sunday appointments are By Appointment Only.`,
    `Every full ${p.city} residential inspection pairs two certified inspectors with calibrated infrared thermal imaging, 4K drone roof photography, active SUPRA eKEY access, and same-day reporting. Qualifying full inspections carry $35,000 in combined coverage ($10,000 Elite Master Warranty, $0 deductible, plus InterNACHI's $25,000 Honor Guarantee). Book directly from our <a href="${buyerHref}">${p.city} buyer inspection page</a>.`,
    `Foresight sends two inspectors on every ${p.city} property so structural framing, roof flashings, crawlspace moisture, panels, and HVAC all receive dedicated checks. Reports arrive the same day (always within 24 hours), backed by $35,000 in combined protection ($10,000 Elite Master Warranty with $0 deductible plus InterNACHI's $25,000 Honor Guarantee) on qualifying full residential inspections.`
  ][hashIdx(`${seed}|a6`, 5)];

  return [
    { q: q1, a: a1 },
    { q: q2, a: a2 },
    { q: q3, a: a3 },
    { q: q4, a: a4 },
    { q: q5, a: a5 },
    { q: q6, a: a6 }
  ];
}

export function buildCountyGuideSynthesis(countySlug) {
  const norm = toSlug(countySlug);
  const counties = readJson('data/county-census-2024.json', []);
  const co = counties.find((c) => c.slug === norm || toSlug(c.county) === norm || `${toSlug(c.county)}-county` === norm);
  if (!co) return null;

  const citiesCensus = readJson('data/city-census-2024.json', []);
  const telemetry = readJson('data/local-field-telemetry.json', {});
  const countyMeta = readJson('data/counties-pseo.json', []).find((c) => c.slug === co.slug) || {};
  const radon = getRadonInfo(co.county);
  const eraRows = buildEraRows(co);
  const topEras = [...eraRows].sort((a, b) => b.sharePct - a.sharePct).slice(0, 2);
  const dominantCohort = classifyCohort(co);
  const cohort = COHORT_SPECS[dominantCohort];
  const j = COUNTY_JURISDICTION[co.county] || {
    permitting: `${co.name} handles unincorporated residential permitting alongside incorporated municipal offices.`,
    soil: 'Piedmont red clay soils create seasonal foundation settlement and moisture pressure.',
    waterRule: 'Both older sewer lines and newer subdivision drains warrant verification before closing.'
  };

  const countyCities = citiesCensus
    .filter((c) => String(c.county || '').toLowerCase() === co.county.toLowerCase())
    .sort((a, b) => (b.population || 0) - (a.population || 0));

  const cityComparisonRows = countyCities.map((c) => ({
    slug: c.slug, city: c.city, zip: c.zip, population: c.population,
    housingUnits: c.housingUnits, medianYearBuilt: c.medianYearBuilt,
    medianHomeValue: c.medianHomeValue, pctOwnerOccupied: c.pctOwnerOccupied,
    pctSingleFamilyDetached: c.pctSingleFamilyDetached, pctBuiltBefore1980: c.pctBuiltBefore1980,
    pctBuilt2020Plus: c.pctBuilt2020Plus, dominantCohort: classifyCohort(c),
    wikidataUri: c.wikidataUri
  }));

  const byAge = [...countyCities].filter((c) => c.medianYearBuilt).sort((a, b) => a.medianYearBuilt - b.medianYearBuilt);
  const oldestCity = byAge[0] || null;
  const newestCity = byAge[byAge.length - 1] || null;
  const byVal = [...countyCities].filter((c) => c.medianHomeValue).sort((a, b) => a.medianHomeValue - b.medianHomeValue);
  const highestValCity = byVal[byVal.length - 1] || null;
  const repZip = countyCities[0]?.zip || '30005';
  const corridor = telemetry?.countyCorridors?.[co.county] || null;
  const topTrade = calcTradeRange(cohort.trades[0], repZip, co.medianHomeValue);
  const secTrade = calcTradeRange(cohort.trades[1], repZip, co.medianHomeValue);
  const radonTrade = calcTradeRange('radon_mitigation', repZip, co.medianHomeValue);

  const spreadLine = (oldestCity && newestCity && oldestCity.slug !== newestCity.slug)
    ? `Inside ${co.name}, housing ages span from ${oldestCity.city} (median build year ${oldestCity.medianYearBuilt}, ${fmtPct(oldestCity.pctBuiltBefore1980)} pre-1980) to ${newestCity.city} (median build year ${newestCity.medianYearBuilt}, ${fmtPct(newestCity.pctBuilt2020Plus)} built 2020 or later).`
    : `Centered around ${co.seat}, ${co.name}'s ${fmtNum(co.housingUnits)} housing units carry a ${co.medianYearBuilt} median build year with ${fmtPct(co.pctBuiltBefore1980)} built before 1980 and ${fmtPct(co.pctBuilt2020Plus)} built 2020 or later.`;

  const summaryParagraphs = [
    `2020-2024 U.S. Census estimates place ${co.name} at ${fmtNum(co.population)} residents and ${fmtNum(co.housingUnits)} housing units, with a median build year of ${co.medianYearBuilt} and a median home value of ${fmtMoney(co.medianHomeValue)}. The largest share of homes was constructed ${topEras[0].label.toLowerCase()} (${topEras[0].sharePct}%, or ${fmtNum(topEras[0].count)} units), followed by ${topEras[1].label.toLowerCase()} (${topEras[1].sharePct}%).`,
    `${spreadLine} Ownership across ${co.name} runs ${fmtPct(co.pctOwnerOccupied)} owner-occupied versus ${fmtPct(co.pctRenterOccupied)} renter-occupied, while ${fmtPct(co.pctSingleFamilyDetached)} of dwellings are detached single-family homes and ${fmtPct(co.pctAttachedOrMultiUnit)} are townhomes, condos, or multi-unit buildings.`,
    `Field priorities across ${co.name} center on ${cohort.primarySystems.slice(0, 3).join(', ')}. ${radon.radonZoneGuidance}${corridor?.inspectedCount ? ` Foresight has completed ${corridor.inspectedCount} documented inspections across ${co.name} (${corridor.highwayCorridors}).` : (corridor?.highwayCorridors ? ` Our two-inspector teams serve ${co.name} daily via ${corridor.highwayCorridors}.` : '')}`
  ];

  const municipalVsUnincorporatedGuide = {
    heading: `Municipal vs. Unincorporated Permitting and Code Context in ${co.name}`,
    body: `${j.permitting} ${j.soil} ${j.waterRule}`,
    keyPoints: [
      `County Seat & Permitting Authority: ${co.seat} (${countyMeta.buildingCodeFocus || `${co.name} residential IRC and Georgia Energy Code enforcement`}).`,
      `Environmental Classification: ${radon.radonZoneLabel} — ${radon.radonZoneGuidance}`,
      co.county === 'DeKalb'
        ? 'Unincorporated DeKalb Low-Flow Rule: Applies strictly to qualifying pre-1993 sales inside unincorporated DeKalb County parcels (verified via the DeKalb Tax District field, never assumed by mailing city name).'
        : `Water, Sewer & Soil Focus: ${j.waterRule}`
    ]
  };

  const seed = `${co.slug}|county-guide`;
  const faqs = [
    {
      q: [
        `How old is the typical house in ${co.name}, GA under 2020-2024 Census data?`,
        `What building-era risks stand out across ${co.name}'s ${fmtNum(co.housingUnits)} homes?`,
        `Which housing eras drive inspection findings in ${co.name}, GA?`,
        `How does housing age vary from city to city across ${co.name}?`
      ][hashIdx(`${seed}|q1`, 4)],
      a: [
        `U.S. Census 2020-2024 tables report a ${co.medianYearBuilt} median build year across ${co.name}'s ${fmtNum(co.housingUnits)} housing units, with ${topEras[0].sharePct}% built ${topEras[0].label.toLowerCase()} and ${fmtPct(co.pctBuiltBefore1980)} predating 1980. ${spreadLine} Our inspectors focus closely on ${cohort.primarySystems.slice(0, 3).join(', ')}.`,
        `Around ${co.seat} and across ${co.name}'s ${fmtNum(co.population)} residents, ${fmtNum(topEras[0].count)} homes date to ${topEras[0].label} (${topEras[0].sharePct}%) and ${fmtPct(co.pctBuilt2020Plus)} arrived from 2020 onward. ${spreadLine} Expect our two-inspector walkthrough to check ${cohort.primarySystems[0]}, ${cohort.primarySystems[1]}, and ${cohort.secondarySystems[0]}.`,
        `With a countywide median build year of ${co.medianYearBuilt} (${fmtPct(co.pctBuiltBefore1960)} built before 1960), ${co.name} sits in the ${cohort.label} cohort. ${spreadLine} Key inspection checks center on ${cohort.primarySystems.slice(0, 3).join(', ')}.`,
        `${spreadLine} Countywide, ${topEras[0].label} accounts for ${topEras[0].sharePct}% of ${co.name}'s ${fmtNum(co.housingUnits)} dwellings, followed by ${topEras[1].label} (${topEras[1].sharePct}%), putting ${cohort.primarySystems[0]} and ${cohort.primarySystems[1]} at the top of our field checklist.`
      ][hashIdx(`${seed}|a1`, 4)]
    },
    {
      q: [
        `What do home inspections cost in ${co.name}, GA?`,
        `How does Foresight price detached houses, townhomes, and new builds in ${co.name}?`,
        `What is the fee schedule for residential and add-on inspections across ${co.name}?`,
        `How much should ${co.name} buyers budget for a residential inspection?`
      ][hashIdx(`${seed}|q2`, 4)],
      a: [
        `Across ${co.name} (${fmtPct(co.pctSingleFamilyDetached)} detached houses and ${fmtPct(co.pctAttachedOrMultiUnit)} condos, townhomes, or multi-unit buildings), single-family buyer, pre-listing, and 11-month builder warranty inspections start From $345, condos and townhomes start From $295, Pre-Drywall starts From $275, and Final New Construction starts From $400. Auxiliary services and commercial PCA are Call (678) 480-2110 for Quote; add $75 each for 50+ year homes, unfinished crawlspaces, or unfinished basements.`,
        `Detached residential inspections around ${co.seat} and throughout ${co.name} start From $345 (${fmtPct(co.pctSingleFamilyDetached)} of county housing stock), while condos and townhomes start From $295. Phase 1 Pre-Drywall runs From $275 and Final New Construction runs From $400. Sewer video scopes, 48-hour radon tests, WDO termite reports, mold air sampling, and pool inspections are custom-quoted at (678) 480-2110.`,
        `Budget From $345 for a detached ${co.name} house, From $295 for a townhome or condo, From $275 for Pre-Drywall framing, and From $400 for Final New Construction. Verified licensed Georgia Realtors receive a -$25 discount with an active GREC license number; unfinished crawlspaces, unfinished basements, and vintage 50+ year homes add $75 each. Call (678) 480-2110 for Quote on specialized add-ons.`,
        `Foresight's ${co.name} residential schedule starts From $345 for buyer, seller pre-listing, and 11-month warranty inspections on single-family homes (${fmtPct(co.pctSingleFamilyDetached)} of county units) and From $295 for attached condos or townhomes. New-build phases start From $275 (Pre-Drywall) and From $400 (Final); sewer, radon, termite/WDO, mold, pool/spa, and commercial PCA are Call (678) 480-2110 for Quote.`
      ][hashIdx(`${seed}|a2`, 4)]
    },
    {
      q: [
        `Is ${co.name}, GA in EPA Radon Zone 1 or Zone 2?`,
        `What does ${radon.radonZoneLabel} mean for ${co.name} homebuyers?`,
        `Do homes in ${co.name} need continuous 48-hour radon testing?`,
        `What radon risk zone applies to basements and slabs in ${co.name}?`
      ][hashIdx(`${seed}|q3`, 4)],
      a: [
        `${radon.radonZoneGuidance} Because readings can differ sharply from lot to lot even in the same subdivision, we run 48-hour continuous electronic monitoring (Call (678) 480-2110 for Quote). Active mitigation across ${co.name} typically costs ${radonTrade.rangeText} when average levels reach 4.0 pCi/L.`,
        `Federal EPA maps place ${co.name} in ${radon.radonZoneLabel}. Testing with a 48-hour continuous electronic monitor (Call (678) 480-2110 for Quote) logs hourly pCi/L levels before closing; active sub-slab mitigation averages ${radonTrade.rangeText} in this area.`,
        `${co.name} carries an EPA Zone ${radon.radonZone} designation (${radon.radonZone === 1 ? 'high potential above 4.0 pCi/L' : 'moderate 2.0-4.0 pCi/L predicted average'}). Calling (678) 480-2110 for a 48-hour radon test quote gives you hard numbers during Georgia due diligence (typical mitigation range: ${radonTrade.rangeText}).`,
        `Yes, closed-house 48-hour electronic radon testing is smart anywhere in ${co.name} (${radon.radonZoneLabel}). ${radon.radonZone === 1 ? 'North Georgia granite formations drive elevated soil gas through slabs and crawlspaces.' : 'Even in Zone 2 counties, enclosed crawlspaces and finished basements can exceed the 4.0 pCi/L EPA action level.'} Call (678) 480-2110 for Quote.`
      ][hashIdx(`${seed}|a3`, 4)]
    },
    {
      q: [
        `How do municipal and unincorporated building permits differ in ${co.name}?`,
        `What local permitting and soil rules should ${co.name} buyers check before closing?`,
        `Why do city limits matter during due diligence in ${co.name}, GA?`,
        `How do ${co.seat} and unincorporated ${co.name} building rules compare?`
      ][hashIdx(`${seed}|q4`, 4)],
      a: `${j.permitting} ${j.soil} ${j.waterRule}`
    },
    {
      q: [
        `How much repair amendment credit do ${co.name} buyers negotiate on a ${fmtMoney(co.medianHomeValue)} home?`,
        `What do major trade defects cost relative to ${co.name}'s median home value?`,
        `Which inspection findings create the largest seller credits in ${co.name}?`,
        `How do ${topTrade.regionLabel} contractor rates impact ${co.name} negotiations?`
      ][hashIdx(`${seed}|q5`, 4)],
      a: [
        `${co.name}'s median home value is ${fmtMoney(co.medianHomeValue)}${highestValCity ? ` (reaching ${fmtMoney(highestValCity.medianHomeValue)} in ${highestValCity.city})` : ''}. Regional contractor cost data for ${topTrade.regionLabel} puts ${topTrade.label.toLowerCase()} at ${topTrade.rangeText} and ${secTrade.label.toLowerCase()} at ${secTrade.rangeText}. Our Digital Repair Request Builder exports photo-backed scopes for your Georgia Repair Amendment.`,
        `On a ${fmtMoney(co.medianHomeValue)} ${co.name} property, major trade repairs routinely run ${topTrade.rangeText} for ${topTrade.label.toLowerCase()} and ${secTrade.rangeText} for ${secTrade.label.toLowerCase()} under ${topTrade.regionLabel} labor pricing. Clean photo and thermal documentation lets buyers request seller closing credits before deadlines expire.`,
        `With ${fmtPct(co.pctOwnerOccupied)} owner-occupied households and a ${fmtMoney(co.medianHomeValue)} countywide median price, buyers in ${co.name} rely on itemized findings to negotiate credits. Local trade estimates average ${fmtMoney(topTrade.medianCost)} for ${topTrade.label.toLowerCase()} and ${fmtMoney(secTrade.medianCost)} for ${secTrade.label.toLowerCase()}.`,
        `Regional contractor cost data across ${co.name} (${topTrade.regionLabel}) shows ${topTrade.label.toLowerCase()} at ${topTrade.rangeText} and ${secTrade.label.toLowerCase()} at ${secTrade.rangeText}. Pairing your interactive digital report with realistic local repair numbers keeps due-diligence talks grounded.`
      ][hashIdx(`${seed}|a5`, 4)]
    },
    {
      q: [
        `What warranty and inspection tech come with a Foresight inspection in ${co.name}?`,
        `Why does Foresight dispatch two certified inspectors across ${co.name}, GA?`,
        `How fast are residential inspection reports delivered in ${co.name}?`,
        `What sets Foresight's ${co.name} two-inspector team apart?`
      ][hashIdx(`${seed}|q6`, 4)],
      a: [
        `Every full residential inspection in ${co.name} dispatches two certified inspectors led by Certified Master Inspector Christopher Boykin (CMI #MICB-1082), splitting structural and mechanical systems in parallel to prevent solo fatigue. Calibrated infrared thermal camera scans, 4K drone roof imagery, same-day digital delivery, active SUPRA eKEY access, and $35,000 in combined protection ($10,000 Elite Master Warranty, $0 deductible, plus InterNACHI's $25,000 Honor Guarantee) come included; Sunday hours are By Appointment Only.`,
        `Across ${co.name}'s ${fmtNum(co.housingUnits)} homes, sending two inspectors eliminates solo-inspector fatigue by dividing exterior, roof, and foundation from electrical, plumbing, and HVAC. Same-day interactive digital reports arrive within 24 hours, backed by $35,000 in combined coverage ($10,000 Elite Master Warranty with $0 deductible and $25,000 InterNACHI Honor Guarantee) on qualifying full residential visits.`,
        `Reports for ${co.name} closings arrive the same day (always within 24 hours) via our interactive digital report platform with Digital Repair Request Builder. Each full residential appointment pairs two certified inspectors with calibrated infrared thermal cameras, 4K aerial roof drones, and $35,000 in combined warranty protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee).`,
        `Foresight sends a two-inspector crew across ${co.name} (${corridor?.highwayCorridors || `${co.seat} and surrounding corridors`}) with calibrated infrared imaging, 4K roof drones, and SUPRA eKEY access. Qualifying full residential inspections include $35,000 in combined protection ($10,000 Elite Master Warranty at $0 deductible plus InterNACHI's $25,000 Honor Guarantee); Sunday appointments are By Appointment Only.`
      ][hashIdx(`${seed}|a6`, 4)]
    }
  ];

  return {
    slug: co.slug, name: co.name, county: co.county, seat: co.seat,
    acsName: co.acsName, acsYear: co.acsYear, retrievedOn: co.retrieved_on,
    sourceUrl: co.source_url, wikidataUri: co.wikidataUri,
    ...radon, dominantCohort, cohortLabel: cohort.label,
    population: co.population, housingUnits: co.housingUnits,
    medianYearBuilt: co.medianYearBuilt, medianHomeValue: co.medianHomeValue,
    medianGrossRent: co.medianGrossRent, medianHouseholdIncome: co.medianHouseholdIncome,
    pctOwnerOccupied: co.pctOwnerOccupied, pctRenterOccupied: co.pctRenterOccupied,
    pctSingleFamilyDetached: co.pctSingleFamilyDetached, pctTownhomeAttached: co.pctTownhomeAttached,
    pctMultiUnit: co.pctMultiUnit, pctAttachedOrMultiUnit: co.pctAttachedOrMultiUnit,
    pctBuiltBefore1980: co.pctBuiltBefore1980, pctBuiltBefore1960: co.pctBuiltBefore1960,
    pctBuilt2020Plus: co.pctBuilt2020Plus,
    eraRows, topEras, summaryParagraphs,
    municipalVsUnincorporatedGuide, cityComparisonRows, faqs,
    sourceCitation: `U.S. Census Bureau, American Community Survey ${co.acsYear} estimates for ${co.acsName} (tables B01003, B19013, B25003, B25024, B25034, B25035, B25064, B25077), retrieved ${co.retrieved_on}.`
  };
}
