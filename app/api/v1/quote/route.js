import { API_DISCOVERY_HEADERS, apiJsonResponse, apiProblemResponse, methodNotAllowed } from '../../../../lib/apiProblem.js';
import { emitAgentTrace } from '../../../../lib/agentTraces.js';
import { detectAgentSource } from '../../../../lib/agentAttribution.js';
import { calculateQuoteDetails } from '../../../../lib/pricing.js';

const VALID_PROPERTY = ['single-family', 'condo', 'townhome'];
const VALID_SERVICE = ['buyer', 'seller', 'new-construction', 'warranty', 'str', 'drywall'];
const VALID_FOUNDATION = ['slab', 'crawlspace', 'basement'];
const VALID_AGE = ['under-50', 'over-50'];

export async function GET(req) {
  const url = new URL(req.url);
  const rawSqft = url.searchParams.get('sqft');
  const sqft = Number(rawSqft);
  if (!rawSqft || !Number.isFinite(sqft) || sqft < 100 || sqft > 25000) {
    return apiProblemResponse({
      status: 400,
      code: 'invalid_parameter',
      title: 'Invalid or Missing Square Footage',
      detail: 'Query parameter "sqft" must be an integer between 100 and 25000.',
      resolution: 'Pass ?sqft=2200 (between 100 and 25000) to GET /api/v1/quote.',
      instance: url.pathname + url.search,
    });
  }

  const propertyType = (url.searchParams.get('propertyType') || 'single-family').toLowerCase();
  const serviceType = (url.searchParams.get('serviceType') || 'buyer').toLowerCase();
  const foundation = (url.searchParams.get('foundation') || 'slab').toLowerCase();
  const ageTier = (url.searchParams.get('ageTier') || 'under-50').toLowerCase();

  if (!VALID_PROPERTY.includes(propertyType) || !VALID_SERVICE.includes(serviceType) || !VALID_FOUNDATION.includes(foundation) || !VALID_AGE.includes(ageTier)) {
    return apiProblemResponse({
      status: 400,
      code: 'invalid_enum_value',
      title: 'Unsupported Quote Parameter Value',
      detail: 'One or more enum parameters (propertyType, serviceType, foundation, ageTier) contained an unsupported value.',
      resolution: 'Check allowed enum values in https://www.fhinspectionsatl.com/openapi.json.',
      instance: url.pathname + url.search,
    });
  }

  const quote = calculateQuoteDetails({
    propertyType,
    serviceType,
    sqft: Math.round(sqft),
    foundation,
    ageTier,
  });

  emitAgentTrace({
    channel: 'rest-v1-quote',
    detectedAgent: detectAgentSource({ userAgent: req.headers.get('user-agent') || '', referrer: req.headers.get('referer') || '' }),
    toolCalled: 'calculateInspectionQuoteV1',
    sqft: quote.sqft,
    serviceType,
  });

  if (quote.isCustomQuote) {
    return apiJsonResponse({
      isCustomQuote: true,
      isEstateEstimate: Boolean(quote.isEstateEstimate),
      customReason: quote.customReason || undefined,
      currency: 'USD',
      base: quote.base,
      extra: quote.extra,
      total: quote.total,
      estimatedStarting: quote.estimatedStarting ?? undefined,
      depositRequired: quote.depositRequired,
      balanceDue: quote.balanceDue,
      sqft: quote.sqft,
      propertyType: quote.propertyType,
      serviceType: quote.serviceType,
      foundation: quote.foundation,
      ageTier: quote.ageTier,
      auxiliaryServicesNote: 'In-house fixed add-ons: Mold/IAQ ($295 bundled / $395 standalone), DeKalb Low-Flow ($75 / $125), Repair Cost Estimates ($85 / $125). Partner or variable add-ons: Radon (From $175 — confirm distance), Sewer Scope (Call for Quote — depends on cleanout access / plumbing removal), Termite/WDO & Pool/Spa (Call for Quote — partner-performed), Detached Building (From $150).',
      bookingUrl: 'https://www.fhinspectionsatl.com/quote',
      phone: '+1-678-480-2110',
    });
  }

  return apiJsonResponse({
    isCustomQuote: false,
    isEstateEstimate: false,
    currency: 'USD',
    base: quote.base,
    extra: quote.extra,
    total: quote.total,
    depositRequired: quote.depositRequired,
    balanceDue: quote.balanceDue,
    sqft: quote.sqft,
    propertyType: quote.propertyType,
    serviceType: quote.serviceType,
    foundation: quote.foundation,
    ageTier: quote.ageTier,
    auxiliaryServicesNote: 'In-house fixed add-ons: Mold/IAQ ($295 bundled / $395 standalone), DeKalb Low-Flow ($75 / $125), Repair Cost Estimates ($85 / $125). Partner or variable add-ons: Radon (From $175 — confirm distance), Sewer Scope (Call for Quote — depends on cleanout access / plumbing removal), Termite/WDO & Pool/Spa (Call for Quote — partner-performed), Detached Building (From $150).',
    bookingUrl: 'https://www.fhinspectionsatl.com/quote',
  });
}

export async function POST(req) { return methodNotAllowed(req); }
export async function PUT(req) { return methodNotAllowed(req); }
export async function DELETE(req) { return methodNotAllowed(req); }
export async function OPTIONS() { return new Response(null, { status: 204, headers: API_DISCOVERY_HEADERS }); }
