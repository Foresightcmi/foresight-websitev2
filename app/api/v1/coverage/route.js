import citiesData from '../../../../data/cities.json';
import { API_DISCOVERY_HEADERS, apiJsonResponse, apiProblemResponse, methodNotAllowed } from '../../../../lib/apiProblem.js';

// Multi-ZIP Metro Atlanta postal codes that map to our 87 primary city profiles
// (data/cities.json stores one primary ZIP per city).
const ADDITIONAL_METRO_ATLANTA_ZIPS = {
  // Alpharetta & Milton
  '30004': 'alpharetta',
  '30005': 'alpharetta',
  '30009': 'alpharetta',
  '30023': 'alpharetta',
  // Atlanta (Intown / Buckhead / Midtown / Westside / Southside)
  '30301': 'atlanta', '30305': 'atlanta', '30306': 'atlanta', '30307': 'atlanta',
  '30308': 'atlanta', '30309': 'atlanta', '30310': 'atlanta', '30311': 'atlanta',
  '30312': 'atlanta', '30313': 'atlanta', '30314': 'atlanta', '30315': 'atlanta',
  '30316': 'atlanta', '30317': 'atlanta', '30318': 'atlanta', '30319': 'brookhaven',
  '30324': 'atlanta', '30326': 'atlanta', '30327': 'atlanta', '30328': 'sandy-springs',
  '30329': 'atlanta', '30331': 'atlanta', '30332': 'atlanta', '30338': 'dunwoody',
  '30339': 'atlanta', '30340': 'doraville', '30341': 'chamblee', '30342': 'sandy-springs',
  '30344': 'east-point', '30345': 'atlanta', '30349': 'south-fulton', '30350': 'sandy-springs',
  '30354': 'hapeville', '30360': 'dunwoody', '30363': 'atlanta',
  // Marietta / Smyrna / Kennesaw / Acworth / Powder Springs
  '30060': 'marietta', '30062': 'marietta', '30064': 'marietta', '30066': 'marietta',
  '30067': 'marietta', '30068': 'marietta', '30080': 'smyrna', '30082': 'smyrna',
  '30144': 'kennesaw', '30152': 'kennesaw', '30101': 'acworth', '30102': 'acworth',
  '30127': 'powder-springs',
  // Roswell / Johns Creek / Duluth / Suwanee / Cumming
  '30075': 'roswell', '30076': 'roswell', '30097': 'johns-creek', '30096': 'duluth',
  '30024': 'suwanee', '30040': 'cumming', '30041': 'cumming',
  // Decatur / Stone Mountain / Lithonia / Conyers / Tucker
  '30030': 'decatur', '30032': 'decatur', '30033': 'decatur', '30034': 'decatur',
  '30035': 'decatur', '30038': 'lithonia', '30058': 'lithonia', '30083': 'stone-mountain',
  '30087': 'stone-mountain', '30088': 'stone-mountain', '30084': 'tucker',
  '30012': 'conyers', '30013': 'conyers', '30094': 'conyers',
  // Lawrenceville / Buford / Snellville / Norcross / Peachtree Corners / Lilburn
  '30043': 'lawrenceville', '30044': 'lawrenceville', '30045': 'lawrenceville', '30046': 'lawrenceville',
  '30518': 'buford', '30519': 'buford', '30039': 'snellville', '30078': 'snellville',
  '30071': 'norcross', '30092': 'peachtree-corners', '30093': 'norcross', '30047': 'lilburn',
  // South Metro (McDonough / Stockbridge / Fayetteville / Peachtree City / Newnan)
  '30252': 'mcdonough', '30253': 'mcdonough', '30281': 'stockbridge',
  '30214': 'fayetteville', '30215': 'fayetteville', '30269': 'peachtree-city',
  '30263': 'newnan', '30265': 'newnan',
};

export async function GET(req) {
  const url = new URL(req.url);
  const query = (url.searchParams.get('query') || '').trim();
  if (!query || query.length > 100) {
    return apiProblemResponse({
      status: 400,
      code: 'invalid_parameter',
      title: 'Missing City or ZIP Query',
      detail: 'Query parameter "query" is required (e.g. ?query=Alpharetta or ?query=30009).',
      resolution: 'Pass a Metro Atlanta city name or 5-digit Georgia ZIP code in ?query=.',
      instance: url.pathname + url.search,
    });
  }

  const normalized = query.toLowerCase();
  const mappedSlug = ADDITIONAL_METRO_ATLANTA_ZIPS[normalized];
  const match = citiesData.find((c) => {
    const city = String(c['City Name'] || '').toLowerCase();
    const slug = String(c.Slug || '').toLowerCase();
    const zips = String(c.Zip || '').toLowerCase();
    return (
      (mappedSlug && slug === mappedSlug) ||
      city === normalized ||
      slug === normalized ||
      city.includes(normalized) ||
      zips.includes(normalized)
    );
  });

  if (!match) {
    return apiJsonResponse({
      query,
      inStandardCoverage: false,
      radiusMiles: 50,
      message: 'Not matched in the 87 primary Metro Atlanta city profiles. Call (678) 480-2110 to confirm custom dispatch within 50 miles of Metro Atlanta.',
      directoryUrl: 'https://www.fhinspectionsatl.com/service-areas',
    });
  }

  return apiJsonResponse({
    query,
    inStandardCoverage: true,
    city: match['City Name'],
    county: match.County,
    postalCode: match.Zip,
    url: `https://www.fhinspectionsatl.com/service-areas/${match.Slug}`,
    quoteUrl: 'https://www.fhinspectionsatl.com/quote',
  });
}

export async function POST(req) { return methodNotAllowed(req); }
export async function PUT(req) { return methodNotAllowed(req); }
export async function DELETE(req) { return methodNotAllowed(req); }
export async function OPTIONS() { return new Response(null, { status: 204, headers: API_DISCOVERY_HEADERS }); }
