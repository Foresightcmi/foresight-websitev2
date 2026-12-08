const CITY_TO_COUNTY = {
  atlanta: 'fulton', alpharetta: 'fulton', roswell: 'fulton', 'sandy springs': 'fulton',
  'johns creek': 'fulton', milton: 'fulton', fairburn: 'fulton', 'college park': 'fulton',
  'east point': 'fulton', 'union city': 'fulton', palmetto: 'fulton', hapeville: 'fulton',
  decatur: 'dekalb', brookhaven: 'dekalb', dunwoody: 'dekalb', chamblee: 'dekalb',
  doraville: 'dekalb', tucker: 'dekalb', lithonia: 'dekalb', 'stone mountain': 'dekalb',
  stonecrest: 'dekalb', clarkston: 'dekalb', 'avondale estates': 'dekalb', ellenwood: 'dekalb',
  lawrenceville: 'gwinnett', duluth: 'gwinnett', suwanee: 'gwinnett', buford: 'gwinnett',
  norcross: 'gwinnett', 'peachtree corners': 'gwinnett', snellville: 'gwinnett', grayson: 'gwinnett',
  lilburn: 'gwinnett', dacula: 'gwinnett', 'sugar hill': 'gwinnett',
  marietta: 'cobb', smyrna: 'cobb', kennesaw: 'cobb', acworth: 'cobb',
  mableton: 'cobb', austell: 'cobb', 'powder springs': 'cobb', vinings: 'cobb',
  woodstock: 'cherokee', canton: 'cherokee', 'holly springs': 'cherokee', ballground: 'cherokee',
  cumming: 'forsyth',
  mcdonough: 'henry', stockbridge: 'henry', hampton: 'henry', 'locust grove': 'henry',
  jonesboro: 'clayton', 'forest park': 'clayton', morrow: 'clayton', riverdale: 'clayton', rex: 'clayton',
  douglasville: 'douglas', 'lithia springs': 'douglas',
  'peachtree city': 'fayette', fayetteville: 'fayette', tyrone: 'fayette',
  newnan: 'coweta', senoia: 'coweta', sharpsburg: 'coweta',
  dallas: 'paulding', hiram: 'paulding',
  conyers: 'rockdale',
  gainesville: 'hall', 'flowery branch': 'hall', oakwood: 'hall', braselton: 'hall',
  cartersville: 'bartow', emerson: 'bartow', adairsville: 'bartow',
  carrollton: 'carroll', 'villa rica': 'carroll',
  covington: 'newton', oxford: 'newton',
  monroe: 'walton', loganville: 'walton', 'social circle': 'walton',
  winder: 'barrow', auburn: 'barrow', hoschton: 'barrow',
  griffin: 'spalding'
};

const ZIP_TO_COUNTY = {
  '30004': 'fulton', '30005': 'fulton', '30009': 'fulton', '30022': 'fulton', '30075': 'fulton', '30076': 'fulton', '30328': 'fulton',
  '30030': 'dekalb', '30032': 'dekalb', '30033': 'dekalb', '30034': 'dekalb', '30038': 'dekalb', '30058': 'dekalb', '30083': 'dekalb', '30084': 'dekalb', '30087': 'dekalb', '30319': 'dekalb', '30338': 'dekalb', '30341': 'dekalb',
  '30017': 'gwinnett', '30024': 'gwinnett', '30043': 'gwinnett', '30044': 'gwinnett', '30045': 'gwinnett', '30047': 'gwinnett', '30071': 'gwinnett', '30078': 'gwinnett', '30092': 'gwinnett', '30096': 'gwinnett', '30097': 'gwinnett', '30518': 'gwinnett', '30519': 'gwinnett',
  '30060': 'cobb', '30062': 'cobb', '30064': 'cobb', '30066': 'cobb', '30067': 'cobb', '30068': 'cobb', '30080': 'cobb', '30082': 'cobb', '30101': 'cobb', '30126': 'cobb', '30144': 'cobb', '30152': 'cobb',
  '30114': 'cherokee', '30115': 'cherokee', '30188': 'cherokee', '30189': 'cherokee',
  '30028': 'forsyth', '30040': 'forsyth', '30041': 'forsyth',
  '30228': 'henry', '30248': 'henry', '30252': 'henry', '30253': 'henry', '30281': 'henry'
};

export function parseMetroAtlantaListingInput(rawInput = '') {
  const raw = String(rawInput || '').trim();
  if (!raw) return { address: '', city: '', zip: '', county: null, isDeKalb: false };

  let normalized = raw;
  try {
    if (/^https?:\/\//i.test(raw)) {
      const u = new URL(raw);
      const pathParts = decodeURIComponent(u.pathname).split('/').filter(Boolean);
      const zillowIdx = pathParts.findIndex((p) => p.toLowerCase() === 'homedetails');
      const redfinGaIdx = pathParts.findIndex((p) => p.toUpperCase() === 'GA');
      if (zillowIdx >= 0 && pathParts[zillowIdx + 1]) {
        normalized = pathParts[zillowIdx + 1].replace(/-/g, ' ');
      } else if (redfinGaIdx >= 0 && pathParts[redfinGaIdx + 1] && pathParts[redfinGaIdx + 2]) {
        const rfCity = pathParts[redfinGaIdx + 1].replace(/-/g, ' ');
        const rfStreet = pathParts[redfinGaIdx + 2].replace(/-/g, ' ');
        normalized = `${rfStreet}, ${rfCity}, GA`;
      } else {
        const slug = pathParts.find((p) => /\d+/.test(p) && /[a-z]/i.test(p) && !/zpid$/i.test(p)) || '';
        normalized = slug.replace(/[_-]+/g, ' ');
      }
    }
  } catch {}

  const zipMatch = normalized.match(/\b(30\d{3}|31\d{3})\b/);
  const zip = zipMatch ? zipMatch[1] : '';
  const lower = normalized.toLowerCase();

  let matchedCity = '';
  let county = zip && ZIP_TO_COUNTY[zip] ? ZIP_TO_COUNTY[zip] : null;
  const sortedCities = Object.keys(CITY_TO_COUNTY).sort((a, b) => b.length - a.length);
  for (const c of sortedCities) {
    const re = new RegExp(`\\b${c.replace(/\s+/g, '\\s+')}\\b`, 'i');
    if (re.test(lower)) {
      matchedCity = c.replace(/\b\w/g, (ch) => ch.toUpperCase());
      if (!county) county = CITY_TO_COUNTY[c];
      break;
    }
  }

  const cleanAddress = normalized.replace(/\s+/g, ' ').replace(/\bga\b/i, 'GA').trim();
  const isDeKalb = county === 'dekalb';
  return { address: cleanAddress, city: matchedCity, zip, county, isDeKalb };
}
