/**
 * Lithonia HQ (1816 S Deshon Rd, Lithonia, GA 30058) 50-mile radius & lead scoring.
 * Coordinates reused from email-campaign-engine/filter_50mi_radius.py plus county centroids.
 */

export const LITHONIA_ORIGIN = { lat: 33.7258, lng: -84.0955 };
export const MAX_RADIUS_MILES = 50;

export function haversineMiles(lat1, lon1, lat2, lon2) {
  const R = 3958.8; // Earth radius in miles
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

const STREET_SUFFIX_RX =
  /\b(?:st|street|dr|drive|rd|road|ln|lane|ct|court|cir|circle|way|pl|place|pkwy|parkway|blvd|boulevard|trl|trail|ave|avenue|ter|terrace)\b(?=\s*(?:n|s|e|w|ne|nw|se|sw)?\s*$)/;

/**
 * Normalizes a street address to lowercase "<street_num> <street_name>" for cross-file joins.
 * Strips city/state/zip, unit designators, punctuation, and common trailing street suffixes.
 */
export function normalizeStreetKey(address) {
  if (!address) return '';
  let s = String(address).split(',')[0].toLowerCase();
  s = s.replace(/\s+#.*$/, '').replace(/\s+\b(?:apt|unit|ste|suite|bldg|lot)\b.*$/, '');
  s = s.replace(/\s+\bga\b\s*\d{0,5}(?:-\d{4})?\s*$/, '');
  s = s.replace(/\s+\b\d{5}(?:-\d{4})?\s*$/, '');
  s = s.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  const tokens = s.split(' ');
  if (tokens.length >= 3) {
    s = s.replace(STREET_SUFFIX_RX, '').replace(/\s+/g, ' ').trim();
  }
  return s;
}

// Lowercase keys mapped to [lat, lng]. Reused from email-campaign-engine/filter_50mi_radius.py.
const CITY_COORDS = {
  // Core Metro Atlanta
  lithonia: [33.7123, -84.1052],
  stonecrest: [33.6968, -84.1502],
  'stone mountain': [33.8082, -84.1702],
  conyers: [33.6676, -84.0177],
  covington: [33.5968, -83.8602],
  decatur: [33.7748, -84.2963],
  'avondale estates': [33.7715, -84.2838],
  clarkston: [33.8098, -84.2405],
  tucker: [33.8545, -84.2171],
  snellville: [33.8573, -84.0199],
  loganville: [33.8390, -83.9007],
  lilburn: [33.8901, -84.1430],
  grayson: [33.8943, -83.9560],
  lawrenceville: [33.9562, -83.9880],
  duluth: [34.0029, -84.1446],
  norcross: [33.9412, -84.2135],
  'peachtree corners': [33.9698, -84.2216],
  suwanee: [34.0526, -84.0713],
  buford: [34.1207, -84.0044],
  'sugar hill': [34.1068, -84.0335],
  dacula: [34.0029, -83.8977],
  braselton: [34.1098, -83.7627],
  brasleton: [34.1098, -83.7627],
  hoschton: [34.0968, -83.7610],
  'flowery branch': [34.1851, -83.9252],
  oakwood: [34.2301, -83.8824],
  auburn: [34.0148, -83.8318],
  winder: [33.9926, -83.7202],
  bethlehem: [33.9351, -83.7088],
  statham: [33.9668, -83.5957],
  monroe: [33.7929, -83.7132],
  'social circle': [33.6557, -83.7185],
  rutledge: [33.6268, -83.6135],
  madison: [33.5957, -83.4679],
  monticello: [33.3046, -83.6827],
  jackson: [33.2946, -83.9660],
  stockbridge: [33.5443, -84.2338],
  mcdonough: [33.4473, -84.1469],
  hampton: [33.3829, -84.2849],
  'locust grove': [33.3462, -84.1124],
  jenkinsburg: [33.3254, -84.0321],
  jonesboro: [33.5215, -84.3538],
  'forest park': [33.6212, -84.3691],
  morrow: [33.5843, -84.3396],
  riverdale: [33.5726, -84.4133],
  lovejoy: [33.4457, -84.3160],
  rex: [33.5929, -84.2494],
  ellenwood: [33.6115, -84.2885],
  fayetteville: [33.4487, -84.4549],
  'peachtree city': [33.3968, -84.5958],
  tyrone: [33.4734, -84.5988],
  brooks: [33.2918, -84.4608],
  senoia: [33.3007, -84.5544],
  sharpsburg: [33.3382, -84.6510],
  newnan: [33.3807, -84.7997],
  griffin: [33.2468, -84.2641],
  fairburn: [33.5671, -84.5810],
  palmetto: [33.5187, -84.6713],
  'union city': [33.5779, -84.5427],
  'college park': [33.6534, -84.4494],
  'east point': [33.6795, -84.4394],
  hapeville: [33.6601, -84.4102],
  atlanta: [33.7490, -84.3880],
  midtown: [33.7850, -84.3840],
  downtown: [33.7550, -84.3900],
  buckhead: [33.8400, -84.3790],
  brookhaven: [33.8584, -84.3402],
  chamblee: [33.8920, -84.2988],
  doraville: [33.9048, -84.2824],
  dunwoody: [33.9462, -84.3346],
  'sandy springs': [33.9243, -84.3785],
  roswell: [34.0234, -84.3616],
  alpharetta: [34.0754, -84.2941],
  milton: [34.1321, -84.3005],
  'johns creek': [34.0289, -84.1986],
  cumming: [34.2073, -84.1402],
  smyrna: [33.8839, -84.5144],
  vinings: [33.8654, -84.4649],
  marietta: [33.9526, -84.5499],
  'east cobb': [33.9800, -84.4500],
  'west cobb': [33.9500, -84.6200],
  kennesaw: [34.0234, -84.6155],
  kennesasw: [34.0234, -84.6155],
  acworth: [34.0660, -84.6769],
  woodstock: [34.1015, -84.5194],
  canton: [34.2368, -84.4908],
  'holly springs': [34.1745, -84.5027],
  'ball ground': [34.3384, -84.3777],
  waleska: [34.3184, -84.5538],
  dallas: [33.9237, -84.8408],
  hiram: [33.8748, -84.7622],
  douglasville: [33.7515, -84.7477],
  'lithia springs': [33.7951, -84.6622],
  austell: [33.8126, -84.6344],
  'powder springs': [33.8595, -84.6838],
  mableton: [33.8184, -84.5824],
  cascade: [33.7226, -84.4974],
  perimeter: [33.9243, -84.3485],
  northlake: [33.8490, -84.2540],
  'north fulton': [34.0754, -84.2941],
  cartersville: [34.1651, -84.7999],
  emerson: [34.1276, -84.7555],
  athens: [33.9519, -83.3576],
  gainesville: [34.2979, -83.8241],
  jefferson: [34.1182, -83.5724],
  commerce: [34.2037, -83.4568],
  bogart: [33.9501, -83.5332],
  watkinsville: [33.8637, -83.4090],
  winterville: [33.9668, -83.2804],
  'villa rica': [33.7321, -84.9191],
  carrollton: [33.5801, -85.0766],
  temple: [33.7373, -85.0322],
  bremen: [33.7212, -85.1455],

  // Outside 50 miles (Far GA / Out of State)
  rabun: [34.8781, -83.4010],
  hinesville: [31.8469, -81.5959],
  'st. simons island': [31.1613, -81.3887],
  'st simons island': [31.1613, -81.3887],
  'saint simons island': [31.1613, -81.3887],
  'sea island': [31.1852, -81.3484],
  'jekyll island': [31.0669, -81.4245],
  'fernandina beach': [30.6697, -81.4626],
  dothan: [31.2232, -85.3905],
  tallahassee: [30.4383, -84.2807],
  'st. marys': [30.7302, -81.5465],
  'saint marys': [30.7302, -81.5465],
  'orange park': [30.1661, -81.7065],
  trenton: [34.8723, -85.5091],
  'phenix city': [32.4709, -85.0007],
  murphy: [35.0876, -84.0346],
  waynesboro: [33.0901, -82.0157],
  'lake park': [30.6841, -83.1896],
  demorest: [34.5651, -83.5457],
  thomson: [33.4707, -82.5046],
  roanoke: [33.1518, -85.3705],
  seneca: [34.6857, -82.9554],
  knoxville: [35.9606, -83.9207],
  columbia: [34.0007, -81.0348],
  highlands: [35.0526, -83.1968],
  greenwood: [34.1954, -82.1618],
  'lake mary': [28.7589, -81.3178],
  crawford: [33.8829, -83.1571],
  hull: [34.0154, -83.2946],
  zebulon: [33.1001, -84.3416],
  ellijay: [34.6943, -84.4827],
  'blue ridge': [34.8640, -84.3241],
  blairsville: [34.8762, -83.9582],
  hiawassee: [34.9515, -83.7563],
  'young harris': [34.9334, -83.8471],
  clarkesville: [34.6126, -83.5249],
  cornelia: [34.5115, -83.5271],
  cleveland: [34.5970, -83.7632],
  helen: [34.7015, -83.7316],
  dahlonega: [34.5326, -83.9849],
  dawsonville: [34.4209, -84.1196],
  jasper: [34.4684, -84.4344],
  'big canoe': [34.4600, -84.3200],
  macon: [32.8407, -83.6324],
  'warner robins': [32.6130, -83.6242],
  centerville: [32.6326, -83.6846],
  perry: [32.4582, -83.7316],
  byron: [32.6518, -83.7571],
  'fort valley': [32.5538, -83.8874],
  bonaire: [32.5440, -83.5971],
  columbus: [32.4610, -84.9880],
  fortson: [32.6285, -84.9960],
  midland: [32.5710, -84.8327],
  cataula: [32.6468, -84.8785],
  hamilton: [32.7585, -84.8749],
  'pine mountain': [32.8643, -84.8541],
  'west point': [32.8779, -85.1827],
  lagrange: [33.0393, -85.0313],
  'la grange': [33.0393, -85.0313],
  augusta: [33.4735, -82.0105],
  evans: [33.5337, -82.1307],
  martinez: [33.5176, -82.0768],
  grovetown: [33.4485, -82.1990],
  hephzibah: [33.3040, -82.0915],
  appling: [33.5462, -82.3168],
  harlem: [33.4146, -82.3129],
  'north augusta': [33.5018, -81.9651],
  aiken: [33.5604, -81.7196],
  savannah: [32.0809, -81.0912],
  pooler: [32.1158, -81.2484],
  'richmond hill': [31.9383, -81.3034],
  'tybee island': [32.0002, -80.8457],
  rincon: [32.2963, -81.2354],
  guyton: [32.3369, -81.3934],
  springfield: [32.3738, -81.3109],
  statesboro: [32.4488, -81.7832],
  brunswick: [31.1499, -81.4915],
  kingsland: [30.8000, -81.6898],
  albany: [31.5785, -84.1557],
  leesburg: [31.7327, -84.1707],
  americus: [32.0724, -84.2327],
  dawson: [31.7738, -84.5471],
  sylvester: [31.5307, -83.8368],
  tifton: [31.4505, -83.5085],
  moultrie: [31.1799, -83.7891],
  thomasville: [30.8366, -83.9788],
  valdosta: [30.8327, -83.2785],
  bainbridge: [30.9038, -84.5755],
  cairo: [30.8777, -84.2071],
  waycross: [31.2136, -82.3540],
  blackshear: [31.3005, -82.2415],
  jesup: [31.6074, -81.8854],
  baxley: [31.7766, -82.3488],
  alma: [31.5413, -82.4646],
  vidalia: [32.2177, -82.4135],
  lyons: [32.2038, -82.3243],
  dublin: [32.5404, -82.9038],
  eastman: [32.1974, -83.1777],
  hawkinsville: [32.2838, -83.4707],
  cochran: [32.3879, -83.3543],
  cordele: [31.9685, -83.7824],
  rome: [34.2570, -85.1647],
  calhoun: [34.5026, -84.9511],
  dalton: [34.7698, -84.9702],
  chatsworth: [34.7659, -84.7702],
  ringgold: [34.9159, -85.1091],
  'fort oglethorpe': [34.9470, -85.2416],
  rossville: [34.9815, -85.2891],
  chattanooga: [35.0456, -85.3097],
  chickamauga: [34.8731, -85.2908],
  lafayette: [34.7042, -85.2819],
  summerville: [34.4795, -85.3486],
  cedartown: [34.0540, -85.2552],
  rockmart: [34.0037, -85.0508],
  adairsville: [34.3687, -84.9341],
  toccoa: [34.5773, -83.3324],
  hartwell: [34.3529, -82.9321],
  elberton: [34.1107, -82.8682],
  royston: [34.2868, -83.1093],
  lavonia: [34.4362, -83.1082],
  carnesville: [34.3723, -83.2324],
  franklin: [33.2798, -85.0977],
  manchester: [32.8596, -84.6194],
  'warm springs': [32.8904, -84.6808],
  thomaston: [32.8904, -84.3263],
  barnesville: [33.0543, -84.1558],
  milledgeville: [33.0801, -83.2321],
  eatonton: [33.3268, -83.3885],
  greensboro: [33.5757, -83.1824],
  'lake oconee': [33.5000, -83.2500],
  birmingham: [33.5186, -86.8104],
  anniston: [33.6598, -85.8316],
  charleston: [32.7765, -79.9311],
  anderson: [34.5034, -82.6501],
  greenville: [34.8526, -82.3940]
};

// Separate county centroid map so e.g. "Clayton County" never collides with mountain city Clayton, GA.
const COUNTY_CENTROIDS = {
  dekalb: [33.7715, -84.2264],
  rockdale: [33.6542, -84.0265],
  newton: [33.5550, -83.8501],
  gwinnett: [33.9617, -84.0230],
  henry: [33.4526, -84.1544],
  walton: [33.7819, -83.7335],
  barrow: [33.9936, -83.7124],
  fulton: [33.7902, -84.4670],
  clayton: [33.5419, -84.3577],
  fayette: [33.4139, -84.4945],
  cobb: [33.9412, -84.5763],
  forsyth: [34.2259, -84.1243],
  cherokee: [34.2439, -84.4763],
  douglas: [33.7024, -84.7676],
  coweta: [33.3536, -84.7634],
  hall: [34.3168, -83.8200],
  jackson: [34.1342, -83.5665],
  paulding: [33.9195, -84.8677],
  spalding: [33.2623, -84.2814],
  butts: [33.2874, -83.9565],
  morgan: [33.5916, -83.4926],
  jasper: [33.3145, -83.6869],
  oconee: [33.8351, -83.4368],
  clarke: [33.9519, -83.3576],
  dawson: [34.4426, -84.1705],
  bartow: [34.2368, -84.8404],
  carroll: [33.5829, -85.0793],
  pickens: [34.4651, -84.4648],
  harris: [32.7387, -84.9080],
  rabun: [34.8781, -83.4010]
};

const CITY_KEYS_BY_LEN = Object.keys(CITY_COORDS).sort((a, b) => b.length - a.length);
const COUNTY_KEYS_BY_LEN = Object.keys(COUNTY_CENTROIDS).sort((a, b) => b.length - a.length);

function lookupCityCoords(raw) {
  const clean = String(raw || '').toLowerCase().replace(/[^a-z\s.]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean || clean.includes('county')) return null;
  if (CITY_COORDS[clean]) return CITY_COORDS[clean];
  for (const key of CITY_KEYS_BY_LEN) {
    if (key.length < 4) continue;
    const rx = new RegExp(`\\b${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (rx.test(clean)) return CITY_COORDS[key];
  }
  return null;
}

function lookupCountyCoords(raw) {
  const clean = String(raw || '').toLowerCase();
  if (!clean) return null;
  const direct = clean.replace(/\bcounty\b/g, '').replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (COUNTY_CENTROIDS[direct]) return COUNTY_CENTROIDS[direct];
  for (const key of COUNTY_KEYS_BY_LEN) {
    const rx = new RegExp(`\\b${key}\\b`, 'i');
    if (rx.test(clean)) return COUNTY_CENTROIDS[key];
  }
  return null;
}

function extractCityCandidates(address) {
  const s = String(address || '').trim();
  if (!s) return [];
  const parts = s.split(',').map((p) => p.trim()).filter(Boolean);
  const out = [];
  if (parts.length >= 2) {
    // Try second-to-last (e.g. "..., City, GA 30058") then last (e.g. "..., City GA 30058")
    for (const raw of [parts[parts.length - 2], parts[parts.length - 1]]) {
      const cleaned = raw.replace(/\bga\b.*$/i, '').replace(/\d{5}.*$/, '').trim();
      if (cleaned && !/\bcounty\b/i.test(cleaned) && !/^\d+\s/.test(cleaned)) {
        out.push(cleaned);
      }
    }
  }
  return out;
}

function resolveCoords({ city = '', county = '', address = '' } = {}) {
  if (city) {
    const fromCity = lookupCityCoords(city);
    if (fromCity) return fromCity;
  }
  for (const cand of extractCityCandidates(address)) {
    const fromAddrCity = lookupCityCoords(cand);
    if (fromAddrCity) return fromAddrCity;
  }
  if (county) {
    // Handles strings like "City of Alpharetta (North Fulton)" or "Cobb County (Marietta / Smyrna)"
    const parenStripped = String(county).replace(/^city of\s+/i, '');
    const fromCountyAsCity = lookupCityCoords(parenStripped.split('(')[0].trim());
    if (fromCountyAsCity) return fromCountyAsCity;
    const fromCounty = lookupCountyCoords(county);
    if (fromCounty) return fromCounty;
  }
  if (address) {
    const fromAddrCounty = lookupCountyCoords(address);
    if (fromAddrCounty) return fromAddrCounty;
  }
  return null;
}

/**
 * Scores a lead by distance ring from Lithonia HQ and contactability signals.
 * - Ring 1: <= 20 mi (+40)
 * - Ring 2: 20.01-35 mi (+25)
 * - Ring 3: 35.01-50 mi (+10, +10 bonus if jobValue >= 500000)
 * - Outside 50 mi: inRadius=false, ring=null, priorityScore=0
 * - Unknown distance: distanceMiles=null, ring=null, inRadius=true, contactability bonus only
 * - Contactability bonuses (when inRadius): hasEmail +30, hasPhone +15, hasMailingAddress +10
 */
export function scoreLithoniaRing({
  city = '',
  county = '',
  address = '',
  jobValue = 0,
  hasEmail = false,
  hasPhone = false,
  hasMailingAddress = false
} = {}) {
  const coords = resolveCoords({ city, county, address });
  const contactBonus =
    (hasEmail ? 30 : 0) + (hasPhone ? 15 : 0) + (hasMailingAddress ? 10 : 0);

  if (!coords) {
    return {
      distanceMiles: null,
      ring: null,
      inRadius: true,
      priorityScore: contactBonus
    };
  }

  const dist = Math.round(haversineMiles(LITHONIA_ORIGIN.lat, LITHONIA_ORIGIN.lng, coords[0], coords[1]) * 10) / 10;

  if (dist > MAX_RADIUS_MILES) {
    return {
      distanceMiles: dist,
      ring: null,
      inRadius: false,
      priorityScore: 0
    };
  }

  let ring = 3;
  let base = 10;
  if (dist <= 20) {
    ring = 1;
    base = 40;
  } else if (dist <= 35) {
    ring = 2;
    base = 25;
  } else {
    ring = 3;
    base = 10 + (Number(jobValue) >= 500000 ? 10 : 0);
  }

  return {
    distanceMiles: dist,
    ring,
    inRadius: true,
    priorityScore: base + contactBonus
  };
}
