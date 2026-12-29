import { resolvePropertyContext } from '../../../lib/propertyContext.js';

const PRIVATE_NO_STORE_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: PRIVATE_NO_STORE_HEADERS,
  });
}

export async function GET(req) {
  const url = new URL(req.url);
  const sp = url.searchParams;

  const rawSqft = sp.get('sqft');
  const sqft = rawSqft === null || rawSqft === '' ? 2000 : Number(rawSqft);
  if (!Number.isFinite(sqft) || sqft < 100 || sqft > 25000) {
    return jsonResponse(
      { error: 'Query parameter "sqft" must be a number between 100 and 25000.' },
      400
    );
  }

  const rawYear = sp.get('yearBuilt');
  let yearBuilt = null;
  if (rawYear !== null && rawYear !== '') {
    const parsed = Number(rawYear);
    if (!Number.isFinite(parsed) || parsed < 1750 || parsed > new Date().getUTCFullYear() + 2) {
      return jsonResponse(
        { error: 'Query parameter "yearBuilt" must be a valid 4-digit year.' },
        400
      );
    }
    yearBuilt = Math.round(parsed);
  }

  const isRealtor = ['true', '1', 'yes', 'realtor'].includes(String(sp.get('isRealtor') || '').toLowerCase());
  const addonsRaw = sp.get('addons') || '';

  // Explicitly omit any PII query params (name/email/phone/address) — zero storage
  const result = resolvePropertyContext({
    city: sp.get('city') || '',
    county: sp.get('county') || '',
    zip: sp.get('zip') || '',
    yearBuilt,
    sqft,
    foundation: sp.get('foundation') || 'slab',
    serviceType: sp.get('serviceType') || 'buyer',
    propertyType: sp.get('propertyType') || 'single-family',
    addons: addonsRaw,
    isRealtor,
  });

  return jsonResponse(result, 200);
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST() { return jsonResponse({ error: 'Method Not Allowed' }, 405); }
export async function PUT() { return jsonResponse({ error: 'Method Not Allowed' }, 405); }
export async function DELETE() { return jsonResponse({ error: 'Method Not Allowed' }, 405); }
