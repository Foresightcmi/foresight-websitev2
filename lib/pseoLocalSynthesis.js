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

function pickSlot(seed, slot, arr) {
  if (!arr || arr.length === 0) return '';
  if (arr.length === 1) return arr[0];
  return arr[hashIdx(`${seed}|${slot}`, arr.length)];
}

function anOrA(phrase) {
  const s = String(phrase || '').trim();
  if (/^u(?:ni|s\b|se|til)/i.test(s)) return 'a';
  return /^(?:[aeiou]|11\b|8\b|80|18\b|iaq\b|epa\b|hvac\b|hourly|honest)/i.test(s) ? 'an' : 'a';
}

function shortRegion(regionLabel) {
  return String(regionLabel || 'Metro Atlanta').replace(/\s*\([^)]*\)/g, '').trim();
}

function fmtYears(n) {
  const abs = Math.abs(Number(n) || 0);
  return `${abs} ${abs === 1 ? 'year' : 'years'}`;
}

function countWordsWs(text) {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length;
}

function assembleCitableBlock(seed, coreSentences, tailPool, minWords = 141, maxWords = 157) {
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const base = clean(coreSentences.filter(Boolean).join(' '));
  const baseWc = countWordsWs(base);
  if (baseWc >= minWords && baseWc <= maxWords) return base;

  const tails = (tailPool || []).map(clean).filter(Boolean);
  const valid = [];

  if (baseWc < minWords) {
    for (const t of tails) {
      const candidate = `${base} ${t}`;
      const wc = countWordsWs(candidate);
      if (wc >= minWords && wc <= maxWords) valid.push(candidate);
    }
    if (valid.length === 0) {
      for (let i = 0; i < tails.length; i++) {
        for (let j = i + 1; j < tails.length; j++) {
          const candidate = `${base} ${tails[i]} ${tails[j]}`;
          const wc = countWordsWs(candidate);
          if (wc >= minWords && wc <= maxWords) valid.push(candidate);
        }
      }
    }
    if (valid.length === 0) {
      for (let i = 0; i < tails.length; i++) {
        for (let j = i + 1; j < tails.length; j++) {
          for (let k = j + 1; k < tails.length; k++) {
            const candidate = `${base} ${tails[i]} ${tails[j]} ${tails[k]}`;
            const wc = countWordsWs(candidate);
            if (wc >= minWords && wc <= maxWords) valid.push(candidate);
          }
        }
      }
    }
  } else if (baseWc > maxWords && coreSentences.length > 2) {
    const trimmedBase = clean(coreSentences.slice(0, -1).filter(Boolean).join(' '));
    const trimmedWc = countWordsWs(trimmedBase);
    if (trimmedWc >= minWords && trimmedWc <= maxWords) return trimmedBase;
    for (const t of tails) {
      const candidate = `${trimmedBase} ${t}`;
      const wc = countWordsWs(candidate);
      if (wc >= minWords && wc <= maxWords) valid.push(candidate);
    }
    if (valid.length === 0 && trimmedWc < minWords) {
      for (let i = 0; i < tails.length; i++) {
        for (let j = i + 1; j < tails.length; j++) {
          const candidate = `${trimmedBase} ${tails[i]} ${tails[j]}`;
          const wc = countWordsWs(candidate);
          if (wc >= minWords && wc <= maxWords) valid.push(candidate);
        }
      }
    }
  }

  if (valid.length > 0) {
    return pickSlot(seed, 'aio_pick', valid);
  }

  // Deterministic closest fallback if none landed exactly inside [minWords, maxWords]
  let best = base;
  let bestDist = Math.abs(baseWc - 149);
  for (const t of tails) {
    const c1 = `${base} ${t}`;
    const d1 = Math.abs(countWordsWs(c1) - 149);
    if (d1 < bestDist) { best = c1; bestDist = d1; }
  }
  return best;
}

function getFieldFindingsContext(countyName, medianYearBuilt, isNewBuild = false) {
  const study = readJson('data/field-findings-2026.json', null);
  if (!study) {
    return {
      studyN: 567,
      overallMean: 13.3,
      overallSafetyPct: 54.1,
      resaleMean: 14.7,
      resaleSafetyPct: 61.5,
      newBuildMean: 7.6,
      newBuildSafetyPct: 25,
      countyStat: null,
      ageBucketStat: null,
    };
  }
  const bare = String(countyName || '').replace(/\s+County$/i, '').trim().toLowerCase();
  const countyStat = (study.byCounty || []).find((c) => c.county.toLowerCase() === bare && c.n >= 10) || null;
  const age = medianYearBuilt ? Math.max(0, 2026 - Number(medianYearBuilt)) : 25;
  let bucketName = '11–25 Years';
  if (isNewBuild) bucketName = 'New Construction';
  else if (age < 5) bucketName = 'Under 5 Years';
  else if (age <= 10) bucketName = '5–10 Years';
  else if (age <= 25) bucketName = '11–25 Years';
  else if (age <= 50) bucketName = '26–50 Years';
  else bucketName = 'Over 50 Years';
  const ageBucketStat = (study.byAgeBucket || []).find((b) => b.ageBucket === bucketName) || null;
  return {
    studyN: study.methodology?.studyN || 567,
    overallMean: study.overall?.meanSummaryItemsPerHome || 13.3,
    overallSafetyPct: study.overall?.pctWithSafetyKeywordFlag || 54.1,
    resaleMean: study.byBuildStatus?.resale?.meanSummaryItemsPerHome || 14.7,
    resaleSafetyPct: study.byBuildStatus?.resale?.pctWithSafetyKeywordFlag || 61.5,
    newBuildMean: study.byBuildStatus?.newConstruction?.meanSummaryItemsPerHome || 7.6,
    newBuildSafetyPct: study.byBuildStatus?.newConstruction?.pctWithSafetyKeywordFlag || 25,
    countyStat,
    ageBucketStat,
  };
}

function tradeLabelVariant(tradeId, seed, fallbackLabel) {
  const map = {
    roof_replacement: ['full roof shingle replacement', 'architectural shingle re-roof', 'complete residential re-roofing', 'roof covering replacement', 'new shingle roof installation', 'full roof tear-off and shingle install'],
    hvac_replacement: ['primary HVAC system replacement', 'central heating and cooling replacement', 'condenser and air-handler replacement', 'full HVAC equipment swap', 'furnace and AC unit replacement', 'complete climate-control system replacement'],
    electrical_panel: ['main electrical panel upgrade', '200A breaker-box replacement', 'service-panel modernization', 'main distribution panel swap', 'obsolete breaker-panel replacement', 'residential electrical service upgrade'],
    polybutylene_plumbing: ['whole-home polybutylene repipe', 'full PEX supply-line repiping', 'gray polybutylene pipe replacement', 'complete domestic water repipe', 'interior supply-plumbing replacement', 'full copper or PEX repipe'],
    water_heater: ['water heater replacement', 'domestic hot-water tank install', 'new gas or electric water heater', 'residential water-heater swap'],
    structural_foundation: ['foundation stabilization and piering', 'helical pier footing repair', 'structural foundation underpinning', 'perimeter footing stabilization', 'basement wall bracing and piering'],
    deck_ledger: ['elevated deck ledger retrofit', 'structural deck-ledger bolting', 'exterior deck flashing and attachment repair', 'rear-deck structural ledger rebuild'],
    crawlspace_encapsulation: ['crawlspace moisture encapsulation', 'subfloor vapor-barrier and dehumidifier install', 'closed crawlspace sealing system', 'crawlspace drainage and poly encapsulation', 'subfloor moisture-control retrofit'],
    sewer_lateral: ['main sewer lateral repair', 'buried sewer-line replacement', 'underground main-drain excavation', 'house-to-main sewer pipe rebuild', 'exterior sewer lateral replacement'],
    radon_mitigation: ['active sub-slab radon mitigation', 'radon depressurization fan install', 'sub-slab radon vent system', 'active radon reduction installation'],
    termite_wdo_damage: ['subterranean termite treatment and sill repair', 'perimeter termiticide and joist repair', 'WDO structural wood repair and barrier', 'termite control and subfloor framing repair'],
    siding_stucco_windows: ['exterior cladding and flashing repairs', 'siding trim and window flashing rebuild', 'exterior envelope sealant and siding work', 'weather-barrier and kickout flashing repair']
  };
  const pool = map[tradeId];
  return pool ? pickSlot(seed, `tlv_${tradeId}`, pool) : String(fallbackLabel || '').toLowerCase();
}

function describeServicePrice(normSvc, city, zip, seed) {
  if (normSvc === 'buyer-inspection' || normSvc === 'pre-listing-inspection' || normSvc === '11-month-warranty-inspection') {
    return pickSlot(seed, 'dsp_std', [
      `From $345 for ${city} houses and townhomes (condos From $295)`,
      `houses and townhomes in ${city} starting From $345, condos From $295`,
      `ZIP ${zip} detached and townhome rates From $345 (From $295 for condos)`,
      `starting at $345 for ${city} single-family or townhome visits and $295 for condos`,
      `From $345 on ${city} single-family properties and From $295 on condos`,
      `flat-tier ${city} pricing From $345 for houses/townhomes and From $295 for condos`
    ]);
  }
  if (normSvc === 'new-construction-inspection') {
    return pickSlot(seed, 'dsp_nc', [
      `From $345 for ${city} Final New Construction (Pre-Drywall From $275)`,
      `Final new-build checks in ${city} starting From $345, Phase 1 Pre-Drywall From $275`,
      `ZIP ${zip} final-phase rates From $345 (open-framing Pre-Drywall From $275)`,
      `starting at $345 for ${city} closing walkthroughs and $275 for Pre-Drywall framing`
    ]);
  }
  if (normSvc === 'pre-drywall-inspection') {
    return pickSlot(seed, 'dsp_pd', [
      `From $275 for ${city} Phase 1 Pre-Drywall (Final New Construction From $345)`,
      `open-wall framing checks in ${city} starting From $275, Final builds From $345`,
      `ZIP ${zip} Pre-Drywall rates From $275 (and From $345 at Final closing)`,
      `starting at $275 for ${city} bare-stud framing visits and $345 for Final inspections`
    ]);
  }
  if (normSvc === 'mold-testing') {
    return pickSlot(seed, 'dsp_mld', [
      `From $295 bundled with ${anOrA(city)} ${city} home inspection ($395 standalone)`,
      `$295 added to a full ${city} inspection or $395 standalone in ZIP ${zip}`,
      `bundled ${city} lab air sampling at $295 ($395 standalone visit)`,
      `ZIP ${zip} mold and air testing From $295 bundled ($395 standalone)`
    ]);
  }
  return pickSlot(seed, 'dsp_q', [
    `custom-quoted for ${city} at (678) 480-2110`,
    `quoted by phone for ZIP ${zip} at (678) 480-2110`,
    `Call (678) 480-2110 for your ${city} quote`,
    `phone-quoted for ${city} properties via (678) 480-2110`
  ]);
}

function haversineMiles(lat1, lon1, lat2, lon2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}

const SERVICE_LENS_POOLS = {
  'buyer-inspection': {
    tags: ['buyer inspection', 'resale check', 'due-diligence review', 'buyer walkthrough'],
    focus: ['roof and structural framing checks', 'panel, plumbing, and HVAC testing', 'exterior envelope and attic reviews', 'moisture, drainage, and utility verification', 'parallel structural and mechanical checks'],
    metric: ['resale closing credits', 'Georgia repair amendments', 'buyer repair concessions', 'closing credit negotiations', 'post-inspection price adjustments'],
    stepVerb: ['walking roofs, attics, and crawlspaces', 'testing breaker panels and HVAC splits', 'scanning exterior walls and foundations', 'checking supply lines and roof flashings', 'verifying framing, drainage, and utilities'],
    trades: ['roof_replacement', 'hvac_replacement', 'electrical_panel', 'sewer_lateral', 'crawlspace_encapsulation', 'water_heater']
  },
  'sewer-scope-inspection': {
    tags: ['sewer scope', 'drain camera', 'lateral video', 'main-line scan'],
    focus: ['200-ft fiber-optic drain scans', 'clay and cast-iron pipe checks', 'buried main-line video logging', 'tree-root and pipe-sag detection', 'cleanout-to-street lateral checks'],
    metric: ['sewer line credits', 'buried drain allowances', 'underground pipe repairs', 'main-line replacement credits', 'lateral excavation budgets'],
    stepVerb: ['pushing HD fiber-optic video from cleanout to street', 'measuring standing-water bellies and root intrusion', 'logging pipe material transitions and joint offsets', 'scanning buried drains beneath driveways and trees', 'mapping footage markers along the main sewer line'],
    trades: ['sewer_lateral', 'structural_foundation', 'crawlspace_encapsulation', 'water_heater', 'polybutylene_plumbing', 'siding_stucco_windows']
  },
  'radon-testing': {
    tags: ['radon test', 'soil-gas check', '48-hr radon', 'radon monitoring'],
    focus: ['48-hour closed-house pCi/L logging', 'continuous electronic radon tracking', 'hourly sub-slab gas readings', 'lowest-level radon air screening', 'EPA 4.0 pCi/L threshold testing'],
    metric: ['radon fan credits', 'mitigation install allowances', 'sub-slab depressurization credits', 'indoor radon reduction budgets', 'EPA mitigation negotiations'],
    stepVerb: ['placing continuous electronic monitors on the lowest livable floor', 'tracking 48 consecutive hourly radon concentration points', 'checking slab seams, sump crocks, and crawlspace barriers', 'logging closed-house barometric and soil-gas swings', 'verifying indoor levels against EPA 4.0 pCi/L limits'],
    trades: ['radon_mitigation', 'crawlspace_encapsulation', 'structural_foundation', 'hvac_replacement', 'roof_replacement', 'water_heater']
  },
  'termite-inspection': {
    tags: ['WDO termite', 'termite check', 'wood-pest review', 'GA WDO check'],
    focus: ['subterranean mud-tube probing', 'sill-plate and joist moisture checks', 'Official Georgia WDO clearance', 'wood-decay fungus and beetle checks', 'perimeter soil-to-wood screening'],
    metric: ['termite treatment credits', 'sill and joist repair credits', 'WDO barrier allowances', 'wood-rot remediation budgets', 'pest clearance negotiations'],
    stepVerb: ['probing perimeter footings and piers for shelter tubes', 'sounding floor joists and band beams for wood decay', 'checking subfloor moisture against the 19% decay line', 'documenting conducive mulch and porch wood contact', 'preparing Official Georgia Wood Infestation findings'],
    trades: ['termite_wdo_damage', 'crawlspace_encapsulation', 'deck_ledger', 'siding_stucco_windows', 'structural_foundation', 'roof_replacement']
  },
  'new-construction-inspection': {
    tags: ['new-build check', 'final build', 'new-home review', 'builder final'],
    focus: ['pre-closing grading and valley checks', 'attic insulation and baffle reviews', 'breaker labeling and HVAC balance', 'exterior flashing and siding gaps', 'independent superintendent punch lists'],
    metric: ['builder punch-list fixes', 'pre-closing trade corrections', 'superintendent repair tickets', 'new-build defect corrections', 'closing handoff adjustments'],
    stepVerb: ['checking lot drainage slope and downspout discharge', 'verifying attic truss clips and blown insulation depth', 'testing multi-zone heat pumps and GFCI/AFCI circuits', 'inspecting roof valleys, kickout flashing, and trim seals', 'documenting trade misses ahead of builder orientation'],
    trades: ['roof_replacement', 'hvac_replacement', 'siding_stucco_windows', 'electrical_panel', 'water_heater', 'sewer_lateral']
  },
  'pre-drywall-inspection': {
    tags: ['pre-drywall', 'framing check', 'rough-in review', 'Phase 1 check'],
    focus: ['open-stud load paths and ties', 'window pan and wrap flashing', 'nail plates and rough plumbing', 'truss gussets and fireblocking', 'bare-stud structural alignment'],
    metric: ['pre-sheetrock framing fixes', 'open-wall trade corrections', 'rough-in builder repairs', 'pre-insulation framing adjustments', 'Phase 1 punch-list items'],
    stepVerb: ['inspecting load-bearing studs, headers, and hurricane ties', 'verifying window sill pans and house-wrap seam tape', 'checking protective nail plates over PEX and Romex runs', 'confirming chase fireblocking and sealed HVAC trunks', 'documenting open-cavity misses before insulation arrives'],
    trades: ['structural_foundation', 'electrical_panel', 'siding_stucco_windows', 'roof_replacement', 'hvac_replacement', 'polybutylene_plumbing']
  },
  '11-month-warranty-inspection': {
    tags: ['11-month check', 'warranty check', 'Day-330 review', 'Year-1 review'],
    focus: ['first-year slab and truss settling', 'exterior caulk and roof boot checks', 'settled backfill and swale erosion', 'attic duct boots and condensate pans', 'Day-330 builder portal claims'],
    metric: ['Year-1 warranty claims', 'builder portal repair tickets', 'covered first-year fixes', 'pre-Day-365 warranty work', 'builder subcontractor dispatch'],
    stepVerb: ['logging four-season mortar cracks and nail pops', 'checking lifted shingles, vent boots, and exterior caulk', 'verifying HVAC delta-T and attic duct-collar seals', 'reviewing settled foundation backfill and gutter runoff', 'formatting room-by-room tickets for builder portals'],
    trades: ['siding_stucco_windows', 'roof_replacement', 'hvac_replacement', 'structural_foundation', 'deck_ledger', 'water_heater']
  },
  'pre-listing-inspection': {
    tags: ['pre-listing', 'seller check', 'pre-MLS review', 'listing prep'],
    focus: ['pre-MLS electrical and roof triage', 'concealed moisture and attic checks', 'HVAC and water-heater readiness', 'fix-or-disclose seller priorities', 'deal-stalling safety detection'],
    metric: ['seller repair planning', 'pre-MLS fix budgets', 'closing net-proceeds protection', 'listing repair priorities', 'pre-market maintenance budgets'],
    stepVerb: ['flagging double-tapped breakers and missing GFCIs early', 'scanning showers, ceilings, and crawlspaces for leaks', 'verifying roof life and HVAC performance before photos', 'separating quick safety fixes from disclosure items', 'preparing clear seller summaries ahead of showings'],
    trades: ['roof_replacement', 'electrical_panel', 'hvac_replacement', 'water_heater', 'deck_ledger', 'siding_stucco_windows']
  },
  'pool-inspection': {
    tags: ['pool check', 'pool & spa', 'NEC 680 check', 'backyard pool'],
    focus: ['NEC 680 bonding and GFCI checks', 'pump, heater, and filter testing', 'plaster, tile, and coping checks', 'red-clay deck settlement checks', 'barrier gate and VGB drain safety'],
    metric: ['pool equipment credits', 'NEC 680 bonding repairs', 'backyard pool allowances', 'pump and heater credits', 'pool safety adjustments'],
    stepVerb: ['testing NEC 680 bonding lugs and underwater light GFCIs', 'checking variable-speed pumps, salt cells, and heaters', 'examining plaster surfaces, waterline tile, and coping', 'verifying self-closing gate latches and dual drain covers', 'checking pool-deck settlement and expansion mastic'],
    trades: ['deck_ledger', 'electrical_panel', 'structural_foundation', 'siding_stucco_windows', 'water_heater', 'sewer_lateral']
  },
  'mold-testing': {
    tags: ['mold test', 'IAQ sampling', 'spore-trap test', 'air-quality check'],
    focus: ['indoor-vs-outdoor spore baselines', 'AIHA-accredited lab air sampling', 'crawlspace humidity and moisture', 'thermal evaporative leak tracing', 'HVAC coil and trunk condensation'],
    metric: ['moisture-control credits', 'crawlspace drying budgets', 'IAQ remediation allowances', 'leak and mold credits', 'air-quality repair budgets'],
    stepVerb: ['drawing timed indoor spore-trap cassettes against outdoor controls', 'mapping cool evaporative wall and ceiling stains by infrared', 'checking crawlspace wood moisture against the 19% threshold', 'inspecting HVAC coils and drain pans for microbial growth', 'pairing chain-of-custody lab counts with moisture sources'],
    trades: ['crawlspace_encapsulation', 'siding_stucco_windows', 'hvac_replacement', 'roof_replacement', 'water_heater', 'polybutylene_plumbing']
  },
  'commercial-property-inspection': {
    tags: ['commercial PCA', 'building PCA', 'commercial check', 'asset review'],
    focus: ['low-slope TPO and EPDM roofs', 'rooftop HVAC and 3-phase panels', 'parking pavement and catch basins', '10-year capital reserve tables', 'commercial envelope and risers'],
    metric: ['commercial reserve adjustments', 'acquisition underwriting credits', 'CapEx escrow allowances', 'immediate commercial repairs', 'lender PCA reserve figures'],
    stepVerb: ['inspecting flat roof membranes, parapets, and scuppers', 'evaluating multi-ton rooftop HVAC units and 3-phase panels', 'checking parking asphalt, curbing, and stormwater drains', 'reviewing fire-door closers and commercial plumbing risers', 'compiling immediate vs 10-year capital reserve tables'],
    trades: ['roof_replacement', 'hvac_replacement', 'electrical_panel', 'structural_foundation', 'sewer_lateral', 'siding_stucco_windows']
  }
};

const SERVICE_ORDER = [
  'buyer-inspection',
  'sewer-scope-inspection',
  'radon-testing',
  'termite-inspection',
  'new-construction-inspection',
  'pre-drywall-inspection',
  '11-month-warranty-inspection',
  'pre-listing-inspection',
  'pool-inspection',
  'mold-testing',
  'commercial-property-inspection'
];

function getServiceIndex(normSvc) {
  const idx = SERVICE_ORDER.indexOf(normSvc);
  return idx >= 0 ? idx : 0;
}

function pickSvcSlot(citySlug, normSvc, slot, arr) {
  if (!arr || arr.length === 0) return '';
  if (arr.length === 1) return arr[0];
  const base = hashIdx(`${citySlug}|${slot}`, arr.length);
  return arr[(base + getServiceIndex(normSvc)) % arr.length];
}

function getServiceLens(normSvc, seed) {
  const pool = SERVICE_LENS_POOLS[normSvc] || SERVICE_LENS_POOLS['buyer-inspection'];
  return {
    tag: pickSlot(seed, 'sl_t', pool.tags),
    tag2: pickSlot(seed, 'sl_t2', pool.tags),
    focus: pickSlot(seed, 'sl_f', pool.focus),
    metric: pickSlot(seed, 'sl_m', pool.metric),
    stepVerb: pickSlot(seed, 'sl_v', pool.stepVerb),
    trades: pool.trades
  };
}

function buildNearestCityComparison(p, seed, normSvc = null) {
  const lens = normSvc ? getServiceLens(normSvc, `${seed}|nbc`) : null;
  const svcIdx = normSvc ? getServiceIndex(normSvc) : 0;
  const citiesRaw = readJson('data/cities.json', []);
  const censusAll = readJson('data/city-census-2024.json', []);
  const censusBySlug = new Map(censusAll.map((c) => [c.slug, c]));
  const curCity = citiesRaw.find((c) => toSlug(c['City Name']) === p.slug);
  const lat1 = parseFloat(curCity?.Latitude) || 33.749;
  const lng1 = parseFloat(curCity?.Longitude) || -84.388;

  const nearestPool = citiesRaw
    .map((c) => {
      const s = toSlug(c['City Name']);
      if (s === p.slug) return null;
      const cen = censusBySlug.get(s);
      if (!cen) return null;
      const mi = haversineMiles(lat1, lng1, parseFloat(c.Latitude) || 33.749, parseFloat(c.Longitude) || -84.388);
      return { ...cen, miles: mi };
    })
    .filter(Boolean)
    .sort((a, b) => a.miles - b.miles)
    .slice(0, 12);

  // Rotate surrounding towns across the 11 services in the same city so sibling service pages highlight distinct nearby comps
  const neighbors = lens && nearestPool.length >= 9
    ? [0, 1, 2, 3, 4].map((k) => nearestPool[(svcIdx * 2 + k) % Math.min(11, nearestPool.length)])
    : nearestPool.slice(0, 5);

  const mv = p.medianHomeValue || 350000;
  const cap3 = Math.round(mv * getLenderConcessionCapPercent('conventional', 5).capPercent);
  const cap4 = Math.round(mv * getLenderConcessionCapPercent('va', 0).capPercent);
  const cap6 = Math.round(mv * getLenderConcessionCapPercent('conventional', 10).capPercent);
  const cap9 = Math.round(mv * getLenderConcessionCapPercent('conventional', 25).capPercent);

  const tradeIds = lens ? lens.trades : ['roof_replacement', 'hvac_replacement', 'electrical_panel', 'sewer_lateral', 'crawlspace_encapsulation', 'water_heater'];
  const sixTrades = tradeIds.map((tid) => calcTradeRange(tid, p.zip, mv));

  const svcTag = lens ? lens.tag : 'home inspection';
  const svcTag2 = lens ? lens.tag2 : 'home inspection';
  const svcFocus = lens ? lens.focus : 'structural and mechanical reviews';
  const svcMetric = lens ? lens.metric : 'seller closing credits';

  const neighborSentences = neighbors.map((n, idx) => {
    const valDiff = (p.medianHomeValue && n.medianHomeValue) ? p.medianHomeValue - n.medianHomeValue : 0;
    const yrDiff = (p.medianYearBuilt && n.medianYearBuilt) ? p.medianYearBuilt - n.medianYearBuilt : 0;
    const unitDiff = (p.housingUnits && n.housingUnits) ? p.housingUnits - n.housingUnits : 0;
    const valStr = valDiff >= 0 ? `${fmtMoney(Math.abs(valDiff))} above ${n.city}` : `${fmtMoney(Math.abs(valDiff))} below ${n.city}`;
    const yrStr = yrDiff >= 0 ? `${fmtYears(yrDiff)} newer than ${n.city}` : `${fmtYears(yrDiff)} older than ${n.city}`;
    const unitStr = unitDiff >= 0 ? `${fmtNum(Math.abs(unitDiff))} more dwellings` : `${fmtNum(Math.abs(unitDiff))} fewer dwellings`;
    if (lens) {
      return pickSvcSlot(p.slug, normSvc, `nb_s_${idx}`, [
        `For ${svcTag} planning, ${p.city} sits ${yrStr} (${p.medianYearBuilt} vs ${n.medianYearBuilt}) than ${n.city} (${n.miles} mi, ZIP ${n.zip}). Values run ${valStr}, shifting ${svcMetric} across ${unitStr}.`,
        `At ${n.miles} miles from ${p.city}, ${n.city} (${n.county} County, ${n.zip}) holds ${fmtNum(n.housingUnits)} homes (${n.medianYearBuilt} med. year). ${p.city} sits ${valStr} during ${svcTag2} talks on ${svcFocus}.`,
        `Weighing ${svcTag} scope in ${p.city} (${p.zip}) against ${n.city} (${n.miles} mi): ${p.city} posts ${fmtPct(p.pctBuiltBefore1980)} pre-1980 vs ${fmtPct(n.pctBuiltBefore1980)} in ${n.city}. Owner share sits at ${fmtPct(p.pctOwnerOccupied)} vs ${fmtPct(n.pctOwnerOccupied)}.`,
        `${n.city} (${n.miles} mi, ZIP ${n.zip}) averages ${fmtMoney(n.medianHomeValue)} and ${n.medianYearBuilt} builds. ${p.city} runs ${yrStr} and ${valStr}, steering ${svcTag} work toward ${svcFocus}.`,
        `Comparing ${p.city} (${fmtPct(p.pctSingleFamilyDetached)} detached) to ${n.city} (${n.miles} mi, ${n.zip}) shows ${fmtPct(n.pctSingleFamilyDetached)} detached there. That shapes how ${svcTag2} budgets fit ${svcMetric}.`,
        `Between ${p.city} (${fmtNum(p.housingUnits)} units, ${p.zip}) and nearby ${n.city} (${n.miles} mi, ${fmtNum(n.housingUnits)} units), build eras diverge by ${fmtYears(yrDiff)}. Local ${svcTag} checklists adjust accordingly.`
      ]);
    }
    return pickSlot(seed, `nb_s_${idx}`, [
      `${p.city} vs ${n.city} (${n.miles} mi, ZIP ${n.zip}): ${p.city} runs ${yrStr} (${p.medianYearBuilt} vs ${n.medianYearBuilt}). Values run ${valStr} (${fmtMoney(p.medianHomeValue)} vs ${fmtMoney(n.medianHomeValue)}) with ${unitStr}.`,
      `At ${n.miles} miles from ${p.city}, ${n.city} (${n.county} County, ${n.zip}) holds ${fmtNum(n.housingUnits)} homes (${n.medianYearBuilt} med. year). ${p.city} sits ${valStr} and ${yrStr}.`,
      `Comparing ${p.city} (${p.zip}) to ${n.city} (${n.miles} mi): ${p.city} posts ${fmtPct(p.pctBuiltBefore1980)} pre-1980 vs ${fmtPct(n.pctBuiltBefore1980)} in ${n.city}. Owner occupancy runs ${fmtPct(p.pctOwnerOccupied)} vs ${fmtPct(n.pctOwnerOccupied)}.`
    ]);
  });

  const r20 = p.eraRows[0];
  const r10 = p.eraRows[1];
  const r00 = p.eraRows[2];
  const r80 = p.eraRows[3];
  const r60 = p.eraRows[4];
  const rPre = p.eraRows[5];
  const eraSuffix = lens ? ` during ${anOrA(svcTag)} ${svcTag}` : '';
  const pickEra = (slot, arr) => (lens ? pickSvcSlot(p.slug, normSvc, slot, arr) : pickSlot(seed, slot, arr));
  const eraNoteMap = {
    y2020Plus: () => pickEra('en_20', [
      `${p.city}'s ${fmtNum(r20.count)} post-2020 homes (${r20.sharePct}% in ZIP ${p.zip}) warrant ${svcFocus} before builder coverage expires.`,
      `Across ${fmtNum(r20.count)} newly built ${p.city} residences (${r20.sharePct}%), ${svcTag} visits verify truss bracing, window pans, and backfill grading.`,
      `With ${fmtNum(r20.count)} dwellings framed since 2020 in ${p.city} (${r20.sharePct}%), booking ${anOrA(svcTag2)} ${svcTag2} catches loose duct boots and drainage drift.`,
      `Recent ${p.city} subdivisions (${fmtNum(r20.count)} homes built 2020+, ${r20.sharePct}%) use ${svcTag} findings to document ${svcMetric} early.`
    ]),
    y2010_2019: () => pickEra('en_10', [
      `${fmtNum(r10.count)} ${p.city} properties from 2010-2019 (${r10.sharePct}%) now see aging water heaters, split caulk, and wear checked${eraSuffix}.`,
      `In ${p.city} (${p.zip}), ${fmtNum(r10.count)} residences built from 2010 to 2019 (${r10.sharePct}%) benefit from ${svcFocus}.`,
      `Across ${fmtNum(r10.count)} 2010s ${p.city} units (${r10.sharePct}%), roof pipe boots, window seals, and deck flashings commonly surface${eraSuffix}.`,
      `For ${fmtNum(r10.count)} ${p.city} homes completed in the 2010s (${r10.sharePct}%), ${anOrA(svcTag2)} ${svcTag2} sets realistic ${svcMetric}.`
    ]),
    y2000_2009: () => pickEra('en_00', [
      `${fmtNum(r00.count)} ${p.city} homes from 2000-2009 (${r00.sharePct}% of ZIP ${p.zip}) hit 17 to 26 years old, raising ${svcMetric} stakes during ${anOrA(svcTag)} ${svcTag}.`,
      `Built from 2000 to 2009, ${fmtNum(r00.count)} ${p.city} dwellings (${r00.sharePct}%) show aging systems documented through ${svcFocus}.`,
      `Across ${fmtNum(r00.count)} 2000s-era ${p.city} houses (${r00.sharePct}%), our ${svcTag2} reviews original mechanicals, drainage, and envelope wear.`,
      `Inside ZIP ${p.zip}, ${fmtNum(r00.count)} homes from 2000-2009 (${r00.sharePct}%) reach major replacement cycles flagged during ${anOrA(svcTag)} ${svcTag}.`
    ]),
    y1980_1999: () => pickEra('en_80', [
      `${fmtNum(r80.count)} ${p.city} residences from 1980-1999 (${r80.sharePct}%) merit ${svcFocus} for supply pipes, deck ledgers, and aging systems.`,
      `Inside ${p.city}'s ${fmtNum(r80.count)} 1980-1999 units (${r80.sharePct}%, ZIP ${p.zip}), ${anOrA(svcTag)} ${svcTag} targets plumbing transitions, siding clearance, and mature roots.`,
      `Across ${fmtNum(r80.count)} late-20th-century ${p.city} homes (${r80.sharePct}%), ${svcTag2} reviews clarify ${svcMetric} before contingencies end.`,
      `Subdivisions from 1980-1999 (${fmtNum(r80.count)} ${p.city} units, ${r80.sharePct}%) routinely benefit from ${svcTag} documentation prior to closing.`
    ]),
    y1960_1979: () => pickEra('en_60', [
      `${fmtNum(r60.count)} mid-century ${p.city} houses from 1960-1979 (${r60.sharePct}%) require thorough ${svcFocus} around panels, crawlspaces, and cast-iron drains.`,
      `In ZIP ${p.zip}, ${fmtNum(r60.count)} 1960-1979 ${p.city} residences (${r60.sharePct}%) commonly trigger ${svcMetric} during ${anOrA(svcTag)} ${svcTag}.`,
      `Across ${fmtNum(r60.count)} 1960s and 1970s ${p.city} homes (${r60.sharePct}%), booking ${anOrA(svcTag2)} ${svcTag2} exposes subfloor moisture, legacy panels, and pipe wear.`,
      `Mid-century ${p.city} stock (${fmtNum(r60.count)} dwellings from 1960-1979, ${r60.sharePct}%) calls for ${svcFocus} before option deadlines close.`
    ]),
    pre1960: () => pickEra('en_pre', [
      `${fmtNum(rPre.count)} pre-1960 ${p.city} homes (${rPre.sharePct}% in ZIP ${p.zip}) benefit from ${svcFocus} covering piers, circuits, and drains.`,
      `Vintage pre-1960 stock in ${p.city} (${fmtNum(rPre.count)} units, ${rPre.sharePct}%) relies on ${anOrA(svcTag)} ${svcTag} to document structural and utility wear.`,
      `Across ${fmtNum(rPre.count)} historic ${p.city} dwellings built before 1960 (${rPre.sharePct}%), ${svcTag2} findings directly guide ${svcMetric}.`,
      `Early ${p.city} properties predating 1960 (${fmtNum(rPre.count)} homes, ${rPre.sharePct}%) reward thorough ${svcFocus} ahead of closing.`
    ])
  };
  const allEraKeys = ['y2020Plus', 'y2010_2019', 'y2000_2009', 'y1980_1999', 'y1960_1979', 'pre1960'];
  const activeEraKeys = lens
    ? [...new Set([p.topEras[0].key, allEraKeys[svcIdx % 6], allEraKeys[(svcIdx + 3) % 6], p.topEras[1].key])].slice(0, 3)
    : [...new Set([p.topEras[0].key, p.topEras[1].key, ...(rPre.sharePct >= 5 ? ['pre1960'] : []), ...(r20.sharePct >= 4 ? ['y2020Plus'] : [])])].slice(0, 3);
  const eraReplacementLines = activeEraKeys.map((k) => eraNoteMap[k]());

  const concessionLine = lens
    ? pickSvcSlot(p.slug, normSvc, 'conc_ln', [
        `At ${p.city}'s ${fmtMoney(mv)} median price (ZIP ${p.zip}), seller ceilings reach ${fmtMoney(cap3)} (3% conv.) and ${fmtMoney(cap4)} (4% VA). FHA/10%-down loans allow ${fmtMoney(cap6)} and 25%+ down reaches ${fmtMoney(cap9)} for ${svcMetric}.`,
        `After ${anOrA(p.city)} ${p.city} ${svcTag} on a ${fmtMoney(mv)} contract, loan caps allow ${fmtMoney(cap3)} (3% conv.) and ${fmtMoney(cap4)} (VA). Higher-down and FHA caps reach ${fmtMoney(cap6)} to ${fmtMoney(cap9)}.`,
        `Pairing ${svcTag2} documentation with ZIP ${p.zip} closing rules supports ${fmtMoney(cap3)} (3% conv.) up to ${fmtMoney(cap9)} (9% high-down) toward ${svcMetric}. VA caps hit ${fmtMoney(cap4)} and FHA caps hit ${fmtMoney(cap6)}.`,
        `Under federal financing ceilings on a ${fmtMoney(mv)} ${p.city} purchase, ${svcTag} findings support ${fmtMoney(cap3)} to ${fmtMoney(cap9)} in ${svcMetric}. VA allows ${fmtMoney(cap4)} and FHA allows ${fmtMoney(cap6)}.`,
        `Buyers negotiating ${svcMetric} in ${p.city} (ZIP ${p.zip}, ${fmtMoney(mv)} median) work within ${fmtMoney(cap3)} (3% conv.) and ${fmtMoney(cap4)} (VA) limits. FHA allows ${fmtMoney(cap6)} and 25%-down allows ${fmtMoney(cap9)}.`,
        `When ${anOrA(p.city)} ${p.city} ${svcTag2} flags repairs on a ${fmtMoney(mv)} deal, mortgage rules cap seller credits at ${fmtMoney(cap3)} (3%) or ${fmtMoney(cap4)} (VA). FHA hits ${fmtMoney(cap6)} and 25%-down hits ${fmtMoney(cap9)}.`
      ])
    : pickSlot(seed, 'conc_ln', [
        `At ${p.city}'s ${fmtMoney(mv)} median price (ZIP ${p.zip}), seller-credit ceilings reach ${fmtMoney(cap3)} (3% low-down conv.) and ${fmtMoney(cap4)} (4% VA). FHA/10%-down allows ${fmtMoney(cap6)} and 25%+ down reaches ${fmtMoney(cap9)}.`,
        `Concession limits on a ${fmtMoney(mv)} ${p.city} contract permit up to ${fmtMoney(cap3)} (3% conv.) and ${fmtMoney(cap4)} for VA buyers. FHA/10%-down reaches ${fmtMoney(cap6)} and 25%+ down reaches ${fmtMoney(cap9)}.`,
        `Negotiating ZIP ${p.zip} repairs on a ${fmtMoney(mv)} ${p.city} house allows ${fmtMoney(cap3)} (3% conv.) or ${fmtMoney(cap4)} (4% VA). FHA/10%-down allows ${fmtMoney(cap6)} and high-down reaches ${fmtMoney(cap9)}.`,
        `Under federal loan caps for ${p.city}'s ${fmtMoney(mv)} median value, buyers can structure ${fmtMoney(cap3)} to ${fmtMoney(cap9)} in closing credits. VA allows ${fmtMoney(cap4)} and FHA/10%-down allows ${fmtMoney(cap6)}.`
      ]);

  const tradeLines = sixTrades.map((t, idx) => {
    const tName = tradeLabelVariant(t.tradeId, `${seed}|${idx}`, t.label);
    return lens
      ? pickSvcSlot(p.slug, normSvc, `tr6_${idx}`, [
          `${p.city} ${svcTag} reference for ${tName}: ${t.rangeText} (${t.pctOfMedianHome}% of ${fmtMoney(mv)} median, ${t.codeRef}).`,
          `When ${anOrA(p.city)} ${p.city} ${svcTag2} flags ${tName}, ZIP ${p.zip} bids run ${fmtMoney(t.lowCost)} to ${fmtMoney(t.highCost)} (avg ${fmtMoney(t.medianCost)}).`,
          `Around ZIP ${p.zip}, ${tName} averages ${fmtMoney(t.medianCost)} (${t.rangeText}, ${t.multiplier}x index) for ${svcMetric}.`,
          `Typical ${p.city} ${svcMetric} allowance covering ${tName}: ${t.rangeText} (${t.pctOfMedianHome}% of local median price).`,
          `Under ${t.codeRef}, ${tName} in ${p.city} (${p.zip}) runs ${t.rangeText} when cited in ${svcTag} reports.`,
          `Contractor pricing in ${p.city} places ${tName} near ${fmtMoney(t.medianCost)} (${t.rangeText}) during ${svcTag2} negotiations.`
        ])
      : pickSlot(seed, `tr6_${idx}`, [
          `${p.city} (${p.zip}) ${tName}: ${t.rangeText} (${t.pctOfMedianHome}% of ${fmtMoney(mv)} median, ${t.codeRef}).`,
          `In ${p.city}, ${tName} spans ${fmtMoney(t.lowCost)} to ${fmtMoney(t.highCost)} (avg ${fmtMoney(t.medianCost)}, ${t.pctOfMedianHome}% of local median).`,
          `ZIP ${p.zip} ${tName} bids around ${p.city} average ${fmtMoney(t.medianCost)} (${t.rangeText}, ${t.multiplier}x index).`,
          `Typical ${p.city} allowance for ${tName}: ${t.rangeText} (${t.pctOfMedianHome}% of ${fmtMoney(mv)} median price).`
        ]);
  });

  const capTag = svcTag.replace(/^\w/, (c) => c.toUpperCase());
  return {
    heading: lens
      ? pickSlot(seed, 'nb_h', [
          `${capTag} Context: ${p.city} (${p.zip}) vs. Nearby Towns & Credit Caps`,
          `How ${p.city} Compares to 5 Surrounding Cities for ${capTag} Pricing`,
          `Regional ${capTag} Benchmarks & ZIP ${p.zip} Seller Concession Ceilings`,
          `Nearby Markets & ${p.city} Credit Math Supporting Your ${capTag}`
        ])
      : pickSlot(seed, 'nb_h', [
          `How ${p.city} (${p.zip}) Compares to Nearby Towns & Lender Credit Caps`,
          `${p.city} vs. 5 Surrounding Cities: Build Ages, Values & ZIP ${p.zip} Credit Math`,
          `Regional Context for ${p.city} Buyers: Nearest Markets & Seller Concession Limits`,
          `Nearby Community Benchmarks & ${p.city} Repair Credit Ceilings`
        ]),
    neighbors,
    neighborSentences,
    eraReplacementLines,
    concessionLine,
    concessionCaps: [
      { loan: 'Conventional (<10% Down)', pct: '3%', maxDollars: fmtMoney(cap3) },
      { loan: 'VA Financing', pct: '4%', maxDollars: fmtMoney(cap4) },
      { loan: 'FHA / Conv. (10%-24.9% Down)', pct: '6%', maxDollars: fmtMoney(cap6) },
      { loan: 'Conventional (25%+ Down)', pct: '9%', maxDollars: fmtMoney(cap9) }
    ],
    tradeLines
  };
}

function buildSourceCitationVariant(acsYear, acsName, retrievedOn, seed) {
  return pickSlot(seed, 'src_cite', [
    `U.S. Census Bureau ACS ${acsYear} profile for ${acsName} (housing tables B25003, B25024, B25034, B25035, B25077), verified ${retrievedOn}.`,
    `Census ${acsYear} five-year housing estimates covering ${acsName} (tables B01003, B19013, B25034, B25035, B25064, B25077), pulled ${retrievedOn}.`,
    `Federal American Community Survey ${acsYear} dataset for ${acsName}, retrieved ${retrievedOn} across demographic and housing-age tables.`,
    `Public U.S. Census ${acsYear} records for ${acsName} covering residential tenure, build eras, income, and home values (retrieved ${retrievedOn}).`,
    `Verified ${acsYear} ACS tables for ${acsName} (population, value, rent, and construction decade series), checked ${retrievedOn}.`,
    `Source data: ${acsYear} U.S. Census housing and population counts for ${acsName}, retrieved on ${retrievedOn}.`
  ]);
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
  siding_stucco_windows: { label: 'Exterior Cladding & Flashing Repairs', codeRef: 'IRC R703', laborHours: 16, laborRate: 105, materialCost: 1450, permitCost: 0 }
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
    buyerGoal: 'spot tree roots, pipe bellies, cast-iron scaling, or crushed PVC buried out of sight before closing'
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
    pricingLine: 'From $345 for Final New Construction (Phase 1 Pre-Drywall From $275)',
    isCustomQuote: false,
    focusTrades: () => ['roof_replacement', 'hvac_replacement', 'siding_stucco_windows'],
    checkFocus: 'independent two-inspector checks of roof flashings, attic insulation, HVAC airflow balance, grading, and panels ahead of your builder walkthrough',
    buyerGoal: 'hand the site superintendent a photo-backed punch list before you sign off at closing'
  },
  'pre-drywall-inspection': {
    shortName: 'pre-drywall framing inspection',
    pricingLine: 'From $275 (Final New Construction From $345)',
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
    checkFocus: 'first-year settlement cracks, roof flashing movement, attic condensation, grading erosion, and HVAC cooling and heating output before day 365',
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
    pricingLine: 'From $295 bundled with a home inspection ($395 standalone)',
    isCustomQuote: false,
    focusTrades: () => ['crawlspace_encapsulation', 'siding_stucco_windows', 'hvac_replacement'],
    checkFocus: 'calibrated spore-trap air samples comparing indoor living rooms against an outdoor baseline alongside infrared moisture mapping',
    buyerGoal: 'confirm whether musty odors, damp crawlspaces, or past leaks have elevated indoor airborne spores'
  },
  'commercial-property-inspection': {
    shortName: 'commercial property condition assessment (PCA)',
    pricingLine: 'Call (678) 480-2110 for Quote',
    isCustomQuote: true,
    focusTrades: () => ['roof_replacement', 'hvac_replacement', 'electrical_panel'],
    checkFocus: 'Commercial evaluation of flat roof membranes, multi-zone rooftop HVAC, switchgear, drainage, and reserve timelines',
    buyerGoal: 'size immediate repairs and multi-year capital reserves before committing commercial acquisition funds'
  }
};

function getServiceEraChecks(svcSlug, cohortKey, seed = '') {
  const cohort = COHORT_SPECS[cohortKey] || COHORT_SPECS.boom_1980_1999;
  const old = cohortKey === 'historic_pre1960' || cohortKey === 'midcentury_1960_1979';
  const modern = cohortKey === 'modern_2000_2019' || cohortKey === 'high_growth_2020plus';
  const ps = (slot, arr) => pickSlot(seed || `${svcSlug}|${cohortKey}`, slot, arr);

  if (svcSlug === 'sewer-scope-inspection') {
    return old
      ? {
          primary: [
            ps('ec1', ['vitrified clay pipe joint separation', 'offset clay tile drain joints', 'cracked terracotta main sewer segments', 'shifted vintage clay lateral couplings']),
            ps('ec2', ['corroded cast-iron under-slab drains', 'rusted cast-iron pipe scaling', 'pitted cast-iron branch transitions', 'channel-worn cast-iron main drains']),
            ps('ec3', ['mature tree-root intrusion', 'fibrous oak and pine root mats', 'root penetration at mortar joints', 'woody root blockages near street taps'])
          ],
          secondary: [
            ps('ec4', ['channel bellies holding standing waste', 'low-slope drain sags trapping solids', 'settled pipe pockets under walkways']),
            ps('ec5', ['deteriorated Orangeburg or street-tap offsets', 'brittle pitch-fiber runs near the curb', 'misaligned municipal tap connections'])
          ]
        }
      : modern
        ? {
            primary: [
              ps('ec1', ['crushed or bellied Schedule 40 PVC', 'flattened PVC sections from heavy grading', 'sunken plastic drain bellies in fill soil', 'deformed PVC elbows under driveways']),
              ps('ec2', ['unsealed lateral tie-ins at street mains', 'loose saddle connections at the curb', 'offset PVC couplings near utility easements', 'improperly glued main-line fittings']),
              ps('ec3', ['construction debris inside drain runs', 'jobsite mortar or gravel lodged in pipes', 'hardened concrete washout inside cleanouts', 'backfill settlement along fresh trenches'])
            ],
            secondary: [
              ps('ec4', ['settling backfill sags under driveways', 'low-slope transitions beneath front lawns', 'trapped standing water along fresh laterals']),
              ps('ec5', ['missing or buried exterior cleanout caps', 'inaccessible yard cleanout risers', 'damaged cleanout tees near foundation walls'])
            ]
          }
        : {
            primary: [
              ps('ec1', ['cast-iron-to-PVC transition couplers', 'rubber coupling shear between pipe eras', 'aging hub adapters near foundation exits', 'mixed-material drain junctions']),
              ps('ec2', ['settling clay-backfill pipe bellies', 'red-clay soil sags holding standing water', 'low-grade lateral pockets under yards', 'soil-shifted drain line dips']),
              ps('ec3', ['maturing subdivision tree roots', 'encroaching shade-tree root strands', 'fine root webs entering seam gaps', 'yard-tree root pressure on joints'])
            ],
            secondary: [
              ps('ec4', ['offset sewer joints near yard trees', 'separated pipe hubs along sloped lots', 'partial root obstructions near sidewalks']),
              ps('ec5', ['grease scaling and low-slope sections', 'mineral buildup narrowing pipe diameter', 'slow-draining flat lateral runs'])
            ]
          };
  }
  if (svcSlug === 'radon-testing') {
    return old
      ? {
          primary: [
            ps('ec1', ['unsealed dirt crawlspace floors', 'exposed red-clay soil beneath piers', 'torn crawlspace poly vapor barriers', 'open ground beneath vintage floor joists']),
            ps('ec2', ['block or stone foundation mortar cracks', 'unsealed masonry wall seams in basements', 'shrinkage gaps around basement floor edges', 'open perimeter footer joints']),
            ps('ec3', ['stack-effect soil-gas draw upstairs', 'negative indoor pressure pulling sub-slab air', 'winter heating draw through subfloor chases', 'upward soil-gas migration into living rooms'])
          ],
          secondary: [
            ps('ec4', ['aging basement slab perimeter gaps', 'open utility penetrations through concrete', 'unsealed floor drains and plumbing cutouts']),
            ps('ec5', ['unvented crawlspace utility chases', 'loose subfloor duct chases drawing ground air', 'unsealed chimney ash-pit openings'])
          ]
        }
      : {
          primary: [
            ps('ec1', ['tight modern envelopes trapping indoor gas', 'finished daylight basement wall joints', 'hairline slab expansion cracks on lower levels', 'sub-slab soil-gas entry along control joints']),
            ps('ec2', ['unsealed sump crocks and floor openings', 'open sump basins and plumbing cutouts', 'unsealed bath-trap slab penetrations', 'perimeter slab-to-wall shrinkage seams']),
            ps('ec3', ['granite-soil gas migration beneath slabs', 'negative HVAC return draw on lower floors', 'unverified passive builder radon stacks', 'seasonal pressure swings across Piedmont soils'])
          ],
          secondary: [
            ps('ec4', ['unverified passive radon vent stacks', 'crawlspace vapor-barrier seam gaps', 'unsealed garage-to-basement wall joints']),
            ps('ec5', ['negative HVAC return pressure pulling sub-slab air', 'winter closed-window gas accumulation', 'elevated readings in finished walkout rooms'])
          ]
        };
  }
  if (svcSlug === 'termite-inspection') {
    return old
      ? {
          primary: [
            ps('ec1', ['untreated timber sill plates and band joists', 'moisture-softened crawlspace girders', 'aged subfloor beams near perimeter piers', 'older framing lumber over damp soil']),
            ps('ec2', ['low-clearance damp crawlspace piers', 'high subfloor wood moisture above 19%', 'unventilated pier-and-beam cavities', 'standing groundwater near interior footers']),
            ps('ec3', ['active subterranean mud tubes and fungus', 'shelter tubes climbing masonry block piers', 'wood-decay fungi along damp joists', 'powderpost beetle exit holes in subfloors'])
          ],
          secondary: [
            ps('ec4', ['wood porch steps touching red clay', 'lattice and deck posts buried in soil', 'unsealed brick veneer weep gaps']),
            ps('ec5', ['past unverified spot chemical treatments', 'old concrete drill marks lacking warranty papers', 'historical sill-plate wood damage'])
          ]
        }
      : {
          primary: [
            ps('ec1', ['landscaping mulch piled against siding trim', 'high soil grade touching exterior framing', 'flower-bed soil bridging foundation walls', 'wood trim clearance gaps along walkways']),
            ps('ec2', ['slab bath-trap and plumbing floor openings', 'unsealed garage slab expansion joints', 'subterranean termite shelter tubes on stem walls', 'foundation crack entry paths into wall plates']),
            ps('ec3', ['buried builder scrap lumber near footings', 'aged wood deck posts and crawlspace humidity', 'damp basement sill corners near downspouts', 'disturbed perimeter soil treatments after landscaping'])
          ],
          secondary: [
            ps('ec4', ['downspouts pooling moisture along foundations', 'conducive wood-to-soil fence and lattice ties', 'clogged gutters saturating perimeter fascia']),
            ps('ec5', ['unsealed garage expansion joints', 'wooden form boards left along concrete slabs', 'damp subfloor insulation near AC lines'])
          ]
        };
  }
  if (svcSlug === 'mold-testing') {
    return {
      primary: [
        ps('ec1', ['vented crawlspace wood moisture above 19%', 'humid crawlspace air migrating upstairs', 'elevated subfloor relative humidity levels', 'damp masonry foundation seepage zones']),
        ps('ec2', ['hidden roof or chimney leaks behind walls', 'trapped wall moisture near windows and flashing', 'concealed shower-pan or plumbing wall leaks', 'cold evaporative moisture pockets inside ceilings']),
        ps('ec3', ['condensate pan leaks and duct sweating', 'uninsulated HVAC trunk condensation in attics', 'evaporator coil moisture and supply-register spores', 'attic thermal bypass condensation near vents'])
      ],
      secondary: [
        ps('ec4', ['past plumbing leaks under bathrooms', 'basement seepage along concrete block walls', 'musty subfloor odor pathways']),
        ps('ec5', ['elevated indoor spore counts vs outdoor air', 'stack-effect spore transfer to first-floor rooms', 'active vs inactive framing discoloration'])
      ]
    };
  }
  if (svcSlug === 'pool-inspection') {
    return {
      primary: [
        ps('ec1', ['NEC 680 electrical bonding and GFCI protection', 'unbonded underwater light niches and wet-zone outlets', 'equipment-pad grounding and breaker trip safety', 'bonded handrails, ladders, and junction-box height']),
        ps('ec2', ['variable-speed pump seals, salt cells, and heaters', 'hydraulic filter pressure gauges and backwash valves', 'pump shaft-seal drips and heater ignition cycles', 'automation relays, skimmers, and suction lines']),
        ps('ec3', ['plaster delamination, tile cracks, and coping joints', 'cracked plaster shells and settled concrete decks', 'split mastic expansion joints over red clay', 'waterline tile loosening and skimmer throat wear'])
      ],
      secondary: [
        ps('ec4', ['drain cover anti-entrapment compliance', 'VGB dual main-drain safety covers', 'settled pool-deck concrete slabs']),
        ps('ec5', ['safety fence latch and door alarm operation', 'self-closing, self-latching perimeter barrier gates', 'missing child-barrier fence clearance'])
      ]
    };
  }
  if (svcSlug === 'pre-drywall-inspection' || svcSlug === 'new-construction-inspection' || svcSlug === '11-month-warranty-inspection') {
    return {
      primary: [
        ps('ec1', ['load-bearing stud notches, truss bracing, and ties', 'engineered I-joist pockets, headers, and shear nails', 'structural sill bolts, hurricane straps, and gussets', 'roof-truss uplift clips and framing bearing points', 'wall sheathing nailing schedules and beam hangers']),
        ps('ec2', ['kickout roof flashing, window pans, and attic insulation', 'house-wrap seam taping, roof valleys, and vent boots', 'exterior cladding clearance, brick weep holes, and caulk', 'ridge-vent airflow baffles, soffits, and ceiling insulation', 'flashing laps around dormers, chimneys, and door sills']),
        ps('ec3', ['HVAC static pressure, duct sealing, and lot grading', 'supply-to-return temperature splits and condensate pans', 'rough-in nail plates, panel grounding, and drainage swales', 'downspout discharge routing, slab aprons, and register balance', 'multi-zone duct boots, plumbing shutoffs, and perimeter slope'])
      ],
      secondary: [
        ps('ec4', ['first-year slab or drywall settlement cracks', 'lumber shrinkage nail pops and racking interior doors', 'settled foundation backfill and gutter splash washouts', 'separated caulk around shower curbs and window trim']),
        ps('ec5', ['unsealed roof vent openings and loose plumbing straps', 'missing chase fireblocking and tub-drop draftstopping', 'pinched attic flex ducts and unbonded gas piping', 'unlabeled 200A circuits and reversed outlet polarity'])
      ]
    };
  }
  if (svcSlug === 'commercial-property-inspection') {
    return {
      primary: [
        ps('ec1', ['flat TPO, EPDM, or modified-bitumen roof ponding', 'low-slope roof membrane seams, scuppers, and parapets', 'commercial coping caps, pitch pockets, and roof drains', 'aged commercial roof flashings and curb penetrations']),
        ps('ec2', ['multi-zone rooftop HVAC units and heat exchangers', 'packaged RTU economizers, compressors, and condensate lines', 'commercial heating and cooling capacity and filter access', 'rooftop mechanical curbs, disconnects, and duct insulation']),
        ps('ec3', ['commercial 3-phase switchgear and electrical load balance', 'distribution panel thermography, breakers, and grounding', 'service-entrance panels, subpanels, and backflow preventers', 'commercial plumbing risers, water heaters, and shutoffs'])
      ],
      secondary: [
        ps('ec4', ['parking-lot paving fatigue and stormwater catch basins', 'asphalt alligator cracking, concrete curbing, and drainage', 'site retaining walls and loading-bay apron settlement']),
        ps('ec5', ['multi-year capital reserve replacement schedules', 'immediate life-safety repairs vs 5-to-10-year reserves', 'fire-door closers, exit signage, and exterior masonry joints'])
      ]
    };
  }
  return {
    primary: cohort.primarySystems.map((sys, idx) => ps(`cb_${idx}`, [
      sys,
      `${sys} across local builds`,
      `wear in ${sys}`
    ])),
    secondary: cohort.secondarySystems
  };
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

  const baseProfile = {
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
    sourceCitation: buildSourceCitationVariant(rec.acsYear, rec.acsName, rec.retrieved_on, `${rec.slug}|city-cite`)
  };

  const cityExtra = buildCityProfileSynthesisAddons(baseProfile);
  return { ...baseProfile, ...cityExtra };
}

function buildCityProfileSynthesisAddons(p) {
  const seed = `${p.slug}|city-profile`;
  const cohort = COHORT_SPECS[p.dominantCohort];
  const [e1, e2] = p.topEras;
  const ff = getFieldFindingsContext(p.county, p.medianYearBuilt, false);
  const repairScenarios = cohort.trades.slice(0, 3).map((tid, idx) => {
    const r = calcTradeRange(tid, p.zip, p.medianHomeValue);
    const note = pickSlot(seed, `city_rc_${idx}`, [
      `Around ${p.city} (${p.zip}), contractor bids for ${r.label.toLowerCase()} span ${r.rangeText}${r.pctOfMedianHome ? ` (${r.pctOfMedianHome}% of local median)` : ''}.`,
      `In ${shortRegion(r.regionLabel)} (ZIP ${p.zip}), expect ${r.rangeText} for ${r.label.toLowerCase()} against ${p.city}'s ${fmtMoney(p.medianHomeValue)} median price.`,
      `Local ZIP ${p.zip} labor rates place ${r.label.toLowerCase()} near ${fmtMoney(r.medianCost)} (${r.rangeText}) on ${p.city} repair credits.`,
      `Documenting ${r.label.toLowerCase()} in ${p.city} typically carries a ${r.rangeText} trade allowance under ${shortRegion(r.regionLabel)} rates.`
    ]);
    return { ...r, negotiationNote: note };
  });
  const topT = repairScenarios[0];
  const secT = repairScenarios[1];

  const ffLine = describeLocalFieldFindingShort(p, ff, false, `${seed}|city_ff`);
  const ageLine = ff.ageBucketStat
    ? pickSlot(seed, 'city_age_ff', [
        `Properties in the ${ff.ageBucketStat.ageBucket} age group averaged ${ff.ageBucketStat.meanSummaryItemsPerHome} flagged items and ${ff.ageBucketStat.pctWithSafetyKeywordFlag}% safety mentions across ${p.city}'s era profile.`,
        `Within the ${ff.ageBucketStat.ageBucket} cohort (n=${ff.ageBucketStat.n}), archived inspections averaged ${ff.ageBucketStat.meanSummaryItemsPerHome} summary findings and ${ff.ageBucketStat.pctWithSafetyKeywordFlag}% safety flags relevant to ${p.city} (${p.zip}).`,
        `Across ${ff.ageBucketStat.n} archived Georgia homes in the ${ff.ageBucketStat.ageBucket} bracket, reports averaged ${ff.ageBucketStat.meanSummaryItemsPerHome} summary notes with ${ff.ageBucketStat.pctWithSafetyKeywordFlag}% carrying safety flags.`
      ])
    : `Older systems in ${p.city} require verification across electrical panels, crawlspaces, and drainage.`;

  const coreAio = [
    pickSlot(seed, 'aio_c1', [
      `Foresight Home Inspections, LLC (CMI Christopher Boykin, #MICB-1082) serves ${p.city}, GA (${p.county} County, ZIP ${p.zip}) with two certified inspectors on every residential appointment.`,
      `Homebuyers and sellers in ${p.city}, GA (${p.county} County, ZIP ${p.zip}) work with Foresight Home Inspections, LLC, led by Certified Master Inspector Christopher Boykin (#MICB-1082).`,
      `In ${p.city}, GA (ZIP ${p.zip}, ${p.county} County), Foresight Home Inspections, LLC dispatches two certified inspectors led by Christopher Boykin (CMI #MICB-1082) on every house and condo.`,
      `Covering ${p.city} in ${p.county} County (ZIP ${p.zip}), Foresight Home Inspections, LLC sends two certified inspectors overseen by Christopher Boykin (CMI #MICB-1082).`,
      `For residential properties across ${p.city}, GA (${p.county} County, ZIP ${p.zip}), Foresight Home Inspections, LLC assigns two certified inspectors led by CMI Christopher Boykin (#MICB-1082).`,
      `Residential inspections in ${p.city}, GA (ZIP ${p.zip}) are led by Certified Master Inspector Christopher Boykin (#MICB-1082) of Foresight Home Inspections, LLC with two inspectors on site.`
    ]),
    pickSlot(seed, 'aio_c2', [
      `Single-family houses and townhomes start From $345, condos start From $295, Pre-Drywall starts From $275, and Final New Construction starts From $345.`,
      `Residential pricing in ${p.city} starts From $345 for houses and townhomes, From $295 for condos, From $275 for Pre-Drywall, and From $345 for Final New Construction.`,
      `Rates start From $345 for detached houses, townhomes, and new construction finals, From $295 for condos, and From $275 for Pre-Drywall framing checks.`,
      `Detached homes, townhomes, and 11-month warranties start From $345, condos start From $295, and Phase 1 Pre-Drywall starts From $275 in ${p.city}.`
    ]),
    pickSlot(seed, 'aio_c3', [
      `Census 2020-2024 figures count ${fmtNum(p.housingUnits)} homes in ${p.city} (${fmtNum(p.population)} residents) with a ${p.medianYearBuilt} median build year, ${fmtMoney(p.medianHomeValue)} median value, and ${fmtPct(p.pctBuiltBefore1980)} built before 1980.`,
      `Local 2020-2024 Census data records ${fmtNum(p.housingUnits)} dwellings in ${p.city} (${p.medianYearBuilt} median year, ${fmtMoney(p.medianHomeValue)} median value), with ${e1.sharePct}% built ${e1.label.toLowerCase()} and ${fmtPct(p.pctSingleFamilyDetached)} detached.`,
      `Across ${p.city}'s ${fmtNum(p.housingUnits)} residential units (${fmtPct(p.pctOwnerOccupied)} owner-occupied), median construction dates to ${p.medianYearBuilt} at a ${fmtMoney(p.medianHomeValue)} median value, with ${fmtPct(p.pctBuilt2020Plus)} built since 2020.`,
      `With ${fmtNum(p.population)} residents and ${fmtNum(p.housingUnits)} housing units in ${p.city}, ${e1.sharePct}% were built ${e1.label.toLowerCase()} (${p.medianYearBuilt} median year, ${fmtMoney(p.medianHomeValue)} median price).`
    ]),
    pickSlot(seed, 'aio_c4', [
      `${p.county} County sits in ${p.radonZoneLabel}. ZIP ${p.zip} contractor rates put ${topT.label.toLowerCase()} at ${topT.rangeText} and ${secT.label.toLowerCase()} at ${secT.rangeText}.`,
      `Under ${p.radonZoneLabel} soil conditions, ZIP ${p.zip} trade allowances average ${fmtMoney(topT.medianCost)} for ${topT.label.toLowerCase()}. ${secT.label} runs ${secT.rangeText}.`,
      `Local trade pricing in ZIP ${p.zip} places ${topT.label.toLowerCase()} between ${topT.rangeText}. ${p.county} County also carries ${anOrA(p.radonZoneLabel)} ${p.radonZoneLabel} rating.`
    ]),
    pickSlot(seed, 'aio_c5', [
      `${ffLine} Every full inspection includes calibrated infrared thermal scans, 4K aerial roof views, same-day reports, and $35,000 zero-deductible protection.`,
      `Qualifying full visits include calibrated infrared thermal cameras, 4K aerial roof photos, 24-hour digital reports, and $35,000 combined zero-deductible protection. ${ffLine}`
    ])
  ];

  const tailAio = [
    `Call (678) 480-2110 for specialty radon, sewer, termite, mold, or pool quotes in ${p.city}.`,
    `Specialty radon, sewer video, WDO termite, mold, and pool checks are quoted by phone at (678) 480-2110.`,
    `Unfinished crawlspaces, unfinished basements, and 50+ year homes add $75 each; verified Georgia Realtors receive -$25.`,
    `Two parallel inspectors cut solo fatigue across ${p.city}'s ${fmtPct(p.pctSingleFamilyDetached)} detached and ${fmtPct(p.pctAttachedOrMultiUnit)} attached housing stock.`,
    `${ageLine} Call (678) 480-2110 for specialty add-on quotes in ${p.city}.`,
    `${ageLine} Verified Georgia Realtors with active GREC numbers receive a -$25 courtesy discount.`,
    `We inspect brick, fiber-cement, wood, and vinyl homes across ${p.city}; we do not inspect stucco, EIFS, or ADA compliance.`,
    `Active SUPRA eKEY access keeps ${p.county} County due diligence moving; Sunday appointments are By Appointment Only.`,
    `Foresight's Digital Repair Request Builder exports photo-backed trade items directly for your Georgia Repair Amendment.`
  ];

  const aioCitableBlock = assembleCitableBlock(seed, coreAio, tailAio, 140, 158);

  const incStr = p.medianHouseholdIncome ? `${fmtMoney(p.medianHouseholdIncome)} median household income` : `${p.county} County household incomes`;
  const rentStr = p.medianGrossRent ? `${fmtMoney(p.medianGrossRent)} monthly median rent` : `active local rental demand`;
  const locSoil = describeLocalSoilAndDrainage(p, `${seed}|lfs`);
  const locMuni = describeMunicipalStatus(p, `${seed}|lfs`);
  const locRadon = describeLocalRadon(p, `${seed}|lfs`);
  const thdT = repairScenarios[2];
  const r20 = p.eraRows[0];
  const r10 = p.eraRows[1];
  const r00 = p.eraRows[2];
  const r80 = p.eraRows[3];
  const r60 = p.eraRows[4];
  const rPre = p.eraRows[5];
  const localFieldSections = [
    {
      heading: pickSlot(seed, 'lfs1_h', [
        `Field Findings Benchmark for ${p.city} (${p.medianYearBuilt} Median Build Year)`,
        `What Our ${ff.studyN}-Home Georgia Study Shows for ${p.city} (${p.zip})`,
        `${p.county} County Inspection Data Applied to ${p.city} Housing`,
        `Real Inspection Patterns Across ${p.city}'s ${p.cohortLabel}`,
        `System Failure Rates Relevant to ${p.city}'s ${fmtNum(p.housingUnits)} Homes`,
        `How ${p.city}'s Housing Age Compares to Archived Metro Atlanta Findings`
      ]),
      body: pickSlot(seed, 'lfs1_b', [
        `${ffLine} ${ageLine} Inside ${p.city} (${fmtNum(p.population)} residents, ${incStr}), ${fmtNum(e1.count)} homes date to ${e1.label} (${e1.sharePct}%). Another ${fmtNum(e2.count)} date to ${e2.label} (${e2.sharePct}%), keeping ${cohort.primarySystems[0]} near the top of our walkthrough notes.`,
        `${ageLine} ${ffLine} In ${p.city}, ${fmtPct(p.pctBuiltBefore1980)} of residences predate 1980 and ${fmtPct(p.pctBuilt2020Plus)} arrived since 2020. Our two inspectors split exterior framing from electrical, HVAC, and plumbing diagnostics across ZIP ${p.zip}.`,
        `Across ${p.city}'s ${fmtNum(p.housingUnits)} dwellings (${fmtPct(p.pctSingleFamilyDetached)} detached, ${fmtPct(p.pctTownhomeAttached)} townhomes), local buyers face ${cohort.shortEra}. ${ffLine} ${ageLine}`,
        `${describeCountyDelta(p)} ${ffLine} With ${rentStr} and ${fmtPct(p.pctOwnerOccupied)} owner occupancy in ${p.city}, buyers prioritize ${cohort.primarySystems[0]}. They also verify ${cohort.primarySystems[2]} and crawlspace drainage before closing.`
      ])
    },
    {
      heading: pickSlot(seed, 'lfs2_h', [
        `ZIP ${p.zip} Repair Allowances & Closing Credit Context in ${p.city}`,
        `Contractor Cost Multipliers for ${p.city} (${shortRegion(p.regionalCost.region)})`,
        `Sizing Repair Credits Against ${p.city}'s ${fmtMoney(p.medianHomeValue)} Median Value`,
        `Local Trade Pricing & Soil Conditions Across ${p.city}, GA`,
        `Soil, Water Mains, and Trade Rates in ${p.city} (${p.county} County)`,
        `Protecting Cash to Close on a ${fmtMoney(p.medianHomeValue)} ${p.city} Purchase`
      ]),
      body: pickSlot(seed, 'lfs2_b', [
        `Regional labor pricing in ${shortRegion(p.regionalCost.region)} (ZIP ${p.zip}, ${p.regionalCost.multiplier}x index) puts ${topT.label.toLowerCase()} at ${topT.rangeText}. ${secT.label} runs ${secT.rangeText} and ${thdT.label.toLowerCase()} runs ${thdT.rangeText}. ${locSoil}`,
        `${locSoil} On a ${fmtMoney(p.medianHomeValue)} ${p.city} property (${incStr}), flagging ${topT.label.toLowerCase()} (${topT.rangeText}) protects cash to close. ${secT.label} adds ${secT.rangeText} in typical trade exposure.`,
        `${locMuni} Across ZIP ${p.zip} (${shortRegion(p.regionalCost.region)}), contractor bids average ${fmtMoney(topT.medianCost)} for ${topT.label.toLowerCase()}. ${secT.label} averages ${fmtMoney(secT.medianCost)}, giving ${p.city} agents factual figures for Georgia Repair Amendments.`,
        `${locRadon} In ${shortRegion(p.regionalCost.region)}, trade bids for ${topT.label.toLowerCase()} span ${topT.rangeText}${topT.pctOfMedianHome ? ` (${topT.pctOfMedianHome}% of local median)` : ''}. Meanwhile, ${thdT.label.toLowerCase()} averages ${fmtMoney(thdT.medianCost)}.`
      ])
    },
    {
      heading: pickSlot(seed, 'lfs3_h', [
        `Six-Decade Housing Timeline & System Lifespans in ${p.city} (${p.zip})`,
        `Decade-by-Decade Home Counts & Inspection Priorities in ${p.city}`,
        `Inside ${p.city}'s ${fmtNum(p.housingUnits)} Dwellings: From Pre-1960 to 2020+`,
        `How Every Construction Wave in ${p.city} Ages Under Georgia Weather`
      ]),
      body: pickSlot(seed, 'lfs3_b', [
        `Census build decades in ${p.city} (${p.zip}) show ${fmtNum(r20.count)} post-2020 homes (${r20.sharePct}%), ${fmtNum(r10.count)} from 2010 to 2019 (${r10.sharePct}%), and ${fmtNum(r00.count)} from 2000 to 2009 (${r00.sharePct}%). Another ${fmtNum(r80.count)} went up from 1980 to 1999 (${r80.sharePct}%), ${fmtNum(r60.count)} from 1960 to 1979 (${r60.sharePct}%), and ${fmtNum(rPre.count)} before 1960 (${rPre.sharePct}%). ${locMuni} ${locRadon}`,
        `Each wave in ${p.city} ages differently: ${fmtNum(rPre.count)} pre-1960 homes (${rPre.sharePct}%) and ${fmtNum(r60.count)} 1960-1979 builds (${r60.sharePct}%) test legacy wiring and cast-iron drains. Meanwhile, ${fmtNum(r80.count)} 1980-1999 homes (${r80.sharePct}%) and ${fmtNum(r00.count)} 2000-2009 units (${r00.sharePct}%) hit major roof and HVAC cycles, while ${fmtNum(r10.count + r20.count)} post-2010 homes need flashing and drainage checks. ${locRadon}`,
        `Census counts in ${p.city} (${p.zip}, ${fmtNum(p.population)} residents) record ${fmtNum(r20.count)} post-2020 homes (${r20.sharePct}%), ${fmtNum(r10.count)} from 2010-2019, and ${fmtNum(r00.count)} from 2000-2009. Older waves add ${fmtNum(r80.count)} homes from 1980-1999, ${fmtNum(r60.count)} from 1960-1979, and ${fmtNum(rPre.count)} pre-1960 residences. With ${incStr} and ${rentStr}, decade-aware checks prevent missed expenses.`,
        `From ${fmtNum(rPre.count)} pre-1960 cottages (${rPre.sharePct}%) and ${fmtNum(r60.count)} mid-century ranches to ${fmtNum(r80.count)} 1980-1999 subdivisions, ${p.city}'s stock spans every era. Newer rings add ${fmtNum(r00.count)} 2000s homes, ${fmtNum(r10.count)} 2010s builds, and ${fmtNum(r20.count)} post-2020 lots across ${fmtNum(p.housingUnits)} dwellings. ${locSoil} ${locMuni}`
      ])
    }
  ];

  const uiCopy = {
    heroH1Sub: pickSlot(seed, 'ui_h1sub', [
      `Two Certified Inspectors in ${p.city} (From $345)`,
      `Dual-Inspector ${p.city} Evaluations Starting From $345`,
      `Two-Inspector Coverage Across ${p.city} (Houses From $345)`,
      `Certified 2-Inspector Team for ${p.city} (${p.zip})`,
      `Parallel Structural & Mechanical Checks in ${p.city} (From $345)`,
      `CMI-Led Residential Inspections in ${p.city} (From $345)`
    ]),
    aeoHeading: pickSlot(seed, 'ui_aeoh', [
      `What local housing risks and inspection costs apply in ${p.city}, GA?`,
      `How much is a home inspection in ${p.city} (${p.zip}) and what do inspectors find?`,
      `${p.city}, GA Inspection Pricing, Housing Age & Local Risk Summary`,
      `Key Building Risks and Two-Inspector Rates for ${p.city}, ${p.county} County`,
      `What Buyers Should Budget and Inspect in ${p.city}, GA (${p.medianYearBuilt} Med. Year)`,
      `Direct Buyer Guide: ${p.city}, GA Inspection Scope, Pricing & Local Data`
    ]),
    calloutText: pickSlot(seed, 'ui_call', [
      `Under contract in ${p.city}? Houses & townhomes From $345, condos From $295.`,
      `Closing soon in ${p.city} (${p.zip})? Single-family & townhomes From $345, condos From $295.`,
      `Scheduling in ${p.city}? Two-inspector full home checks start From $345 (condos From $295).`,
      `${p.city} due diligence open? Book houses/townhomes From $345 or condos From $295.`
    ]),
    censusTableTitle: pickSlot(seed, 'ui_ctitle', [
      `2024 Census Build-Era Breakdown for ${p.city}, GA (${fmtNum(p.housingUnits)} Units)`,
      `${p.city} Housing Construction Decades — 2024 ACS Data`,
      `Age Profile of ${p.city}'s ${fmtNum(p.housingUnits)} Dwellings (${p.zip})`,
      `${p.city}, ${p.county} County Residential Build-Year Distribution`
    ]),
    eraCol1: pickSlot(seed, 'ui_ec1', [`${p.city} Build Period`, `Era Built (${p.zip})`, `Construction Decade`, `Housing Era in ${p.city}`]),
    eraCol2: pickSlot(seed, 'ui_ec2', [`Local Units`, `Dwelling Count`, `Homes in ${p.city}`, `Unit Total`]),
    eraCol3: pickSlot(seed, 'ui_ec3', [`Share of ${p.city}`, `% of Stock`, `Market Share`, `Local Portion`]),
    risksHeading: pickSlot(seed, 'ui_rh', [
      `Common Structural & Mechanical Findings in ${p.city}`,
      `What Our Inspectors Spot Inside ${p.city} (${p.zip}) Homes`,
      `Property Risk Checklist for ${p.city}, ${p.county} County`,
      `Local Defect Patterns Across ${p.city} Neighborhoods`
    ]),
    risksSub: pickSlot(seed, 'ui_rs', [
      `From ${p.medianYearBuilt}-era framing to ${p.county} County red clay, here is what turns up on ${p.city} walkthroughs.`,
      `Field conditions across ${p.city}'s ${fmtNum(p.housingUnits)} dwellings drive these recurring inspection items.`,
      `Key exterior, roof, crawlspace, and mechanical issues documented in ${p.city} properties.`,
      `Targeted inspection focus areas shaped by ${p.city}'s build decades and local soil.`
    ]),
    servicesHeading: pickSlot(seed, 'ui_sh', [
      `Inspection Options Available in ${p.city}, GA`,
      `Residential & Specialty Evaluations in ${p.city} (${p.zip})`,
      `Core & Add-On Services Serving ${p.city} Buyers and Sellers`,
      `How We Scope Inspections Across ${p.city}, ${p.county} County`
    ]),
    servicesSub: pickSlot(seed, 'ui_ss', [
      `Tailored packages for ${p.city}'s ${fmtPct(p.pctSingleFamilyDetached)} detached and ${fmtPct(p.pctAttachedOrMultiUnit)} attached housing stock.`,
      `Built for resale buyers, listing agents, new-build owners, and investors across ${p.city}.`,
      `Full two-inspector evaluations plus phone-quoted specialty diagnostics for ${p.city} closings.`,
      `Choose the inspection track matching your ${p.city} property age and contract timeline.`
    ]),
    whyHeading: pickSlot(seed, 'ui_wh', [
      `Why ${p.city} Homebuyers Rely on Two Certified Inspectors`,
      `The Foresight Two-Inspector Approach in ${p.city} (${p.zip})`,
      `How Parallel Inspections Protect ${p.city} Closings`,
      `Dual-Inspector Coverage & Local Context in ${p.city}, GA`
    ]),
    ctaHeading: pickSlot(seed, 'ui_ctah', [
      `Schedule Your Two-Inspector Visit in ${p.city}, GA`,
      `Reserve ${anOrA(p.city)} ${p.city} (${p.zip}) Home Inspection Online`,
      `Lock In Your ${p.city} Inspection Before Due Diligence Closes`,
      `Book Certified Inspectors for Your ${p.city} Property`
    ]),
    ctaBody: pickSlot(seed, 'ui_ctab', [
      `Houses and townhomes start From $345 (condos From $295) across ${p.city} (${p.zip}) with same-day digital reports and $35,000 combined protection.`,
      `Serving ${p.city} and ${p.county} County with two inspectors led by Christopher Boykin, CMI #MICB-1082. Houses From $345, condos From $295.`,
      `Get instant flat-rate pricing for your ${p.city} home or call (678) 480-2110 for specialty radon, sewer, termite, mold, or pool quotes.`,
      `Active SUPRA eKEY access and 24-hour reporting keep ${p.city} closings on schedule. Single-family homes From $345, condos From $295.`
    ])
  };

  const cityServiceScopes = [
    {
      title: pickSlot(seed, 'cs1_t', [`Buyer Home Inspection in ${p.city} (From $345)`, `${p.city} Full Resale Inspection (From $345)`, `Two-Inspector Buyer Walkthrough — ${p.city}`]),
      body: pickSlot(seed, 'cs1_b', [
        `Full structural, roof, electrical, plumbing, and HVAC review for ${p.city}'s ${fmtPct(p.pctSingleFamilyDetached)} detached homes and ${fmtPct(p.pctTownhomeAttached)} townhomes (condos From $295), including infrared thermal scans and 4K aerial roof views.`,
        `Two certified inspectors evaluate ${p.medianYearBuilt}-era framing, attics, panels, and climate systems across ZIP ${p.zip} (From $345 houses and townhomes, From $295 condos) with same-day digital delivery.`
      ])
    },
    {
      title: pickSlot(seed, 'cs2_t', [`New Build, Pre-Drywall & 11-Month Checks (${p.zip})`, `${p.city} New Construction & Warranty Inspections`, `Phase 1 Framing & Day-330 Reviews in ${p.city}`]),
      body: pickSlot(seed, 'cs2_b', [
        `Serving ${p.city}'s ${fmtNum(r20.count)} post-2020 homes (${r20.sharePct}% of stock) with Phase 1 Pre-Drywall (From $275), Final New Construction (From $345), and 11-Month Builder Warranty punch lists (From $345).`,
        `Independent framing, roof-flashing, attic-insulation, and first-year settlement checks for ${p.city} builds (${fmtNum(r10.count + r20.count)} units completed since 2010): Pre-Drywall From $275, Final and 11-Month From $345.`
      ])
    },
    {
      title: pickSlot(seed, 'cs3_t', [`Pre-Listing Seller Check in ${p.city} (From $345)`, `Pre-MLS Inspection for ${p.city} Homeowners`, `Seller Due-Diligence Prep (${p.zip})`]),
      body: pickSlot(seed, 'cs3_b', [
        `Across ${p.city}'s ${fmtPct(p.pctOwnerOccupied)} owner-occupied market (${fmtMoney(p.medianHomeValue)} median value), a pre-listing walkthrough lets sellers resolve electrical, roof, or moisture defects before buyer renegotiations.`,
        `Helps ${p.city} (${p.zip}) sellers protect closing net proceeds on ${p.medianYearBuilt}-era properties (From $345 houses and townhomes, From $295 condos) with photo-linked repair priorities.`
      ])
    },
    {
      title: pickSlot(seed, 'cs4_t', [`Radon, Sewer Video, WDO Termite, Mold & Pool (${p.city})`, `Specialty Testing for ${p.city} (${p.county} County)`, `Bundled Diagnostics Across ZIP ${p.zip}`]),
      body: pickSlot(seed, 'cs4_b', [
        `Tailored to ${p.county} County's ${p.radonZoneLabel} geology and ${fmtPct(p.pctBuiltBefore1980)} pre-1980 stock: Mold/IAQ runs From $295 bundled ($395 standalone). Call (678) 480-2110 for radon, sewer video, WDO termite, pool, or commercial PCA quotes.`,
        `Bundle calibrated mold air sampling ($295 with a full visit) or call (678) 480-2110 for ${p.city} quotes. Specialty options include 48-hour radon, HD sewer camera scopes, Georgia WDO termite clearance, and pool safety checks.`
      ])
    }
  ];

  const cityBenefitsBrief = pickSlot(seed, 'cb_brief', [
    `Inspecting a ${fmtMoney(p.medianHomeValue)} residence in ${p.city} (${p.zip}) is too large a financial step for a rushed solo walkthrough. Foresight sends two certified inspectors led by Christopher Boykin (CMI #MICB-1082) to split exterior roof, framing, and crawlspace checks from interior electrical, HVAC, and plumbing tests. Qualifying full visits deliver calibrated infrared moisture scans, 4K aerial roof views, 24-hour interactive digital reports, and $35,000 combined zero-deductible protection.`,
    `Across ${p.city}'s ${fmtNum(p.housingUnits)} homes (${fmtNum(p.population)} residents, ${p.medianYearBuilt} median year), two parallel inspectors prevent solo fatigue while catching costly defects before Georgia due diligence ends. Every full residential appointment overseen by CMI Christopher Boykin (#MICB-1082) includes calibrated thermal imaging, 4K aerial roof photography, Digital Repair Request Builder exports, and $35,000 combined zero-deductible coverage.`,
    `Homebuyers and agents across ZIP ${p.zip} rely on Foresight because two certified inspectors examine every accessible roof plane, attic bay, crawlspace pier, breaker panel, and HVAC split in parallel. Reports arrive within 24 hours backed by $35,000 zero-deductible protection ($10,000 Elite Master Warranty plus InterNACHI's $25,000 Honor Guarantee), active SUPRA eKEY access, and 4.8-star rated service (53 Google reviews).`,
    `Because Georgia does not license home inspectors, ${p.city} buyers verify credentials first: Christopher Boykin (CMI #MICB-1082, InterNACHI #NACHI18051119) leads every two-inspector team serving ${p.county} County. From ${e1.label} subdivisions (${fmtNum(e1.count)} units) to newer ${fmtNum(r20.count)} post-2020 builds, calibrated infrared cameras, 4K aerial roof views, and same-day digital reports protect your closing.`,
    `Purchasing in ${p.city} (${p.county} County, ${p.zip}) puts real money on the line across ${fmtPct(p.pctSingleFamilyDetached)} detached and ${fmtPct(p.pctAttachedOrMultiUnit)} attached properties. Sending two certified inspectors together ensures attic trusses, foundation walls, breaker panels, and HVAC units each get unhurried testing, paired with same-day digital delivery and $35,000 zero-deductible combined protection.`,
    `With ${fmtPct(p.pctBuiltBefore1980)} of ${p.city} housing built before 1980 and median values near ${fmtMoney(p.medianHomeValue)}, dual-inspector execution outperforms single-inspector checklists. Our ZIP ${p.zip} team combines infrared moisture mapping, 4K roof imaging, SUPRA eKEY access, and Digital Repair Request Builder exports ready for Georgia Repair Amendments.`,
    `Led by Certified Master Inspector Christopher Boykin (#MICB-1082), Foresight serves ${p.city}'s ${fmtNum(p.population)} residents with two inspectors splitting structural envelope checks from interior mechanical load tests. Qualifying full home inspections carry $35,000 combined protection ($0 deductible), 24-hour interactive reports, and clear repair scoping.`
  ]);

  const neighborComparisonBrief = buildNearestCityComparison(p, `${seed}|nb`);

  return {
    aioCitableBlock,
    aeoDirectAnswer: aioCitableBlock,
    fieldFindings: ff,
    repairScenarios,
    localFieldSections,
    cityServiceScopes,
    cityBenefitsBrief,
    neighborComparisonBrief,
    uiCopy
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
    : d.yearBuiltDiff > 2 ? `${fmtYears(d.yearBuiltDiff)} newer than the countywide ${d.countyMedianYearBuilt} median`
    : d.yearBuiltDiff < -2 ? `${fmtYears(d.yearBuiltDiff)} older than the countywide ${d.countyMedianYearBuilt} median`
    : `right alongside the countywide ${d.countyMedianYearBuilt} median`;
  return `${p.city}'s ${fmtMoney(p.medianHomeValue)} median home value sits ${valPhrase}, and its ${p.medianYearBuilt} median build year runs ${agePhrase}.`;
}

function buildServiceHeadline(p, svc, seed, normSvc = 'buyer-inspection') {
  const top = p.topEras[0];
  const e2 = p.topEras[1];
  const capSvc = svc.shortName;
  const pr = describeServicePrice(normSvc, p.city, p.zip, `${seed}|hd_pr`);
  const opts = [
    `Ordering ${anOrA(capSvc)} ${capSvc} in ${p.city}, GA starts with local housing data. 2020-2024 Census tables show ${fmtNum(p.housingUnits)} units, a ${p.medianYearBuilt} median build year, and ${top.sharePct}% built ${top.label.toLowerCase()} (ZIP ${p.zip}).`,
    `In ${p.city} (${p.county} County, ${p.zip}), ${fmtPct(p.pctSingleFamilyDetached)} of ${fmtNum(p.housingUnits)} dwellings are detached houses at a ${fmtMoney(p.medianHomeValue)} median value. Two certified inspectors handle your ${capSvc} before contingencies close.`,
    `Buying or selling inside ${p.city}'s market of ${fmtNum(p.population)} residents means evaluating stock where ${fmtPct(p.pctBuiltBefore1980)} predate 1980 and ${fmtPct(p.pctOwnerOccupied)} are owner-occupied. Our ${capSvc} delivers photo-backed clarity within 24 hours.`,
    `Across ${p.city}'s ${fmtNum(p.housingUnits)} homes (${p.zip}), the heaviest build wave arrived ${top.label.toLowerCase()} (${fmtNum(top.count)} units), followed by ${e2.label.toLowerCase()} (${e2.sharePct}%). Foresight schedules your ${capSvc} at ${pr}.`,
    `${p.city} residential properties carry a ${fmtMoney(p.medianHomeValue)} median valuation and a ${p.medianYearBuilt} median year in 2024 ACS data. Before signing off in ${p.county} County, book two certified inspectors for your ${capSvc}.`,
    `Spanning ${COHORT_SPECS[p.dominantCohort].shortEra} across ${fmtNum(p.housingUnits)} dwellings, ${p.city} (${p.zip}) requires era-aware field testing. Foresight schedules your ${capSvc} (${pr}) with active SUPRA eKEY access.`,
    `With ${fmtPct(p.pctBuilt2020Plus)} built since 2020 and ${fmtPct(p.pctAttachedOrMultiUnit)} townhome or multi-unit stock in ${p.city}, our two-inspector ${capSvc} documents roof, moisture, electrical, and mechanical risks clearly.`,
    `Serving ${p.city} (${fmtNum(p.population)} residents, ${p.county} County) under ${p.radonZoneLabel} conditions, Christopher Boykin's two-inspector crew turns your ${capSvc} into clean Georgia Repair Amendment documentation.`
  ];
  return pickSlot(seed, 'head', opts);
}

function buildEraParagraph(p, svcSlug, svc, cohort, seed) {
  const [e1, e2] = p.topEras;
  const eraChecks = getServiceEraChecks(svcSlug, p.dominantCohort, seed);
  const sysList = eraChecks.primary.slice(0, 3).join(', ');
  const secList = eraChecks.secondary.slice(0, 2).join(' and ');
  const pre80Units = p.eraRows.filter((r) => r.key === 'y1960_1979' || r.key === 'pre1960').reduce((s, r) => s + r.count, 0);
  const newUnits = p.eraRows[0].count;
  const headings = [
    `What ${p.city}'s ${p.medianYearBuilt} Median Build Year Means for ${svc.shortName.replace(/^\w/, (c) => c.toUpperCase())}`,
    `Construction-Era Findings Across ${p.city}'s ${fmtNum(p.housingUnits)} Homes`,
    `Why ${p.city} (${p.zip}) Fits the ${cohort.label} Profile`,
    `How ${e1.label} and ${e2.label} Builds Shape ${p.city} Inspections`,
    `Building-Age Patterns Our Inspectors Watch in ${p.city}, GA`,
    `Matching Your ${p.city} Inspection Scope to Local Build Years`,
    `Decade-by-Decade Construction Risks Around ${p.city} (${p.zip})`,
    `Age-Driven Priorities for ${p.city}'s ${fmtNum(p.housingUnits)} Dwellings`
  ];
  const bodies = [
    `U.S. Census 2020-2024 tables place ${fmtNum(e1.count)} ${p.city} homes (${e1.sharePct}%) in ${e1.label} and ${fmtNum(e2.count)} (${e2.sharePct}%) in ${e2.label}. Roughly ${fmtNum(pre80Units)} ZIP ${p.zip} units predate 1980 and ${fmtNum(newUnits)} arrived since 2020. During your ${p.city} ${svc.shortName}, we check ${eraChecks.primary[0]} and ${eraChecks.primary[1]}. Secondary checks cover ${eraChecks.primary[2]} and ${eraChecks.secondary[0]}.`,
    `${p.city}'s residential stock leans into ${e1.label} construction (${e1.sharePct}% of ${fmtNum(p.housingUnits)} units), followed by ${e2.label} (${e2.sharePct}%). That puts ${p.city} (${p.zip}) in our ${cohort.label} cohort. Two inspectors focus on ${eraChecks.primary[0]} and ${eraChecks.primary[1]}. They also check ${eraChecks.primary[2]} before closing.`,
    `Build decade predicts system wear far better than fresh paint in ${p.city}. The median house dates to ${p.medianYearBuilt}, with ${fmtPct(p.pctBuiltBefore1960)} predating 1960 and ${fmtPct(p.pctBuilt2020Plus)} built since 2020. For ${anOrA(svc.shortName)} ${svc.shortName} in ZIP ${p.zip}, we target ${eraChecks.primary[0]} and ${eraChecks.primary[1]}. We also inspect ${eraChecks.primary[2]}.`,
    `Breaking down ${p.city}'s ${fmtNum(p.housingUnits)} dwellings shows ${fmtNum(e1.count)} built ${e1.label.toLowerCase()} and ${fmtNum(e2.count)} built ${e2.label.toLowerCase()}. Residences around ${p.zip} regularly exhibit ${eraChecks.primary[0]}. Calibrated thermal scans also catch ${eraChecks.primary[1]} and ${eraChecks.secondary[0]} early.`,
    `Compare ${p.city} to nearby ${p.county} County markets. ${describeCountyDelta(p)} Because ${e1.sharePct}% of units date to ${e1.label}, our ${p.city} ${svc.shortName} checks ${eraChecks.primary[0]}. Our crew also documents ${eraChecks.primary[1]} and ${eraChecks.primary[2]}.`,
    `Across ${p.city}'s ${fmtNum(p.housingUnits)} residences (${fmtNum(p.population)} residents), ${fmtPct(p.pctBuiltBefore1980)} predate 1980 and ${fmtNum(newUnits)} finished since 2020. That split guides our ZIP ${p.zip} ${svc.shortName} toward ${eraChecks.primary[0]}. We also verify ${eraChecks.primary[1]} and ${eraChecks.primary[2]} on site.`,
    `Inside ${p.city} (${p.zip}), ${fmtNum(p.eraRows[2].count)} units went up from 2000 to 2009, ${fmtNum(p.eraRows[3].count)} from 1980 to 1999, and ${fmtNum(pre80Units)} before 1980. That ${p.medianYearBuilt}-midpoint profile steers your ${svc.shortName} to ${eraChecks.primary[0]}. We also check ${eraChecks.primary[1]} and ${eraChecks.primary[2]}.`,
    `With ${fmtNum(p.eraRows[1].count)} ${p.city} homes built from 2010 to 2019 and ${fmtNum(e1.count)} built ${e1.label.toLowerCase()}, system life cycles vary block by block in ZIP ${p.zip}. Two inspectors evaluate ${eraChecks.primary[0]} and ${eraChecks.primary[1]}. Secondary checks cover ${eraChecks.primary[2]} and ${eraChecks.secondary[0]}.`
  ];
  return { heading: pickSvcSlot(p.slug, svcSlug, 'era_h', headings), body: pickSvcSlot(p.slug, svcSlug, 'era_b', bodies) };
}

function buildEconomicsParagraph(p, svc, scenarios, seed, normSvc = 'buyer-inspection') {
  const topTrade = scenarios[0];
  const secTrade = scenarios[1];
  const convCap = getLenderConcessionCapPercent('conventional', 10);
  const maxConvDollars = p.medianHomeValue ? Math.round(p.medianHomeValue * convCap.capPercent) : null;
  const rentNote = p.medianGrossRent ? ` and median gross rent runs ${fmtMoney(p.medianGrossRent)}/month` : '';
  const incNote = p.medianHouseholdIncome ? ` (median household income: ${fmtMoney(p.medianHouseholdIncome)})` : '';
  const structLine = p.housingStructureTier === 'dense_attached'
    ? pickSlot(seed, 'econ_st_d', [
        `For ${svc.shortName} buyers, ${fmtPct(p.pctAttachedOrMultiUnit)} of ${p.city} housing sits in townhomes, condos, or multi-unit buildings (${fmtPct(p.pctSingleFamilyDetached)} detached)`,
        `Across ${p.city}'s ${fmtPct(p.pctAttachedOrMultiUnit)} townhome and multi-unit inventory (${fmtPct(p.pctSingleFamilyDetached)} detached), ${svc.shortName} scope adapts to shared vs private exteriors`
      ])
    : p.housingStructureTier === 'mixed_housing'
      ? pickSlot(seed, 'econ_st_m', [
          `During ${anOrA(p.city)} ${p.city} ${svc.shortName}, ${fmtPct(p.pctSingleFamilyDetached)} of dwellings are detached houses alongside ${fmtPct(p.pctTownhomeAttached)} townhomes and ${fmtPct(p.pctMultiUnit)} multi-unit buildings`,
          `With ${fmtPct(p.pctSingleFamilyDetached)} detached homes, ${fmtPct(p.pctTownhomeAttached)} townhomes, and ${fmtPct(p.pctMultiUnit)} multi-unit buildings, ${p.city} ${svc.shortName} pricing reflects property layout`
        ])
      : pickSlot(seed, 'econ_st_s', [
          `Across ${p.city}, ${fmtPct(p.pctSingleFamilyDetached)} of homes are detached single-family lots (${fmtPct(p.pctTownhomeAttached)} townhomes) eligible for ${anOrA(svc.shortName)} ${svc.shortName}`,
          `${p.city}'s ${fmtPct(p.pctSingleFamilyDetached)} detached stock (${fmtPct(p.pctTownhomeAttached)} attached townhomes) shapes on-site ${svc.shortName} timing`
        ]);
  const tenureLine = p.tenureProfile === 'investor_heavy'
    ? pickSlot(seed, 'econ_tn_i', [
        `Only ${fmtPct(p.pctOwnerOccupied)} of occupied ${p.city} units are owner-occupied (${fmtPct(p.pctRenterOccupied)} renter-occupied${rentNote}), so investors pair ${svc.shortName} notes with rent-ready cash flow.`,
        `With ${fmtPct(p.pctRenterOccupied)} renter occupancy (${fmtPct(p.pctOwnerOccupied)} owners${rentNote}), ${p.city} landlords and buyers rely on ${svc.shortName} findings to protect operating margins.`
      ])
    : p.tenureProfile === 'owner_majority'
      ? pickSlot(seed, 'econ_tn_o', [
          `${fmtPct(p.pctOwnerOccupied)} of ${p.city} households own their home${incNote}, so ${svc.shortName} clients focus on long-term system life and closing credits.`,
          `In ${anOrA(fmtPct(p.pctOwnerOccupied))} ${fmtPct(p.pctOwnerOccupied)} owner-occupied market${incNote}, ${p.city} buyers use ${svc.shortName} findings to negotiate seller allowances cleanly.`
        ])
      : pickSlot(seed, 'econ_tn_b', [
          `Tenure splits ${fmtPct(p.pctOwnerOccupied)} owner-occupied and ${fmtPct(p.pctRenterOccupied)} renter-occupied${rentNote}, drawing both primary buyers and investors to book ${anOrA(svc.shortName)} ${svc.shortName}.`,
          `Across ${fmtPct(p.pctOwnerOccupied)} owners and ${fmtPct(p.pctRenterOccupied)} renters${rentNote}, ${p.city} ${svc.shortName} documentation serves both move-in families and landlords.`
        ]);

  const headings = [
    `Repair Amendment Credit Math for ${p.city}'s ${fmtMoney(p.medianHomeValue)} Market`,
    `Housing Structure Split and Seller Credit Economics in ${p.city}`,
    `What Major Defects Cost Relative to ${p.city} Home Prices`,
    `Condo, Townhome, and Detached Repair Context in ${p.city} (${p.zip})`,
    `Protecting Your Budget on a ${fmtMoney(p.medianHomeValue)} ${p.city} Purchase`,
    `ZIP ${p.zip} Trade Pricing vs. ${p.city} Property Values`
  ];
  const bodies = [
    `${structLine}. ${tenureLine} Using ${shortRegion(topTrade.regionLabel)} cost data for ZIP ${p.zip}, ${topTrade.label.toLowerCase()} runs ${topTrade.rangeText}${topTrade.pctOfMedianHome ? ` (${topTrade.pctOfMedianHome}% of local median)` : ''}. ${secTrade.label} runs ${secTrade.rangeText}.`,
    `On a ${fmtMoney(p.medianHomeValue)} ${p.city} property, one missed mechanical or drainage defect hits move-in reserves hard. In ZIP ${p.zip}, trade allowances run ${topTrade.rangeText} for ${topTrade.label.toLowerCase()} and ${secTrade.rangeText} for ${secTrade.label.toLowerCase()}. ${tenureLine} Conventional 10%-down loans allow up to ${fmtMoney(maxConvDollars)} (6%) in seller credits.`,
    `In ${p.city}, ${structLine}. ${describeCountyDelta(p)} Clean defect photos help buyers request realistic credits in a Georgia Repair Amendment. In ZIP ${p.zip}, ${topTrade.label.toLowerCase()} averages ${fmtMoney(topTrade.medianCost)} (${topTrade.rangeText}) and ${secTrade.label.toLowerCase()} averages ${fmtMoney(secTrade.medianCost)}.`,
    `Whether buying a house or townhome (From $345) or condo (From $295) in ${p.city}, trade pricing follows local labor rates. Across ${shortRegion(topTrade.regionLabel)} (ZIP ${p.zip}), ${topTrade.label.toLowerCase()} runs ${topTrade.rangeText}${topTrade.pctOfMedianHome ? ` (${topTrade.pctOfMedianHome}% of the ${fmtMoney(p.medianHomeValue)} median)` : ''}. ${tenureLine}`,
    `Across ${p.city}, ${structLine}. ${tenureLine} Our Digital Repair Request Builder turns report photos into clean scopes for closing credits. Typical ZIP ${p.zip} allowances cover ${topTrade.label.toLowerCase()} (${topTrade.rangeText}) or ${secTrade.label.toLowerCase()} (${secTrade.rangeText}).`,
    `Comparing ${anOrA(svc.shortName)} ${svc.shortName} in ${p.city} (${svc.pricingLine}) against real repair costs puts fees in perspective. For ZIP ${p.zip}, ${topTrade.label.toLowerCase()} runs ${topTrade.rangeText} and ${secTrade.label.toLowerCase()} runs ${secTrade.rangeText}. ${structLine}.`
  ];
  return { heading: pickSvcSlot(p.slug, normSvc, 'econ_h', headings), body: pickSvcSlot(p.slug, normSvc, 'econ_b', bodies) };
}

function describeMunicipalStatus(p, seed = '') {
  const s = seed || `${p.slug}|muni`;
  const isCdp = /\bCDP,/i.test(p.acsName || '');
  const isTown = /\btown,/i.test(p.acsName || '');
  if (p.county === 'DeKalb') {
    if (isCdp) {
      return pickSlot(s, 'muni_dk_u', [
        `${p.city} (${fmtNum(p.population)} residents, ZIP ${p.zip}) sits in unincorporated DeKalb County, where pre-1993 residential sales inside unincorporated Tax Districts require a Low-Flow Plumbing Certificate ($75 when bundled with a home inspection).`,
        `Because ${p.city} (ZIP ${p.zip}, ${fmtNum(p.population)} residents) is an unincorporated DeKalb community, county permitting governs remodels and pre-1993 sales verified in unincorporated Tax Districts need a Low-Flow Plumbing Certificate.`,
        `Unincorporated DeKalb rules govern ${p.city}'s ${fmtNum(p.housingUnits)} homes (ZIP ${p.zip}), including the pre-1993 Low-Flow Plumbing retrofit check verified via the parcel's DeKalb Tax District field.`,
        `In unincorporated ${p.city} (${p.zip}), DeKalb County handles residential permits and enforces the Low-Flow Plumbing Certificate on qualifying pre-1993 sales confirmed by Tax District.`
      ]);
    }
    return pickSlot(s, 'muni_dk_i', [
      `${p.city} is an incorporated DeKalb city (${fmtNum(p.population)} residents, ZIP ${p.zip}) with its own permit office. Verify the DeKalb Tax District on pre-1993 sales because Low-Flow rules apply only to unincorporated parcels.`,
      `As an incorporated city in DeKalb County (${fmtNum(p.population)} residents, ${p.zip}), ${p.city} runs municipal permitting. Always confirm the parcel Tax District rather than mailing city for pre-1993 Low-Flow rules.`,
      `Permits inside ${p.city} (${p.zip}, ${fmtNum(p.housingUnits)} units) route through city inspectors rather than unincorporated DeKalb. Buyers on pre-1993 borders still verify the parcel Tax District for Low-Flow rules.`,
      `Homeowners in incorporated ${p.city} (ZIP ${p.zip}) pull municipal permits locally while checking DeKalb Tax District records to confirm whether any pre-1993 parcel sits in unincorporated DeKalb.`
    ]);
  }
  if (isCdp) {
    return pickSlot(s, 'muni_cdp', [
      `${p.city} (${fmtNum(p.population)} residents, ZIP ${p.zip}) permits through ${p.county} County's unincorporated building office.`,
      `Residential construction and remodels in ${p.city} (ZIP ${p.zip}, ${fmtNum(p.housingUnits)} units) fall under unincorporated ${p.county} County permitting.`,
      `Because ${p.city} (${p.zip}) is unincorporated, ${p.county} County building officials handle permit records for its ${fmtNum(p.housingUnits)} dwellings.`
    ]);
  }
  if (isTown) {
    return pickSlot(s, 'muni_twn', [
      `As an incorporated ${p.county} County town of ${fmtNum(p.population)} residents (ZIP ${p.zip}), ${p.city} pairs local town ordinances with ${p.county} County records.`,
      `Incorporated town ordinances in ${p.city} (${p.zip}, ${fmtNum(p.housingUnits)} homes) operate alongside ${p.county} County residential codes.`
    ]);
  }
  return pickSlot(s, 'muni_cty', [
    `As an incorporated ${p.county} County city of ${fmtNum(p.population)} residents (ZIP ${p.zip}), ${p.city} coordinates municipal building permits alongside ${p.county} County property records.`,
    `Municipal building officials in ${p.city} (ZIP ${p.zip}, ${fmtNum(p.housingUnits)} homes) administer city permits while ${p.county} County tracks parcel history.`,
    `Residential permitting in ${p.city} (${fmtNum(p.population)} residents, ${p.zip}) runs through city offices in tandem with ${p.county} County code enforcement.`,
    `Buyers checking remodel history in ${p.city} (ZIP ${p.zip}) review city permit logs alongside ${p.county} County tax and parcel records.`
  ]);
}

function describeLocalRadon(p, seed, normSvc = null) {
  const pick = (slot, arr) => (normSvc ? pickSvcSlot(p.slug, normSvc, slot, arr) : pickSlot(seed, slot, arr));
  if (p.radonZone === 1) {
    return pick('rad_z1', [
      `${p.city} (${p.zip}) sits inside ${p.county} County's EPA Radon Zone 1 granite belt, where predicted averages exceed 4.0 pCi/L.`,
      `Federal EPA maps place ${p.city} and ${p.county} County in Radon Zone 1 (high potential above 4.0 pCi/L) due to underlying Piedmont granite.`,
      `Underlying granite formations put ${p.city} (${p.zip}) in EPA Radon Zone 1, making 48-hour continuous radon screening practical across slabs and basements.`,
      `Because ${p.county} County carries an EPA Zone 1 designation, indoor radon testing across ${p.city}'s ${fmtNum(p.housingUnits)} homes checks for readings at or above 4.0 pCi/L.`,
      `High-potential Zone 1 bedrock under ${p.city} (ZIP ${p.zip}) prompts buyers across ${p.county} County to measure sub-slab soil gas before closing.`,
      `Across ${p.city}'s ${fmtNum(p.housingUnits)} dwellings in ${p.county} County, EPA Zone 1 granite geology makes closed-house 48-hour radon logging a practical check.`
    ]);
  }
  return pick('rad_z2', [
    `${p.city} (${p.zip}) sits in ${p.county} County's EPA Radon Zone 2 (moderate 2.0 to 4.0 pCi/L average), where enclosed lower levels can still exceed 4.0 pCi/L.`,
    `Under EPA Radon Zone 2 in ${p.county} County, individual ${p.city} basements and crawlspaces still benefit from 48-hour electronic screening.`,
    `Even in ${p.county} County's EPA Zone 2 bracket, soil-gas readings inside ${p.city} (${p.zip}) homes can vary widely from street to street.`,
    `EPA Zone 2 applies across ${p.city}'s ${fmtNum(p.housingUnits)} dwellings, where closed-house 48-hour testing confirms whether indoor radon stays under 4.0 pCi/L.`,
    `Moderate EPA Zone 2 status in ${p.county} County means individual ${p.city} slabs and crawlspaces still warrant hourly testing to confirm levels stay safe.`,
    `In ZIP ${p.zip} (${p.county} County, EPA Zone 2), testing enclosed lower levels for 48 hours verifies whether indoor soil gas remains below 4.0 pCi/L.`
  ]);
}

function describeLocalSoilAndDrainage(p, seed, normSvc = null) {
  const pick = (slot, arr) => (normSvc ? pickSvcSlot(p.slug, normSvc, slot, arr) : pickSlot(seed, slot, arr));
  return pick('soil_loc', [
    `Across ${p.city} (${p.zip}), expansive ${p.county} County red clay presses laterally against foundation walls and shifts slab drainage after heavy Georgia storms.`,
    `Local Piedmont soils around ${p.city}'s ${fmtPct(p.pctSingleFamilyDetached)} detached lots expand and contract seasonally, testing downspout routing, footings, and buried drain slopes.`,
    `Site grading in ${p.city} (${p.county} County) faces summer cloudburst runoff and shrink-swell clay that stress crawlspace piers, basement mortar, and sewer laterals.`,
    `Mature shade trees and ${p.county} County clay soils around ZIP ${p.zip} create recurring foundation seepage, root-stressed sewer lines, and crawlspace humidity above 19% wood moisture.`,
    `Seasonal moisture swings in ${p.county} County red clay push lateral pressure against ${p.city} foundation walls, driveway slabs, and perimeter crawlspace footings.`,
    `Heavy Georgia downpours across ${p.city} (ZIP ${p.zip}) test yard swales, gutter discharge paths, and vapor barriers under ${p.county} County clay conditions.`
  ]);
}

function buildJurisdictionParagraph(p, svc, seed, normSvc = 'buyer-inspection') {
  const lens = getServiceLens(normSvc, `${seed}|jur`);
  const muni = describeMunicipalStatus(p, seed);
  const nbhdText = p.exactNeighborhoods.length
    ? `Local enclaves served for ${lens.tag} visits include ${p.exactNeighborhoods.slice(0, 4).map((n) => n.name).join(', ')}. `
    : '';
  const telText = p.telemetry.cityCompletedCount !== null
    ? pickSvcSlot(p.slug, normSvc, 'j_tel1', [
        `Foresight has logged ${p.telemetry.cityCompletedCount} completed evaluations in ${p.city} (${p.zip}) via ${p.telemetry.highwayCorridors || `${p.county} County corridors`} supporting ${lens.focus}. `,
        `Our archive tracks ${p.telemetry.cityCompletedCount} finished ${p.city} inspections dispatched along ${p.telemetry.highwayCorridors || `${p.county} County highways`} for ${lens.tag} clients. `
      ])
    : (p.telemetry.highwayCorridors
      ? pickSvcSlot(p.slug, normSvc, 'j_tel2', [
          `Two-inspector crews dispatch for ${lens.tag} appointments in ${p.city} (${p.zip}) via ${p.telemetry.highwayCorridors}. `,
          `Daily ${p.county} County dispatch reaches ${p.city} properties along ${p.telemetry.highwayCorridors} for ${lens.focus}. `
        ])
      : '');
  const radonShort = describeLocalRadon(p, seed, normSvc);
  const soilShort = describeLocalSoilAndDrainage(p, seed, normSvc);
  const headings = [
    `${p.city} Permitting, Soil Conditions, and EPA Radon Zone ${p.radonZone} (${lens.tag})`,
    `Local Drainage, Radon Zone ${p.radonZone}, and Municipal Rules in ${p.city}`,
    `What ${p.city} (${p.zip}) ${lens.tag.replace(/^\w/, (c) => c.toUpperCase())} Buyers Check Under ${p.county} Codes`,
    `Geology, Sewer Mains, and Permit Boundaries Serving ${p.city}, GA`,
    `Field Dispatch and Local Compliance Context for ${p.city} ${lens.tag}`,
    `Soil Pressure, Radon Screening, and Permit Rules in ${p.city}`
  ];
  const bodies = [
    `Local context shapes your ${p.city} ${lens.tag}. ${muni} ${radonShort} ${soilShort} ${nbhdText}${telText}`.trim(),
    `Planning ${lens.focus} in ZIP ${p.zip}. ${radonShort} ${soilShort} ${muni} ${nbhdText}${telText}`.trim(),
    `${nbhdText}${telText}${muni} ${radonShort} ${soilShort} All findings tie directly into ${lens.metric}.`.trim(),
    `Local site geology and permit offices both shape your ${p.city} ${svc.shortName}. ${muni} ${soilShort} ${radonShort} ${nbhdText}${telText}`.trim(),
    `${telText}${soilShort} ${muni} ${radonShort} ${nbhdText}We align ${lens.tag2} documentation with ${p.county} County rules.`.trim(),
    `${p.city} ${lens.tag} clients in ZIP ${p.zip} weigh three ground-level realities: ${p.radonZoneLabel}, clay runoff, and local permit lines. ${muni} ${soilShort} ${nbhdText}${telText}`.trim()
  ];
  return { heading: pickSvcSlot(p.slug, normSvc, 'jur_h', headings), body: pickSvcSlot(p.slug, normSvc, 'jur_b', bodies) };
}

function buildDefectRiskMatrix(p, svcSlug, cohort, scenarios) {
  const pre80Share = fmtPct(p.pctBuiltBefore1980);
  const y20Share = fmtPct(p.pctBuilt2020Plus);
  const s = `${p.slug}|${svcSlug}`;
  const chk1 = pickSvcSlot(p.slug, svcSlug, 'm1', [
    `Thermal camera sweep, digital moisture probes, and dual-inspector framing checks in ${p.city}`,
    `Parallel exterior-and-interior walkthrough using calibrated infrared imaging across ZIP ${p.zip}`,
    `Hands-on structural, electrical, and moisture testing by two certified inspectors in ${p.city}`,
    `Infrared moisture mapping paired with visual verification of accessible ${p.city} (${p.zip}) assemblies`,
    `Two-inspector framing, attic, and thermal scan targeting ${p.medianYearBuilt}-era ${p.city} components`,
    `Calibrated thermal wall scans and structural probing tailored to ${p.city} construction`
  ]);
  const chk2 = pickSvcSlot(p.slug, svcSlug, 'm2', [
    `Dedicated mechanical, supply-pipe, and drainage testing documented with same-day ${p.city} photos`,
    `Pressure, temperature-split, and subfloor moisture checks tuned to ${p.medianYearBuilt}-era ${p.city} builds`,
    `Component-age verification and load testing across ZIP ${p.zip} plumbing, HVAC, and breaker panels`,
    `Full functional cycle checks plus photo callouts formatted for ${p.city} Georgia Repair Amendments`,
    `Operating load tests on ${p.city} mechanicals, drains, and safety breakers with 24-hour reporting`,
    `Supply pressure, delta-T cooling/heating, and moisture readings across ${p.zip} systems`
  ]);
  const chk3 = pickSvcSlot(p.slug, svcSlug, 'm3', [
    `48-hour continuous electronic radon monitor in ${p.city} (${p.zip}) — Call (678) 480-2110 for Quote`,
    `Closed-house hourly EPA pCi/L logging plus ${p.city} crawlspace or basement vapor-barrier check`,
    `Continuous electronic soil-gas sampling paired with ${p.city} foundation drainage checks`,
    `Hourly electronic radon tracking in ZIP ${p.zip} (Call (678) 480-2110) and slab-crack review`,
    `48-hour electronic radon graph and lower-level air-entry check across ${p.city} slabs`,
    `EPA closed-house continuous radon test (Call (678) 480-2110) with ${p.county} County baseline notes`
  ]);
  const chk4 = svcSlug === 'sewer-scope-inspection'
    ? pickSlot(s, 'm4s', [
        `200-foot HD fiber-optic sewer camera run with footage markers in ${p.city} (${p.zip})`,
        `Self-leveling main-drain video inspection from ${p.city} cleanouts to the street tap`,
        `Footage-stamped fiber-optic lateral scan exposing roots and bellies across ZIP ${p.zip}`
      ])
    : pickSvcSlot(p.slug, svcSlug, 'm4', [
        `4K aerial roof scan, valley flashing review, and thermal envelope check in ${p.city}`,
        `Elevated 4K aerial shingle imaging paired with ZIP ${p.zip} gutter, fascia, and kickout checks`,
        `Aerial roof photography and calibrated infrared wall-moisture scanning around ${p.city} windows`,
        `Aerial roof-covering evaluation, attic decking moisture probe, and ${p.city} perimeter grade check`,
        `High-resolution 4K roof plane imagery plus chimney flashing and downspout routing review in ${p.zip}`,
        `Non-invasive 4K aerial roof documentation combined with ${p.city} siding clearance and grading checks`
      ]);
  const eraChecks = getServiceEraChecks(svcSlug, p.dominantCohort, s);
  return [
    {
      system: eraChecks.primary[0].replace(/^\w/, (c) => c.toUpperCase()),
      riskLevel: p.dominantCohort === 'historic_pre1960' || p.dominantCohort === 'midcentury_1960_1979' ? 'High' : 'Elevated',
      localTrigger: pickSlot(s, 'lt1', [
        `${p.city}'s ${p.medianYearBuilt} median year (${p.topEras[0].sharePct}% built ${p.topEras[0].label.toLowerCase()})`,
        `${fmtNum(p.topEras[0].count)} ${p.city} units built ${p.topEras[0].label.toLowerCase()} (ZIP ${p.zip})`,
        `${p.medianYearBuilt} median build year across ${fmtNum(p.housingUnits)} ${p.city} dwellings`
      ]),
      inspectionCheck: chk1,
      repairCreditRange: scenarios[0].rangeText
    },
    {
      system: eraChecks.primary[1].replace(/^\w/, (c) => c.toUpperCase()),
      riskLevel: p.pctBuiltBefore1980 >= 35 ? 'High' : 'Moderate-to-High',
      localTrigger: pickSlot(s, 'lt2', [
        `${pre80Share} of ${p.city}'s ${fmtNum(p.housingUnits)} homes built before 1980`,
        `${fmtNum(p.population)} ${p.city} residents across ${pre80Share} pre-1980 housing`,
        `ZIP ${p.zip} inventory carries ${pre80Share} pre-1980 construction`
      ]),
      inspectionCheck: chk2,
      repairCreditRange: scenarios[1].rangeText
    },
    {
      system: p.radonZone === 1
        ? pickSlot(s, 'rs1', [`Granite-Belt Radon Gas in ${p.city} (EPA Zone 1)`, `EPA Zone 1 Soil-Gas Risk (${p.city}, ${p.zip})`, `High-Potential Radon Screening (${p.county} Zone 1)`])
        : pickSlot(s, 'rs2', [`Soil-Gas Radon & Subfloor Moisture (${p.city} Zone 2)`, `EPA Zone 2 Radon & Crawlspace Air (${p.zip})`, `Lower-Level Radon & Vapor Barrier (${p.city})`]),
      riskLevel: p.radonZone === 1 ? 'High' : 'Moderate',
      localTrigger: pickSlot(s, 'lt3', [
        `${p.county} County (${p.radonZoneLabel}) with ${fmtPct(p.pctSingleFamilyDetached)} detached homes in ${p.city}`,
        `${p.radonZoneLabel} geology beneath ${p.city}'s ${fmtNum(p.housingUnits)} residences`,
        `${fmtPct(p.pctSingleFamilyDetached)} detached stock in ${p.city} (${p.radonZoneLabel})`
      ]),
      inspectionCheck: chk3,
      repairCreditRange: calcTradeRange('radon_mitigation', p.zip, p.medianHomeValue).rangeText
    },
    {
      system: svcSlug === 'sewer-scope-inspection'
        ? pickSlot(s, 'rs4s', [`Buried Main Sewer Line in ${p.city}`, `Underground Lateral Roots & Bellies (${p.zip})`, `Cleanout-to-Main Pipe Condition (${p.city})`])
        : svcSlug === 'pre-drywall-inspection' || svcSlug === 'new-construction-inspection' || svcSlug === '11-month-warranty-inspection'
          ? pickSlot(s, 'rs4n', [`Builder Flashing, Framing & Grading (${p.city})`, `New-Build Envelope & Lot Drainage (${p.zip})`, `Framing, Roof Valleys & Backfill (${p.city})`])
          : pickSlot(s, 'rs4r', [`Roof Envelope, Drainage & Exterior Cladding (${p.city})`, `Shingles, Flashing & Perimeter Grade (${p.zip})`, `Exterior Weather Barrier & Roof Planes (${p.city})`]),
      riskLevel: p.pctBuilt2020Plus >= 6 || p.pctBuiltBefore1980 >= 40 ? 'High' : 'Elevated',
      localTrigger: pickSlot(s, 'lt4', [
        `${y20Share} built 2020+ alongside ${fmtPct(p.pctAttachedOrMultiUnit)} attached/multi-unit stock in ${p.city}`,
        `${fmtNum(p.eraRows[0].count)} post-2020 builds and ${fmtPct(p.pctOwnerOccupied)} owner occupancy (${p.zip})`,
        `${p.city} balance of ${fmtPct(p.pctSingleFamilyDetached)} detached and ${fmtPct(p.pctTownhomeAttached)} townhomes`
      ]),
      inspectionCheck: chk4,
      repairCreditRange: scenarios[2].rangeText
    }
  ];
}

function buildServiceCityFaqs(p, svcSlug, svc, cohort, scenarios, seed) {
  const top = p.topEras[0];
  const s0 = scenarios[0];
  const s1 = scenarios[1];
  const ageFeeNote = p.pctBuiltBefore1980 >= 25
    ? ` Because ${fmtPct(p.pctBuiltBefore1980)} of ${p.city} homes predate 1980, vintage properties 50+ years old add $75, and unfinished crawlspaces or basements add $75 each.`
    : ` Unfinished crawlspaces, unfinished basements, and homes 50+ years old add $75 each if present.`;

  const q1Pool = [
    `What does ${anOrA(svc.shortName)} ${svc.shortName} cost in ${p.city}, GA?`,
    `How is ${svc.shortName} pricing structured for ${p.city} (${p.zip}) properties?`,
    `What should I budget for ${anOrA(svc.shortName)} ${svc.shortName} in ${p.city}, ${p.county} County?`,
    `How much do ${p.city} buyers pay for ${anOrA(svc.shortName)} ${svc.shortName} with Foresight?`,
    `What are Foresight's current rates for ${anOrA(svc.shortName)} ${svc.shortName} in ${p.city}?`
  ];
  const pricePhrase = describeServicePrice(svcSlug, p.city, p.zip, `${seed}|pr_faq`);
  const a1Pool = [
    `In ${p.city} (${p.zip}), ${anOrA(svc.shortName)} ${svc.shortName} runs ${pricePhrase}. Vintage 50+ year houses, unfinished crawlspaces, and unfinished basements add $75 each.`,
    `Pricing for your ${p.city} ${svc.shortName} (${p.county} County) is ${pricePhrase}, scaling smoothly with property square footage.`,
    `Budget ${pricePhrase} for a ZIP ${p.zip} ${svc.shortName}. Against ${p.city}'s ${fmtMoney(p.medianHomeValue)} median value, spotting ${tradeLabelVariant(s0.tradeId, seed, s0.label)} (${s0.rangeText}) quickly pays back the fee.`,
    `Foresight quotes ${p.city} (${p.zip}) ${svc.shortName} visits at ${pricePhrase}. Verified Georgia Realtors with active GREC licenses save -$25.`,
    `Scheduling ${anOrA(svc.shortName)} ${svc.shortName} in ${p.city} (${fmtNum(p.housingUnits)} homes) runs ${pricePhrase}. Full residential visits include two inspectors, thermal scans, and 4K aerial roof views.`,
    `For ${p.city} properties (${p.medianYearBuilt} median year), ${svc.shortName} rates run ${pricePhrase}. Add $75 each for 50+ year homes, unfinished basements, or crawlspaces.`,
    `Buyers in ${p.city} pay ${pricePhrase} for ${anOrA(svc.shortName)} ${svc.shortName}. Compare that to ${s0.rangeText} for ${tradeLabelVariant(s0.tradeId, `${seed}|b`, s0.label)} in ${shortRegion(s0.regionLabel)}.`,
    `Across ZIP ${p.zip} (${p.city}), ${svc.shortName} rates run ${pricePhrase}. Same-day reports include Digital Repair Request Builder exports.`
  ];

  const q2Pool = [
    `Which construction-era issues appear most often during ${anOrA(svc.shortName)} ${svc.shortName} in ${p.city}?`,
    `How does ${p.city}'s ${p.medianYearBuilt} median build year affect ${anOrA(svc.shortName)} ${svc.shortName}?`,
    `What defects do inspectors watch for in ${p.city}'s ${top.label.toLowerCase()} housing stock?`,
    `Why does local building age change the ${svc.shortName} checklist in ${p.city}?`,
    `What hidden problems turn up in ${p.city} homes built ${top.label.toLowerCase()}?`
  ];
  const eraChecks = getServiceEraChecks(svcSlug, p.dominantCohort, seed);
  const dekalbLine = p.county === 'DeKalb'
    ? pickSlot(seed, 'dk_faq', [
        ` For pre-1993 closings in unincorporated DeKalb parcels near ${p.city} (checked by Tax District, not mailing city), we also handle the Low-Flow Plumbing Certificate ($75 when bundled with a home inspection).`,
        ` On qualifying pre-1993 properties inside unincorporated DeKalb Tax Districts around ZIP ${p.zip}, our crew can add the Low-Flow Plumbing Certificate ($75 bundled).`,
        ` Buyers closing on pre-1993 homes inside unincorporated DeKalb County near ${p.city} can confirm Tax District rules and bundle a Low-Flow Plumbing Certificate ($75 with an inspection).`
      ])
    : '';
  const a2Pool = [
    `2020-2024 Census data puts ${p.city}'s median build year at ${p.medianYearBuilt}, with ${fmtNum(top.count)} units (${top.sharePct}%) built ${top.label.toLowerCase()}. That puts ${p.city} (${p.zip}) in the ${cohort.label} cohort. During ${anOrA(svc.shortName)} ${svc.shortName}, we target ${eraChecks.primary[0]} and ${eraChecks.primary[1]}.${dekalbLine}`,
    `In ${p.city}, ${fmtPct(p.pctBuiltBefore1980)} of homes predate 1980 and ${fmtPct(p.pctBuilt2020Plus)} arrived since 2020. Our inspectors tailor every ${p.city} ${svc.shortName} around ${eraChecks.primary[0]} and ${eraChecks.primary[1]}. We also verify ${eraChecks.secondary[0]}.${dekalbLine}`,
    `Across ${p.city}'s ${fmtNum(p.housingUnits)} homes (${p.zip}), ${top.sharePct}% date to ${top.label}. Those ${cohort.shortEra} routinely develop ${eraChecks.primary[0]} and ${eraChecks.primary[1]}. We also check ${eraChecks.secondary[0]}.${dekalbLine}`,
    `${describeCountyDelta(p)} In ${anOrA(p.city)} ${p.city} ${svc.shortName}, that age profile leads our team to check ${eraChecks.primary[0]}. We also verify ${eraChecks.primary[1]} and ${eraChecks.primary[2]}.${dekalbLine}`,
    `Houses in ${p.city} cluster heavily in ${top.label} (${fmtNum(top.count)} units). During a ZIP ${p.zip} ${svc.shortName}, we inspect ${eraChecks.primary[0]} and ${eraChecks.primary[1]}. Checking ${eraChecks.primary[2]} protects you from post-closing surprises.${dekalbLine}`
  ];

  const q3Pool = [
    `How much repair amendment credit can ${p.city} buyers request from ${anOrA(svc.shortName)} ${svc.shortName}?`,
    `What do major repairs cost in ${p.city} (${p.zip}) relative to its ${fmtMoney(p.medianHomeValue)} median value?`,
    `Can findings from ${anOrA(p.city)} ${p.city} ${svc.shortName} support a Georgia Repair Amendment credit?`,
    `How do ZIP ${p.zip} contractor rates affect closing-credit talks in ${p.city}?`,
    `What seller credit ranges are typical after ${anOrA(svc.shortName)} ${svc.shortName} in ${p.city}, GA?`
  ];
  const a3Pool = [
    `${shortRegion(s0.regionLabel)} cost data for ZIP ${p.zip} puts ${s0.label.toLowerCase()} at ${s0.rangeText}${s0.pctOfMedianHome ? ` (${s0.pctOfMedianHome}% of local median)` : ''}. ${s1.label} runs ${s1.rangeText}. Our Digital Repair Request Builder exports photo-backed items for your ${p.city} Georgia Repair Amendment.`,
    `In ${p.city}, where the median home sits at ${fmtMoney(p.medianHomeValue)}, documenting ${s0.label.toLowerCase()} (${s0.rangeText}) gives your agent concrete ZIP ${p.zip} numbers. ${s1.label} adds ${s1.rangeText} in typical trade exposure.`,
    `Yes. Our same-day interactive digital report pairs ${p.city} photos and thermal captures with clear scopes for seller credit talks. In ZIP ${p.zip}, ${s0.label.toLowerCase()} runs ${s0.rangeText} and ${s1.label.toLowerCase()} runs ${s1.rangeText}.`,
    `Contractor pricing in ${shortRegion(s0.regionLabel)} scales with local labor demand. For ${p.city} (${p.zip}) buyers, ${s0.label.toLowerCase()} averages ${fmtMoney(s0.medianCost)} (${s0.rangeText}) and ${s1.label.toLowerCase()} averages ${fmtMoney(s1.medianCost)}.`,
    `Seller credits depend on loan type, with 10%-down conventional loans allowing up to 6% in concessions. In ${p.city} (${fmtMoney(p.medianHomeValue)} median), finding ${s0.label.toLowerCase()} (${s0.rangeText}) often exceeds your inspection fee many times over.`
  ];

  const q4Pool = [
    `Is ${p.city} (${p.county} County) in EPA Radon Zone 1 or Zone 2?`,
    `How do ${p.county} County soil and radon levels affect homes in ${p.city}?`,
    `Should ${p.city} buyers add radon or moisture testing to ${anOrA(svc.shortName)} ${svc.shortName}?`,
    `What does ${p.radonZoneLabel} mean for ${p.city} foundations and basements?`,
    `How do local geology and ${p.county} County permitting impact ${anOrA(p.city)} ${p.city} ${svc.shortName}?`
  ];
  const locRadon = describeLocalRadon(p, `${seed}|q4`);
  const locSoil = describeLocalSoilAndDrainage(p, `${seed}|q4`);
  const locMuni = describeMunicipalStatus(p, `${seed}|q4`);
  const a4Pool = [
    `${locRadon} ${locSoil} We offer 48-hour continuous electronic radon monitoring in ${p.city} (Call (678) 480-2110 for Quote) alongside calibrated infrared thermal moisture scans.`,
    `${locRadon} ${locMuni} Testing with a 48-hour continuous monitor (Call (678) 480-2110 for Quote) is the sole reliable way to verify whether a specific ${p.city} (${p.zip}) home stays below 4.0 pCi/L.`,
    `${locSoil} Call (678) 480-2110 for Quote to bundle 48-hour radon, termite/WDO, mold ($295 bundled), or sewer video testing with your ${p.city} appointment.`,
    `${locRadon} Active sub-slab radon mitigation in ZIP ${p.zip} typically runs ${calcTradeRange('radon_mitigation', p.zip, p.medianHomeValue).rangeText} across ${p.city}'s ${fmtNum(p.housingUnits)} homes.`,
    `${locMuni} ${locRadon} Our crew checks ${p.city} foundation drainage, vapor barriers, and thermal anomalies on every full residential appointment.`
  ];

  const q5Pool = [
    `What protection and turnaround come with a Foresight ${svc.shortName} in ${p.city}?`,
    `Why does Foresight send two inspectors to ${p.city}, GA properties?`,
    `How fast will I get my ${p.city} ${svc.shortName} report during due diligence?`,
    `What warranties back a qualifying residential inspection in ${p.city}?`,
    `Why does Foresight's two-inspector check matter on ${p.city} homes?`
  ];
  const nbhdRef = p.exactNeighborhoods.length
    ? ` From ${p.exactNeighborhoods[0].name} across ZIP ${p.zip}, `
    : ` Across ZIP ${p.zip}, `;
  const a5Pool = [
    `In ${p.city} (${p.zip}), Foresight dispatches two inspectors led by CMI Christopher Boykin (#MICB-1082), splitting roof and structure from mechanicals. Qualifying full checks deliver 24-hour reports and $35,000 zero-deductible coverage.`,
    `Two certified inspectors walk your ${p.city} home (${fmtMoney(p.medianHomeValue)} local median) in parallel so fatigue never causes missed defects. Reports arrive within 24 hours backed by $35,000 combined protection.`,
    `Most ${p.city} (${p.county} County) clients receive interactive digital reports the same evening.${nbhdRef}Calibrated infrared cameras and 4K aerial roof views come included on full residential visits.`,
    `Qualifying full visits in ${p.city} carry $10,000 Elite Master Warranty ($0 deductible) plus InterNACHI's $25,000 Honor Guarantee. Active SUPRA eKEY access keeps ZIP ${p.zip} showings smooth; Sundays are By Appointment Only.`,
    `Rather than one tired solo inspector rushing through ${p.city}'s ${p.medianYearBuilt}-era systems, two inspectors divide exterior framing and interior utilities. Photo-linked reports export directly into Georgia Repair Amendments.`,
    `Led by Christopher Boykin (CMI #MICB-1082, 4.8 stars across 53 Google reviews), our ${p.city} team finishes parallel structural and mechanical testing with 24-hour digital turnaround and $35,000 combined protection.`,
    `Across ${p.city}'s ${fmtNum(p.housingUnits)} dwellings, dual-inspector teamwork pairs hands-on roof, attic, and crawlspace reviews with panel, plumbing, and HVAC load tests, delivering same-day reports for ${p.county} County closings.`,
    `Every full residential visit in ZIP ${p.zip} (${p.city}) includes two certified inspectors, calibrated thermal scans, 4K roof views, Digital Repair Request Builder exports, and $35,000 combined zero-deductible protection.`
  ];

  return [
    { q: pickSvcSlot(p.slug, svcSlug, 'q1', q1Pool), a: pickSvcSlot(p.slug, svcSlug, 'a1', a1Pool) },
    { q: pickSvcSlot(p.slug, svcSlug, 'q2', q2Pool), a: pickSvcSlot(p.slug, svcSlug, 'a2', a2Pool) },
    { q: pickSvcSlot(p.slug, svcSlug, 'q3', q3Pool), a: pickSvcSlot(p.slug, svcSlug, 'a3', a3Pool) },
    { q: pickSvcSlot(p.slug, svcSlug, 'q4', q4Pool), a: pickSvcSlot(p.slug, svcSlug, 'a4', a4Pool) },
    { q: pickSvcSlot(p.slug, svcSlug, 'q5', q5Pool), a: pickSvcSlot(p.slug, svcSlug, 'a5', a5Pool) }
  ];
}

function describeLocalFieldFindingShort(p, ff, isNewSvc, seed, svcTag = '') {
  const ctx = svcTag ? ` during ${anOrA(svcTag)} ${svcTag}` : '';
  if (ff.countyStat) {
    const cs = ff.countyStat;
    return pickSlot(seed, 'ff_sh_c', [
      `In our ${ff.studyN}-home Metro Atlanta study, ${cs.n} archived ${p.county} County reports averaged ${cs.meanSummaryItemsPerHome} summary findings (${cs.pctWithSafetyKeywordFlag}% safety flags) informing ${p.city} checks${ctx}.`,
      `Across ${cs.n} completed ${p.county} County inspections (${ff.studyN}-home archive), properties averaged ${cs.meanSummaryItemsPerHome} summary items with ${cs.pctWithSafetyKeywordFlag}% noting safety items around ${p.city}${ctx}.`,
      `Foresight's ${ff.studyN}-home Georgia dataset logged ${cs.n} ${p.county} County reports near ${p.city} averaging ${cs.meanSummaryItemsPerHome} flagged items and ${cs.pctWithSafetyKeywordFlag}% safety mentions${ctx}.`,
      `Empirical ${p.county} County findings (n=${cs.n} of ${ff.studyN} Georgia reports) averaged ${cs.meanSummaryItemsPerHome} summary items per house (${cs.pctWithSafetyKeywordFlag}% safety flags) for ${p.city} (${p.zip}) clients${ctx}.`
    ]);
  }
  return isNewSvc
    ? pickSlot(seed, 'ff_sh_n', [
        `Across ${ff.studyN} archived Georgia inspections, new construction visits (n=104) still averaged ${ff.newBuildMean} flagged items (${ff.newBuildSafetyPct}% safety flags) relevant to ${p.city}${ctx}.`,
        `In our ${ff.studyN}-home Metro Atlanta study, ${p.city} new-build buyers can note that 104 archived new builds averaged ${ff.newBuildMean} summary findings (${ff.newBuildSafetyPct}% safety mentions)${ctx}.`
      ])
    : pickSlot(seed, 'ff_sh_r', [
        `Across ${ff.studyN} archived Metro Atlanta inspections, resale homes (n=457) averaged ${ff.resaleMean} summary findings (${ff.resaleSafetyPct}% safety flags) relevant to ${p.city}${ctx}.`,
        `Foresight's ${ff.studyN}-home study found 457 Georgia resale properties averaged ${ff.resaleMean} summary items with ${ff.resaleSafetyPct}% carrying safety flags useful for ${p.city} (${p.zip}) clients${ctx}.`
      ]);
}

function buildServiceCityAioBlock(p, normSvc, svc, cohort, scenarios, ff, seed) {
  const [e1] = p.topEras;
  const s0 = scenarios[0];
  const s1 = scenarios[1];
  const isNewSvc = normSvc === 'new-construction-inspection' || normSvc === 'pre-drywall-inspection' || normSvc === '11-month-warranty-inspection';
  const ffText = describeLocalFieldFindingShort(p, ff, isNewSvc, `${seed}|aio`);
  const ageText = ff.ageBucketStat
    ? pickSlot(seed, 'aio_age', [
        `Archived Georgia homes in the ${ff.ageBucketStat.ageBucket} bracket averaged ${ff.ageBucketStat.meanSummaryItemsPerHome} flagged items.`,
        `Within the ${ff.ageBucketStat.ageBucket} age cohort (n=${ff.ageBucketStat.n}), inspections averaged ${ff.ageBucketStat.meanSummaryItemsPerHome} summary items.`
      ])
    : `Local home age drives which mechanical and exterior systems warrant priority checks in ${p.city}.`;
  const pricePhrase = describeServicePrice(normSvc, p.city, p.zip, `${seed}|aio_pr`);
  const priceSentence = svc.isCustomQuote
    ? pickSlot(seed, 'aio_pr_q', [
        `Pricing for your ${p.city} ${svc.shortName} is ${pricePhrase} based on property access and testing scope.`,
        `Call (678) 480-2110 for your ${p.city} ${svc.shortName} quote tailored to lot layout, system setup, or a bundled home inspection.`,
        `Because ${svc.shortName} scope varies across ${p.county} County properties, call (678) 480-2110 for current ${p.city} rates and bundle pricing.`,
        `For ${p.city} (${p.zip}) ${svc.shortName} rates, call (678) 480-2110 to confirm standalone or bundled pricing alongside full residential visits (From $345).`
      ])
    : pickSlot(seed, 'aio_pr_f', [
        `Rates in ${p.city} run ${pricePhrase}, with verified licensed Georgia Realtors receiving a -$25 discount.`,
        `Pricing for ${p.city} (${p.zip}) runs ${pricePhrase}, and qualifying full visits carry $35,000 combined zero-deductible protection.`,
        `In ${p.city}, fees run ${pricePhrase}, backed by two certified inspectors, calibrated infrared thermal scans, and 4K aerial roof views.`,
        `Foresight prices ${p.city} appointments at ${pricePhrase}, delivering interactive digital reports within 24 hours for Georgia due diligence.`
      ]);

  const core = [
    pickSvcSlot(p.slug, normSvc, 'aio_s1', [
      `Foresight Home Inspections, LLC (CMI Christopher Boykin, #MICB-1082) performs two-inspector ${svc.shortName} appointments in ${p.city}, GA (${p.county} County, ZIP ${p.zip}).`,
      `In ${p.city}, GA (ZIP ${p.zip}, ${p.county} County), Foresight Home Inspections, LLC assigns two certified inspectors led by Christopher Boykin (CMI #MICB-1082) for every ${svc.shortName}.`,
      `Led by Certified Master Inspector Christopher Boykin (#MICB-1082), Foresight Home Inspections, LLC delivers ${svc.shortName} coverage across ${p.city}, GA (${p.county} County, ZIP ${p.zip}).`,
      `Homeowners and buyers in ${p.city}, GA (${p.county} County, ZIP ${p.zip}) book Foresight Home Inspections, LLC (CMI Christopher Boykin, #MICB-1082) for ${anOrA(svc.shortName)} ${svc.shortName}.`,
      `Serving ${p.city} (${p.zip}) in ${p.county} County, Foresight Home Inspections, LLC pairs two certified inspectors overseen by Christopher Boykin (CMI #MICB-1082) on each ${svc.shortName}.`,
      `For ${anOrA(svc.shortName)} ${svc.shortName} in ${p.city}, GA (${p.county} County, ZIP ${p.zip}), Foresight Home Inspections, LLC sends two certified inspectors led by CMI Christopher Boykin (#MICB-1082).`
    ]),
    priceSentence,
    pickSvcSlot(p.slug, normSvc, 'aio_s3', [
      `2020-2024 Census tables count ${fmtNum(p.housingUnits)} homes in ${p.city} (${p.medianYearBuilt} median build year, ${fmtMoney(p.medianHomeValue)} median value), with ${e1.sharePct}% built ${e1.label.toLowerCase()} and ${fmtPct(p.pctBuiltBefore1980)} built before 1980.`,
      `Local Census data for ${p.city} (${fmtNum(p.population)} residents) tracks ${fmtNum(p.housingUnits)} dwellings at a ${fmtMoney(p.medianHomeValue)} median price, ${p.medianYearBuilt} median year, and ${fmtPct(p.pctSingleFamilyDetached)} detached stock.`,
      `Across ${p.city}'s ${fmtNum(p.housingUnits)} dwellings (${fmtPct(p.pctOwnerOccupied)} owner-occupied), median construction sits at ${p.medianYearBuilt} (${fmtMoney(p.medianHomeValue)} median value, ${fmtPct(p.pctBuilt2020Plus)} built since 2020).`,
      `Census records place ${fmtNum(e1.count)} ${p.city} units (${e1.sharePct}%) in the ${e1.label} era, with a ${p.medianYearBuilt} median year and ${fmtMoney(p.medianHomeValue)} median valuation across ${fmtNum(p.housingUnits)} homes.`
    ]),
    pickSvcSlot(p.slug, normSvc, 'aio_s4', [
      `In ZIP ${p.zip} (${shortRegion(s0.regionLabel)}), ${s0.label.toLowerCase()} averages ${s0.rangeText}. ${s1.label} runs ${s1.rangeText} under ${p.radonZoneLabel} conditions.`,
      `Under ${p.radonZoneLabel} conditions in ${p.county} County, ZIP ${p.zip} ${s0.label.toLowerCase()} runs ${s0.rangeText}. ${s1.label} spans ${s1.rangeText}.`,
      `Regional ZIP ${p.zip} repair data puts ${s0.label.toLowerCase()} at ${s0.rangeText}. ${s1.label} runs ${s1.rangeText} across ${p.city}'s ${p.radonZoneLabel} footprint.`
    ]),
    ffText
  ];

  const tails = [
    `Reports arrive within 24 hours with 4.8-star rated service (53 reviews) and active SUPRA eKEY access.`,
    `Qualifying full residential visits include $35,000 combined zero-deductible protection ($10,000 Elite Master Warranty plus $25,000 InterNACHI Honor Guarantee).`,
    `Two parallel inspectors divide exterior structure and interior systems to eliminate solo fatigue before your Georgia due diligence period ends.`,
    `Every full residential appointment includes calibrated infrared thermal imaging, 4K aerial roof views, and Digital Repair Request Builder exports.`,
    `${ageText} Call (678) 480-2110 to schedule in ${p.city}.`,
    `${ageText} Reports deliver within 24 hours across ${p.county} County.`,
    `Unfinished crawlspaces, unfinished basements, and 50+ year homes add $75 each; Sunday visits are By Appointment Only.`,
    `We inspect brick, fiber-cement, wood, and vinyl properties across ${p.city} and do not perform stucco, EIFS, or ADA evaluations.`,
    `Call (678) 480-2110 or book online to lock in your ${p.city} inspection window ahead of closing.`
  ];

  return assembleCitableBlock(seed, core, tails, 140, 158);
}

function buildServiceCityFieldFindingsSection(p, normSvc, svc, cohort, scenarios, ff, seed) {
  const [e1, e2] = p.topEras;
  const s0 = scenarios[0];
  const s1 = scenarios[1];
  const s2 = scenarios[2];
  const isNewSvc = normSvc === 'new-construction-inspection' || normSvc === 'pre-drywall-inspection' || normSvc === '11-month-warranty-inspection';
  const incStr = p.medianHouseholdIncome ? `${fmtMoney(p.medianHouseholdIncome)} median household income` : `${p.county} County household earnings`;
  const rentStr = p.medianGrossRent ? `${fmtMoney(p.medianGrossRent)} monthly median rent` : `steady rental turnover`;
  const lens = getServiceLens(normSvc, `${seed}|ff`);
  const countyTopCats = ff.countyStat?.top5Categories?.slice(0, 3).map((c) => `${c.category} (${c.pctHomesFlagged}%)`).join(', ');
  const countySentence = describeLocalFieldFindingShort(p, ff, isNewSvc, `${seed}|ffsec`, lens.tag);
  const topCatsLine = countyTopCats
    ? pickSlot(seed, 'ff_tc', [
        `In ${p.county} County reports near ${p.city}, leading flagged systems alongside ${lens.tag} findings were ${countyTopCats}.`,
        `Top flagged assemblies around ${p.city} (${p.zip}) reinforcing ${lens.focus} included ${countyTopCats}.`,
        `Most frequent defect categories across ${p.county} County reports backing ${lens.metric} were ${countyTopCats}.`
      ])
    : '';
  const ageSentence = ff.ageBucketStat
    ? pickSlot(seed, 'ff_ag', [
        `Properties in the ${ff.ageBucketStat.ageBucket} cohort (n=${ff.ageBucketStat.n}) averaged ${ff.ageBucketStat.meanSummaryItemsPerHome} summary items. Roughly ${ff.ageBucketStat.pctWith10PlusItems}% reached 10 or more notes relevant to ${anOrA(p.city)} ${p.city} ${lens.tag}.`,
        `Archived ${ff.ageBucketStat.ageBucket} Georgia homes (n=${ff.ageBucketStat.n}) logged ${ff.ageBucketStat.meanSummaryItemsPerHome} items per house (${ff.ageBucketStat.pctWithSafetyKeywordFlag}% safety flags), guiding ${lens.focus} in ${p.city}.`,
        `Across ${ff.ageBucketStat.n} completed inspections in the ${ff.ageBucketStat.ageBucket} bracket, reports averaged ${ff.ageBucketStat.meanSummaryItemsPerHome} items (${ff.ageBucketStat.pctWithSafetyKeywordFlag}% safety flags) supporting ZIP ${p.zip} ${lens.metric}.`
      ])
    : `Properties built near ${p.medianYearBuilt} in ${p.city} benefit directly from ${lens.focus}.`;
  const nbhdLine = p.exactNeighborhoods.length
    ? `Local ${p.city} enclaves including ${p.exactNeighborhoods.slice(0, 4).map((n) => n.name).join(', ')} show why ${lens.tag} checks matter across each build era.`
    : `${p.city}'s ${fmtNum(p.housingUnits)} homes span ${e1.label} (${e1.sharePct}%) and ${e2.label} (${e2.sharePct}%) eras served by our ${lens.tag}.`;

  const r20 = p.eraRows[0];
  const r10 = p.eraRows[1];
  const r00 = p.eraRows[2];
  const r80 = p.eraRows[3];
  const r60 = p.eraRows[4];
  const rPre = p.eraRows[5];
  const eraChecks = getServiceEraChecks(normSvc, p.dominantCohort, `${seed}|ffw`);

  const heading = pickSvcSlot(p.slug, normSvc, 'ff_h', [
    `${p.city} Field Findings Benchmark (${ff.studyN}-Home Georgia Study)`,
    `What ${ff.studyN} Completed Metro Atlanta Reports Predict in ${p.city}`,
    `Real Defect Frequency for ${p.city}'s ${p.medianYearBuilt} Housing Stock`,
    `Archived ${p.county} County Inspection Rates & ${p.city} Market Context`,
    `How ${p.city}'s ${p.cohortLabel} Performs in Local Inspection Data`,
    `Empirical System Findings Supporting ${p.city} ${svc.shortName.replace(/^\w/, (c) => c.toUpperCase())}`
  ]);

  const p1 = pickSvcSlot(p.slug, normSvc, 'ff_p1', [
    `${countySentence} ${topCatsLine} ${ageSentence} For ${p.city} buyers in a ${fmtMoney(p.medianHomeValue)} market (${incStr}), those counts explain why two inspectors split duties.`,
    `${ageSentence} ${countySentence} ${topCatsLine} Pairing those rates with ${p.city}'s ${fmtPct(p.pctSingleFamilyDetached)} detached stock keeps your ${svc.shortName} focused on systems that actually fail.`,
    `Real Georgia inspection data backs up what ${p.city} (${p.zip}) buyers see on site. ${countySentence} ${topCatsLine} ${ageSentence}`,
    `${nbhdLine} ${countySentence} ${p.city} carries a ${p.medianYearBuilt} median year and ${fmtPct(p.pctBuiltBefore1980)} pre-1980 stock. ${ageSentence}`
  ]).replace(/\s+/g, ' ').trim();

  const p2 = pickSvcSlot(p.slug, normSvc, 'ff_p2', [
    `Local ownership in ${p.city} sits at ${fmtPct(p.pctOwnerOccupied)} owners vs ${fmtPct(p.pctRenterOccupied)} renters (${rentStr}) under a ${p.regionalCost.multiplier}x ${shortRegion(s0.regionLabel)} trade index. Using ${anOrA(lens.tag)} ${lens.tag} to document ${s0.label.toLowerCase()} (${s0.rangeText}) or ${s1.label.toLowerCase()} (${s1.rangeText}) protects ${lens.metric}.`,
    `${describeCountyDelta(p)} ZIP ${p.zip} labor runs at a ${p.regionalCost.multiplier}x index in ${shortRegion(s0.regionLabel)}. Booking ${anOrA(p.city)} ${p.city} ${lens.tag} to check ${s0.label.toLowerCase()} (${s0.rangeText}) shields a ${fmtMoney(p.medianHomeValue)} purchase.`,
    `With ${fmtNum(p.population)} residents, ${incStr}, and ${rentStr}, ${p.city} closings move fast. ${nbhdLine} Our ${p.county} County crew pairs ${lens.focus} with clear ZIP ${p.zip} ranges (${s0.rangeText} for ${s0.label.toLowerCase()}).`,
    `Across ${p.city}'s ${fmtPct(p.pctMultiUnit)} multi-unit, ${fmtPct(p.pctTownhomeAttached)} townhome, and ${fmtPct(p.pctSingleFamilyDetached)} detached stock (${p.zip}), ${p.regionalCost.multiplier}x trade rates make early ${lens.tag} notes practical. ${nbhdLine}`
  ]);

  const p3 = pickSvcSlot(p.slug, normSvc, 'ff_p3', [
    `Build waves inside ${p.city} (${p.zip}) span ${fmtNum(r20.count)} post-2020 homes (${r20.sharePct}%), ${fmtNum(r10.count)} from 2010 to 2019, and ${fmtNum(r00.count)} from 2000 to 2009. Older stock adds ${fmtNum(r80.count)} from 1980-1999, ${fmtNum(r60.count)} from 1960-1979, and ${fmtNum(rPre.count)} pre-1960. That guides ${lens.focus} toward ${eraChecks.primary[0]} and ${eraChecks.primary[1]}.`,
    `Mapping six Census eras in ${p.city} (${fmtNum(p.housingUnits)} units) guides our ${lens.tag}: ${fmtNum(rPre.count)} pre-1960, ${fmtNum(r60.count)} 1960-1979, and ${fmtNum(r80.count)} 1980-1999 homes. Newer stock adds ${fmtNum(r00.count)} 2000s, ${fmtNum(r10.count)} 2010s, and ${fmtNum(r20.count)} post-2020 lots. On site, checks focus on ${eraChecks.primary[0]} and ${eraChecks.primary[1]}.`,
    `In ZIP ${p.zip} (${p.city}), ${fmtNum(rPre.count + r60.count)} homes predate 1980 (${fmtPct(p.pctBuiltBefore1980)}) while ${fmtNum(r80.count + r00.count)} went up from 1980 to 2009. Another ${fmtNum(r10.count + r20.count)} arrived since 2010, shaping our ${lens.tag} across ${eraChecks.primary[0]} and ${eraChecks.primary[2]}.`,
    `Across ${p.city}'s six build waves, ${fmtNum(rPre.count)} pre-1960 houses and ${fmtNum(r60.count)} 1960-1979 ranches sit alongside ${fmtNum(r80.count)} 1980-1999 subdivisions. Newer growth adds ${fmtNum(r00.count + r10.count + r20.count)} post-2000 builds, directing ${lens.focus} toward ${eraChecks.primary[0]}.`
  ]);

  return { heading, paragraphs: [p1, p2, p3] };
}

function buildServiceCityUiCopy(p, normSvc, svc, seed) {
  const capSvc = svc.shortName.replace(/^\w/, (c) => c.toUpperCase());
  const stdMap = {
    'buyer-inspection': [
      `Follows InterNACHI residential inspection practices across ${p.city}'s ${p.medianYearBuilt}-era structural, roof, electrical, plumbing, and HVAC systems.`,
      `Evaluates accessible ${p.city} (${p.zip}) roofing, framing, electrical panels, supply lines, drains, and climate controls under InterNACHI guidelines.`,
      `Covers accessible exterior envelope, foundation, attic, mechanical, and safety components across ${p.county} County under InterNACHI residential rules.`,
      `Structured around InterNACHI residential procedures tailored to ${p.city}'s ${fmtPct(p.pctSingleFamilyDetached)} detached and ${fmtPct(p.pctAttachedOrMultiUnit)} attached housing.`
    ],
    'radon-testing': [
      `Follows U.S. EPA closed-house 48-hour continuous radon testing protocol against the 4.0 pCi/L action level in ${p.city} (${p.radonZoneLabel}).`,
      `Executed under EPA residential home-sale radon rules for ${p.county} County (${p.radonZoneLabel}), logging hourly pCi/L concentrations over 48 hours.`,
      `Applies U.S. EPA and InterNACHI continuous radon monitoring guidelines across ${p.city} (${p.zip}) slabs, basements, and crawlspaces.`,
      `Delivers EPA-compliant 48-hour continuous closed-house radon verification for ${p.city} due diligence against the 4.0 pCi/L threshold.`
    ],
    'sewer-scope-inspection': [
      `Inspects main-line pipe material (clay, cast iron, PVC, Orangeburg), joints, sags, root entry, and scaling from ${p.city} cleanouts to the street tap.`,
      `Applies InterNACHI sewer-camera inspection rules across ${p.city} (${p.zip}) underground drains, checking slope, bellies, cracks, and tree roots.`,
      `Reviews underground lateral condition from house cleanout toward the ${p.county} County municipal main or septic inlet with distance-stamped HD video.`,
      `Documents buried drain materials, root intrusion, pipe offsets, and standing-water sags across ${p.city}'s ${fmtPct(p.pctBuiltBefore1980)} pre-1980 and newer lots.`
    ],
    'termite-inspection': [
      `Checks active subterranean termites, powderpost beetles, carpenter ants, past treatments, and wood-decay fungi under Georgia Structural Pest Control Commission rules.`,
      `Coordinated through licensed Georgia pest partners issuing the Official Georgia Wood Infestation Report accepted by ${p.city} FHA, VA, and conventional lenders.`,
      `Documents active wood-destroying insects, prior damage, and crawlspace moisture conditions across ${p.city} (${p.zip}) per Georgia state WDO rules.`,
      `Follows Georgia Structural Pest Control Commission clearance guidelines covering sills, piers, joists, and perimeter foundations in ${p.county} County.`
    ],
    'mold-testing': [
      `Pairs indoor spore-trap cassettes with a fresh ${p.city} outdoor control sample analyzed by an independent AIHA-accredited laboratory.`,
      `Uses chain-of-custody indoor-vs-outdoor air sampling and surface swabs processed by an independent AIHA-accredited lab for ${p.county} County homes.`,
      `Combines calibrated air-cassette spore counts against a same-day ${p.city} (${p.zip}) outdoor baseline with non-invasive infrared moisture tracing.`,
      `Delivers independent laboratory spore-genus identification with zero remediation upsells across ${p.city}'s ${fmtNum(p.housingUnits)} residential properties.`
    ],
    'pool-inspection': [
      `Evaluates pool shells, decks, pumps, filters, heaters, saltwater cells, perimeter gates, and NEC Article 680 electrical bonding in ${p.city}.`,
      `Applies InterNACHI pool and spa procedures alongside NEC 680 bonding and barrier safety checks across ${p.county} County backyard pools.`,
      `Checks hydraulic circulation, heater operation, VGB drain covers, deck settlement, and GFCI protection on ${p.city} (${p.zip}) pools and spas.`,
      `Covers equipment-pad mechanicals, tile and plaster wear, child-barrier latches, and grounded underwater lighting circuits in ${p.city}.`
    ],
    'commercial-property-inspection': [
      `Reviews low-slope roof membranes, rooftop HVAC units, 3-phase switchgear, plumbing risers, site drainage, and capital reserves in ${p.city} (no ADA assessments).`,
      `Evaluates commercial building envelopes, flat roofs, mechanical systems, electrical distribution, and immediate vs multi-year reserves across ${p.county} County (no ADA assessments).`,
      `Covers retail, office, flex warehouse, and multi-unit properties in ${p.city} (${p.zip}) with executive reserve summaries (excludes ADA and EIFS/stucco).`,
      `Documents deferred maintenance, roof ponding, HVAC heat exchangers, parking drainage, and 10-year capital timelines for ${p.city} commercial acquisitions.`
    ]
  };
  const defaultStd = [
    `Follows InterNACHI residential guidelines and Georgia IRC framing, envelope, electrical, plumbing, and HVAC checkpoints across ${p.city} (${p.zip}).`,
    `Evaluates ${p.city} (${p.county} County) construction quality, roof flashings, attic ventilation, drainage slope, and mechanical operation under Georgia IRC and InterNACHI rules.`,
    `Covers accessible structural, envelope, electrical, plumbing, and climate systems in ${p.city}'s ${p.medianYearBuilt}-median housing stock per InterNACHI guidelines.`,
    `Structured around Georgia residential building milestones and InterNACHI checklists tailored to ${p.city} (${fmtNum(p.housingUnits)} housing units).`
  ];
  const equipPool = svc.isCustomQuote
    ? [
        `Calibrated specialty diagnostic instruments, digital moisture meters, high-output inspection lights, and infrared thermal cameras deployed across ${p.city} (${p.zip}).`,
        `Field-calibrated testing equipment paired with digital measurement logging and high-resolution photo documentation in ${p.county} County.`,
        `Dedicated ${svc.shortName} instruments combined with pinless hygrometers, thermal imaging, and same-day digital delivery for ${p.city} properties.`,
        `Commercial-grade diagnostic sensors, moisture gauges, and digital photo reporting built for ${p.city} (${p.zip}) due diligence.`
      ]
    : [
        `Calibrated infrared thermal cameras, 4K aerial roof imaging, circuit load analyzers, digital moisture meters, and laser levels across ${p.city} (${p.zip}).`,
        `Two-inspector diagnostic kit with thermal moisture cameras, 4K aerial roof views, GFCI/AFCI testers, and HVAC temperature-split probes in ${p.county} County.`,
        `Non-invasive infrared cameras, aerial roof photography, digital hygrometers, and electrical receptacle analyzers deployed on every ${p.city} visit.`,
        `Thermal imaging, 4K aerial roof photography, pinless moisture meters, and gas/combustion testers brought to every ${p.city} (${p.zip}) appointment.`
      ];

  return {
    h1Suffix: pickSvcSlot(p.slug, normSvc, 'u_h1s', [
      `Two-Inspector Team (${p.zip})`,
      `Dual Certified Inspectors in ${p.county} County`,
      `CMI-Led 2-Inspector Coverage`,
      `Two Certified Inspectors On Site`,
      `Parallel Structural & Mechanical Team`,
      `Certified 2-Inspector Crew (${p.city})`
    ]),
    aeoHeading: pickSvcSlot(p.slug, normSvc, 'u_aeoh', [
      `What does ${anOrA(svc.shortName)} ${svc.shortName} in ${p.city}, GA cost and include?`,
      `${p.city} (${p.zip}) ${capSvc}: Rates, Local Data & Scope`,
      `How Foresight Performs ${anOrA(capSvc)} ${capSvc} in ${p.city}, ${p.county} County`,
      `Direct Buyer Summary: ${capSvc} Pricing & Field Data in ${p.city}`,
      `What ${p.city} Buyers Should Expect From ${anOrA(capSvc)} ${capSvc}`,
      `${p.city}, GA ${capSvc} Cost, Turnaround & Housing-Age Context`
    ]),
    aeoSubnote: pickSvcSlot(p.slug, normSvc, 'u_aeos', [
      `Parallel two-inspector execution in ${p.city} (${p.zip}) eliminates solo fatigue while 24-hour reporting protects your Georgia due diligence deadline.`,
      `Two inspectors split structural envelope and interior mechanicals across ${p.city} so findings arrive ready for Georgia Repair Amendment talks.`,
      `Serving ${p.county} County with active SUPRA eKEY access and same-day digital documentation tailored to ${p.city}'s ${p.medianYearBuilt} housing stock.`,
      `Every ${p.city} report organizes photo-backed defects by urgency so buyers, sellers, and agents act quickly before closing.`,
      `Documenting ${p.city} (${p.zip}) systems under ${capSvc} scope gives buyers clear repair numbers backed by calibrated instruments.`,
      `Fast 24-hour digital delivery and verified CMI oversight keep ${p.city} ${svc.shortName} timelines running smoothly.`
    ]),
    standardsLabel: pickSvcSlot(p.slug, normSvc, 'u_stdl', ['Inspection Protocol:', 'Field Guidelines:', 'Evaluation Scope:', 'Technical Basis:']),
    standardsLine: pickSvcSlot(p.slug, normSvc, 'u_std', stdMap[normSvc] || defaultStd),
    equipmentLabel: pickSvcSlot(p.slug, normSvc, 'u_eqpl', ['Diagnostic Tools:', 'Field Gear:', 'Inspection Instruments:', 'Testing Hardware:']),
    equipmentLine: pickSvcSlot(p.slug, normSvc, 'u_eqp', equipPool),
    cardSub: svc.isCustomQuote
      ? pickSvcSlot(p.slug, normSvc, 'u_csubq', [
          `Custom-quoted for ${p.city} (${p.zip}) property layout and system access — call (678) 480-2110.`,
          `Quoted directly for ${p.county} County properties based on access and scope — call (678) 480-2110.`,
          `Standalone or bundled with a full ${p.city} home inspection (From $345) — call (678) 480-2110.`,
          `Call (678) 480-2110 for exact ${p.city} ${svc.shortName} pricing and bundle savings.`
        ])
      : pickSvcSlot(p.slug, normSvc, 'u_csubf', [
          `Transparent ${p.city} (${p.zip}) schedule: ${svc.pricingLine}.`,
          `Upfront ${p.county} County rates (${svc.pricingLine}); verified GA Realtors save -$25.`,
          `Flat-tier ${p.city} pricing (${svc.pricingLine}) with two certified inspectors on site.`,
          `Clear ${p.city} (${p.zip}) tiers (${svc.pricingLine}) backed by same-day digital reports.`
        ]),
    cardBullets: [
      svc.isCustomQuote
        ? pickSvcSlot(p.slug, normSvc, 'u_cb1q', [
            `$35,000 Combined Protection when bundled with a full ${p.city} home inspection`,
            `Pair with a full ${p.city} residential check to get $35,000 zero-deductible coverage`,
            `Full ${p.county} County home bundles include $35,000 combined zero-deductible protection`,
            `Bundle with a residential inspection in ZIP ${p.zip} for $35,000 zero-deductible coverage`
          ])
        : pickSvcSlot(p.slug, normSvc, 'u_cb1f', [
            `$35,000 Combined Zero-Deductible Protection in ${p.city}`,
            `$10,000 Elite Master Warranty + $25,000 InterNACHI Guarantee ($0 Deductible)`,
            `Backed by $35,000 combined zero-deductible protection across ${p.county} County`,
            `Zero-deductible $35,000 combined protection on qualifying ${p.city} visits`
          ]),
      pickSvcSlot(p.slug, normSvc, 'u_cb2', [
        `Overseen by Christopher Boykin, CMI #MICB-1082`,
        `Two-Inspector Crew Led by CMI Christopher Boykin`,
        `4.8★ Rated (${p.county} County • 53 Google Reviews)`,
        `Dual-Inspector Team With Calibrated Infrared & 4K Roof Scans`
      ]),
      pickSvcSlot(p.slug, normSvc, 'u_cb3', [
        `Same-Day Interactive Digital Report in ${p.city}`,
        `24-Hour Digital Report + Repair Request Builder`,
        `Photo-Linked Findings Delivered Under 24 Hours (${p.zip})`,
        `Fast Digital Delivery Built for Georgia Due Diligence`
      ])
    ],
    censusTitle: pickSvcSlot(p.slug, normSvc, 'u_ct', [
      `${p.city} (${p.zip}) 2024 Census Build Decades — ${p.medianYearBuilt} Median Year`,
      `2024 ACS Housing Age Profile for ${p.city} (${fmtNum(p.housingUnits)} Units)`,
      `Construction Timeline of ${p.city} Homes (${fmtMoney(p.medianHomeValue)} Med. Value)`,
      `How Old Are Homes in ${p.city}? 2024 U.S. Census Breakdown`,
      `${p.city} Decade-by-Decade Housing Table (${p.county} County, ${p.zip})`,
      `Residential Build Years in ${p.city} Supporting ${capSvc} Scope`
    ]),
    eraCols: pickSvcSlot(p.slug, normSvc, 'u_ecols', [
      [`${p.city} Build Era`, `Units`, `Local Share`],
      [`Construction Decade`, `Dwellings (${p.zip})`, `% of Stock`],
      [`Period Built`, `${p.city} Homes`, `Share`],
      [`Housing Cohort`, `Unit Count`, `Market %`],
      [`Year Built`, `Properties`, `City %`],
      [`Era Window`, `Total Units`, `Ratio`]
    ]),
    riskMatrixTitle: pickSvcSlot(p.slug, normSvc, 'u_rmt', [
      `${p.city} (${p.zip}) ${capSvc} Defect Risk Matrix`,
      `Priority System Risks for ${capSvc} in ${p.city}, ${p.county} County`,
      `${p.medianYearBuilt}-Era Risk & Credit Table — ${p.city} ${capSvc}`,
      `Local Inspection Risk Breakdown for ${p.city}, GA`
    ]),
    riskCols: pickSvcSlot(p.slug, normSvc, 'u_rcols', [
      [`Target System`, `Severity`, `${p.city} Driver`, `On-Site Check`, `ZIP ${p.zip} Range`],
      [`Priority Assembly`, `Risk Tier`, `Census Trigger`, `Field Method`, `Trade Allowance`],
      [`Component Focus`, `Rating`, `Local Housing Factor`, `Inspector Test`, `Credit Estimate`],
      [`System Area`, `Level`, `${p.county} Context`, `Diagnostic Step`, `Cost Band`]
    ]),
    creditHeading: pickSvcSlot(p.slug, normSvc, 'u_crh', [
      `ZIP ${p.zip} Repair Credit Estimates for ${p.city} (${fmtMoney(p.medianHomeValue)} Median)`,
      `Local Contractor Allowances in ${p.city} (${p.regionalCost.region})`,
      `Typical ${p.city} Trade Credit Ranges Supporting Georgia Repair Amendments`,
      `Sizing Closing Credits Across ${p.city}'s ${p.zip} Labor Market`
    ]),
    faqHeading: pickSvcSlot(p.slug, normSvc, 'u_faqh', [
      `Common ${capSvc} Questions in ${p.city}, GA`,
      `${p.city} (${p.zip}) ${capSvc} Answers for Buyers & Agents`,
      `Key Questions Before Booking ${anOrA(capSvc)} ${capSvc} in ${p.city}`,
      `Local ${capSvc} FAQ — ${p.city}, ${p.county} County`
    ]),
    relatedHeading: pickSvcSlot(p.slug, normSvc, 'u_relh', [
      `${p.city} Defect Guides & Regional ${capSvc} Resources`,
      `Related ${p.county} County Inspection Guides for ${p.city}`,
      `Explore ${p.city} Services & Defect Briefs`,
      `More ${p.city} (${p.zip}) Resources & Sibling Services`
    ]),
    nearbyHeading: pickSvcSlot(p.slug, normSvc, 'u_nearh', [
      `Nearby ${p.county} County Cities Served for ${capSvc}`,
      `Surrounding ${p.county} County ${capSvc} Coverage`,
      `Other ${p.county} County Markets Near ${p.city}, GA`,
      `${capSvc} Across Neighboring ${p.county} County Towns`
    ])
  };
}

export function buildServiceCitySynthesis(serviceSlug, citySlug) {
  const normSvc = normalizeServiceSlug(serviceSlug);
  const svc = SERVICE_SPECS[normSvc];
  const profile = buildCityHousingProfile(citySlug);
  if (!svc || !profile) return null;

  const cohort = COHORT_SPECS[profile.dominantCohort];
  const seed = `${profile.slug}|${normSvc}`;
  const isNewSvc = normSvc === 'new-construction-inspection' || normSvc === 'pre-drywall-inspection' || normSvc === '11-month-warranty-inspection';
  const ff = getFieldFindingsContext(profile.county, profile.medianYearBuilt, isNewSvc);
  const tradeIds = svc.focusTrades(cohort.trades);
  const repairCreditScenarios = tradeIds.map((tid, idx) => {
    const r = calcTradeRange(tid, profile.zip, profile.medianHomeValue);
    const negotiationNote = pickSlot(seed, `rc_note_${idx}`, [
      `In ZIP ${profile.zip} (${r.regionLabel}), ${r.label.toLowerCase()} runs ${r.rangeText}${r.pctOfMedianHome ? ` (${r.pctOfMedianHome}% of ${profile.city}'s ${fmtMoney(profile.medianHomeValue)} median value)` : ''}.`,
      `Contractor pricing around ${profile.city} puts ${r.label.toLowerCase()} near ${fmtMoney(r.medianCost)} (${r.rangeText}), guiding realistic seller credit requests.`,
      `Across ${r.regionLabel} (ZIP ${profile.zip}), documenting ${r.label.toLowerCase()} typically supports ${r.rangeText} in Georgia Repair Amendment talks.`,
      `On a ${fmtMoney(profile.medianHomeValue)} ${profile.city} property, ${r.label.toLowerCase()} spans ${r.rangeText} under ${r.multiplier}x local trade rates.`,
      `Local ${profile.county} County bids for ${r.label.toLowerCase()} average ${fmtMoney(r.medianCost)} (${r.rangeText}) when itemized with inspection photos.`,
      `Typical ${profile.city} (${profile.zip}) allowances range from ${fmtMoney(r.lowCost)} up to ${fmtMoney(r.highCost)} for ${r.label.toLowerCase()}.`
    ]);
    return { ...r, negotiationNote };
  });

  const fieldTelemetryNote = profile.telemetry.cityCompletedCount !== null
    ? pickSlot(seed, 'ftel', [
        `Field archive: ${profile.telemetry.cityCompletedCount} completed Foresight evaluations in ${profile.city} along ${profile.telemetry.highwayCorridors || `${profile.county} County routes`}.`,
        `Our inspectors have logged ${profile.telemetry.cityCompletedCount} finished residential reports inside ${profile.city} (${profile.county} County dispatch corridor: ${profile.telemetry.highwayCorridors || 'local highways'}).`,
        `Verified local track record: ${profile.telemetry.cityCompletedCount} completed ${profile.city} inspections served via ${profile.telemetry.highwayCorridors || `${profile.county} County arteries`}.`
      ])
    : (profile.telemetry.highwayCorridors
      ? pickSlot(seed, 'ftel2', [
          `Two-inspector teams dispatch into ${profile.city} (${profile.zip}) via ${profile.telemetry.highwayCorridors} across ${profile.county} County.`,
          `Daily ${profile.county} County routing brings two certified inspectors into ${profile.city} along ${profile.telemetry.highwayCorridors}.`,
          `Foresight covers ${profile.city} properties via ${profile.telemetry.highwayCorridors} with active SUPRA eKEY lockbox access.`
        ])
      : null);

  const aioCitableBlock = buildServiceCityAioBlock(profile, normSvc, svc, cohort, repairCreditScenarios, ff, seed);
  const fieldFindingsSection = buildServiceCityFieldFindingsSection(profile, normSvc, svc, cohort, repairCreditScenarios, ff, seed);
  const uiCopy = buildServiceCityUiCopy(profile, normSvc, svc, seed);
  const eraChecks = getServiceEraChecks(normSvc, profile.dominantCohort, seed);

  const lens = getServiceLens(normSvc, `${seed}|lw`);
  const s0 = repairCreditScenarios[0];
  const s1 = repairCreditScenarios[1];
  const s2 = repairCreditScenarios[2];
  const localWalkthrough = {
    heading: pickSlot(seed, 'lw_h', [
      `On-Site ${svc.shortName.replace(/^\w/, (c) => c.toUpperCase())} Steps in ${profile.city} (${profile.zip})`,
      `Two-Inspector ${lens.tag.replace(/^\w/, (c) => c.toUpperCase())} Sequence in ${profile.city}`,
      `How Our Crew Executes ${anOrA(lens.tag)} ${lens.tag.replace(/^\w/, (c) => c.toUpperCase())} in ${profile.city}`,
      `Step-by-Step ${profile.city} (${profile.zip}) ${lens.tag.replace(/^\w/, (c) => c.toUpperCase())} Walkthrough`
    ]),
    paragraphs: [
      pickSlot(seed, 'lw_p1', [
        `Arriving for ${anOrA(profile.city)} ${profile.city} (${profile.zip}) ${lens.tag}, our crew starts ${lens.stepVerb}. We cover ${profile.city}'s ${fmtPct(profile.pctSingleFamilyDetached)} detached and ${fmtPct(profile.pctAttachedOrMultiUnit)} attached homes.`,
        `Closing on a ${fmtMoney(profile.medianHomeValue)} home in ${profile.city} (${fmtNum(profile.population)} residents) requires ${lens.focus} before Georgia due diligence ends. Our sequence adapts directly to ${profile.medianYearBuilt}-era stock.`,
        `In ${profile.city}, ${fmtPct(profile.pctBuiltBefore1980)} of ${fmtNum(profile.housingUnits)} homes predate 1980 and ${fmtPct(profile.pctBuilt2020Plus)} arrived since 2020. Our ${lens.tag} pairs ${lens.stepVerb} with clean ZIP ${profile.zip} documentation.`,
        `For ${anOrA(lens.tag)} ${lens.tag} in ${profile.city} (${profile.county} County, ${profile.zip}), two certified inspectors work side by side ${lens.stepVerb}. They document ${eraChecks.primary[0]} and ${eraChecks.primary[1]} clearly.`
      ]),
      pickSlot(seed, 'lw_p2', [
        `Inside ZIP ${profile.zip} (${shortRegion(s0.regionLabel)}, ${profile.regionalCost.multiplier}x index), ${s0.label.toLowerCase()} runs ${s0.rangeText}. Documenting that finding or ${s1.label.toLowerCase()} (${s1.rangeText}) during your ${lens.tag} gives hard numbers for ${lens.metric}.`,
        `On ${profile.city}'s ${fmtMoney(profile.medianHomeValue)} median market, itemized ${lens.tag} exports turn ${s0.label.toLowerCase()} (${s0.rangeText}) into clean ${lens.metric}. ${s2.label} adds ${s2.rangeText} in typical trade exposure.`,
        `Whether buying a primary home (${fmtPct(profile.pctOwnerOccupied)} owners in ${profile.city}) or rental (${fmtPct(profile.pctRenterOccupied)} renters), weigh inspection rates against ${s0.rangeText} in repair exposure. Clear photos keep ${lens.metric} grounded.`,
        `Buyers and agents in ${profile.city} (${profile.zip}) use our same-day ${lens.tag} report to prioritize safety fixes. ZIP ${profile.zip} allowances average ${fmtMoney(s0.medianCost)} for ${s0.label.toLowerCase()} and ${fmtMoney(s1.medianCost)} for ${s1.label.toLowerCase()}.`
      ])
    ],
    checkpoints: [
      pickSlot(seed, 'lw_c1', [
        `${profile.city} ${lens.tag} focus across ${fmtPct(profile.pctSingleFamilyDetached)} detached stock (${eraChecks.primary[0]})`,
        `ZIP ${profile.zip} ${lens.tag} step verifying ${eraChecks.primary[0]} via ${lens.focus}`,
        `On-site ${profile.city} (${profile.medianYearBuilt} med. year) ${lens.tag} review covering ${eraChecks.primary[0]}`
      ]),
      pickSlot(seed, 'lw_c2', [
        `Diagnostic ${lens.tag} verification targeting ${eraChecks.primary[1]} in ${profile.city}'s ${fmtNum(profile.housingUnits)} dwellings`,
        `Field testing across ZIP ${profile.zip} during your ${lens.tag} for ${eraChecks.primary[1]}`,
        `Non-invasive ${profile.city} ${lens.tag} measurements highlighting ${eraChecks.primary[1]}`
      ]),
      pickSlot(seed, 'lw_c3', [
        `${lens.tag.replace(/^\w/, (c) => c.toUpperCase())} system checks in ${profile.city} (${fmtMoney(profile.medianHomeValue)} med. value) covering ${eraChecks.primary[2]}`,
        `Targeted ZIP ${profile.zip} ${lens.tag} evaluation emphasizing ${eraChecks.primary[2]}`,
        `Dedicated ${profile.city} (${fmtPct(profile.pctBuiltBefore1980)} pre-1980) ${lens.tag} check for ${eraChecks.primary[2]}`
      ]),
      pickSlot(seed, 'lw_c4', [
        `Secondary ${lens.tag} screening for ${eraChecks.secondary[0]} and ${eraChecks.secondary[1]} across ${profile.city}'s ${profile.topEras[0].label.toLowerCase()} builds`,
        `Follow-up ${lens.tag} checks on ${eraChecks.secondary[0]} plus ${eraChecks.secondary[1]} in ${profile.county} County`,
        `Documenting ${eraChecks.secondary[0]} and ${eraChecks.secondary[1]} to strengthen ${profile.city} ${lens.metric}`
      ]),
      pickSlot(seed, 'lw_c5', [
        `ZIP ${profile.zip} ${lens.metric} framing (${s0.label}: ${s0.rangeText}; ${s1.label}: ${s1.rangeText}; ${s2.label}: ${s2.rangeText})`,
        `Photo-backed ${lens.tag} estimates calibrated to ${s0.regionLabel} (${s0.rangeText} / ${s1.rangeText}) for ${profile.city}`,
        `Same-day ${lens.tag} findings aligned to ${profile.city}'s ${fmtMoney(profile.medianHomeValue)} market (${profile.regionalCost.multiplier}x index)`
      ])
    ],
    deliverable: pickSlot(seed, 'lw_del', [
      `Same-day interactive ${lens.tag} report for ${profile.city} (${profile.zip}) ready for ${lens.metric} within 24 hours.`,
      `Photo-tagged ${profile.city} ${lens.tag} summary delivered under 24 hours so your agent can negotiate ${lens.metric} cleanly.`,
      `Interactive web and PDF ${lens.tag} documentation for your ${profile.county} County closing, separating urgent items from routine upkeep in ${profile.city}.`
    ])
  };

  const neighborComparisonBrief = buildNearestCityComparison(profile, `${seed}|nb`, normSvc);

  return {
    serviceSlug: normSvc,
    citySlug: profile.slug,
    city: profile.county ? profile.city : '',
    county: profile.county,
    profile,
    eraChecks,
    aioCitableBlock,
    aeoDirectAnswer: aioCitableBlock,
    headlineSummary: buildServiceHeadline(profile, svc, seed, normSvc),
    paragraphs: [
      buildEraParagraph(profile, normSvc, svc, cohort, seed),
      buildEconomicsParagraph(profile, svc, repairCreditScenarios, seed, normSvc),
      buildJurisdictionParagraph(profile, svc, seed, normSvc)
    ],
    localWalkthrough,
    fieldFindingsSection,
    neighborComparisonBrief,
    defectRiskMatrix: buildDefectRiskMatrix(profile, normSvc, cohort, repairCreditScenarios),
    repairCreditScenarios,
    jurisdictionAndGeologyNote: `${profile.countyJurisdictionNote} ${profile.radonZoneGuidance}`,
    localNeighborhoodNames: profile.exactNeighborhoods.map((n) => n.name),
    fieldTelemetryNote,
    uiCopy,
    deCannibalizationLink: {
      href: `/services/buyer-inspection/${profile.slug}`,
      label: `${profile.city}, GA Buyer Home Inspection (From $345)`
    },
    faqs: buildServiceCityFaqs(profile, normSvc, svc, cohort, repairCreditScenarios, seed),
    sourceCitation: buildSourceCitationVariant(profile.acsYear, profile.acsName, profile.retrievedOn, `${seed}|cite`)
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
    ? pickSlot(seed, 'cg_dk', [
        ` For pre-1993 sales inside unincorporated DeKalb parcels near ${p.city} (confirmed via Tax District, not mailing city), a Low-Flow Plumbing Certificate ($75 when bundled with a home inspection) applies.`,
        ` On qualifying pre-1993 properties inside unincorporated DeKalb Tax Districts around ZIP ${p.zip}, buyers should confirm the Low-Flow Plumbing Certificate requirement.`
      ])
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
    `2020-2024 Census figures count ${fmtNum(p.housingUnits)} housing units in ${p.city} with a ${p.medianYearBuilt} median build year: ${e1.sharePct}% (${fmtNum(e1.count)} units) date to ${e1.label} and ${e2.sharePct}% to ${e2.label}. In that ${cohort.label} cohort, we check ${cohort.primarySystems[0]} and ${cohort.primarySystems[1]}. Under contract? Review our <a href="${buyerHref}">${p.city}, GA buyer home inspection page</a> (From $345 houses; From $295 condos).`,
    `Across ${p.city} (${fmtNum(p.population)} residents), ${fmtPct(p.pctBuiltBefore1980)} of dwellings predate 1980 and ${fmtPct(p.pctBuilt2020Plus)} arrived since 2020.${nbhdNote}local builds routinely expose ${cohort.primarySystems[0]}. We also check ${cohort.primarySystems[1]}.${telNote} See options on our <a href="${buyerHref}">${p.city} buyer inspection page</a>.`,
    `${describeCountyDelta(p)} Roughly ${fmtNum(e1.count)} local units come from ${e1.label}. Our two-inspector team focuses closely on ${cohort.primarySystems[0]} and ${cohort.primarySystems[1]}. Buyers scheduling during due diligence can start on the <a href="${buyerHref}">${p.city} buyer home inspection guide</a>.`,
    `Age matters more than fresh paint in ${p.city}. With ${fmtPct(p.pctBuiltBefore1960)} built before 1960 and a ${p.medianYearBuilt} midpoint, buyers commonly face ${cohort.primarySystems[0]}. We also verify ${cohort.primarySystems[1]} and ${cohort.primarySystems[2]}.${telNote} Check scope via our <a href="${buyerHref}">${p.city} buyer inspection page</a>.`,
    `Roughly ${e1.sharePct}% of ${p.city}'s ${fmtNum(p.housingUnits)} homes were framed ${e1.label.toLowerCase()}, followed by ${fmtNum(e2.count)} units from ${e2.label}.${nbhdNote}that age profile steers checks toward ${cohort.primarySystems[0]}. We also inspect ${cohort.primarySystems[2]}. Visit our <a href="${buyerHref}">${p.city}, GA home inspection page</a> when you go under contract.`
  ][hashIdx(`${seed}|a1`, 5)];

  const q2 = [
    `How much does a home inspection cost in ${p.city}, GA for houses vs. townhomes?`,
    `What is Foresight's pricing structure for ${p.city}'s housing stock (${fmtPct(p.pctSingleFamilyDetached)} detached)?`,
    `How do inspection fees work across single-family homes, condos, and new builds in ${p.city}?`,
    `What should I budget for residential or add-on inspections in ${p.city} (${p.zip})?`,
    `What do single-family and townhome inspections cost in ${p.city}?`
  ][hashIdx(`${seed}|q2`, 5)];
  const a2 = pickSlot(seed, 'cg_a2', [
    `Inside ${p.city} (${fmtPct(p.pctSingleFamilyDetached)} detached, ${fmtPct(p.pctAttachedOrMultiUnit)} attached/multi-unit), houses and townhomes start From $345, condos From $295, Pre-Drywall From $275, and Final New Construction From $345.`,
    `For ${p.city}'s ${fmtNum(p.housingUnits)} homes (ZIP ${p.zip}), detached and townhome inspections run From $345, condos From $295, and Phase 1 Pre-Drywall From $275; Mold/IAQ is $295 bundled and other add-ons quote at (678) 480-2110.`,
    `Budget From $345 on ${anOrA(p.city)} ${p.city} house or townhome (${fmtMoney(p.medianHomeValue)} median value), From $295 on a condo, and From $275 on Pre-Drywall. Unfinished basements, crawlspaces, and 50+ year homes add $75 each.`,
    `Foresight's ZIP ${p.zip} (${p.city}) fee schedule starts From $345 for buyer, pre-listing, 11-month warranty, and new-build final inspections, From $295 for condos, and From $275 for Pre-Drywall; verified GA Realtors save -$25.`,
    `With ${fmtPct(p.pctTownhomeAttached)} townhomes and ${fmtPct(p.pctSingleFamilyDetached)} detached houses in ${p.city}, residential rates start From $345 (condos From $295). Call (678) 480-2110 for radon, sewer video, WDO termite, pool, or commercial PCA quotes.`,
    `Residential pricing across ${p.city} (${p.county} County) scales cleanly by square footage: houses and townhomes From $345 (up to $895 at 6,000 sq ft), condos From $295, Pre-Drywall From $275, and Repair Re-Inspections $150.`,
    `Across ${p.city}'s ${p.medianYearBuilt}-median housing stock, single-family and townhome evaluations begin From $345, condos From $295, and Mold/IAQ $295 bundled ($395 standalone); call (678) 480-2110 for sewer, radon, termite, or pool quotes.`,
    `In ${p.city} (${fmtNum(p.population)} residents), two-inspector residential visits start From $345 for houses and townhomes, From $295 for condos, and From $275 for bare-stud Pre-Drywall; vintage 50+ year houses add $75.`
  ]);

  const q3 = [
    `Is ${p.city} (${p.county} County) in EPA Radon Zone 1 or Zone 2?`,
    `Do homes in ${p.city}, GA need 48-hour electronic radon testing?`,
    `What is the official EPA Radon Zone rating for ${p.city} and ${p.county} County?`,
    `How serious is indoor radon risk under ${p.city} slabs and crawlspaces?`,
    `Should buyers order a continuous radon test in ${p.city} (${p.zip})?`
  ][hashIdx(`${seed}|q3`, 5)];
  const cgRadon = describeLocalRadon(p, `${seed}|q3`);
  const a3 = [
    `${cgRadon} Since readings vary widely between next-door ${p.city} houses, we run a 48-hour continuous electronic monitor on the lowest livable floor (Call (678) 480-2110 for Quote). Active mitigation in ZIP ${p.zip} averages ${radonTrade.rangeText} if levels hit 4.0 pCi/L.`,
    `${p.city} (${p.zip}) belongs to ${p.county} County, rated ${p.radonZoneLabel}. Our 48-hour electronic radon monitors log hourly pCi/L data under closed-house conditions (Call (678) 480-2110 for Quote) so you can negotiate mitigation (${radonTrade.rangeText}) before closing.`,
    `Under federal EPA maps, ${p.county} County is Zone ${p.radonZone} (${p.radonZone === 1 ? 'high potential over 4.0 pCi/L' : 'moderate 2.0-4.0 pCi/L predicted average'}). Testing is the sole reliable way to check an individual ${p.city} slab or crawlspace; call (678) 480-2110 for a 48-hour test quote.`,
    `Yes, testing makes sense across ${p.city}'s ${fmtNum(p.housingUnits)} properties because ${p.county} County carries an ${p.radonZoneLabel} rating. Continuous 48-hour monitoring (Call (678) 480-2110 for Quote) delivers an hourly chart ready for repair talks (typical ZIP ${p.zip} mitigation: ${radonTrade.rangeText}).`,
    `${cgRadon} Call (678) 480-2110 for Quote on 48-hour continuous monitoring in ${p.city}, where active sub-slab mitigation runs ${radonTrade.rangeText}.`
  ][hashIdx(`${seed}|a3`, 5)];

  const muni = describeMunicipalStatus(p, `${seed}|q5`);
  const cgSoil = describeLocalSoilAndDrainage(p, `${seed}|q5`);
  const q4 = [
    `What repair credits do ${p.city} buyers typically negotiate on a ${fmtMoney(p.medianHomeValue)} home?`,
    `How do ZIP ${p.zip} contractor costs compare to ${p.city}'s median home value?`,
    `Should ${p.city} buyers add a sewer scope or crawlspace moisture check before closing?`,
    `Which hidden defects carry the biggest price tag in ${p.city}, GA?`,
    `How do local contractor estimates shape due-diligence credits in ${p.city}?`
  ][hashIdx(`${seed}|q4`, 5)];
  const a4 = [
    `${describeCountyDelta(p)} ${shortRegion(topTrade.regionLabel)} cost data for ZIP ${p.zip} puts ${topTrade.label.toLowerCase()} at ${topTrade.rangeText}${topTrade.pctOfMedianHome ? ` (${topTrade.pctOfMedianHome}% of local median)` : ''}. ${secTrade.label} runs ${secTrade.rangeText}. Our same-day report hands your agent clean numbers for a Georgia Repair Amendment.`,
    `At ${p.city}'s ${fmtMoney(p.medianHomeValue)} median value, a hidden mechanical or drain repair hits cash to close hard. In ZIP ${p.zip}, ${topTrade.label.toLowerCase()} runs ${topTrade.rangeText} and ${secTrade.label.toLowerCase()} runs ${secTrade.rangeText}. Bundle a sewer scope or WDO check at (678) 480-2110 with your <a href="${buyerHref}">${p.city} buyer inspection</a>.`,
    `In ZIP ${p.zip} (${shortRegion(topTrade.regionLabel)}), ${topTrade.label.toLowerCase()} averages ${fmtMoney(topTrade.medianCost)} (${topTrade.rangeText}). ${secTrade.label} averages ${fmtMoney(secTrade.medianCost)} (${secTrade.rangeText}). Exporting photo-backed items through our Digital Repair Request Builder speeds up closing-credit talks.`,
    `Contractors working around ${p.city} quote roughly ${topTrade.rangeText} for ${topTrade.label.toLowerCase()} and ${secTrade.rangeText} for ${secTrade.label.toLowerCase()}. On a ${fmtMoney(p.medianHomeValue)} purchase, documenting those findings clearly often saves buyers thousands at closing.`,
    `Major trade repairs in ${p.city} (${p.zip}) routinely dwarf the From $345 house inspection fee. ${topTrade.label} runs ${topTrade.rangeText} and ${secTrade.label.toLowerCase()} runs ${secTrade.rangeText}. See our process on the <a href="${buyerHref}">${p.city} buyer home inspection page</a>.`
  ][hashIdx(`${seed}|a4`, 5)];

  const q5 = [
    `How do ${p.county} County and municipal permitting rules affect ${p.city} properties?`,
    `What local soil, water-line, and jurisdiction factors apply in ${p.city}, GA?`,
    `What makes ${p.city} different from unincorporated ${p.county} County during due diligence?`,
    `What local code and drainage conditions do inspectors check in ${p.city}?`,
    `Do municipal boundaries change what buyers verify in ${p.city} (${p.zip})?`
  ][hashIdx(`${seed}|q5`, 5)];
  const a5 = [
    `${muni} ${cgSoil}${dekalbNote}`,
    `Yes. ${muni} Our inspectors also look closely at local site drainage in ${p.city}. ${cgSoil}${telNote}${dekalbNote}`,
    `${muni} ${cgRadon}${dekalbNote}`,
    `Local red clay and municipal lines both shape due diligence in ${p.city}. ${muni} ${cgSoil}${dekalbNote}`,
    `${cgSoil} ${muni}${telNote}${dekalbNote}`
  ][hashIdx(`${seed}|a5`, 5)];

  const q6 = [
    `Why do ${p.city} buyers and investors choose Foresight's two-inspector team?`,
    `What warranty and thermal imaging come with a residential inspection in ${p.city}?`,
    `How do ${p.city}'s ${fmtPct(p.pctOwnerOccupied)} owner-occupied and rental markets benefit from two inspectors?`,
    `What is included in every full residential inspection in ${p.city}, GA?`,
    `How fast are inspection reports and warranties delivered for ${p.city} closings?`
  ][hashIdx(`${seed}|q6`, 5)];
  const a6 = pickSlot(seed, 'cg_a6', [
    `Across ${p.city}'s ${fmtPct(p.pctOwnerOccupied)} owner-occupied and ${fmtPct(p.pctRenterOccupied)} rental households, CMI Christopher Boykin (#MICB-1082) leads two inspectors dividing exterior structure and interior systems. Full visits deliver thermal scans, 4K aerial roof views, 24-hour reports, and $35,000 zero-deductible coverage.`,
    `Closing on a primary residence or rental (${p.medianGrossRent ? `${fmtMoney(p.medianGrossRent)}/mo median rent` : `${fmtPct(p.pctRenterOccupied)} renter share`}) in ${p.city} (${p.zip}) runs smoother with two certified inspectors preventing solo fatigue. Qualifying full appointments carry $35,000 combined zero-deductible protection.`,
    `One inspector working a ${fmtMoney(p.medianHomeValue)} ${p.city} home alone gets rushed; two inspectors split roof, crawlspace, and framing from electrical, HVAC, and plumbing. Same-day digital reports export straight into Georgia Repair Amendments; Sunday visits are By Appointment Only.`,
    `Every full ZIP ${p.zip} residential visit includes two inspectors, calibrated infrared moisture mapping, 4K roof views, active SUPRA eKEY access, and $35,000 combined coverage ($10,000 Elite Master Warranty + $25,000 InterNACHI Guarantee). Start on our <a href="${buyerHref}">${p.city} buyer inspection page</a>.`,
    `In ${p.city} (${fmtNum(p.housingUnits)} dwellings), two certified inspectors verify framing, flashing, panels, plumbing, and HVAC in parallel so findings arrive within 24 hours backed by $35,000 zero-deductible protection.`,
    `Led by Christopher Boykin (CMI #MICB-1082, 4.8 stars across 53 Google reviews), Foresight brings parallel dual-inspector focus, thermal imaging, and 4K aerial roof scans to every ${p.city} (${p.county} County) closing.`,
    `Buyers across ${p.city} choose our two-inspector model because exterior envelope checks and interior mechanical load tests run concurrently, cutting solo fatigue and delivering photo-linked reports under 24 hours.`,
    `From ${e1.label} neighborhoods (${fmtNum(e1.count)} units) to newer ${p.city} subdivisions, two certified inspectors deliver calibrated infrared scans, 4K roof photos, Digital Repair Request Builder exports, and $35,000 zero-deductible coverage.`
  ]);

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

  const seed = `${co.slug}|county-guide`;
  const ff = getFieldFindingsContext(co.county, co.medianYearBuilt, false);
  const incStr = co.medianHouseholdIncome ? `${fmtMoney(co.medianHouseholdIncome)} median household income` : `broad household earnings`;
  const rentStr = co.medianGrossRent ? `${fmtMoney(co.medianGrossRent)} monthly median rent` : `active rental housing`;
  const ffCountyLine = ff.countyStat
    ? `Across ${ff.countyStat.n} completed Foresight reports in ${co.name} (${ff.studyN}-home Metro Atlanta study), homes averaged ${ff.countyStat.meanSummaryItemsPerHome} summary findings (median ${ff.countyStat.medianSummaryItemsPerHome}) with ${ff.countyStat.pctWithSafetyKeywordFlag}% carrying safety flags.`
    : `Across ${ff.studyN} archived Metro Atlanta inspections, resale homes (n=457) averaged ${ff.resaleMean} summary items (${ff.resaleSafetyPct}% safety flags) and new builds (n=104) averaged ${ff.newBuildMean} items (${ff.newBuildSafetyPct}% safety flags).`;
  const ffAgeLine = ff.ageBucketStat
    ? `In the ${ff.ageBucketStat.ageBucket} age bracket (n=${ff.ageBucketStat.n}), archived inspections averaged ${ff.ageBucketStat.meanSummaryItemsPerHome} summary findings with ${ff.ageBucketStat.pctWithSafetyKeywordFlag}% showing safety flags.`
    : `Local construction eras across ${co.name} keep roof, drainage, plumbing, and panel checks at the top of our list.`;
  const topCatsText = ff.countyStat?.top5Categories?.slice(0, 3).map((c) => `${c.category} (${c.pctHomesFlagged}%)`).join(', ');

  const spreadLine = (oldestCity && newestCity && oldestCity.slug !== newestCity.slug)
    ? pickSlot(seed, 'spread', [
        `Inside ${co.name}, housing ages stretch from ${oldestCity.city} (${oldestCity.medianYearBuilt} median year, ${fmtPct(oldestCity.pctBuiltBefore1980)} pre-1980) to ${newestCity.city} (${newestCity.medianYearBuilt} median year, ${fmtPct(newestCity.pctBuilt2020Plus)} built 2020 or later).`,
        `Across ${co.name} municipalities, build eras run from older stock in ${oldestCity.city} (median ${oldestCity.medianYearBuilt}) to recent subdivisions around ${newestCity.city} (median ${newestCity.medianYearBuilt}, ${fmtPct(newestCity.pctBuilt2020Plus)} post-2020).`,
        `Local towns inside ${co.name} range widely in age, from ${oldestCity.city}'s ${oldestCity.medianYearBuilt} median (${fmtPct(oldestCity.pctBuiltBefore1980)} pre-1980) to ${newestCity.city}'s ${newestCity.medianYearBuilt} midpoint.`,
        `Housing age in ${co.name} shifts sharply between ${oldestCity.city} (${oldestCity.medianYearBuilt} median year) and newer ${newestCity.city} corridors (${newestCity.medianYearBuilt} median, ${fmtPct(newestCity.pctBuilt2020Plus)} built since 2020).`
      ])
    : pickSlot(seed, 'spread_s', [
        `Centered on ${co.seat}, ${co.name}'s ${fmtNum(co.housingUnits)} dwellings carry a ${co.medianYearBuilt} median build year, with ${fmtPct(co.pctBuiltBefore1980)} pre-1980 and ${fmtPct(co.pctBuilt2020Plus)} built 2020 or later.`,
        `Around ${co.seat}, ${co.name} spans ${fmtNum(co.housingUnits)} residential units at a ${co.medianYearBuilt} median year (${fmtPct(co.pctBuiltBefore1980)} built before 1980, ${fmtPct(co.pctBuilt2020Plus)} built since 2020).`
      ]);

  const summaryParagraphs = [
    pickSlot(seed, 'sp1', [
      `2020-2024 Census figures place ${co.name} at ${fmtNum(co.population)} residents across ${fmtNum(co.housingUnits)} housing units (${co.medianYearBuilt} median build year, ${fmtMoney(co.medianHomeValue)} median value). Construction peaked ${topEras[0].label.toLowerCase()} with ${fmtNum(topEras[0].count)} homes (${topEras[0].sharePct}%), followed by ${topEras[1].label.toLowerCase()} at ${topEras[1].sharePct}%.`,
      `Homebuyers in ${co.name} (${fmtNum(co.population)} residents, county seat ${co.seat}) enter a ${fmtMoney(co.medianHomeValue)} median market spanning ${fmtNum(co.housingUnits)} dwellings. The heaviest building wave occurred ${topEras[0].label.toLowerCase()} (${topEras[0].sharePct}%, ${fmtNum(topEras[0].count)} units), with ${topEras[1].sharePct}% arriving ${topEras[1].label.toLowerCase()}.`,
      `With ${fmtNum(co.housingUnits)} residential units and a ${co.medianYearBuilt} median build year, ${co.name} ranks in our ${cohort.label} bracket. Census data records ${fmtNum(topEras[0].count)} units from ${topEras[0].label} (${topEras[0].sharePct}%) alongside ${fmtMoney(co.medianHomeValue)} median property values and ${incStr}.`,
      `Across ${co.name}'s ${fmtNum(co.population)} residents, residential inventory totals ${fmtNum(co.housingUnits)} homes (${fmtPct(co.pctBuiltBefore1980)} built before 1980, ${fmtPct(co.pctBuilt2020Plus)} built since 2020). Median home values sit at ${fmtMoney(co.medianHomeValue)} around ${co.seat}, led by ${topEras[0].label} (${topEras[0].sharePct}%) and ${topEras[1].label} (${topEras[1].sharePct}%) builds.`
    ]),
    pickSlot(seed, 'sp2', [
      `${spreadLine} Countywide tenure runs ${fmtPct(co.pctOwnerOccupied)} owner-occupied and ${fmtPct(co.pctRenterOccupied)} renter-occupied (${rentStr}), while ${fmtPct(co.pctSingleFamilyDetached)} are detached houses and ${fmtPct(co.pctAttachedOrMultiUnit)} are townhomes, condos, or multi-unit buildings.`,
      `${spreadLine} Single-family detached homes make up ${fmtPct(co.pctSingleFamilyDetached)} of ${co.name} dwellings (${fmtPct(co.pctTownhomeAttached)} attached townhomes, ${fmtPct(co.pctMultiUnit)} multi-unit), with ${fmtPct(co.pctOwnerOccupied)} owner occupancy and ${incStr}.`,
      `Tenure and structure mix shape inspection scopes across ${co.name}: ${fmtPct(co.pctOwnerOccupied)} of households own their residence (${rentStr} for renters) and ${fmtPct(co.pctSingleFamilyDetached)} of units are detached houses. ${spreadLine}`,
      `${spreadLine} Between ${fmtPct(co.pctSingleFamilyDetached)} detached lots and ${fmtPct(co.pctAttachedOrMultiUnit)} attached or multi-unit residences (${fmtPct(co.pctOwnerOccupied)} owner-occupied), ${co.name} buyers compare roof, grading, and HVAC life closely.`
    ]),
    pickSlot(seed, 'sp3', [
      `Inspection focus across ${co.name} targets ${cohort.primarySystems.slice(0, 3).join(', ')}. ${radon.radonZoneGuidance} Under ${topTrade.regionLabel} pricing, ${topTrade.label.toLowerCase()} runs ${topTrade.rangeText} and ${secTrade.label.toLowerCase()} runs ${secTrade.rangeText}.`,
      `${radon.radonZoneGuidance} Around ${co.seat}, two certified inspectors prioritize ${cohort.primarySystems[0]}, ${cohort.primarySystems[1]}, and ${cohort.primarySystems[2]}. Local ZIP ${repZip} repairs run ${topTrade.rangeText} for ${topTrade.label.toLowerCase()} and ${secTrade.rangeText} for ${secTrade.label.toLowerCase()}.`,
      `Two-inspector teams covering ${co.name}${corridor?.highwayCorridors ? ` via ${corridor.highwayCorridors}` : ''} watch closely for ${cohort.primarySystems.slice(0, 3).join(', ')}. ${radon.radonZoneGuidance}`,
      `In ${co.name} (${radon.radonZoneLabel}), local contractor allowances run ${topTrade.rangeText} for ${topTrade.label.toLowerCase()} and ${secTrade.rangeText} for ${secTrade.label.toLowerCase()}. Field checklists emphasize ${cohort.primarySystems.slice(0, 3).join(', ')}.`
    ]),
    pickSlot(seed, 'sp4', [
      `${ffCountyLine} ${topCatsText ? `Most frequently flagged categories in ${co.name} were ${topCatsText}. ` : ''}${ffAgeLine}${corridor?.inspectedCount ? ` Our dispatch log records ${corridor.inspectedCount} completed ${co.name} inspections across ${corridor.highwayCorridors}.` : ''}`,
      `${ffAgeLine} ${ffCountyLine} ${highestValCity ? `Higher-value communities like ${highestValCity.city} (${fmtMoney(highestValCity.medianHomeValue)} median) and surrounding ${co.seat}-area neighborhoods both benefit from photo-backed due diligence.` : `Homebuyers around ${co.seat} rely on itemized findings for Georgia Repair Amendment credits.`}`,
      `Empirical Georgia inspection data guides our ${co.name} checklists. ${ffCountyLine} ${topCatsText ? `In ${co.name}, the top three flagged systems were ${topCatsText}. ` : ''}${ffAgeLine}`
    ])
  ];

  const aioCore = [
    pickSlot(seed, 'co_aio1', [
      `Foresight Home Inspections, LLC (CMI Christopher Boykin, #MICB-1082) serves every city and unincorporated parcel in ${co.name}, GA (county seat ${co.seat}) with two certified inspectors on every residential job.`,
      `Across ${co.name}, GA (centered around ${co.seat}), Foresight Home Inspections, LLC dispatches two certified inspectors led by Certified Master Inspector Christopher Boykin (#MICB-1082).`,
      `Homebuyers, sellers, and builders in ${co.name}, GA (${co.seat} county seat) book Foresight Home Inspections, LLC (CMI Christopher Boykin, #MICB-1082) for two-inspector evaluations.`,
      `Serving ${co.name}, Georgia (${co.seat} and surrounding towns), Foresight Home Inspections, LLC assigns two certified inspectors overseen by Christopher Boykin (CMI #MICB-1082).`
    ]),
    pickSlot(seed, 'co_aio2', [
      `Detached houses, townhomes, 11-month warranties, and Final New Construction start From $345, condos start From $295, and Pre-Drywall starts From $275.`,
      `Pricing across ${co.name} starts From $345 for single-family houses and townhomes, From $295 for condos, From $275 for Pre-Drywall, and From $345 for Final New Construction.`,
      `Residential inspections start From $345 for houses, townhomes, and new-build finals, From $295 for condos, and From $275 for Phase 1 Pre-Drywall.`
    ]),
    pickSlot(seed, 'co_aio3', [
      `2020-2024 Census data counts ${fmtNum(co.housingUnits)} housing units in ${co.name} (${fmtNum(co.population)} residents, ${co.medianYearBuilt} median build year, ${fmtMoney(co.medianHomeValue)} median value, ${fmtPct(co.pctBuiltBefore1980)} pre-1980).`,
      `Census figures place ${co.name} at ${fmtNum(co.population)} residents and ${fmtNum(co.housingUnits)} homes (${co.medianYearBuilt} median year, ${fmtMoney(co.medianHomeValue)} median value, ${topEras[0].sharePct}% built ${topEras[0].label.toLowerCase()}).`,
      `Across ${co.name}'s ${fmtNum(co.housingUnits)} homes (${fmtPct(co.pctSingleFamilyDetached)} detached, ${fmtPct(co.pctOwnerOccupied)} owner-occupied), median construction dates to ${co.medianYearBuilt} at a ${fmtMoney(co.medianHomeValue)} median price.`
    ]),
    pickSlot(seed, 'co_aio4', [
      `${co.name} sits in ${radon.radonZoneLabel}. ${shortRegion(topTrade.regionLabel)} trade costs run ${topTrade.rangeText} for ${topTrade.label.toLowerCase()} and ${secTrade.rangeText} for ${secTrade.label.toLowerCase()}.`,
      `Under ${radon.radonZoneLabel} soil conditions, local contractor rates run ${topTrade.rangeText} for ${topTrade.label.toLowerCase()} and ${secTrade.rangeText} for ${secTrade.label.toLowerCase()}.`
    ]),
    ffCountyLine
  ];

  const aioTails = [
    `Every full inspection includes calibrated infrared thermal scans, 4K aerial roof views, 24-hour digital reports, and $35,000 zero-deductible protection.`,
    `Full visits include infrared thermal imaging, 4K aerial roof views, same-day reports, and $35,000 combined zero-deductible protection; call (678) 480-2110 for add-ons.`,
    `Call (678) 480-2110 for specialty radon, sewer video, termite/WDO, mold, pool, or commercial PCA quotes across ${co.name}.`,
    `Verified licensed Georgia Realtors receive -$25; unfinished crawlspaces, unfinished basements, and 50+ year homes add $75 each.`,
    `We inspect brick, fiber-cement, wood, and vinyl homes in ${co.name} and do not perform stucco, EIFS, or ADA evaluations.`,
    `Active SUPRA eKEY access keeps ${co.name} closings on schedule; Sunday inspections are By Appointment Only.`
  ];
  const aioCitableBlock = assembleCitableBlock(seed, aioCore, aioTails, 140, 158);

  const municipalVsUnincorporatedGuide = {
    heading: pickSlot(seed, 'muni_h', [
      `Municipal vs. Unincorporated Permitting and Code Context in ${co.name}`,
      `City Limits, County Permits & Soil Conditions Across ${co.name}`,
      `Permitting Offices, Drainage & Utility Lines in ${co.name}, GA`,
      `How ${co.seat} and Unincorporated ${co.name} Jurisdictions Affect Inspections`
    ]),
    body: `${j.permitting} ${j.soil} ${j.waterRule}`,
    keyPoints: [
      `${pickSlot(seed, 'mk1', ['Permitting Office & Seat:', 'Jurisdiction Authority:', 'Local Code Scope:', 'Building Department Focus:'])} ${co.seat} (${countyMeta.buildingCodeFocus || `${co.name} residential IRC and Georgia Energy Code enforcement`}).`,
      `${pickSlot(seed, 'mk2', ['Radon Geology:', 'EPA Radon Classification:', 'Sub-Slab Gas Potential:', 'Environmental Zone:'])} ${radon.radonZoneLabel} — ${radon.radonZoneGuidance}`,
      co.county === 'DeKalb'
        ? 'Unincorporated DeKalb Low-Flow Rule: Applies strictly to qualifying pre-1993 sales inside unincorporated DeKalb County parcels (verified via the DeKalb Tax District field, never assumed by mailing city name).'
        : `${pickSlot(seed, 'mk3', ['Drainage & Pipe Focus:', 'Water & Sewer Context:', 'Underground Utility Check:', 'Lateral & Soil Reality:'])} ${j.waterRule}`
    ]
  };

  const faqs = [
    {
      q: pickSlot(seed, 'q1', [
        `How old is the typical house in ${co.name}, GA under 2020-2024 Census data?`,
        `What building-era risks stand out across ${co.name}'s ${fmtNum(co.housingUnits)} homes?`,
        `Which housing eras drive inspection findings in ${co.name}, GA?`,
        `How does housing age vary from city to city across ${co.name}?`,
        `Why does ${co.name}'s ${co.medianYearBuilt} median build year shape inspection priorities?`,
        `What construction decades dominate ${co.name}'s residential market?`
      ]),
      a: pickSlot(seed, 'a1', [
        `U.S. Census 2020-2024 tables report a ${co.medianYearBuilt} median build year across ${co.name}'s ${fmtNum(co.housingUnits)} housing units, with ${topEras[0].sharePct}% built ${topEras[0].label.toLowerCase()} and ${fmtPct(co.pctBuiltBefore1980)} predating 1980. ${spreadLine} Our inspectors focus closely on ${cohort.primarySystems.slice(0, 3).join(', ')}.`,
        `Around ${co.seat} and across ${co.name}'s ${fmtNum(co.population)} residents, ${fmtNum(topEras[0].count)} homes date to ${topEras[0].label} (${topEras[0].sharePct}%) and ${fmtPct(co.pctBuilt2020Plus)} arrived from 2020 onward. ${spreadLine} Expect our two-inspector walkthrough to check ${cohort.primarySystems[0]}, ${cohort.primarySystems[1]}, and ${cohort.secondarySystems[0]}.`,
        `With a countywide median build year of ${co.medianYearBuilt} (${fmtPct(co.pctBuiltBefore1960)} built before 1960), ${co.name} sits in the ${cohort.label} cohort. ${spreadLine} Key inspection checks center on ${cohort.primarySystems.slice(0, 3).join(', ')}.`,
        `${spreadLine} Countywide, ${topEras[0].label} accounts for ${topEras[0].sharePct}% of ${co.name}'s ${fmtNum(co.housingUnits)} dwellings, followed by ${topEras[1].label} (${topEras[1].sharePct}%), putting ${cohort.primarySystems[0]} and ${cohort.primarySystems[1]} at the top of our field checklist.`,
        `In ${co.name}, ${fmtNum(topEras[0].count)} residences went up ${topEras[0].label.toLowerCase()} and ${fmtPct(co.pctBuiltBefore1980)} were framed prior to 1980. ${spreadLine} Checking ${cohort.primarySystems.slice(0, 3).join(', ')} protects ${co.seat}-area buyers from hidden repairs.`,
        `Housing age in ${co.name} centers on ${co.medianYearBuilt} (${fmtNum(co.housingUnits)} total units, ${fmtPct(co.pctBuilt2020Plus)} built 2020+). ${spreadLine} Two certified inspectors check ${cohort.primarySystems[0]}, ${cohort.primarySystems[1]}, and ${cohort.primarySystems[2]} side by side.`
      ])
    },
    {
      q: pickSlot(seed, 'q2', [
        `What do home inspections cost in ${co.name}, GA?`,
        `How does Foresight price detached houses, townhomes, and new builds in ${co.name}?`,
        `What is the fee schedule for residential and add-on inspections across ${co.name}?`,
        `How much should ${co.name} buyers budget for a residential inspection?`,
        `What are current two-inspector rates around ${co.seat} and ${co.name}?`,
        `Do ${co.name} condos, townhomes, and new builds carry different inspection rates?`
      ]),
      a: pickSlot(seed, 'a2', [
        `Across ${co.name} (${fmtPct(co.pctSingleFamilyDetached)} detached houses and ${fmtPct(co.pctAttachedOrMultiUnit)} condos or townhomes), single-family buyer, pre-listing, and 11-month warranty inspections start From $345. Condos start From $295, townhomes From $345, Pre-Drywall From $275, and Final New Construction From $345. Auxiliary services and commercial PCA are Call (678) 480-2110 for Quote; add $75 each for 50+ year homes, unfinished crawlspaces, or unfinished basements.`,
        `Detached residential inspections around ${co.seat} and throughout ${co.name} start From $345 (${fmtPct(co.pctSingleFamilyDetached)} of county housing stock), while condos start From $295 (townhomes From $345). Phase 1 Pre-Drywall runs From $275 and Final New Construction runs From $345. Sewer video scopes, 48-hour radon tests, WDO termite reports, mold air sampling, and pool inspections are custom-quoted at (678) 480-2110.`,
        `Budget From $345 for a detached ${co.name} house or townhome, From $295 for a condo, From $275 for Pre-Drywall framing, and From $345 for Final New Construction. Verified licensed Georgia Realtors receive a -$25 discount with an active GREC license number; unfinished crawlspaces, unfinished basements, and vintage 50+ year homes add $75 each. Call (678) 480-2110 for Quote on specialized add-ons.`,
        `Foresight's ${co.name} residential schedule starts From $345 for buyer, seller pre-listing, and 11-month warranty inspections on single-family homes and townhomes (${fmtPct(co.pctSingleFamilyDetached)} detached stock) and From $295 for condos. New-build phases start From $275 (Pre-Drywall) and From $345 (Final); sewer, radon, termite/WDO, mold, pool/spa, and commercial PCA are Call (678) 480-2110 for Quote.`,
        `Single-family houses and townhomes across ${co.name} start From $345 (rising with square footage up to $895 at 6,000 sq ft), condos start From $295, and Phase 1 Pre-Drywall starts From $275. Call (678) 480-2110 for Quote on specialty radon, sewer, WDO termite, mold, pool, or commercial evaluations.`,
        `In ${co.name} (${fmtMoney(co.medianHomeValue)} median home value), two-inspector residential visits start From $345 for houses and townhomes, From $295 for condos, and From $275 for Pre-Drywall. Unfinished crawlspaces, unfinished basements, and 50+ year homes add $75 each; call (678) 480-2110 for specialty testing.`
      ])
    },
    {
      q: pickSlot(seed, 'q3', [
        `Is ${co.name}, GA in EPA Radon Zone 1 or Zone 2?`,
        `What does ${radon.radonZoneLabel} mean for ${co.name} homebuyers?`,
        `Do homes in ${co.name} need continuous 48-hour radon testing?`,
        `What radon risk zone applies to basements and slabs in ${co.name}?`,
        `Should buyers around ${co.seat} add 48-hour radon monitoring in ${co.name}?`,
        `How does ${co.name} geology influence indoor radon levels?`
      ]),
      a: pickSlot(seed, 'a3', [
        `${radon.radonZoneGuidance} Because readings can differ sharply from lot to lot even in the same subdivision, we run 48-hour continuous electronic monitoring (Call (678) 480-2110 for Quote). Active mitigation across ${co.name} typically costs ${radonTrade.rangeText} when average levels reach 4.0 pCi/L.`,
        `Federal EPA maps place ${co.name} in ${radon.radonZoneLabel}. Testing with a 48-hour continuous electronic monitor (Call (678) 480-2110 for Quote) logs hourly pCi/L levels before closing; active sub-slab mitigation averages ${radonTrade.rangeText} in this area.`,
        `${co.name} carries an EPA Zone ${radon.radonZone} designation (${radon.radonZone === 1 ? 'high potential above 4.0 pCi/L' : 'moderate 2.0-4.0 pCi/L predicted average'}). Calling (678) 480-2110 for a 48-hour radon test quote gives you hard numbers during Georgia due diligence (typical mitigation range: ${radonTrade.rangeText}).`,
        `Yes, closed-house 48-hour electronic radon testing is practical anywhere in ${co.name} (${radon.radonZoneLabel}). ${radon.radonZone === 1 ? 'North Georgia granite formations drive elevated soil gas through slabs and crawlspaces.' : 'Even in Zone 2 counties, enclosed crawlspaces and finished basements can exceed the 4.0 pCi/L EPA action level.'} Call (678) 480-2110 for Quote.`,
        `Around ${co.seat} and across ${co.name}'s ${fmtNum(co.housingUnits)} homes, EPA Zone ${radon.radonZone} guidance makes 48-hour continuous radon monitoring a smart due-diligence check (Call (678) 480-2110 for Quote; local mitigation averages ${radonTrade.rangeText}).`,
        `Both slabs and basements in ${co.name} (${radon.radonZoneLabel}) can draw soil gas upward under HVAC pressure. Our 48-hour electronic monitors deliver hourly EPA charts right at pickup; call (678) 480-2110 for Quote.`
      ])
    },
    {
      q: pickSlot(seed, 'q4', [
        `How do municipal and unincorporated building permits differ in ${co.name}?`,
        `What local permitting and soil rules should ${co.name} buyers check before closing?`,
        `Why do city limits matter during due diligence in ${co.name}, GA?`,
        `How do ${co.seat} and unincorporated ${co.name} building rules compare?`,
        `What drainage and permitting realities affect ${co.name} real estate?`,
        `Which local code and soil conditions matter most across ${co.name}?`
      ]),
      a: `${j.permitting} ${j.soil} ${j.waterRule}`
    },
    {
      q: pickSlot(seed, 'q5', [
        `How much repair amendment credit do ${co.name} buyers negotiate on a ${fmtMoney(co.medianHomeValue)} home?`,
        `What do major trade defects cost relative to ${co.name}'s median home value?`,
        `Which inspection findings create the largest seller credits in ${co.name}?`,
        `How do ${topTrade.regionLabel} contractor rates impact ${co.name} negotiations?`,
        `What trade repair allowances apply across ${co.name} (${topTrade.regionLabel})?`,
        `How do local repair costs compare against ${co.name}'s ${fmtMoney(co.medianHomeValue)} home prices?`
      ]),
      a: pickSlot(seed, 'a5', [
        `${co.name}'s median home value is ${fmtMoney(co.medianHomeValue)}${highestValCity ? ` (reaching ${fmtMoney(highestValCity.medianHomeValue)} in ${highestValCity.city})` : ''}. Regional contractor cost data for ${topTrade.regionLabel} puts ${topTrade.label.toLowerCase()} at ${topTrade.rangeText} and ${secTrade.label.toLowerCase()} at ${secTrade.rangeText}. Our Digital Repair Request Builder exports photo-backed scopes for your Georgia Repair Amendment.`,
        `On a ${fmtMoney(co.medianHomeValue)} ${co.name} property, major trade repairs routinely run ${topTrade.rangeText} for ${topTrade.label.toLowerCase()} and ${secTrade.rangeText} for ${secTrade.label.toLowerCase()} under ${topTrade.regionLabel} labor pricing. Clean photo and thermal documentation lets buyers request seller closing credits before deadlines expire.`,
        `With ${fmtPct(co.pctOwnerOccupied)} owner-occupied households and a ${fmtMoney(co.medianHomeValue)} countywide median price, buyers in ${co.name} rely on itemized findings to negotiate credits. Local trade estimates average ${fmtMoney(topTrade.medianCost)} for ${topTrade.label.toLowerCase()} and ${fmtMoney(secTrade.medianCost)} for ${secTrade.label.toLowerCase()}.`,
        `Regional contractor cost data across ${co.name} (${topTrade.regionLabel}) shows ${topTrade.label.toLowerCase()} at ${topTrade.rangeText} and ${secTrade.label.toLowerCase()} at ${secTrade.rangeText}. Pairing your interactive digital report with realistic local repair numbers keeps due-diligence talks grounded.`,
        `In ${co.name} (${incStr}), contractor bids in ${topTrade.regionLabel} average ${fmtMoney(topTrade.medianCost)} for ${topTrade.label.toLowerCase()} (${topTrade.rangeText}). Exporting room-by-room photos into your Georgia Repair Amendment helps buyers protect cash to close.`,
        `Comparing a From $345 inspection against ${topTrade.regionLabel} repair bills (${topTrade.rangeText} for ${topTrade.label.toLowerCase()} or ${secTrade.rangeText} for ${secTrade.label.toLowerCase()}) shows why thorough ${co.name} due diligence pays off.`
      ])
    },
    {
      q: pickSlot(seed, 'q6', [
        `What warranty and inspection tech come with a Foresight inspection in ${co.name}?`,
        `Why does Foresight dispatch two certified inspectors across ${co.name}, GA?`,
        `How fast are residential inspection reports delivered in ${co.name}?`,
        `What sets Foresight's ${co.name} two-inspector team apart?`,
        `How does parallel two-inspector coverage work on ${co.name} homes?`,
        `What protection backs qualifying full home inspections in ${co.name}?`
      ]),
      a: pickSlot(seed, 'a6', [
        `Every full residential inspection in ${co.name} sends two certified inspectors led by Certified Master Inspector Christopher Boykin (CMI #MICB-1082), splitting structural and mechanical systems to avoid solo fatigue. You also get infrared thermal scans, 4K aerial roof photos, same-day reports, SUPRA eKEY access, and $35,000 in protection ($10,000 Elite Master Warranty, $0 deductible, plus InterNACHI's $25,000 Honor Guarantee). Sunday hours are By Appointment Only.`,
        `Across ${co.name}'s ${fmtNum(co.housingUnits)} homes, sending two inspectors eliminates solo-inspector fatigue by dividing exterior, roof, and foundation from electrical, plumbing, and HVAC. Same-day interactive digital reports arrive within 24 hours, backed by $35,000 in combined coverage ($10,000 Elite Master Warranty with $0 deductible and $25,000 InterNACHI Honor Guarantee) on qualifying full residential visits.`,
        `Reports for ${co.name} closings arrive the same day (always within 24 hours) via our interactive digital report platform with Digital Repair Request Builder. Each full residential appointment pairs two certified inspectors with calibrated infrared thermal cameras, 4K aerial roof views, and $35,000 in combined warranty protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee).`,
        `Foresight sends a two-inspector crew across ${co.name} (${corridor?.highwayCorridors || `${co.seat} and surrounding corridors`}) with calibrated infrared imaging, 4K aerial roof views, and SUPRA eKEY access. Qualifying full residential inspections include $35,000 in combined protection ($10,000 Elite Master Warranty at $0 deductible plus InterNACHI's $25,000 Honor Guarantee); Sunday appointments are By Appointment Only.`,
        `Two certified inspectors walk your ${co.name} property in parallel so attic framing, crawlspace joists, panels, and HVAC units each get focused time. Qualifying full visits deliver same-day reports plus $35,000 zero-deductible combined protection around ${co.seat}.`,
        `Serving ${co.name} with 4.8-star rated service (53 Google reviews), Foresight pairs Christopher Boykin (CMI #MICB-1082) with a second certified inspector on every full home job, including thermal scans, 4K roof views, and $35,000 combined zero-deductible coverage.`
      ])
    }
  ];

  const uiCopy = {
    aeoHeading: pickSlot(seed, 'co_aeoh', [
      `What does a certified home inspection in ${co.name}, GA include and cost?`,
      `${co.name} (${co.seat}) Home Inspection Pricing, Local Data & Coverage Summary`,
      `How Two-Inspector Residential Inspections Work Across ${co.name}, GA`,
      `Direct Buyer Overview: ${co.name} Housing Risks, Rates & Field Data`
    ]),
    overviewHeading: pickSlot(seed, 'co_ovh', [
      `${co.name} Housing Stock & Field Overview (${cohort.label})`,
      `2024 Census & Field Findings Profile for ${co.name}, GA`,
      `What ${fmtNum(co.housingUnits)} Local Homes Reveal Across ${co.name}`,
      `${co.seat} & ${co.name} Residential Construction Era Analysis`
    ]),
    eraTitle: pickSlot(seed, 'co_et', [
      `2024 U.S. Census Housing Era Distribution — ${co.name}, GA`,
      `${co.name} Build-Year Breakdown Across ${fmtNum(co.housingUnits)} Homes`,
      `Construction Decades in ${co.name} (${co.medianYearBuilt} Median Year)`,
      `How Old Is Housing Stock Across ${co.name}, Georgia?`
    ]),
    eraCols: pickSlot(seed, 'co_ecols', [
      [`${co.name} Era`, `Housing Units`, `County Share`],
      [`Build Decade`, `Dwellings`, `% of ${co.name}`],
      [`Period Built`, `Unit Total`, `Share`],
      [`Construction Window`, `Homes`, `Local %`]
    ]),
    risksHeading: pickSlot(seed, 'co_rh', [
      `Key Property Defect Risks in ${co.name}`,
      `Recurring Field Risks Across ${co.name} (${co.seat} Area)`,
      `Primary Inspection Concerns in ${co.name}, Georgia`,
      `What Two Certified Inspectors Watch For in ${co.name}`
    ]),
    cityTableTitle: pickSlot(seed, 'co_ct', [
      `${co.name} Cities — 2024 Housing Ages, Values & Direct Inspection Hubs`,
      `Compare ${co.name} Municipalities by Build Year & Median Value`,
      `${co.name} Local Markets: Census Ages, Prices & Service Links`,
      `City-by-City Housing Profile Inside ${co.name}, GA`
    ]),
    faqHeading: pickSlot(seed, 'co_fh', [
      `${co.name}, GA Home Inspection FAQs`,
      `Common Buyer & Seller Questions in ${co.name} (${co.seat})`,
      `${co.name} Inspection Rates, Radon & Permitting FAQs`,
      `Answers for ${co.name}, Georgia Homebuyers`
    ]),
    ctaHeading: pickSlot(seed, 'co_ctah', [
      `Schedule Your ${co.name} Inspection`,
      `Book Two Certified Inspectors in ${co.name}, GA`,
      `Lock In Your ${co.name} (${co.seat}) Inspection Online`,
      `Reserve Your ${co.name} Due-Diligence Slot`
    ]),
    ctaBody: pickSlot(seed, 'co_ctab', [
      `Single-family homes and townhomes start From $345 (condos From $295) across ${co.name} with two certified inspectors led by Christopher Boykin, CMI #MICB-1082.`,
      `Serving ${co.seat} and all ${co.name} towns with calibrated infrared scans, 4K aerial roof views, 24-hour reports, and $35,000 combined protection.`,
      `Get instant flat-rate pricing for your ${co.name} home (From $345 houses, From $295 condos) or call (678) 480-2110 for specialty testing quotes.`,
      `Two certified inspectors, active SUPRA eKEY access, and same-day digital reporting across ${co.name}. Houses From $345, condos From $295.`
    ])
  };

  const thdTrade = calcTradeRange(cohort.trades[2], repZip, co.medianHomeValue);
  const cityNamesList = countyCities.slice(0, 8).map((c) => `${c.city} (${c.medianYearBuilt}, ${fmtMoney(c.medianHomeValue)})`).join('; ');
  const citySpreadBrief = {
    heading: pickSlot(seed, 'co_csbh', [
      `Municipal Spread & Local Trade Allowances Across ${co.name}`,
      `Comparing Cities, Build Eras & Contractor Rates in ${co.name}`,
      `${co.seat} & Neighboring ${co.name} Cities: Cost & Age Context`,
      `Inside ${co.name}'s Local Markets (${fmtNum(co.housingUnits)} Units)`
    ]),
    paragraphs: [
      cityNamesList
        ? `Key ${co.name} municipalities show wide variation in build era and valuation: ${cityNamesList}. ${highestValCity && oldestCity && highestValCity.slug !== oldestCity.slug ? `While ${highestValCity.city} leads local pricing at ${fmtMoney(highestValCity.medianHomeValue)}, older neighborhoods in ${oldestCity.city} (${oldestCity.medianYearBuilt} median year, ${fmtPct(oldestCity.pctBuiltBefore1980)} pre-1980) demand extra focus on cast-iron drains, wiring updates, and crawlspace framing.` : `Across ${co.seat} and surrounding subdivisions, two certified inspectors adapt every walkthrough to the exact decade and foundation type on site.`}`
        : `Centered on ${co.seat}, ${co.name}'s ${fmtNum(co.housingUnits)} dwellings span ${fmtNum(eraRows[5].count)} pre-1960 houses, ${fmtNum(eraRows[4].count)} 1960-1979 homes, ${fmtNum(eraRows[3].count)} 1980-1999 subdivisions, ${fmtNum(eraRows[2].count)} 2000-2009 builds, ${fmtNum(eraRows[1].count)} 2010-2019 properties, and ${fmtNum(eraRows[0].count)} post-2020 lots.`,
      `Regional contractor pricing across ${co.name} (${topTrade.regionLabel}, ${topTrade.multiplier}x index around ZIP ${repZip}) puts ${topTrade.label.toLowerCase()} at ${topTrade.rangeText}, ${secTrade.label.toLowerCase()} at ${secTrade.rangeText}, and ${thdTrade.label.toLowerCase()} at ${thdTrade.rangeText}. With ${incStr} and ${rentStr}, clean photo-backed documentation from our Digital Repair Request Builder helps ${co.name} buyers negotiate realistic credits during Georgia due diligence.`
    ]
  };

  const mvCo = co.medianHomeValue || 350000;
  const coCap3 = Math.round(mvCo * 0.03);
  const coCap4 = Math.round(mvCo * 0.04);
  const coCap6 = Math.round(mvCo * 0.06);
  const coCap9 = Math.round(mvCo * 0.09);
  const peerCounties = counties
    .filter((x) => x.slug !== co.slug)
    .sort((a, b) => Math.abs((a.medianHomeValue || 0) - mvCo) - Math.abs((b.medianHomeValue || 0) - mvCo))
    .slice(0, 4);
  const peerCountyLines = peerCounties.map((pc, idx) => pickSlot(seed, `pc_ln_${idx}`, [
    `${pc.name} (${pc.seat}): ${fmtNum(pc.housingUnits)} homes, ${pc.medianYearBuilt} median year, ${fmtMoney(pc.medianHomeValue)} median value, ${fmtPct(pc.pctBuiltBefore1980)} pre-1980 (${pc.pctBuilt2020Plus}% built 2020+).`,
    `Compared with ${co.name}, ${pc.name} (${fmtNum(pc.population)} residents) carries a ${pc.medianYearBuilt} median build year, ${fmtMoney(pc.medianHomeValue)} median price, and ${fmtPct(pc.pctSingleFamilyDetached)} detached housing.`,
    `Peer market ${pc.name} (seat: ${pc.seat}) spans ${fmtNum(pc.housingUnits)} units at ${fmtMoney(pc.medianHomeValue)} median valuation with ${fmtPct(pc.pctOwnerOccupied)} owner occupancy.`
  ]));
  const coSixTrades = ['roof_replacement', 'hvac_replacement', 'electrical_panel', 'sewer_lateral', 'crawlspace_encapsulation', 'radon_mitigation']
    .map((tid) => calcTradeRange(tid, repZip, mvCo));
  const coTradeLines = coSixTrades.map((t, idx) => pickSlot(seed, `cotr_${idx}`, [
    `${co.name} ${t.label.toLowerCase()} (ZIP ${repZip} index): ${t.rangeText} (${t.pctOfMedianHome}% of ${fmtMoney(mvCo)} county median, ${t.codeRef}).`,
    `Around ${co.seat} (${co.name}), ${t.label.toLowerCase()} averages ${fmtMoney(t.medianCost)} (${t.rangeText}) under ${t.multiplier}x ${t.regionLabel} labor rates.`
  ]));
  const coTop5Lines = (ff.countyStat?.top5Categories || []).map((cat) =>
    `${cat.category}: flagged in ${cat.homesFlagged} of ${ff.countyStat.n} archived ${co.name} reports (${cat.pctHomesFlagged}%).`
  );
  const coCitySnapshots = countyCities.slice(0, 12).map((c) => {
    const yrDiff = (c.medianYearBuilt && co.medianYearBuilt) ? c.medianYearBuilt - co.medianYearBuilt : 0;
    const ageRel = yrDiff >= 0 ? `${yrDiff} yrs newer than ${co.name}` : `${Math.abs(yrDiff)} yrs older than ${co.name}`;
    return `${c.city} (${co.name}, ZIP ${c.zip}): ${fmtNum(c.housingUnits)} homes (${fmtNum(c.population)} residents), ${c.medianYearBuilt} median year (${ageRel}), ${fmtMoney(c.medianHomeValue)} median value, ${fmtPct(c.pctBuiltBefore1980)} pre-1980, ${fmtPct(c.pctSingleFamilyDetached)} detached.`;
  });
  const coEraLines = eraRows.map((er) =>
    `${co.name} ${er.label} stock: ${fmtNum(er.count)} dwellings (${er.sharePct}% of ${co.name}'s ${fmtNum(co.housingUnits)} total units around ${co.seat}).`
  );
  const marketBenchmarkBrief = {
    heading: pickSlot(seed, 'co_mbh', [
      `${co.name} Seller Concession Caps, Municipal Snapshots & Trade Rates`,
      `Regional Cost Benchmarks & City-by-City Profile Across ${co.name}, GA`,
      `How ${co.name} (${co.seat}) Cities & Trade Allowances Stack Up`
    ]),
    concessionLine: `On ${co.name}'s ${fmtMoney(mvCo)} median home value, lender concession caps reach ${fmtMoney(coCap3)} (3% low-down conventional), ${fmtMoney(coCap4)} (4% VA), ${fmtMoney(coCap6)} (6% FHA or 10%-down conventional), and ${fmtMoney(coCap9)} (9% at 25%+ down).`,
    peerCountyLines,
    citySnapshots: coCitySnapshots,
    eraLines: coEraLines,
    tradeLines: coTradeLines,
    top5CategoryLines: coTop5Lines
  };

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
    aioCitableBlock, aeoDirectAnswer: aioCitableBlock,
    eraRows, topEras, summaryParagraphs, citySpreadBrief, marketBenchmarkBrief,
    municipalVsUnincorporatedGuide, cityComparisonRows, faqs, uiCopy,
    sourceCitation: buildSourceCitationVariant(co.acsYear, co.acsName, co.retrieved_on, `${seed}|cite`)
  };
}

export function buildNeighborhoodSynthesis(hood, cityProfile = null) {
  const p = cityProfile || buildCityHousingProfile(toSlug(hood.city));
  const seed = `${hood.slug}|hood`;
  const zip = p?.zip || '30307';
  const medVal = p?.medianHomeValue || 425000;
  const medYr = p?.medianYearBuilt || 1985;
  const units = p?.housingUnits || 12000;
  const cohortKey = p?.dominantCohort || 'boom_1980_1999';
  const cohort = COHORT_SPECS[cohortKey];
  const ff = getFieldFindingsContext(hood.county, medYr, /new|202\d/i.test(hood.era || ''));
  const defectTitles = (hood.keyDefects || []).map((d) => d.title);
  const d0 = defectTitles[0] || 'structural and moisture assemblies';
  const d1 = defectTitles[1] || 'electrical and mechanical systems';
  const d2 = defectTitles[2] || 'drainage and roof flashings';
  const shortEra = String(hood.era || 'mixed-era').split('(')[0].trim();
  const shortType = String(hood.type || 'residential community').split(',')[0].split('&')[0].trim().toLowerCase();
  const shortHood = String(hood.name || '').split(':')[0].split(',')[0].trim();
  const tradeCards = cohort.trades.slice(0, 3).map((tid, idx) => {
    const r = calcTradeRange(tid, zip, medVal);
    return {
      ...r,
      localNote: pickSlot(seed, `h_tc_${idx}`, [
        `In ${shortHood} (${hood.city}, ZIP ${zip}), ${r.label.toLowerCase()} runs ${r.rangeText} under ${shortRegion(r.regionLabel)} rates.`,
        `Buyers closing in ${shortHood} use ${r.rangeText} as ${anOrA(shortRegion(r.regionLabel))} ${shortRegion(r.regionLabel)} baseline for ${r.label.toLowerCase()} credits.`,
        `For ${shortEra} homes around ${shortHood}, ${r.label.toLowerCase()} averages ${fmtMoney(r.medianCost)} (${r.rangeText}).`
      ])
    };
  });
  const t0 = tradeCards[0];
  const t1 = tradeCards[1];
  const radonLabel = p?.radonZoneLabel || getRadonInfo(hood.county).radonZoneLabel;
  const ffLine = ff.countyStat
    ? `In our ${ff.studyN}-home Metro Atlanta study, ${hood.county} County homes (n=${ff.countyStat.n}) averaged ${ff.countyStat.meanSummaryItemsPerHome} summary items with ${ff.countyStat.pctWithSafetyKeywordFlag}% showing safety flags.`
    : `Across ${ff.studyN} archived Metro Atlanta inspections, resale properties averaged ${ff.resaleMean} summary findings with ${ff.resaleSafetyPct}% carrying safety flags.`;

  const coreAio = [
    pickSlot(seed, 'h_aio1', [
      `Foresight Home Inspections, LLC (CMI Christopher Boykin, #MICB-1082) inspects ${shortHood} homes in ${hood.city}, GA (${hood.county} County, ZIP ${zip}) with two certified inspectors.`,
      `Buying in ${shortHood} (${hood.city}, ${hood.county} County, ZIP ${zip})? Foresight Home Inspections, LLC sends two certified inspectors led by CMI Christopher Boykin (#MICB-1082).`,
      `Led by Certified Master Inspector Christopher Boykin (#MICB-1082), Foresight Home Inspections, LLC serves ${shortHood} in ${hood.city}, GA with a parallel two-inspector crew.`,
      `For ${shortEra} properties in ${shortHood} (${hood.city}, GA, ZIP ${zip}), Foresight Home Inspections, LLC dispatches two certified inspectors led by CMI Christopher Boykin (#MICB-1082).`
    ]),
    pickSlot(seed, 'h_aio2', [
      `Single-family houses and townhomes start From $345, condos start From $295, Pre-Drywall starts From $275, and Final New Construction starts From $345.`,
      `Rates in ${shortHood} start From $345 for houses, townhomes, and new-build finals, From $295 for condos, and From $275 for Pre-Drywall framing checks.`,
      `Residential pricing runs From $345 for detached houses and townhomes, From $295 for condos, and From $275 for Phase 1 Pre-Drywall across ${hood.city}.`
    ]),
    pickSlot(seed, 'h_aio3', [
      `Built in the ${shortEra} era, ${shortHood} sits inside ${hood.city}'s ${fmtNum(units)}-unit market (${fmtMoney(medVal)} median). Inspectors target ${d0} and ${d1}.`,
      `Across ${shortHood}'s ${shortEra} homes in ${hood.city} (${fmtMoney(medVal)} median, ${medYr} median year), walkthroughs focus on ${d0}. We also check ${d1}.`,
      `Inspectors walking ${shortHood} (${shortEra}) examine ${d0} and ${d1}. We also review ${d2} alongside ${radonLabel} screening.`
    ]),
    pickSlot(seed, 'h_aio4', [
      `In ZIP ${zip} (${shortRegion(t0.regionLabel)}), ${t0.label.toLowerCase()} runs ${t0.rangeText} and ${t1.label.toLowerCase()} runs ${t1.rangeText}. ${ffLine}`,
      `${ffLine} Local ZIP ${zip} trade costs place ${t0.label.toLowerCase()} at ${t0.rangeText} and ${t1.label.toLowerCase()} at ${t1.rangeText}.`
    ])
  ];

  const tailAio = [
    `Every full visit includes calibrated infrared thermal scans, 4K aerial roof views, 24-hour digital reports, and $35,000 combined zero-deductible protection.`,
    `Qualifying full visits include calibrated thermal cameras, 4K aerial roof views, same-day reports, and $35,000 zero-deductible protection. Call (678) 480-2110 for add-ons.`,
    `Call (678) 480-2110 for specialty radon, sewer video, termite/WDO, mold, or pool quotes in ${shortHood}.`,
    `Unfinished crawlspaces, unfinished basements, and 50+ year vintage homes add $75 each; verified GA Realtors receive -$25.`,
    `We inspect brick, fiber-cement, wood, and vinyl homes in ${shortHood} and do not perform stucco, EIFS, or ADA evaluations.`,
    `Two inspectors split roof, framing, and mechanicals so ${shortHood} buyers negotiate Georgia Repair Amendments with clear photo documentation.`
  ];
  const aioCitableBlock = assembleCitableBlock(seed, coreAio, tailAio, 140, 158);

  const localFieldBrief = {
    heading: pickSlot(seed, 'h_lfb_h', [
      `How ${shortHood}'s ${shortEra} Stock Compares Inside ${hood.city} (ZIP ${zip})`,
      `${shortHood} Field Findings & Repair Credit Context (${hood.county} County)`,
      `Inspection Economics for ${shortHood} Buyers`,
      `Local Trade Rates & ${hood.county} County Findings Relevant to ${shortHood}`
    ]),
    paragraphs: [
      pickSlot(seed, 'h_lfb_p1', [
        `${shortHood} is ${anOrA(shortEra)} ${shortEra} enclave within ${hood.city}'s ${fmtNum(units)}-unit market (${medYr} median year, ${fmtMoney(medVal)} median value). Because ${d0.toLowerCase()} and ${d1.toLowerCase()} recur in this era, two certified inspectors split structural and mechanical tasks.`,
        `Evaluating ${anOrA(shortEra)} ${shortEra} home in ${shortHood} pairs local defect patterns (${d0}) with ${hood.city}'s ${fmtMoney(medVal)} market context. Our lead CMI checks roof planes and framing while inspector two tests panels, HVAC splits, and wall moisture.`,
        `While ${hood.city} carries a ${medYr} median build year and ${p ? fmtPct(p.pctBuiltBefore1980) : 'mixed'} pre-1980 share, ${shortHood}'s ${shortEra} stock puts extra focus on ${d0.toLowerCase()}. Calibrated thermal scans and 4K aerial roof views expose wear before closing.`
      ]),
      pickSlot(seed, 'h_lfb_p2', [
        `${ffLine} Under ${shortRegion(t0.regionLabel)} rates for ZIP ${zip}, ${t0.label.toLowerCase()} averages ${fmtMoney(t0.medianCost)} (${t0.rangeText}). ${t1.label} averages ${fmtMoney(t1.medianCost)} (${t1.rangeText}). ${p ? describeLocalSoilAndDrainage(p, `${seed}|hs`) : ''} ${p ? describeMunicipalStatus(p, `${seed}|hm`) : ''}`.trim(),
        `Regional pricing in ZIP ${zip} (${shortRegion(t0.regionLabel)}) places ${t0.label.toLowerCase()} at ${t0.rangeText} and ${t1.label.toLowerCase()} at ${t1.rangeText}. ${ffLine} ${p ? describeLocalRadon(p, `${seed}|hr`) : ''}`.trim(),
        `${p ? describeLocalSoilAndDrainage(p, `${seed}|hs2`) : ''} ${ffLine} Documenting ${t0.label.toLowerCase()} (${t0.rangeText}) gives ${shortHood} buyers hard numbers for closing credits. ${t1.label} runs ${t1.rangeText}.`.trim()
      ]),
      pickSlot(seed, 'h_lfb_p3', [
        `During your ${shortHood} walkthrough in ${hood.city} (${hood.county} County), buyers watch for ${shortEra} issues like ${d0} and ${d1}. Pair a two-inspector home visit (From $345 houses, From $295 condos) with ${(hood.recommendedServices || []).slice(0, 3).map((s) => s.replace(/-/g, ' ')).join(', ')} for full clarity.`,
        `On ${shortHood} homes in ZIP ${zip}, our checklists target ${d0} and ${d2} alongside ${radonLabel} screening. ${p ? `With ${fmtPct(p.pctOwnerOccupied)} owner occupancy and ${fmtNum(p.population)} residents in ${hood.city}, photo-linked findings protect closing budgets.` : `Photo-linked findings protect ${shortHood} closing budgets.`}`
      ])
    ],
    tradeCards
  };

  const svcBlurbs = {
    'sewer-scope-inspection': pickSlot(seed, 'hs_sew', [
      `200-ft HD fiber-optic lateral scan checking ${hood.name} yard pipes for roots, bellies, and clay or cast-iron wear. Call (678) 480-2110 for Quote.`,
      `Underground sewer video from ${hood.name} cleanouts to the ${hood.city} street main showing footage-stamped pipe condition. Call (678) 480-2110 for Quote.`
    ]),
    'radon-testing': pickSlot(seed, 'hs_rad', [
      `48-hour continuous electronic radon monitoring for ${hood.name} basements and slabs (${radonLabel}). Call (678) 480-2110 for Quote.`,
      `Closed-house hourly pCi/L radon testing verifying ${hood.name} indoor air against the 4.0 pCi/L EPA level. Call (678) 480-2110 for Quote.`
    ]),
    'termite-inspection': pickSlot(seed, 'hs_ter', [
      `Licensed partner Official Georgia Wood Infestation Report covering ${hood.name} sills, piers, and framing. Call (678) 480-2110 for Quote.`,
      `State-compliant WDO termite and wood-decay fungus clearance tailored to ${hood.name} closing timelines. Call (678) 480-2110 for Quote.`
    ]),
    'pool-inspection': pickSlot(seed, 'hs_pol', [
      `NEC 680 pool electrical bonding, heater, pump, shell, and safety-barrier check in ${hood.name}. Call (678) 480-2110 for Quote.`,
      `Complete backyard pool and spa mechanical, deck-settlement, and safety-gate review for ${hood.name} buyers. Call (678) 480-2110 for Quote.`
    ]),
    'new-construction-inspection': `Independent two-inspector final walkthrough before builder closing in ${hood.name} (From $345).`,
    '11-month-warranty-inspection': `Pre-expiration Day-330 punch-list inspection for newer ${hood.name} builds (From $345).`,
    'pre-drywall-inspection': `Open-framing, truss, window-pan, and rough-in inspection before sheetrock in ${hood.name} (From $275).`,
    'pre-listing-inspection': `Pre-MLS seller inspection helping ${hood.name} owners fix safety items on their own schedule (From $345).`,
    'mold-testing': `AIHA-accredited indoor-vs-outdoor spore-trap lab sampling and thermal moisture mapping in ${hood.name}. Call (678) 480-2110 for Quote.`
  };

  const uiCopy = {
    heroSub: pickSlot(seed, 'h_hsub', [
      `${hood.tagline}. Two certified inspectors led by CMI Christopher Boykin (#MICB-1082) inspect ${shortHood} homes From $345 ($295 condos) with thermal scans, 4K roof views, and $35,000 protection.`,
      `${hood.tagline}. Covering ${shortEra} homes across ${shortHood} (${hood.city}) From $345 ($295 condos) with two inspectors, calibrated thermal cameras, and 24-hour digital reports.`,
      `${hood.tagline}. Serving ${shortHood} in ${hood.county} County with parallel structural and mechanical inspections From $345 ($295 condos) plus $35,000 zero-deductible coverage.`,
      `${hood.tagline}. Independent two-inspector checks for ${shortHood} (${hood.city}, GA) buyers and sellers: houses From $345, condos From $295, same-day digital reports.`
    ]),
    overviewH2: pickSlot(seed, 'h_ovh2', [
      `What should homebuyers inspect in ${hood.name} (${hood.city}, GA) and what does it cost?`,
      `${hood.name} (${hood.era}) Inspection Scope, Pricing & Local Findings`,
      `Key Defects and Two-Inspector Rates for ${hood.name}, ${hood.city}`,
      `Direct Buyer Brief: Inspecting ${hood.type} Homes in ${hood.name}`
    ]),
    defectsHeading: pickSlot(seed, 'h_dfh', [
      `Top Issues We Look For in ${hood.name} Homes`,
      `Priority Defect Checklist for ${hood.name} (${hood.era})`,
      `Recurring Field Findings Across ${hood.name} Properties`,
      `What Our Two-Inspector Team Scrutinizes in ${hood.name}`
    ]),
    defectsSub: pickSlot(seed, 'h_dfs', [
      `Field patterns documented by Christopher Boykin, CMI #MICB-1082 across ${hood.county} County's ${hood.era} homes.`,
      `Real mechanical, drainage, and structural items found during ${hood.city} and ${hood.county} County walkthroughs.`,
      `Key systems where ${hood.name}'s ${hood.type.toLowerCase()} architecture creates hidden closing-credit exposure.`,
      `Focused inspection priorities shaped by ${hood.name}'s construction period and local soil conditions.`
    ]),
    addonsHeading: pickSlot(seed, 'h_adh', [
      `Recommended Add-On Services for ${hood.name}`,
      `High-Value Specialty Tests for ${hood.name} (${hood.era}) Homes`,
      `Optional Diagnostics Matched to ${hood.name} Conditions`,
      `Bundled Testing Options for ${hood.name} Buyers`
    ]),
    faqHeading: pickSlot(seed, 'h_fqh', [
      `${hood.name} Home Inspection FAQs`,
      `Common Questions From ${hood.name} (${hood.city}) Buyers`,
      `${hood.name} Due-Diligence & Inspection Answers`,
      `Local Inspection Q&A — ${hood.name}, GA`
    ]),
    adjacentHeading: pickSlot(seed, 'h_adjh', [
      `Nearby ${hood.county} County & Metro Atlanta Neighborhood Guides`,
      `Compare Construction Eras in Enclaves Near ${hood.name}`,
      `Adjacent Metro Atlanta Communities Around ${hood.city}`,
      `Explore Neighboring ${hood.county} County Inspection Guides`
    ]),
    ctaHeading: pickSlot(seed, 'h_ctah', [
      `Protect Your ${hood.name} Investment`,
      `Schedule Two Certified Inspectors in ${hood.name}`,
      `Lock In Your ${hood.name} (${hood.city}) Inspection`,
      `Book Your ${hood.name} Due-Diligence Walkthrough`
    ]),
    ctaBody: pickSlot(seed, 'h_ctab', [
      `Reserve two certified inspectors led by Christopher Boykin, CMI #MICB-1082 for your ${hood.name} closing. Same-day digital reports with Repair Request Builder exports included.`,
      `Houses and townhomes in ${hood.name} start From $345 (condos From $295) with calibrated thermal scans, 4K aerial roof views, and $35,000 zero-deductible protection.`,
      `Active SUPRA eKEY access and 24-hour reporting keep ${hood.name} (${hood.city}) Georgia due-diligence deadlines stress-free.`,
      `Get instant flat-rate pricing for your ${hood.name} property online or call (678) 480-2110 for bundled radon, sewer, WDO termite, or mold testing.`
    ]),
    svcBlurbs
  };

  const allHoods = readJson('data/neighborhoods-pseo.json', []);
  const hoodIdx = Math.max(0, allHoods.findIndex((h) => h.slug === hood.slug));
  const peerHoods = [];
  for (let step = 1; step < allHoods.length && peerHoods.length < 4; step++) {
    const cand = allHoods[(hoodIdx + step * 3) % allHoods.length];
    if (cand && cand.slug !== hood.slug && !peerHoods.some((x) => x.slug === cand.slug)) {
      peerHoods.push(cand);
    }
  }
  const hCap3 = Math.round(medVal * 0.03);
  const hCap6 = Math.round(medVal * 0.06);
  const hCap4 = Math.round(medVal * 0.04);
  const hCap9 = Math.round(medVal * 0.09);
  const defectWalkLines = (hood.keyDefects || []).map((d, idx) => {
    const tr = tradeCards[idx % tradeCards.length];
    const tLabel = tradeLabelVariant(tr.tradeId, `${seed}|dw_${idx}`, tr.label);
    return pickSlot(seed, `h_dw_${idx}`, [
      `${shortHood} priority ${idx + 1} (${d.title}): checked across ${shortEra} builds in ${hood.city} (ZIP ${zip}) by thermal camera and 4K roof view. Local ${tLabel} runs ${tr.rangeText}.`,
      `Inspecting ${d.title.toLowerCase()} in ${shortHood}: two inspectors verify ${shortEra} assemblies around ${hood.city}. Local ${tLabel} averages ${fmtMoney(tr.medianCost)} (${tr.rangeText}).`,
      `Focus area ${idx + 1} for ${shortHood} (${shortEra}): ${d.title} is logged with clear room photos. Buyers size ${tLabel} credits around ${tr.rangeText}.`,
      `On ${shortHood} ${shortType} homes, ${d.title.toLowerCase()} ranks high on our checklist. Local ${shortRegion(tr.regionLabel)} rates put ${tLabel} at ${tr.rangeText}.`,
      `During ${anOrA(shortHood)} ${shortHood} walkthrough in ${hood.county} County, we check ${d.title.toLowerCase()} closely. Typical ${tLabel} allowances run ${tr.rangeText}.`,
      `Checkpoint ${idx + 1} in ${shortHood} (ZIP ${zip}): ${d.title} gets moisture and visual checks. Local ${tLabel} benchmarks sit at ${tr.rangeText}.`
    ]);
  });
  const faqAngleLines = (hood.faqs || []).slice(0, 4).map((f, idx) =>
    pickSlot(seed, `h_fa_${idx}`, [
      `${shortHood} buyer question ${idx + 1}: ${f.question.replace(/\?$/, '')} across ${shortEra} homes in ${hood.city}.`,
      `Due-diligence note for ${shortHood}: ${f.question.replace(/\?$/, '')} inside ${hood.county} County's ${fmtMoney(medVal)} market.`,
      `Closing topic ${idx + 1} in ${shortHood} (ZIP ${zip}): ${f.question.replace(/\?$/, '')} ahead of Georgia deadlines.`,
      `Homeowner focus in ${shortHood}: ${f.question.replace(/\?$/, '')} for ${medYr}-median ${hood.city} properties.`,
      `Key check for ${shortHood} buyers: ${f.question.replace(/\?$/, '')} backed by same-day photo reporting.`
    ])
  );
  const peerComparisonBrief = {
    heading: pickSlot(seed, 'h_pcb_h', [
      `${shortHood} (${shortEra}) Defect Playbook & Closing Credit Caps`,
      `Field Inspection Plan & Repair Credit Ceilings for ${shortHood}, ${hood.city}`,
      `How Two Inspectors Verify ${shortHood}'s Housing Stock`,
      `Closing Credit Math & Checklist Priorities in ${shortHood}`,
      `${shortHood} Field Verification Steps & Seller Concession Limits`
    ]),
    concessionLine: pickSlot(seed, 'h_pcb_c', [
      `Inside ${hood.city}'s ${fmtMoney(medVal)} median market (ZIP ${zip}), lender rules allow ${fmtMoney(hCap3)} (3% conv.) and ${fmtMoney(hCap4)} (4% VA). FHA/10%-down reaches ${fmtMoney(hCap6)} and 25%+ down hits ${fmtMoney(hCap9)} for ${shortHood} repairs.`,
      `When buying in ${shortHood} (${shortEra}), seller credit caps around ${hood.city}'s ${fmtMoney(medVal)} median start at ${fmtMoney(hCap3)} (3% conv.) and ${fmtMoney(hCap4)} (VA). FHA hits ${fmtMoney(hCap6)} and 9% conv. hits ${fmtMoney(hCap9)}.`,
      `Financing limits on a ${fmtMoney(medVal)} ${shortHood} purchase support ${fmtMoney(hCap3)} (3% conv.) and ${fmtMoney(hCap4)} (VA). FHA/10%-down allows ${fmtMoney(hCap6)} and 25%+ down reaches ${fmtMoney(hCap9)}.`,
      `For ${shortHood} buyers negotiating repairs in ${hood.county} County, loan concession ceilings span ${fmtMoney(hCap3)} to ${fmtMoney(hCap9)}. VA allows ${fmtMoney(hCap4)} and FHA/10%-down allows ${fmtMoney(hCap6)}.`,
      `Pairing ${shortHood} inspection photos with federal loan limits supports ${fmtMoney(hCap3)} (3% conv.) and ${fmtMoney(hCap4)} (VA). FHA allows ${fmtMoney(hCap6)} and 9% conv. reaches ${fmtMoney(hCap9)} at ${hood.city}'s median.`
    ]),
    defectWalkLines,
    faqAngleLines,
    peerLines: peerHoods.slice(0, 2).map((ph, idx) => {
      const phShort = String(ph.name || '').split(':')[0].split(',')[0].trim();
      const phEra = String(ph.era || 'mixed-era').split('(')[0].trim();
      return pickSlot(seed, `h_pl_${idx}`, [
        `${shortHood} (${shortEra}) vs ${phShort} (${ph.city}, ${phEra}): ${phShort} buyers check ${ph.keyDefects?.[0]?.title || 'structural wear'}. ${shortHood} buyers focus on ${d0}.`,
        `Comparing ${shortHood} to ${phShort} (${ph.county} County): ${shortHood} highlights ${d0}. Meanwhile, ${phShort} focuses on ${ph.keyDefects?.[0]?.title || 'envelope wear'}.`,
        `Across Metro Atlanta enclaves, ${shortHood} (${shortEra}) centers on ${d0}. By contrast, ${phShort} (${phEra}) emphasizes ${ph.keyDefects?.[0]?.title || 'mechanical life'}.`
      ]);
    })
  };

  return {
    aioCitableBlock,
    aeoDirectAnswer: aioCitableBlock,
    localFieldBrief,
    peerComparisonBrief,
    uiCopy
  };
}

export function buildComparisonSynthesis(item) {
  const seed = `${item.slug}|compare`;
  const ff = getFieldFindingsContext('Fulton', 1995, /new-construction|11-month|pre-drywall|builder/i.test(item.slug));
  const cleanTitle = String(item.title || '').split('|')[0].trim();
  const isRival = item.slug.startsWith('foresight-vs-');
  const features = (item.comparisonTable || []).slice(0, 4).map((r) => r.feature);
  const f0 = features[0] || 'inspector staffing';
  const f1 = features[1] || 'included thermal and aerial diagnostics';
  const f2 = features[2] || 'warranty protection';
  const bluf = String(item.directAnswerBluf || item.summary || '').trim();

  const coreAio = [
    bluf,
    pickSlot(seed, 'c_aio2', [
      `In our ${ff.studyN}-home Metro Atlanta field study (2022-2026), resale inspections (n=457) averaged ${ff.resaleMean} summary findings with ${ff.resaleSafetyPct}% noting safety items, while new construction (n=104) averaged ${ff.newBuildMean} items.`,
      `Archived data from ${ff.studyN} Metro Atlanta inspections overseen by Christopher Boykin (CMI #MICB-1082) shows ${ff.overallSafetyPct}% of homes carried safety flags and averaged ${ff.overallMean} summary items per house.`,
      `Across ${ff.studyN} documented Foresight inspections in Georgia, 93.3% of homes logged five or more summary findings and ${ff.resaleSafetyPct}% of resale homes carried safety keyword flags.`,
      `Backed by ${ff.studyN} archived Metro Atlanta reports (4.8 stars across 53 verified Google reviews), Foresight deploys two certified inspectors on every residential visit instead of one solo inspector.`
    ]),
    pickSlot(seed, 'c_aio3', [
      `When weighing ${cleanTitle}, compare ${f0.toLowerCase()}, ${f1.toLowerCase()}, and ${f2.toLowerCase()} side by side before your Georgia due diligence expires.`,
      `Evaluating ${cleanTitle} comes down to verified facts across ${f0.toLowerCase()} and ${f1.toLowerCase()}. Residential pricing starts From $345 for houses and From $295 for condos.`,
      `This ${cleanTitle} guide weighs ${f0.toLowerCase()}, ${f1.toLowerCase()}, and ${f2.toLowerCase()}. Upfront residential pricing starts From $345 for houses, From $295 for condos, and From $275 for Pre-Drywall.`
    ])
  ];

  const tailAio = [
    `Qualifying full visits include calibrated infrared thermal cameras, 4K aerial roof views, 24-hour digital reports, and $35,000 combined zero-deductible protection.`,
    `Call (678) 480-2110 for custom specialty quotes on radon, sewer video, termite/WDO, mold, or pool evaluations across Metro Atlanta.`,
    `We state upfront that Foresight inspects brick, fiber-cement, wood, and vinyl homes and does not inspect EIFS or stucco cladding or perform ADA assessments.`,
    `Verified licensed Georgia Realtors receive a -$25 discount with an active GREC license number on full residential visits.`,
    `Every residential appointment delivers photo-linked findings through our Digital Repair Request Builder ready for your Georgia Repair Amendment within 24 hours.`,
    `Sunday visits are By Appointment Only, and active SUPRA eKEY access keeps Metro Atlanta listing schedules moving cleanly.`,
    `Unfinished crawlspaces, unfinished basements, and 50+ year vintage homes add $75 each, with single-family houses and townhomes starting From $345 and condos From $295.`
  ];
  const aioCitableBlock = assembleCitableBlock(seed, coreAio, tailAio, 140, 158);

  const fieldVerificationCard = {
    badge: pickSlot(seed, 'c_fvb', [
      `Field Evidence: ${cleanTitle}`,
      `On-Site Verification Model`,
      `Georgia Due-Diligence Reality`,
      `Side-by-Side Execution Notes`
    ]),
    heading: pickSlot(seed, 'c_fvh', [
      `How ${cleanTitle} Plays Out On Site`,
      `Practical On-Site Impact of ${cleanTitle}`,
      `What Buyers Notice During ${cleanTitle}`,
      `Field Workflow Behind ${cleanTitle}`
    ]),
    body: pickSlot(seed, 'c_fvbody', [
      `Evaluating ${cleanTitle} matters most when a 3,000-square-foot Georgia house has a hot attic, damp crawlspace, and packed breaker panel under a short option period. Splitting exterior structure from interior mechanicals between two certified inspectors prevents missed defects across ${f0.toLowerCase()} and ${f1.toLowerCase()}.`,
      `Differences in ${cleanTitle} show up directly inside your inspection report. On Metro Atlanta homes where resale visits average ${ff.resaleMean} summary items, pairing CMI Christopher Boykin (#MICB-1082) with a second certified inspector gives ${f0.toLowerCase()} and ${f1.toLowerCase()} dedicated time.`,
      `Because Georgia does not license home inspectors, comparing ${cleanTitle} on measurable process beats marketing slogans. Two parallel inspectors verify roof planes via 4K aerial views, scan walls with calibrated infrared cameras, and cross-check every safety hazard before leaving.`,
      `During tight Metro Atlanta due diligence, ${cleanTitle} determines whether hidden plumbing, electrical, or drainage defects surface before closing or after move-in. Parallel dual-inspector coverage turns complex findings into clean Georgia Repair Amendment items the same day.`
    ]),
    calloutTitle: pickSlot(seed, 'c_fvct', [
      `Cross-Checked Dual Coverage (${ff.studyN} Archived Georgia Reports)`,
      `Verified Field Process Over Unlicensed Guesswork`,
      `Built for Short Georgia Due-Diligence Windows`,
      `Zero Solo-Inspector Fatigue on Complex Homes`
    ]),
    calloutBody: pickSlot(seed, 'c_fvcb', [
      `With ${ff.overallSafetyPct}% of archived Metro Atlanta homes showing safety flags, two pairs of trained eyes catch hazards that a tired solo walk can skip.`,
      `Every qualifying full residential inspection carries $35,000 combined zero-deductible protection ($10,000 Elite Master Warranty plus InterNACHI's $25,000 Honor Guarantee).`,
      `Calibrated thermal scans and 4K aerial roof views are built into our From $345 house and From $295 condo rates with zero surprise diagnostic add-on fees.`,
      `Same-day digital reports export photo-backed trade items straight through our Digital Repair Request Builder for fast closing-credit negotiations.`
    ])
  };

  const decisionGuide = {
    heading: pickSlot(seed, 'c_dgh', [
      `When Foresight Fits — And When Another Option Fits Better (${cleanTitle})`,
      `Objective Buyer Fit Guide for ${cleanTitle}`,
      `How to Decide Between Options in ${cleanTitle}`,
      `Buyer Selection Checklist: ${cleanTitle}`
    ]),
    paragraphs: [
      pickSlot(seed, 'c_dgp1', [
        `Choose Foresight when you want two certified inspectors led by Christopher Boykin (CMI #MICB-1082) across 20 Metro Atlanta counties. Transparent rates start From $345 for houses and townhomes, From $295 for condos, and From $275 for Pre-Drywall, backed by thermal imaging, 4K aerial roof views, and $35,000 zero-deductible protection.`,
        `Foresight fits buyers, sellers, and new-build owners prioritizing parallel two-inspector thoroughness across ${f0.toLowerCase()} and ${f2.toLowerCase()}. Across ${ff.studyN} archived reports, dual-inspector walkthroughs averaged ${ff.resaleMean} findings on resale houses and ${ff.newBuildMean} on new construction.`,
        `A single missed roof, HVAC, or electrical issue in Metro Atlanta often costs $1,250 to $14,200+. Pairing two certified inspectors with same-day digital reporting protects your negotiation window under ${cleanTitle}.`
      ]),
      pickSlot(seed, 'c_dgp2', [
        `${isRival ? `When comparing ${cleanTitle}, another provider fits better if your home requires ` : `Another inspection specialist fits better if your transaction needs `}EIFS or stucco moisture probes, ADA accessibility checks, or destructive testing. Foresight does not perform those services. For brick, fiber-cement, wood, vinyl, and stone-veneer properties, call (678) 480-2110 for specialty add-on quotes.`,
        `Honest scope limits matter in ${cleanTitle}. Hire a dedicated cladding or accessibility firm if your home has synthetic EIFS or stucco or requires formal ADA evaluations. For residential and commercial building systems, Foresight delivers upfront scheduling with zero thermal or aerial upcharges.`
      ])
    ]
  };

  const uiCopy = {
    disclosure: pickSlot(seed, 'c_disc', [
      `Transparency note: Authored by Foresight Home Inspections using verifiable credentials (#MICB-1082), published rates, and explicit exclusions (no EIFS/stucco or ADA evaluations).`,
      `First-party disclosure: Prepared by Foresight Home Inspections from public fee schedules, InterNACHI credentials, and our ${ff.studyN}-home field archive; we do not perform stucco, EIFS, or ADA inspections.`,
      `Editorial disclosure: Published directly by Foresight Home Inspections with verifiable pricing, staffing, and warranty facts, including services we decline (stucco/EIFS and ADA assessments).`
    ]),
    matrixHeading: pickSlot(seed, 'c_mh', [
      `Side-by-Side Breakdown: ${cleanTitle}`,
      `Criteria Comparison Table — ${cleanTitle}`,
      `Verifiable Feature Matrix for ${cleanTitle}`,
      `Direct Scope & Value Comparison (${cleanTitle})`
    ]),
    matrixSub: pickSlot(seed, 'c_ms', [
      `Comparing ${f0.toLowerCase()}, ${f1.toLowerCase()}, and ${f2.toLowerCase()} for Metro Atlanta buyers.`,
      `Objective feature-by-feature breakdown built for Georgia residential real estate due diligence.`,
      `Review staffing, diagnostic equipment, turnaround, and protection terms side by side.`
    ]),
    col1: pickSlot(seed, 'c_c1', ['Comparison Criterion', 'Evaluation Factor', 'Inspection Feature', 'Buyer Check']),
    col2: pickSlot(seed, 'c_c2', ['Foresight Two-Inspector Model', 'Foresight Home Inspections', 'Foresight Approach', 'Foresight (CMI-Led)']),
    col3: pickSlot(seed, 'c_c3', ['Alternative / Typical Option', 'Competing Model', 'Typical Alternative', 'Other Option']),
    benefitsHeading: pickSlot(seed, 'c_bh', [
      `Financial & Safety Takeaways From ${cleanTitle}`,
      `How ${cleanTitle} Protects Your Budget & Closing`,
      `Key Buyer Implications of ${cleanTitle}`,
      `Practical Value Behind ${cleanTitle}`
    ]),
    faqHeading: pickSlot(seed, 'c_fh', [
      `${cleanTitle}: Common Buyer Questions`,
      `Frequently Asked Questions on ${cleanTitle}`,
      `Direct Answers About ${cleanTitle}`,
      `Georgia Buyer FAQ — ${cleanTitle}`
    ]),
    relatedHeading: pickSlot(seed, 'c_rh', [
      `More Metro Atlanta Inspection Comparisons`,
      `Related Decision Guides for Georgia Homebuyers`,
      `Compare Other Inspection Models & Credentials`,
      `Explore Additional Side-by-Side Inspection Guides`
    ]),
    ctaHeading: pickSlot(seed, 'c_ctah', [
      `Schedule Two Certified Inspectors for Your Georgia Closing`,
      `Book Your Two-Inspector Evaluation Across Metro Atlanta`,
      `Lock In Transparent Two-Inspector Coverage Online`,
      `Reserve Your Foresight Home Inspection Slot`
    ]),
    ctaBody: pickSlot(seed, 'c_ctab', [
      `Single-family homes and townhomes start From $345 (condos From $295, Pre-Drywall From $275) with calibrated thermal scans, 4K aerial roof views, and $35,000 combined zero-deductible protection.`,
      `Two certified inspectors overseen by Christopher Boykin (CMI #MICB-1082) deliver photo-backed reports within 24 hours across 20 Metro Atlanta counties.`,
      `Book online in minutes or call (678) 480-2110 for specialty radon, sewer camera, WDO termite, mold, or pool quotes.`
    ])
  };

  const rows = item.comparisonTable || [];
  const scenarioPoints = rows.slice(0, 4).map((r, idx) => pickSlot(seed, `c_sc_${idx}`, [
    `${r.feature}: Foresight delivers ${r.foresight}. Typical alternatives offer ${r.competitors}.`,
    `On ${r.feature.toLowerCase()}, Foresight provides ${r.foresight}. Compare that directly against ${r.competitors}.`,
    `${r.feature} comparison: Foresight gives ${r.foresight}. Competing options typically provide ${r.competitors}.`
  ]));
  const scenarioBreakdown = {
    heading: pickSlot(seed, 'c_sbh', [
      `Georgia Transaction Walkthrough: ${cleanTitle}`,
      `Real-World Closing Scenarios Behind ${cleanTitle}`,
      `How ${cleanTitle} Affects Repair Credits & Risk`,
      `Practical Due-Diligence Scenarios for ${cleanTitle}`
    ]),
    points: scenarioPoints,
    summary: pickSlot(seed, 'c_sbs', [
      `Across ${ff.studyN} archived Metro Atlanta inspections, plumbing (91.9%), exterior drainage (88.9%), electrical (82.9%), HVAC (73.4%), and roofing (70.9%) led flagged categories. Reviewing ${cleanTitle} through those rates grounds your choice in Georgia field outcomes.`,
      `In our ${ff.studyN}-home archive, 93.3% logged five or more summary findings and ${ff.resaleSafetyPct}% of resale homes had safety flags. ${cleanTitle} shapes how thoroughly hazards get documented before Georgia due diligence expires.`,
      `Georgia does not license home inspectors. Comparing ${cleanTitle} against real field counts (${ff.resaleMean} mean items on resale, ${ff.newBuildMean} on new builds) separates real diagnostics from generic checklists.`
    ])
  };

  const buyerChecklist = {
    heading: pickSlot(seed, 'c_bch', [
      `Verification Questions for ${cleanTitle}`,
      `Buyer Screening Points on ${cleanTitle}`,
      `Confirming Facts Behind ${cleanTitle}`,
      `Pre-Booking Checklist: ${cleanTitle}`
    ]),
    items: [
      pickSlot(seed, 'c_bci1', [
        `Verify lead credential IDs before hiring under ${cleanTitle} (Foresight publishes CMI #MICB-1082 and InterNACHI #NACHI18051119).`,
        `Request active board certification numbers relevant to ${cleanTitle}, since Georgia does not issue state home-inspector licenses.`,
        `Look up inspector credentials online ahead of your ${cleanTitle} decision (for Foresight, Christopher Boykin holds #MICB-1082).`
      ]),
      pickSlot(seed, 'c_bci2', [
        `Check written staffing commitments for ${f0.toLowerCase()} in ${cleanTitle} so your walkthrough does not hinge on one rushed solo inspector.`,
        `Confirm in writing how ${f0.toLowerCase()} is delivered on site during tight Georgia due-diligence windows under ${cleanTitle}.`,
        `Compare actual on-site execution of ${f0.toLowerCase()} across ${cleanTitle} rather than headline marketing promises.`
      ]),
      pickSlot(seed, 'c_bci3', [
        `Verify whether ${f1.toLowerCase()} adds surprise surcharges or ships inside the base rate when comparing ${cleanTitle}.`,
        `Ask for a written fee total covering ${f1.toLowerCase()} so ${cleanTitle} pricing stays apples-to-apples.`,
        `Confirm equipment scope around ${f1.toLowerCase()} upfront when weighing ${cleanTitle} options.`
      ]),
      pickSlot(seed, 'c_bci4', [
        `Review a real Georgia sample report and written ${f2.toLowerCase()} terms ($0 deductible vs caps) before locking in ${cleanTitle}.`,
        `Inspect actual report formatting and ${f2.toLowerCase()} exclusions side by side for ${cleanTitle}.`,
        `Confirm turnaround speed and written ${f2.toLowerCase()} fine print prior to scheduling under ${cleanTitle}.`
      ])
    ]
  };

  const allComps = readJson('data/comparisons-pseo.json', []);
  const cmpIdx = Math.max(0, allComps.findIndex((c) => c.slug === item.slug));
  const peerComps = [];
  for (let step = 1; step < allComps.length && peerComps.length < 4; step++) {
    const cand = allComps[(cmpIdx + step * 2) % allComps.length];
    if (cand && cand.slug !== item.slug && !peerComps.some((x) => x.slug === cand.slug)) {
      peerComps.push(cand);
    }
  }
  const deepComparisonBrief = {
    heading: pickSlot(seed, 'c_dcb_h', [
      `Factor-by-Factor Summary for ${cleanTitle}`,
      `Decision Notes & Buyer Fit: ${cleanTitle}`,
      `Criteria Walkthrough on ${cleanTitle}`,
      `Closing-Day Impact of ${cleanTitle}`
    ]),
    rowTakeaways: (item.comparisonTable || []).map((r, idx) => pickSlot(seed, `c_rt_${idx}`, [
      `${r.feature}: Foresight provides ${r.foresight}. Alternatives deliver ${r.competitors}.`,
      `Under ${r.feature}, Foresight delivers ${r.foresight}. Compare that with ${r.competitors}.`,
      `Reviewing ${r.feature}: Foresight includes ${r.foresight}. Other options show ${r.competitors}.`
    ])),
    benefitTakeaways: (item.benefits || []).map((b, idx) => {
      const [bt, bd] = String(b).split(': ');
      return pickSlot(seed, `c_bt_${idx}`, [
        `${bt}. ${bd || b}`,
        `Key factor (${bt}). ${bd || b}`,
        `Why ${bt.toLowerCase()} matters. ${bd || b}`
      ]);
    }),
    peerCompLines: [
      pickSlot(seed, 'c_pc1', [
        `Across ${cleanTitle} (${item.badge}), review how ${item.headline.toLowerCase()} shapes Georgia closings. Archived resale visits averaged ${ff.resaleMean} findings and new builds averaged ${ff.newBuildMean}.`,
        `Viewing ${cleanTitle} through ${ff.studyN} archived Metro Atlanta inspections clarifies why ${item.headline.toLowerCase()} matters during Georgia due diligence.`
      ]),
      pickSlot(seed, 'c_pc2', [
        `Buyers researching ${cleanTitle} often read ${peerComps[0]?.title || 'two-inspector comparisons'} next to cross-check staffing and warranty terms.`,
        `For broader Metro Atlanta context alongside ${cleanTitle}, compare ${peerComps[0]?.title || 'credential guides'} (${peerComps[0]?.badge || 'guide'}) and ${peerComps[1]?.title || 'thermal imaging comparisons'}.`
      ])
    ]
  };

  return {
    aioCitableBlock,
    aeoDirectAnswer: aioCitableBlock,
    fieldVerificationCard,
    decisionGuide,
    scenarioBreakdown,
    buyerChecklist,
    deepComparisonBrief,
    uiCopy
  };
}

// ---------------------------------------------------------------------------
// Realistic <main> prose simulators (mirror exact page.js content excluding
// shared components, which test suites append directly)
// ---------------------------------------------------------------------------
export function simulateServiceCityMainText(serviceData, cityData) {
  const citySlug = toSlug(cityData['City Name']);
  const syn = buildServiceCitySynthesis(serviceData.slug, citySlug);
  if (!syn) return '';
  const p = syn.profile;
  const u = syn.uiCopy;
  const parts = [
    `${serviceData.icon || ''} ${serviceData.badge} ${cityData['City Name']}, GA ${serviceData.name} ${u.h1Suffix}`,
    syn.headlineSummary,
    u.aeoHeading,
    syn.aioCitableBlock,
    u.aeoSubnote,
    syn.paragraphs[0].heading,
    syn.paragraphs[0].body,
    `${u.standardsLabel} ${u.standardsLine}`,
    `${u.equipmentLabel} ${u.equipmentLine}`,
    `${serviceData.name} ${cityData['City Name']} ${serviceData.price} ${u.cardSub}`,
    ...u.cardBullets,
    syn.localWalkthrough.heading,
    ...syn.localWalkthrough.paragraphs,
    ...syn.localWalkthrough.checkpoints,
    syn.localWalkthrough.deliverable,
    syn.fieldFindingsSection.heading,
    ...syn.fieldFindingsSection.paragraphs,
    syn.neighborComparisonBrief.heading,
    syn.neighborComparisonBrief.concessionLine,
    ...syn.neighborComparisonBrief.neighborSentences,
    ...syn.neighborComparisonBrief.eraReplacementLines,
    ...syn.neighborComparisonBrief.tradeLines,
    u.censusTitle,
    u.eraCols.join(' '),
    ...p.eraRows.map((r) => `${r.label} ${fmtNum(r.count)} ${r.sharePct}%`),
    syn.sourceCitation,
    ...syn.paragraphs.slice(1).map((pa) => `${pa.heading} ${pa.body}`),
    u.riskMatrixTitle,
    u.riskCols.join(' '),
    ...syn.defectRiskMatrix.map((r) => `${r.system} ${r.riskLevel} ${r.localTrigger} ${r.inspectionCheck} ${r.repairCreditRange}`),
    u.creditHeading,
    ...syn.repairCreditScenarios.map((sc) => `${sc.codeRef} ${sc.label} ${sc.rangeText} ${sc.negotiationNote}`),
    syn.fieldTelemetryNote || '',
    u.faqHeading,
    ...syn.faqs.map((f) => `${f.q} ${f.a}`),
    u.relatedHeading,
    u.nearbyHeading
  ];
  return parts.join(' ');
}

export function simulateCityGuideMainText(cityData) {
  const citySlug = toSlug(cityData['City Name']);
  const p = buildCityHousingProfile(citySlug);
  if (!p) return '';
  const faqs = buildCityGuideFaqs(citySlug);
  const u = p.uiCopy;
  const parts = [
    `${p.city}, ${p.county} County ZIP ${p.zip}`,
    `${p.city}, GA Local Housing Risks & Inspection Services ${u.heroH1Sub}`,
    cityData.Intro || '',
    u.aeoHeading,
    p.aioCitableBlock,
    u.calloutText,
    u.censusTableTitle,
    `${u.eraCol1} ${u.eraCol2} ${u.eraCol3}`,
    ...p.eraRows.map((r) => `${r.label} ${fmtNum(r.count)} units ${r.sharePct}%`),
    p.sourceCitation,
    ...p.localFieldSections.map((s) => `${s.heading} ${s.body}`),
    p.neighborComparisonBrief.heading,
    p.neighborComparisonBrief.concessionLine,
    ...p.neighborComparisonBrief.neighborSentences,
    ...p.neighborComparisonBrief.eraReplacementLines,
    ...p.neighborComparisonBrief.tradeLines,
    ...p.repairScenarios.map((sc) => `${sc.label} ${sc.rangeText} ${sc.negotiationNote}`),
    cityData['Seasonal Tip'] || '',
    u.risksHeading,
    u.risksSub,
    cityData['Local Risks HTML'] || '',
    u.servicesHeading,
    u.servicesSub,
    cityData['Services HTML'] || '',
    ...p.cityServiceScopes.map((sc) => `${sc.title} ${sc.body}`),
    u.whyHeading,
    cityData['Benefits HTML'] || '',
    p.cityBenefitsBrief,
    ...faqs.map((f) => `${f.q} ${f.a}`),
    u.ctaHeading,
    u.ctaBody
  ];
  return parts.join(' ');
}

export function simulateCountyGuideMainText(county) {
  const syn = buildCountyGuideSynthesis(county.slug);
  if (!syn) return '';
  const u = syn.uiCopy;
  const parts = [
    `${county.name} Regional Coverage County Seat ${county.seat}`,
    `${county.name}, GA Home Inspections & Certified Property Inspectors`,
    county.intro,
    u.aeoHeading,
    syn.aioCitableBlock,
    u.overviewHeading,
    ...syn.summaryParagraphs,
    syn.citySpreadBrief.heading,
    ...syn.citySpreadBrief.paragraphs,
    syn.marketBenchmarkBrief.heading,
    syn.marketBenchmarkBrief.concessionLine,
    ...syn.marketBenchmarkBrief.peerCountyLines,
    ...syn.marketBenchmarkBrief.citySnapshots,
    ...syn.marketBenchmarkBrief.eraLines,
    ...syn.marketBenchmarkBrief.tradeLines,
    ...syn.marketBenchmarkBrief.top5CategoryLines,
    u.eraTitle,
    u.eraCols.join(' '),
    ...syn.eraRows.map((r) => `${r.label} ${fmtNum(r.count)} units ${r.sharePct}%`),
    syn.sourceCitation,
    u.risksHeading,
    ...(county.keyRisks || []),
    u.cityTableTitle,
    ...syn.cityComparisonRows.map((c) => `${c.city} ${c.zip} ${c.medianYearBuilt} ${fmtMoney(c.medianHomeValue)} ${fmtPct(c.pctBuiltBefore1980)}`),
    syn.municipalVsUnincorporatedGuide.heading,
    syn.municipalVsUnincorporatedGuide.body,
    ...syn.municipalVsUnincorporatedGuide.keyPoints,
    u.faqHeading,
    ...syn.faqs.map((f) => `${f.q} ${f.a}`),
    u.ctaHeading,
    u.ctaBody
  ];
  return parts.join(' ');
}

export function simulateNeighborhoodMainText(hood) {
  const p = buildCityHousingProfile(toSlug(hood.city));
  const syn = buildNeighborhoodSynthesis(hood, p);
  const u = syn.uiCopy;
  const parts = [
    `${hood.type} Era ${hood.era}`,
    `Home & Condo Inspections in ${hood.name}`,
    u.heroSub,
    u.overviewH2,
    syn.aioCitableBlock,
    hood.intro,
    syn.localFieldBrief.heading,
    ...syn.localFieldBrief.paragraphs,
    syn.peerComparisonBrief.heading,
    syn.peerComparisonBrief.concessionLine,
    ...syn.peerComparisonBrief.defectWalkLines,
    ...syn.peerComparisonBrief.faqAngleLines,
    ...syn.peerComparisonBrief.peerLines,
    ...syn.localFieldBrief.tradeCards.map((tc) => `${tc.label} ${tc.rangeText} ${tc.localNote}`),
    u.defectsHeading,
    u.defectsSub,
    ...(hood.keyDefects || []).map((d) => `${d.title} ${d.description}`),
    u.addonsHeading,
    ...(hood.recommendedServices || []).map((srv) => `${srv} ${u.svcBlurbs[srv] || ''}`),
    u.faqHeading,
    ...(hood.faqs || []).map((f) => `${f.question} ${f.answer}`),
    u.adjacentHeading,
    u.ctaHeading,
    u.ctaBody
  ];
  return parts.join(' ');
}

export function simulateComparisonMainText(item) {
  const syn = buildComparisonSynthesis(item);
  const u = syn.uiCopy;
  const fv = syn.fieldVerificationCard;
  const dg = syn.decisionGuide;
  const parts = [
    `${item.badge} ${item.title} ${item.headline} ${item.summary}`,
    item.questionHeading || '',
    syn.aioCitableBlock,
    u.disclosure,
    fv.badge,
    fv.heading,
    fv.body,
    fv.calloutTitle,
    fv.calloutBody,
    u.matrixHeading,
    u.matrixSub,
    `${u.col1} ${u.col2} ${u.col3}`,
    ...(item.comparisonTable || []).map((r) => `${r.feature} ${r.foresight} ${r.competitors}`),
    dg.heading,
    ...dg.paragraphs,
    syn.scenarioBreakdown.heading,
    ...syn.scenarioBreakdown.points,
    syn.scenarioBreakdown.summary,
    syn.buyerChecklist.heading,
    ...syn.buyerChecklist.items,
    syn.deepComparisonBrief.heading,
    ...syn.deepComparisonBrief.rowTakeaways,
    ...syn.deepComparisonBrief.benefitTakeaways,
    ...syn.deepComparisonBrief.peerCompLines,
    u.benefitsHeading,
    ...(item.benefits || []),
    u.faqHeading,
    ...(item.faqs || []).map((f) => `${f.q} ${f.a}`),
    u.relatedHeading,
    u.ctaHeading,
    u.ctaBody
  ];
  return parts.join(' ');
}
