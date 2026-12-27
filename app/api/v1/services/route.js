import servicesData from '../../../../data/services-pseo.json';
import truthData from '../../../../data/truth.json';
import { API_DISCOVERY_HEADERS, apiJsonResponse, methodNotAllowed } from '../../../../lib/apiProblem.js';

export async function GET() {
  return apiJsonResponse({
    business: {
      name: truthData.business.legalName,
      leadInspector: truthData.business.leadInspector,
      credentials: truthData.business.credentials,
      phone: '+1-678-480-2110',
      email: truthData.business.email,
      sundayHours: 'By Appointment Only',
    },
    baseStartingRates: {
      singleFamilyTownhomeNewConstruction: 'From $345 (up to $895 at 6,000 sq ft; estates 6,001+ custom quote from $895 + $0.20/sq ft)',
      condo: 'From $295 ($295 <=1,000 | $335 <=1,500 | $375 <=2,000 | +$45 per 500 sq ft above 2,000)',
      phase1PreDrywall: 'From $275 (<=2,500: $275 | 2,501-4,000: $325 | 4,001-5,500: $375 | >5,500 custom from $425)',
      finalNewConstruction: 'From $345 (unified with Single-Family schedule)',
      repairReInspection: '$150',
      complexityAdjustment: '+$75 each for unfinished crawlspace, unfinished basement, or 50+ year vintage home',
      inHouseAddOns: 'Mold/IAQ $295 ($395 standalone), DeKalb Low-Flow $75 ($125 standalone, unincorporated DeKalb only), Repair Cost Estimates $85 ($125 standalone)',
      partnerAndVariableAddOns: 'Radon From $175 (confirm distance); Sewer Scope Call for Quote (depends on cleanout access / plumbing removal); Termite/WDO, Pool & Spa, STR, Commercial PCA: Call (678) 480-2110 for Quote',
    },
    services: servicesData.map((s) => ({
      slug: s.slug,
      name: s.name,
      pricing: s.slug === 'radon-testing' ? 'From $175 (Call to Confirm Distance)' : s.price,
      url: `https://www.fhinspectionsatl.com/services/${s.slug}`,
    })),
    mcpEndpoint: 'https://www.fhinspectionsatl.com/api/mcp',
    openApiSpec: 'https://www.fhinspectionsatl.com/openapi.json',
    docsUrl: 'https://www.fhinspectionsatl.com/developers',
  });
}

export async function POST(req) { return methodNotAllowed(req); }
export async function PUT(req) { return methodNotAllowed(req); }
export async function DELETE(req) { return methodNotAllowed(req); }
export async function OPTIONS() { return new Response(null, { status: 204, headers: API_DISCOVERY_HEADERS }); }
