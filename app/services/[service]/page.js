import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import GooglePreferredSource from '../../components/GooglePreferredSource';
import StrComplianceChecklist from '../components/StrComplianceChecklist';
import PractitionerProofCard from '../../components/PractitionerProofCard';
import ServiceVideoEmbed from '../../components/ServiceVideoEmbed';
import { getVideoForServiceSlug } from '../../../lib/serviceVideos';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const dynamic = 'force-static';
export const dynamicParams = false;

const SERVICE_MAP = {
  'buyer-inspection': {
    name: 'Full Home Inspection & Buyer Due Diligence',
    price: 'From $345',
    icon: '01',
    headline: 'Full Home Inspection Services & Certified Home Inspectors Across Metro Atlanta',
    metaTitle: '4.8★ Home Inspection Services Atlanta GA | From $345',
    metaDescription: '4.8★ Buyer home inspection in Atlanta, GA from $345 ($295 condos). 2 certified inspectors led by a CMI, free thermal, 4K aerial scans & $35,000 warranty.',
    description: 'Buying a home in Atlanta is a big step, and one solo inspector can miss costly details. We send two certified inspectors led by Christopher Boykin, Certified Master Inspector (CMI), to check the roof, structure, electrical, plumbing, HVAC, and attic together. You get a same-day interactive digital report within 24 hours, backed by up to $35,000 in protection.',
    included: [
      'Two certified inspectors on site so nothing gets rushed or missed',
      'Infrared thermal imaging and moisture meter checks included free',
      '4K aerial roof photos for high or steep roofs',
      'Up to $35,000 in combined warranty protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee, $0 deductible)',
      'Free Utilities Plus VIP utility setup concierge ($150 value)'
    ]
  },
  'home-buyer-inspection': {
    name: 'Full Home Inspection & Buyer Due Diligence',
    price: 'From $345',
    icon: '01',
    headline: 'Full Home Inspection Services & Certified Home Inspectors Across Metro Atlanta',
    metaTitle: '4.8★ Home Inspection Services Atlanta GA | From $345',
    metaDescription: '4.8★ Buyer home inspection in Atlanta, GA from $345 ($295 condos). 2 certified inspectors led by a CMI, free thermal, 4K aerial scans & $35,000 warranty.',
    description: 'Buying a home in Atlanta is a big step, and one solo inspector can miss costly details. We send two certified inspectors led by Christopher Boykin, Certified Master Inspector (CMI), to check the roof, structure, electrical, plumbing, HVAC, and attic together. You get a same-day interactive digital report within 24 hours, backed by up to $35,000 in protection.',
    included: [
      'Two certified inspectors on site so nothing gets rushed or missed',
      'Infrared thermal imaging and moisture meter checks included free',
      '4K aerial roof photos for high or steep roofs',
      'Up to $35,000 in combined warranty protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee, $0 deductible)',
      'Free Utilities Plus VIP utility setup concierge ($150 value)'
    ]
  },
  'radon-testing': {
    name: 'Radon Gas Testing',
    price: 'Call for Quote',
    icon: '02',
    headline: 'Continuous 48-Hour Electronic Radon Testing Across Metro Atlanta',
    metaTitle: 'Electronic Radon Testing Atlanta GA | 48-Hr EPA Monitor',
    metaDescription: 'EPA-certified 48-hour continuous electronic radon testing across Metro Atlanta. Precision hourly pCi/L graph & same-day report. Call 678-480-2110 for a quote.',
    description: 'Radon is an invisible, odorless gas and the second leading cause of lung cancer in the U.S. Because North Georgia sits on uranium-bearing granite rock, levels can vary street by street. We place continuous electronic radon monitors for 48 hours to give you hourly pCi/L readings and an EPA-compliant report.',
    included: [
      '48-hour continuous electronic active monitor placement',
      'Hourly air concentration measurement graph',
      'Tamper-resistant sensor tracking (temperature, barometric pressure, movement)',
      'Same-day digital EPA-compliance report upon completion'
    ]
  },
  'sewer-scope-inspection': {
    name: 'Sewer Scope Camera Inspection',
    price: 'Call for Quote',
    icon: '03',
    headline: 'HD Fiber-Optic Main Drain & Lateral Sewer Scope Camera Inspections',
    metaTitle: 'Sewer Scope Camera Inspection Atlanta GA | HD Pipe Scan',
    metaDescription: 'HD fiber-optic sewer scope camera inspections in Metro Atlanta. Spot root intrusions, crushed pipes & bellies before closing. Call (678) 480-2110 for quote.',
    description: 'Replacing a broken underground sewer lateral costs between $5,000 and $25,000 and is not covered by standard homeowners insurance. Foresight pushes a self-leveling HD fiber-optic camera through the entire line to the municipal connection or septic tank, pinpointing root intrusions, crushed pipes, low-pitch bellies, and joint separations.',
    included: [
      'Full 100+ foot self-leveling color video camera push',
      'Digital video recording link embedded directly in your report',
      'Depth and location pinpointing of defects',
      'Evaluation of cast iron, PVC, clay, and Orangeburg piping'
    ]
  },
  'pool-inspection': {
    name: 'Pool & Spa Inspection',
    price: 'Call for Quote',
    icon: '04',
    headline: 'Complete Swimming Pool, Spa & Equipment Inspections',
    metaTitle: 'Pool & Spa Inspection Atlanta GA | Certified Evaluation',
    metaDescription: 'Certified swimming pool & spa inspections in Metro Atlanta. Pumps, heaters, electrical bonding, filtration & barrier checks. Call (678) 480-2110 for quote.',
    description: 'Pools and spas involve high-voltage power, pressurized plumbing, plaster or vinyl shells, and heating gear. Our InterNACHI Certified Pool Inspector checks pumps, heaters, safety bonding and GFCI grounding, shell wear, and pool gates.',
    included: [
      'Pump, filter, and water circulation pressure checks',
      'Pool heater ignition, burner, and heat exchanger test',
      'Electrical safety, GFCI, and pool bonding ground check',
      'Safety fences, self-latching gates, and drain cover checks'
    ]
  },
  'pool-spa-inspection': {
    name: 'Pool & Spa Inspection',
    price: 'Call for Quote',
    icon: '04',
    headline: 'Complete Swimming Pool, Spa & Equipment Inspections',
    metaTitle: 'Pool & Spa Inspection Atlanta GA | Certified Evaluation',
    metaDescription: 'Certified swimming pool & spa inspections in Metro Atlanta. Pumps, heaters, electrical bonding, filtration & barrier checks. Call (678) 480-2110 for quote.',
    description: 'Pools and spas involve high-voltage power, pressurized plumbing, plaster or vinyl shells, and heating gear. Our InterNACHI Certified Pool Inspector checks pumps, heaters, safety bonding and GFCI grounding, shell wear, and pool gates.',
    included: [
      'Pump, filter, and water circulation pressure checks',
      'Pool heater ignition, burner, and heat exchanger test',
      'Electrical safety, GFCI, and pool bonding ground check',
      'Safety fences, self-latching gates, and drain cover checks'
    ]
  },
  'termite-inspection': {
    name: 'Termite & WDO Clearance Inspection',
    price: 'Call for Quote',
    icon: '05',
    headline: 'Official Georgia Wood Destroying Organism (WDO) Clearance Letters',
    metaTitle: 'Termite & WDO Clearance Inspection Atlanta GA | Zone 1',
    metaDescription: 'Official Georgia Wood Infestation (WDO) clearance letters for buyers & mortgage loans in Metro Atlanta. Licensed scheduling: call (678) 480-2110.',
    description: 'Georgia is located in the highest-risk termite zone in North America (Zone 1). Subterranean termites, carpenter ants, and wood-boring beetles cause billions of dollars in structural damage annually. We inspect all crawlspaces, sill plates, foundation perimeters, and framing for active infestations and past damage.',
    included: [
      'Full crawlspace, basement, and foundation perimeter sweep',
      'Checks for subterranean termites, carpenter ants, and wood-boring beetles',
      'Flags wood rot, wet wood, and soil touching siding',
      'Official Georgia WDO clearance letter for mortgage closing'
    ]
  },
  'termite-wdo-inspection': {
    name: 'Termite & WDO Clearance Inspection',
    price: 'Call for Quote',
    icon: '05',
    headline: 'Official Georgia Wood Destroying Organism (WDO) Clearance Letters',
    metaTitle: 'Termite & WDO Clearance Inspection Atlanta GA | Zone 1',
    metaDescription: 'Official Georgia Wood Infestation (WDO) clearance letters for buyers & mortgage loans in Metro Atlanta. Licensed scheduling: call (678) 480-2110.',
    description: 'Georgia sits in the highest-risk termite zone in North America (Zone 1). Subterranean termites, carpenter ants, and wood-boring beetles cause billions of dollars in hidden damage every year. We inspect crawlspaces, sill plates, foundations, and framing for active pests and past damage.',
    included: [
      'Full crawlspace, basement, and foundation perimeter sweep',
      'Checks for subterranean termites, carpenter ants, and wood-boring beetles',
      'Flags wood rot, wet wood, and soil touching siding',
      'Official Georgia WDO clearance letter for mortgage closing'
    ]
  },
  'new-construction-inspection': {
    name: 'New Construction & Phased Inspection',
    price: 'From $345',
    icon: '06',
    headline: 'Independent Phased & Final New Construction Inspections in Metro Atlanta',
    metaTitle: 'New Construction Inspection Atlanta GA | From $345',
    metaDescription: 'Independent new construction & pre-drywall inspections in Metro Atlanta. 2 certified inspectors, thermal scans & builder punch lists. From $345.',
    description: 'Rushed building schedules, subcontractor turnover, and supply chain substitutions mean even custom brand-new homes in Metro Atlanta frequently have major concealed defects. Municipal code inspectors only spend 15 minutes on site. Our independent two-inspector team evaluates every system before final closing.',
    included: [
      'Pre-drywall framing, rough plumbing, electrical and HVAC evaluation',
      'Final phase complete mechanical, structural and cosmetic evaluation',
      'Calibrated infrared thermal imaging to verify attic and wall insulation integrity',
      'Builder-ready digital punch list with photos and technical citations'
    ]
  },
  'pre-listing-inspection': {
    name: 'Pre-Listing Seller Inspection',
    price: 'From $345',
    icon: '07',
    headline: 'Sell With Confidence: Pre-Listing Inspections for Atlanta Homeowners',
    metaTitle: 'Pre-Listing Inspection Atlanta GA | From $345',
    metaDescription: 'Pre-listing seller home inspection in Metro Atlanta. Catch defects early, negotiate from strength & close faster with a CMI team. Starting From $345.',
    description: 'When a buyer inspector finds unexpected major defects, negotiations stall or contracts fall through. A Pre-Listing Seller Inspection by Foresight gives you total transparency into your home condition before hitting the MLS, letting you make targeted repairs on your timeline.',
    included: [
      'Complete two-inspector evaluation of roof, HVAC, electrical, plumbing & foundation',
      'Calibrated infrared thermal scan to catch hidden moisture or insulation gaps',
      'Prioritized repair roadmap to cut buyer surprise negotiations',
      'Shareable inspection report to build buyer confidence and justify asking price'
    ]
  },
  '11-month-warranty-inspection': {
    name: '11-Month Builder Warranty Inspection',
    price: 'From $345',
    icon: '06',
    headline: 'Protect Your New Construction Equity Before the 1-Year Builder Warranty Expires',
    metaTitle: '11-Month Builder Warranty Inspection Atlanta | From $345',
    metaDescription: 'Independent 11-month builder warranty inspection in Metro Atlanta from $345. Two certified inspectors, infrared thermal scans & builder punch lists.',
    description: 'Most new homes come with a 1-year builder warranty on materials and workmanship. During year one, lumber shrinks, foundations settle, shingles take weather hits, and attic ducts can pull loose. Our two-inspector team puts together a clear punch list with thermal photos to send straight to your builder.',
    included: [
      'Two certified inspectors on site for complete dual coverage',
      'Calibrated infrared thermal imaging to verify attic and wall insulation integrity',
      'Roof, flashing, attic truss, and structural movement verification',
      'Digital punch-list report with photos formatted for builder warranty submissions'
    ]
  },
  'str-short-term-rental-inspection': {
    name: 'Short-Term Rental (STR) Inspection',
    price: 'Call for Quote',
    icon: '08',
    headline: 'Safety, Code Compliance & Due Diligence for Airbnb & STR Investments',
    metaTitle: 'Airbnb & STR Inspection Atlanta GA | Safety & Compliance',
    metaDescription: 'Short-term rental (STR) safety, liability & municipal compliance home inspections in Atlanta, DeKalb, Fulton & Gwinnett. Call 678-480-2110 for a quote.',
    description: 'Operating a short-term rental in Metro Atlanta requires strict adherence to life-safety codes, electrical load capacities, and guest protection standards. Foresight provides investor-focused inspections verifying smoke/CO alarms, egress paths, water heater capacity, HVAC performance, and structural reliability.',
    included: [
      'Life-safety Inspection (egress windows, smoke/CO interconnectivity, handrails)',
      'High-occupancy mechanical load capacity verification',
      'Thermal imaging of electrical panels and HVAC distribution',
      'Municipal STR compliance checklist support'
    ]
  },
  'mold-testing': {
    name: 'Mold & Indoor Air Quality Testing',
    price: 'From $295',
    icon: '09',
    headline: 'Certified Mold & Indoor Air Quality Lab Testing in Metro Atlanta',
    metaTitle: 'Certified Mold Testing Atlanta GA | Indoor Air Quality Lab',
    metaDescription: 'Certified mold testing & indoor air quality lab analysis in Metro Atlanta. $295 bundled / $395 standalone (+$75/extra sample) with lab report.',
    description: 'Georgia humidity, red clay soil, and vented crawlspaces create prime conditions for hidden mold (including Stachybotrys, Aspergillus, and Penicillium). Certified Master Inspector® Christopher Boykin pairs infrared thermal moisture checks with air-pump spore samples analyzed by an accredited independent lab, with surface swabs or extra rooms available if needed.',
    included: [
      'Full moisture & infrared thermal wall and ceiling scan',
      'Indoor air samples compared against an outdoor control sample',
      'Lab spore count breakdown for toxic and allergy-triggering molds',
      'Optional surface swabs or extra room samples available',
      'Certified independent lab report in 24 to 48 hours',
      'Clear next-step cleanup advice if elevated mold spores show up'
    ]
  },
  'mold-inspection': {
    name: 'Mold & Indoor Air Quality Testing',
    price: 'From $295',
    icon: '09',
    headline: 'Certified Mold & Indoor Air Quality Lab Testing in Metro Atlanta',
    metaTitle: 'Certified Mold Testing Atlanta GA | Indoor Air Quality Lab',
    metaDescription: 'Certified mold testing & indoor air quality lab analysis in Metro Atlanta. $295 bundled / $395 standalone (+$75/extra sample) with lab report.',
    description: 'Georgia humidity, red clay soil, and vented crawlspaces create prime conditions for hidden mold (including Stachybotrys, Aspergillus, and Penicillium). Certified Master Inspector® Christopher Boykin pairs infrared thermal moisture checks with air-pump spore samples analyzed by an accredited independent lab, with surface swabs or extra rooms available if needed.',
    included: [
      'Full moisture & infrared thermal wall and ceiling scan',
      'Indoor air samples compared against an outdoor control sample',
      'Lab spore count breakdown for toxic and allergy-triggering molds',
      'Optional surface swabs or extra room samples available',
      'Certified independent lab report in 24 to 48 hours',
      'Clear next-step cleanup advice if elevated mold spores show up'
    ]
  },
  'commercial-property-inspection': {
    name: 'Commercial Real Estate Due Diligence & Property Condition Assessments',
    price: 'Call for Quote',
    icon: '10',
    headline: 'Commercial Real Estate Due Diligence Inspection Services in Metro Atlanta',
    metaTitle: 'Commercial Real Estate Due Diligence Inspection | Atlanta',
    metaDescription: 'Commercial real estate due diligence inspection services & PCA in Metro Atlanta. 2 CMI-led inspectors, roof thermal scans & reserve tables. (678) 480-2110.',
    description: 'Buying a commercial building carries serious capital repair risk if a roof or HVAC unit is near the end of its life. We conduct Property Condition Assessments (PCA) following national commercial building assessment standards. Our team checks flat roofs, 3-phase electrical gear, rooftop HVAC units, plumbing, and exterior drainage. Note: we do not perform ADA assessments.',
    included: [
      'Commercial Property Condition Assessment (PCA) & Baseline Report',
      'Evaluation of commercial roof membranes, rooftop HVAC package units, and 3-phase electrical switchgear',
      'Immediate life-safety repair vs. 1-to-5 year capital replacement reserve cost tables',
      'Building exterior walls, parking-lot drainage, and moisture checks (excludes ADA assessments)',
      'Full digital engineer-ready report delivered within 24–48 hours for investor underwriting'
    ]
  },
  'pre-drywall-inspection': {
    name: 'Pre-Drywall Framing & Mechanical Inspection',
    price: 'From $275',
    icon: '11',
    headline: 'Independent Pre-Drywall Inspections for New Builds Across Metro Atlanta',
    metaTitle: '4.8★ Pre-Drywall Inspection Atlanta GA | From $275',
    metaDescription: '4.8★ Independent pre-drywall framing & mechanical inspections in Metro Atlanta from $275. Two certified inspectors check framing, rough plumbing & HVAC.',
    description: 'Once drywall goes up, over 80% of your home\'s wood framing, rough plumbing pipes, wiring, and HVAC ducts get sealed behind the walls. Our two-inspector team checks everything in Phase 1 while the walls are still open.',
    included: [
      'Two certified inspectors on site evaluating structural framing, roof trusses, and load headers',
      'Rough-in plumbing DWV, supply line pressure, and nail plate puncture safety Inspection',
      'Electrical rough-in wire routing, junction box placement, and circuit arc protection checks',
      'Attic and wall HVAC duct routing, airflow volume checks, and exterior air barrier alignment',
      'Builder-ready digital punch list with high-definition photos delivered within 24 hours'
    ]
  },
  'condo-townhome-inspection': {
    name: 'Condo & Townhome Inspection',
    price: 'From $295',
    icon: '12',
    headline: 'Condo & Townhome Home Inspections Across Metro Atlanta',
    metaTitle: 'Condo & Townhome Inspection Atlanta GA | From $295',
    metaDescription: 'Condo inspections from $295 & townhome inspections from $345 in Metro Atlanta. Two CMI-led inspectors, free thermal moisture scans & same-day report.',
    description: 'Buying a condo or townhome in Atlanta comes with shared walls, HOA rules, and hidden plumbing or roof leaks from neighboring units. Our two-inspector team checks every interior system, electrical panel, HVAC unit, and accessible attic or roof section with calibrated infrared thermal imaging, with condos starting From $295 and townhomes starting From $345.',
    included: [
      'Two certified inspectors checking interior plumbing, electrical panels, HVAC, and appliances',
      'Calibrated infrared thermal scan for ceiling moisture from upstairs units or shared walls',
      'Townhome roof, flashing, gutter, and party-wall fire separation checks where accessible',
      'Same-day interactive digital report within 24 hours with clear HOA vs. owner repair notes',
      'Up to $35,000 in combined protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee, $0 deductible)'
    ]
  },
  'rental-property-inspection': {
    name: 'Rental Property & Landlord Inspection',
    price: 'From $345',
    icon: '13',
    headline: 'Rental Property & Landlord Condition Inspections in Metro Atlanta',
    metaTitle: 'Rental Property Inspection Atlanta GA | From $345',
    metaDescription: 'Rental property & landlord inspections across Cobb, DeKalb, Fulton & Gwinnett from $345 ($295 condos). Photo-backed habitability & maintenance reports.',
    description: 'Whether you are buying a rental house, documenting baseline condition between tenants, or checking long-term maintenance risks across Metro Atlanta, our two-inspector team gives you a clear, photo-backed report within 24 hours. Single-family rentals and townhomes start From $345 and condos start From $295.',
    included: [
      'Full two-inspector check of roof, foundation, plumbing, electrical safety, and HVAC performance',
      'Life-safety verification covering smoke/CO alarms, GFCI outlets, handrails, and water heater TPR valves',
      'Calibrated infrared thermal imaging to catch slow plumbing leaks and hidden moisture early',
      'Timestamped interactive digital report for landlord records, lease files, and contractor bids',
      'Optional Itemized Contractor Repair Cost Estimate ($85 bundled / $125 standalone)'
    ]
  },
  'investor-due-diligence-inspection': {
    name: 'Real Estate Investor & Cash Buyer Inspection',
    price: 'From $345',
    icon: '14',
    headline: 'Fast Due Diligence Inspections for Atlanta Real Estate Investors & Cash Buyers',
    metaTitle: 'Investor & Cash Buyer Inspection Atlanta | From $345',
    metaDescription: 'Investor & cash buyer home inspections in Metro Atlanta from $345. Spot polybutylene, FPE panels, roof & foundation costs fast with same-day reporting.',
    description: 'Buying an as-is property, flip, or rental in Georgia leaves little time before your due diligence period closes. We dispatch two certified inspectors led by CMI Christopher Boykin to pinpoint major capital expenses first—roof life, foundation movement, polybutylene or cast-iron pipes, aging HVAC, and panel hazards—so you can adjust your offer or walk away with clear numbers.',
    included: [
      'Two-inspector parallel coverage focused on high-cost structural, roof, crawlspace, and MEP defects',
      'Calibrated infrared thermal imaging and 4K aerial roof scans included at $0 extra charge',
      'Same-day interactive digital report within 24 hours for tight Georgia due diligence deadlines',
      'Optional Itemized Contractor Repair Cost Estimate ($85 bundled) based on regional contractor cost data',
      'Direct scheduling for sewer camera scope, mold lab testing ($295 bundled), or radon testing (From $175 locally)'
    ]
  },
  'luxury-estate-inspection': {
    name: 'Luxury & Large Estate Home Inspection',
    price: 'From $725',
    icon: '15',
    headline: 'CMI-Led Luxury & 5,000+ Sq Ft Estate Inspections in Metro Atlanta',
    metaTitle: 'Luxury Estate Home Inspection Atlanta GA | From $725',
    metaDescription: 'Two-inspector CMI-led inspections for 4,500 to 6,000+ sq ft luxury estates in Buckhead, Alpharetta & Milton. Free thermal, 4K aerial & $35,000 warranty.',
    description: 'Large custom homes in Buckhead, Alpharetta, Milton, Johns Creek, and Sandy Springs pack multiple HVAC zones, electrical sub-panels, complex roof valleys, and specialty plumbing that wear a solo inspector down. Led by Certified Master Inspector Christopher Boykin, our two-inspector team gives large estates parallel structural and mechanical focus, with transparent square-footage pricing from $725 (4,501–5,000 sq ft) up to $895 at 6,000 sq ft and custom quotes above 6,000 sq ft.',
    included: [
      'Two certified inspectors led by CMI #MICB-1082 so large estates receive full parallel attention',
      '4K aerial photography of steep slate, tile, metal, and multi-gable roofs included free',
      'Calibrated infrared thermal scans across multi-zone HVAC, bathrooms, and exterior walls',
      'Same-day interactive digital report plus 1-on-1 phone review with your lead inspector',
      'Up to $35,000 in combined protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee; note: we do not inspect EIFS or stucco)'
    ]
  },
  'fha-va-loan-home-inspection': {
    name: 'FHA & VA Loan Home Inspection',
    price: 'From $345',
    icon: '16',
    headline: 'Independent FHA & VA Loan Home Inspections Across Metro Atlanta',
    metaTitle: 'FHA & VA Loan Home Inspection Atlanta GA | From $345',
    metaDescription: 'Independent FHA & VA buyer home inspections in Metro Atlanta from $345 ($295 condos). Flag lender safety & repair items early plus WDO clearance.',
    description: 'An FHA or VA bank appraisal protects the lender, not you. Before the appraiser visits, our two-inspector team walks the roof, crawlspace, electrical, plumbing, and HVAC to catch safety items and costly defects early—so you can negotiate Georgia Repair Amendment credits and avoid last-minute closing delays.',
    included: [
      'Two certified inspectors checking roof, structure, attic, crawlspace, electrical, plumbing, and HVAC',
      'Early flagging of common lender safety items (peeling pre-1978 paint, missing handrails, GFCIs, active leaks)',
      'Calibrated infrared thermal imaging and 4K aerial roof scans included at no extra cost',
      'Licensed partner coordination for Official Georgia Termite/WDO clearance letters (Call (678) 480-2110 for Quote)',
      'Same-day interactive digital report with Digital Repair Request Builder plus $35,000 combined protection'
    ]
  }
};

function loadCities() {
  const filePath = path.join(process.cwd(), 'data', 'cities.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContents);
}

function loadServicesPseo() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'services-pseo.json');
    const fileContents = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(fileContents);
  } catch {
    return [];
  }
}

const LEGACY_SERVICE_ALIASES = new Set([
  'home-buyer-inspection',
  'pool-spa-inspection',
  'termite-wdo-inspection',
  'mold-inspection',
]);

export async function generateStaticParams() {
  return Object.keys(SERVICE_MAP)
    .filter(service => !LEGACY_SERVICE_ALIASES.has(service))
    .map(service => ({ service }));
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const canonicalService = resolvedParams.service === 'termite-wdo-inspection' ? 'termite-inspection' :
                           resolvedParams.service === 'pool-spa-inspection' ? 'pool-inspection' :
                           resolvedParams.service === 'home-buyer-inspection' ? 'buyer-inspection' :
                           resolvedParams.service === 'mold-inspection' ? 'mold-testing' :
                           resolvedParams.service;
  const serviceData = SERVICE_MAP[canonicalService] || SERVICE_MAP[resolvedParams.service];
  if (!serviceData) {
    return { title: 'Service Not Found | Foresight' };
  }
  return {
    title: { absolute: serviceData.metaTitle },
    description: serviceData.metaDescription,
    alternates: {
      canonical: `${SITE_URL}/services/${canonicalService}`,
    },
    openGraph: {
      title: serviceData.metaTitle,
      description: serviceData.metaDescription,
      url: `${SITE_URL}/services/${canonicalService}`,
      type: 'website',
      images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: serviceData.metaTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      title: serviceData.metaTitle,
      description: serviceData.metaDescription,
      images: [`${SITE_URL}/opengraph-image`],
    },
  };
}

export default async function ServiceHubPage({ params }) {
  const resolvedParams = await params;
  const canonicalService = resolvedParams.service === 'termite-wdo-inspection' ? 'termite-inspection' :
                           resolvedParams.service === 'pool-spa-inspection' ? 'pool-inspection' :
                           resolvedParams.service === 'home-buyer-inspection' ? 'buyer-inspection' :
                           resolvedParams.service === 'mold-inspection' ? 'mold-testing' :
                           resolvedParams.service;
  const serviceData = SERVICE_MAP[canonicalService] || SERVICE_MAP[resolvedParams.service];
  if (!serviceData) {
    notFound();
  }

  const cities = loadCities();
  const servicesPseo = loadServicesPseo();
  const pseoMatch = servicesPseo.find(s => s.slug === canonicalService || s.slug === resolvedParams.service);

  const defaultFaqs = [
    {
      q: `Why does Foresight dispatch two certified inspectors for ${serviceData.name}?`,
      a: `Our Two-Inspector Standard pairs Lead Certified Master Inspector Christopher Boykin with a senior inspector. One checks the roof, structure, and exterior while the other checks mechanical, electrical, and plumbing systems, so nothing gets missed from solo fatigue.`
    },
    {
      q: `How fast do I receive the ${serviceData.name} report?`,
      a: `All digital inspection reports are delivered within 24 hours (often the same evening). Reports include high-definition photos, thermal scans, aerial imagery, and 1-click repair request list builders.`
    },
    {
      q: `What warranties are included with ${serviceData.name}?`,
      a: `Every standard home inspection includes up to $35,000 in combined warranty and guarantee protection: our $10,000 Elite Master Inspection Warranty ($0 deductible) plus InterNACHI's $25,000 Honor Guarantee.`
    },
    {
      q: `How much does ${serviceData.name} cost in Metro Atlanta?`,
      a: serviceData.price === 'Call for Quote'
        ? `For ${serviceData.name} pricing and same-day scheduling alongside your home inspection, please call our office directly at (678) 480-2110.`
        : `${serviceData.name} pricing starts at ${serviceData.price} with transparent square-footage pricing across our 50-mile Metro Atlanta service footprint.`
    }
  ];

  const complexFanOutFaq = canonicalService === 'commercial-property-inspection'
    ? {
        q: 'What is included in commercial real estate due diligence inspection services across Georgia, and how fast do SBA buyers receive capital reserve tables?',
        a: 'Our commercial building assessment reports cover retail storefronts, office suites, medical buildings, warehouses, and multi-family properties across 20 Metro Atlanta counties. Two certified inspectors led by Certified Master Inspector Christopher Boykin inspect flat TPO and EPDM roofs by thermal aerial, 3-phase electrical gear, rooftop HVAC units, plumbing, and building exteriors (we do not perform ADA assessments). You get immediate repair and 1-to-5 year reserve tables within 24 to 48 hours; call (678) 480-2110 for a quote.'
      }
    : canonicalService === '11-month-warranty-inspection'
    ? {
        q: 'When should Georgia new construction homeowners book an eleven-month builder warranty inspection, and how is the report formatted for builder portals?',
        a: 'Book during Month 10 or early Month 11 so you have 2 to 4 weeks before Day 365 to submit findings to your builder portal. Starting From $345 (Condos From $295), two certified inspectors check attic trusses, roof flashing via 4K aerial imaging, HVAC airflow, crawlspace or slab moisture, and hidden insulation gaps with thermal cameras. You get a photo-backed punch list within 24 hours.'
      }
    : {
        q: `How do I combine ${serviceData.name.toLowerCase()} with other due diligence checks during a tight Georgia inspection contingency window?`,
        a: `Call (678) 480-2110 or book online to bundle ${serviceData.name.toLowerCase()} (${serviceData.price === 'Call for Quote' ? 'Call for Quote' : serviceData.price}) with a sewer camera scope, 48-hour radon test, mold air sampling, or WDO termite check. We coordinate it in one visit and send your interactive digital report within 24 hours.`
      };

  const SCENARIO_FAQS_BY_SERVICE = {
    'buyer-inspection': [
      {
        q: 'I have a 5-day Georgia due diligence window on a 1985 Metro Atlanta home with a crawlspace. What will it cost and what big defects should we watch for?',
        a: 'A single-family home inspection starts From $345 (scaling by square footage up to $895 at 6,000 sq ft) plus $75 for an unfinished crawlspace; add $75 if the home is 50+ years old. For mid-1980s homes, we look closely at gray polybutylene water lines, damp crawlspace joists, aging HVAC units, and roof flashing. Those items often drive $1,250 to $14,200+ in Georgia Repair Amendment credits when caught before your deadline. Calculate your exact fee at /quote or preview trade ranges in our Repair Credit Calculator.'
      },
      {
        q: 'Should I add sewer scope, radon, or mold testing during my initial buyer inspection visit?',
        a: 'Yes, if your due diligence period is short. Bundling keeps everything on one schedule before day five closes. Mold and indoor air testing is $295 bundled ($395 standalone; +$75 per extra sample). Continuous 48-hour radon starts From $175 locally (call to confirm distance). Call (678) 480-2110 to quote sewer scope, Official Georgia Termite/WDO, or pool and spa checks at the same time.'
      },
    ],
    'new-construction-inspection': [
      {
        q: 'If my new build already passed county code checks, why pay for both Pre-Drywall and Final inspections before closing?',
        a: 'County inspectors usually spend 10 to 15 minutes checking minimum safety codes, not attic insulation voids, crooked framing, missing kickout flashing, or unbalanced HVAC airflow. Phase 1 Pre-Drywall starts From $275 while walls are open, and Final New Construction starts From $345 on our Single-Family schedule. Catching a reversed duct, loose roof flashing, or drainage defect early gives your builder time to fix it on their dime before you sign.'
      },
      {
        q: 'When do I book Final New Construction vs. an 11-Month Builder Warranty inspection?',
        a: 'Schedule Final New Construction (From $345) three to five days before your builder walkthrough so you carry a photo-backed punch list into closing. Then book an 11-Month Warranty inspection (From $345) about 30 days before your first closing anniversary to catch year-one lumber shrinkage, nail pops, settlement cracks, and roof wear before the builder warranty ends.'
      },
    ],
    'pre-drywall-inspection': [
      {
        q: 'How far ahead should I book a Phase 1 Pre-Drywall inspection in Metro Atlanta, and what happens if drywall goes up early?',
        a: 'Book as soon as your builder sets rough framing, electrical, plumbing, and HVAC dates, ideally 48 to 72 hours before insulation starts. Pre-Drywall runs $275 up to 2,500 sq ft, $325 for 2,501 to 4,000 sq ft, $375 for 4,001 to 5,500 sq ft, and custom from $425 above. You get your open-wall punch list the same day so trades can fix notched studs, missing nail plates, or plumbing slope before sheetrock seals them.'
      },
      {
        q: 'Can Foresight inspect window flashing and exterior house-wrap during the Pre-Drywall phase?',
        a: 'Yes, before siding or brick hides the wall system. We check visible house-wrap seam tape, window sill pans, ledger board flashing, hurricane ties, and chase fireblocking alongside rough electrical and plumbing runs.'
      },
    ],
    '11-month-warranty-inspection': [
      {
        q: 'My builder wants to send their own representative for a year-one walkthrough. How does an independent 11-month inspection differ?',
        a: 'A builder walkthrough usually covers quick cosmetic caulk and drywall touch-ups inside the living space. Our independent two-inspector visit (From $345 for homes, From $295 for condos) climbs into the attic, scans the roof with 4K aerial views, checks crawlspaces or slabs for moisture, and runs calibrated thermal imaging. That catches roof, HVAC, and insulation defects before Day 365 cuts off your coverage.'
      },
      {
        q: 'What if the builder pushes back on submitting a long repair list?',
        a: 'Our interactive digital report formats every finding by trade with clear photos, thermal frames, and plain explanations so you can submit items directly into national or custom builder warranty portals with timestamped documentation.'
      },
    ],
    'sewer-scope-inspection': [
      {
        q: 'I am buying a 1970s Decatur or East Metro home with big trees in the yard. Why does a sewer camera matter before closing?',
        a: 'Homes built before 1990 often use clay tile or cast-iron main lines that crack, rust, or collect tree roots over decades. Repairing a collapsed line under a driveway or mature yard often runs $5,000 to $15,000+, and standard home insurance rarely covers it. Calling (678) 480-2110 to run a 200-foot HD fiber-optic camera before due diligence closes lets you negotiate repairs or credits before you own the pipe.'
      },
      {
        q: 'What affects the quote for a sewer scope inspection in Georgia?',
        a: 'Sewer scope pricing is quoted by phone because it is partner-performed and depends on cleanout access. Homes with an accessible exterior 4-inch cleanout are fastest; houses without one may require pulling a toilet or plumbing trap, which changes the final fee.'
      },
    ],
    'radon-testing': [
      {
        q: 'My house in Cobb, DeKalb, Fulton, or Gwinnett sits on a slab with no basement. Can it still test high for radon?',
        a: 'Yes. North Georgia granite soil sits across EPA Zone 1 and Zone 2 pockets, and radon enters through slab expansion joints, plumbing penetrations, and vented crawlspaces too. Continuous 48-hour electronic monitoring starts From $175 locally (call (678) 480-2110 to confirm distance; outer-ring properties are contracted out). If results hit 4.0 pCi/L or higher, active mitigation usually costs $1,200 to $1,800, which buyers regularly request as a seller credit.'
      },
      {
        q: 'Do doors and windows need to stay closed during the 48-hour radon test?',
        a: 'Yes. EPA rules call for closed-house conditions for 12 hours before setup and throughout the 48-hour recording window, with normal entry and exit allowed. Our monitor logs hourly pCi/L, humidity, pressure, and movement so you have reliable readings before your contingency deadline.'
      },
    ],
    'mold-testing': [
      {
        q: 'Should I test for mold if a home only smells slightly musty in the crawlspace or basement?',
        a: 'A musty smell usually points to high moisture, wood rot, or hidden leaks rather than something an air freshener fixes. Bundling mold and indoor air testing with a full home inspection is $295 ($395 standalone; +$75 per extra sample). We collect 1 outdoor control and 2 indoor spore-trap cassettes, pair them with thermal moisture scanning to locate the leak source, and return independent accredited lab counts in 24 to 48 hours.'
      },
      {
        q: 'What happens if lab spore counts come back elevated during Georgia due diligence?',
        a: 'You receive a written spore comparison showing indoor versus outdoor levels along with the moisture source we found. That gives your agent factual lab results to request targeted remediation and moisture correction before closing. Qualifying full residential inspections also include up to $2,250 in mold remediation coverage under our $10,000 Elite Master Warranty.'
      },
    ],
    'commercial-property-inspection': [
      {
        q: 'How do buyers use a Commercial Property Condition Assessment for SBA or bank financing in Metro Atlanta?',
        a: 'Our two-inspector team checks low-slope TPO, EPDM, and modified-bitumen roofs by thermal aerial, 3-phase electrical distribution gear, rooftop HVAC units, plumbing risers, parking drainage, and masonry exteriors. You receive immediate safety items plus 1-to-5-year capital reserve cost tables within 24 to 48 hours to support underwriting and lease negotiations. Note that we don’t perform ADA assessments; call (678) 480-2110 for a property-specific quote.'
      },
      {
        q: 'Which commercial building types do you inspect across the 20 Metro Atlanta counties?',
        a: 'We inspect retail plazas, medical offices, flex warehouses, small multi-family buildings, and light industrial sites across Fulton, DeKalb, Gwinnett, Cobb, and surrounding counties. Call (678) 480-2110 with the square footage, roof type, and tenant count for an accurate quote.'
      },
    ],
    'condo-townhome-inspection': [
      {
        q: 'How much does a condo vs. townhome inspection cost in Metro Atlanta?',
        a: 'Condos (interior and HOA-managed exterior) start From $295 up to 1,000 sq ft, $335 for 1,001 to 1,500 sq ft, $375 for 1,501 to 2,000 sq ft, and +$45 per 500 sq ft above that. Townhomes follow our Single-Family schedule starting From $345 because we inspect the roof, exterior siding, drainage, and full attic or crawlspace as well.'
      },
      {
        q: 'Why get a condo inspection if the HOA covers the roof and exterior?',
        a: 'HOA coverage stops at your drywall in most Georgia condo associations. You still pay for HVAC failures, electrical panel hazards, water heater pan leaks, polybutylene supply lines, and concealed moisture from an upstairs unit. Our calibrated infrared thermal scan spots active moisture behind ceilings and walls before closing.'
      },
    ],
    'rental-property-inspection': [
      {
        q: 'Can landlords book a rental property inspection in Cobb, DeKalb, Fulton, or Gwinnett counties?',
        a: 'Yes. We inspect single-family rentals and townhomes starting From $345 and condos starting From $295 across all 20 Metro Atlanta counties. You get a timestamped interactive digital report within 24 hours covering roof, HVAC, plumbing, electrical safety, and moisture checks.'
      },
      {
        q: 'Do you also handle South Fulton rental compliance or short-term rental (STR) inspections?',
        a: 'Yes. If you operate a South Fulton rental or an Airbnb/VRBO short-term rental in Metro Atlanta, call (678) 480-2110 for a quote on our dedicated compliance and safety checklist inspection.'
      },
    ],
    'investor-due-diligence-inspection': [
      {
        q: 'Can I add a repair cost estimate to my investor inspection for rehab budgeting?',
        a: 'Yes. You can add our Itemized Contractor Repair Cost Estimate for $85 bundled ($125 standalone), priced from regional contractor cost data. You can also preview Metro Atlanta trade ranges right now in our Repair Credit Calculator at /repair-credit-calculator.'
      },
      {
        q: 'What extra fees apply to older fixer-uppers or homes with unfinished crawlspaces?',
        a: 'Single-family homes start From $345 (scaling by square footage). Add $75 each for an unfinished crawlspace, an unfinished basement, or a vintage home 50+ years old. Sewer scope camera checks, radon testing (From $175 locally), and mold lab testing ($295 bundled) can be scheduled in the same visit.'
      },
    ],
    'luxury-estate-inspection': [
      {
        q: 'How is a 5,000+ sq ft luxury estate inspection priced in Metro Atlanta?',
        a: 'Our transparent square-footage schedule runs $725 for 4,501 to 5,000 sq ft, $810 for 5,001 to 5,500 sq ft, $895 for 5,501 to 6,000 sq ft, and custom quotes from $895 + $0.20/sq ft above 6,000 sq ft. Detached guest houses or pool houses start From $150 (call to confirm scope), and pool and spa checks are quoted at (678) 480-2110.'
      },
      {
        q: 'Does Foresight inspect stucco or EIFS on luxury homes in Atlanta?',
        a: 'No. We state our scope upfront: Foresight Home Inspections does not perform EIFS, synthetic stucco, hard-coat stucco, or ADA evaluations. If a luxury estate has EIFS or stucco cladding, we recommend pairing our full structural and mechanical inspection with a dedicated stucco moisture specialist.'
      },
    ],
    'fha-va-loan-home-inspection': [
      {
        q: 'Does an FHA or VA appraisal replace an independent home inspection in Georgia?',
        a: 'No. A lender appraisal checks market value and a brief list of minimum property requirements for the bank. It does not crawl the attic, test every breaker, inspect crawlspace joists, or run infrared thermal scans. An independent buyer inspection (From $345 for homes, From $295 for condos) protects your equity and helps you catch items that could delay lender sign-off.'
      },
      {
        q: 'Can Foresight coordinate the Official Georgia Termite/WDO letter required for my VA or FHA loan?',
        a: 'Yes. Through our licensed pest control partners, we coordinate the Official Georgia Wood Infestation Report (WDO clearance letter) alongside your home inspection so you meet lender closing deadlines. Call (678) 480-2110 for a WDO quote.'
      },
    ],
  };

  const scenarioFaqs = SCENARIO_FAQS_BY_SERVICE[canonicalService] || [];

  const activeFaqs = [
    ...((pseoMatch?.faqs && pseoMatch.faqs.length > 0)
      ? pseoMatch.faqs.map(f => ({
          q: f.q.replace(/{city}/g, 'Metro Atlanta'),
          a: f.a.replace(/{city}/g, 'Metro Atlanta')
        }))
      : defaultFaqs),
    complexFanOutFaq,
    ...scenarioFaqs,
  ];

  const matchedVideo = getVideoForServiceSlug(canonicalService) || (
    (canonicalService === 'buyer-inspection' || canonicalService === 'pre-listing-inspection')
      ? {
          slug: 'complete-home-systems-diagnostic',
          title: 'Foresight Home Inspections: Complete Home Systems Walkthrough Video',
          description: 'Lead Certified Master Inspector® Christopher Boykin walks through a two-inspector Metro Atlanta check covering HVAC, 200A breaker panels, crawlspaces, and infrared thermal scans.',
          videoUrl: '/videos/foresight-home-systems.mp4',
          posterUrl: '/images/home-systems-poster.webp',
          durationIso: 'PT1M19S',
          durationDisplay: '1:19',
          uploadDate: '2026-09-13T22:00:00Z',
          takeaways: [
            'Two certified inspectors split structural/roof/crawlspace and mechanical/electrical/thermal systems in parallel.',
            'Includes calibrated infrared thermal camera scans and 4K aerial roof checks with same-day interactive digital reporting.',
          ],
        }
      : null
  );

  const serviceImages = {
    'sewer-scope-inspection': `${SITE_URL}/images/sewer-scope.webp`,
    'pool-spa-inspection': `${SITE_URL}/images/pool-inspecting.webp`,
    'pool-inspection': `${SITE_URL}/images/pool-inspecting.webp`,
    'thermal-imaging': `${SITE_URL}/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp`,
    'mold-testing': `${SITE_URL}/images/christopher-boykin-mold-air-quality-testing-atlanta-ga.webp`,
    'mold-inspection': `${SITE_URL}/images/christopher-boykin-mold-air-quality-testing-atlanta-ga.webp`,
    'termite-inspection': `${SITE_URL}/images/christopher-boykin-termite-wdo-inspection-atlanta-ga.webp`,
    'termite-wdo-inspection': `${SITE_URL}/images/christopher-boykin-termite-wdo-inspection-atlanta-ga.webp`,
    'radon-testing': `${SITE_URL}/images/christopher-boykin-radon-testing-atlanta-ga.webp`,
    '11-month-warranty-inspection': `${SITE_URL}/images/gas-meter.webp`,
    'pre-listing-inspection': `${SITE_URL}/images/crawlspace.webp`,
    'new-construction-inspection': `${SITE_URL}/images/christopher-boykin-pre-drywall-new-construction-inspection-atlanta-ga.webp`,
    'pre-drywall-inspection': `${SITE_URL}/images/christopher-boykin-pre-drywall-new-construction-inspection-atlanta-ga.webp`,
    'commercial-property-inspection': `${SITE_URL}/images/drone-2.webp`,
    'buyer-inspection': `${SITE_URL}/images/foresight-two-inspector-team-atlanta-ga.webp`,
    'home-buyer-inspection': `${SITE_URL}/images/foresight-two-inspector-team-atlanta-ga.webp`,
    'condo-townhome-inspection': `${SITE_URL}/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp`,
    'rental-property-inspection': `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.webp`,
    'investor-due-diligence-inspection': `${SITE_URL}/images/crawlspace.webp`,
    'luxury-estate-inspection': `${SITE_URL}/images/drone-2.webp`,
    'fha-va-loan-home-inspection': `${SITE_URL}/images/foresight-two-inspector-team-atlanta-ga.webp`
  };
  const serviceFieldPhotos = {
    'radon-testing': { src: '/images/christopher-boykin-radon-testing-atlanta-ga.webp', alt: 'Christopher Boykin placing a 48-hour continuous electronic radon monitor in a Metro Atlanta basement', caption: '48-hour continuous electronic radon monitoring placed on site in Metro Atlanta.' },
    'termite-inspection': { src: '/images/christopher-boykin-termite-wdo-inspection-atlanta-ga.webp', alt: 'Christopher Boykin inspecting brick foundation and wood sill plate for termite and WDO clearance in Atlanta, GA', caption: 'Checking foundation sill plates and crawlspace access for Official Georgia WDO clearance.' },
    'termite-wdo-inspection': { src: '/images/christopher-boykin-termite-wdo-inspection-atlanta-ga.webp', alt: 'Christopher Boykin inspecting brick foundation and wood sill plate for termite and WDO clearance in Atlanta, GA', caption: 'Checking foundation sill plates and crawlspace access for Official Georgia WDO clearance.' },
    'mold-testing': { src: '/images/christopher-boykin-mold-air-quality-testing-atlanta-ga.webp', alt: 'Christopher Boykin setting up a calibrated mold spore-trap indoor air quality pump in Metro Atlanta', caption: 'Calibrated indoor spore-trap air sampling paired with an outdoor control baseline.' },
    'new-construction-inspection': { src: '/images/christopher-boykin-pre-drywall-new-construction-inspection-atlanta-ga.webp', alt: 'Christopher Boykin and a second certified inspector checking Phase 1 pre-drywall wood framing in Metro Atlanta, GA', caption: 'Two certified inspectors check pre-drywall framing, hurricane ties, and rough-in plumbing before walls close.' },
    'pre-drywall-inspection': { src: '/images/christopher-boykin-pre-drywall-new-construction-inspection-atlanta-ga.webp', alt: 'Christopher Boykin and a second certified inspector checking Phase 1 pre-drywall wood framing in Metro Atlanta, GA', caption: 'Two certified inspectors check pre-drywall framing, hurricane ties, and rough-in plumbing before walls close.' },
    'sewer-scope-inspection': { src: '/images/sewer-scope.webp', alt: 'Christopher Boykin feeding a fiber-optic sewer camera into a residential cleanout in Atlanta, GA', caption: 'HD fiber-optic sewer lateral camera check from the yard cleanout to the street main.' },
    'pool-inspection': { src: '/images/pool-inspecting.webp', alt: 'Christopher Boykin inspecting residential pool equipment and water safety in Metro Atlanta', caption: 'Full pump, filter, heater, shell, and electrical GFCI safety bonding check.' },
    'pool-spa-inspection': { src: '/images/pool-inspecting.webp', alt: 'Christopher Boykin inspecting residential pool equipment and water safety in Metro Atlanta', caption: 'Full pump, filter, heater, shell, and electrical GFCI safety bonding check.' },
    '11-month-warranty-inspection': { src: '/images/gas-meter.webp', alt: 'Christopher Boykin checking a gas water heater with a combustible gas detector in Atlanta, GA', caption: 'Month-11 mechanical, structural, and gas safety inspection before your builder warranty expires.' },
    'pre-listing-inspection': { src: '/images/crawlspace.webp', alt: 'Two certified Foresight home inspectors checking encapsulated crawlspace joists in Metro Atlanta, GA', caption: 'Two certified inspectors walk your structure and crawlspace before hitting the MLS.' },
    'buyer-inspection': { src: '/images/foresight-two-inspector-team-atlanta-ga.webp', alt: 'Christopher Boykin and Foresight Home Inspections diverse certified two-inspector team in Metro Atlanta, GA', caption: 'Two certified inspectors check structural and mechanical systems together on every home.' },
    'home-buyer-inspection': { src: '/images/foresight-two-inspector-team-atlanta-ga.webp', alt: 'Christopher Boykin and Foresight Home Inspections diverse certified two-inspector team in Metro Atlanta, GA', caption: 'Two certified inspectors check structural and mechanical systems together on every home.' },
    'condo-townhome-inspection': { src: '/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp', alt: 'Christopher Boykin scanning condo ceilings and walls with a calibrated infrared thermal camera in Atlanta, GA', caption: 'Calibrated infrared thermal imaging checks condo ceilings and shared walls for concealed leaks.' },
    'rental-property-inspection': { src: '/images/two-inspectors-electrical-panel-inspection.webp', alt: 'Two certified Foresight inspectors checking an electrical panel and life-safety systems in a Metro Atlanta rental home', caption: 'Two certified inspectors check electrical panels, HVAC, plumbing, and life-safety items for Metro Atlanta landlords.' },
    'investor-due-diligence-inspection': { src: '/images/crawlspace.webp', alt: 'Two certified Foresight inspectors checking crawlspace framing and plumbing lines for an Atlanta real estate investor', caption: 'Parallel structural and mechanical evaluation pinpoints high-cost defects before Georgia due diligence closes.' },
    'luxury-estate-inspection': { src: '/images/drone-2.webp', alt: 'Two certified Foresight home inspectors reviewing 4K aerial roof imagery at a Metro Atlanta luxury estate', caption: 'Two CMI-led inspectors pair 4K aerial roof checks with thermal moisture scans on 4,500 to 6,000+ sq ft estates.' },
    'fha-va-loan-home-inspection': { src: '/images/foresight-two-inspector-team-atlanta-ga.webp', alt: 'Christopher Boykin and Foresight Home Inspections certified two-inspector team conducting an FHA and VA buyer inspection in Metro Atlanta, GA', caption: 'Independent two-inspector evaluation flags lender safety items and major defects before your FHA or VA appraisal.' },
  };
  const activeFieldPhoto = serviceFieldPhotos[canonicalService] || { src: '/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp', alt: 'Christopher Boykin and a certified inspector scanning a Metro Atlanta home with a calibrated infrared thermal camera', caption: 'Two certified inspectors with calibrated infrared thermal imaging and same-day digital reports.' };
  const primaryProductImage = serviceImages[canonicalService] || `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.webp`;

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": serviceData.name,
    "description": serviceData.description,
    "image": primaryProductImage,
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": ["#aeo-direct-answer", "h1"]
    },
    "provider": {
      "@id": `${SITE_URL}/#business`
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${SITE_URL}/services/${canonicalService}#webpage`,
      "url": `${SITE_URL}/services/${canonicalService}`,
      "dateModified": "2026-12-29",
      "reviewedBy": {
        "@type": "Person",
        "@id": `${SITE_URL}/#person-christopher-boykin`,
        "name": "Christopher Boykin"
      }
    },
    ...(serviceData.price !== 'Call for Quote' && serviceData.price.match(/\d+/) ? {
      "offers": {
        "@type": "Offer",
        "price": `${serviceData.price.match(/\d+/)[0]}.00`,
        "priceCurrency": "USD",
        "priceSpecification": {
          "@type": "UnitPriceSpecification",
          "price": `${serviceData.price.match(/\d+/)[0]}.00`,
          "priceCurrency": "USD",
          "unitText": "starting",
          "description": `Starting at ${serviceData.price.replace(/^From\s+/i, '')}`
        },
        "priceValidUntil": "2027-12-31",
        "validThrough": "2027-12-31",
        "validFrom": "2026-01-01",
        "availability": "https://schema.org/InStock",
        "url": `${SITE_URL}/services/${canonicalService}`
      }
    } : {})
  };

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": `${serviceData.name} Package in Metro Atlanta`,
    "description": `Full ${serviceData.name.toLowerCase()} in Metro Atlanta led by Certified Master Inspector Christopher Boykin of Foresight Home Inspections. Includes two certified inspectors, thermal imaging, aerial roof photos, a digital report within 24 hours, and up to $35,000 in combined warranty protection on qualifying home inspections.`,
    "image": [
      primaryProductImage,
      `${SITE_URL}/images/luxury-home.jpg`,
      `${SITE_URL}/images/Logopng.png`
    ],
    "sku": `FHI-HUB-${canonicalService.toUpperCase()}`,
    "brand": {
      "@type": "Brand",
      "name": "Foresight Home Inspections"
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "53",
      "bestRating": "5",
      "worstRating": "1"
    }
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": activeFaqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a.replace(/<[^>]*>/g, '')
      }
    }))
  };

  const isQuoteByPhone = serviceData.price === 'Call for Quote';
  const featuredSlugs = new Set([
    'atlanta', 'alpharetta', 'marietta', 'decatur', 'sandy-springs', 'roswell',
    'johns-creek', 'smyrna', 'lawrenceville', 'dunwoody', 'kennesaw', 'lithonia',
    'peachtree-corners', 'cumming', 'acworth'
  ]);
  const getCitySlug = (city) => city.Slug || city['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const featuredCities = cities.filter((city) => featuredSlugs.has(getCitySlug(city)));
  const remainingCities = cities.filter((city) => !featuredSlugs.has(getCitySlug(city)));
  const pseoServices = [
    'radon-testing', 'termite-inspection', 'sewer-scope-inspection',
    'new-construction-inspection', 'pool-inspection', 'pre-listing-inspection',
    'mold-testing', 'buyer-inspection', '11-month-warranty-inspection',
    'commercial-property-inspection', 'pre-drywall-inspection'
  ];
  const getCityHref = (citySlug) => pseoServices.includes(canonicalService)
    ? `/services/${canonicalService}/${citySlug}`
    : `/service-areas/${citySlug}`;

  const videoJsonLd = matchedVideo ? {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": `${SITE_URL}/services/${canonicalService}#video`,
    "name": matchedVideo.title,
    "description": matchedVideo.description,
    "thumbnailUrl": [`${SITE_URL}${matchedVideo.posterUrl}`],
    "uploadDate": matchedVideo.uploadDate,
    "duration": matchedVideo.durationIso,
    "contentUrl": `${SITE_URL}${matchedVideo.videoUrl}`,
    "inLanguage": "en-US",
    "author": { "@id": `${SITE_URL}/#person-christopher-boykin` },
    "publisher": { "@id": `${SITE_URL}/#business` }
  } : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      {videoJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd).replace(/</g, '\\u003c') }}
        />
      )}

      <section className="service-hero">
        <div className="container" style={{ maxWidth: '880px' }}>
          <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.16)', color: 'var(--color-gold)', border: '1px solid rgba(212, 175, 55, 0.45)', marginBottom: '1.1rem' }}>
            Metro Atlanta Certified Inspection Service
          </span>
          <h1 style={{ fontSize: 'clamp(1.9rem, 4vw, 2.9rem)', fontWeight: 800, color: '#FFFFFF', marginBottom: '1rem', lineHeight: 1.18 }}>
            {serviceData.name} in Metro Atlanta
          </h1>
          <p style={{ fontSize: '1.08rem', color: '#E2E8F0', lineHeight: 1.65, maxWidth: '720px', margin: '0 auto 1.65rem' }}>
            {serviceData.headline}. {isQuoteByPhone ? <>Call <strong style={{ color: 'var(--color-gold)' }}>(678) 480-2110</strong> for a custom quote.</> : <>Transparent pricing starting at <strong style={{ color: 'var(--color-gold)' }}>{serviceData.price.replace(/^From\s+/i, '')}</strong>.</>}
          </p>
          <div className="service-hero-ctas">
            {isQuoteByPhone ? (
              <>
                <a href="tel:678-480-2110" className="btn btn-gold service-hero-btn">
                  Call (678) 480-2110 for Quote
                </a>
                <a
                  href={`sms:+16784802110?body=${encodeURIComponent(`Hi Christopher, I need a quote for ${serviceData.name} in Metro Atlanta.`)}`}
                  className="btn btn-outline-light service-hero-btn"
                >
                  Text Us for a Quote
                </a>
              </>
            ) : (
              <>
                <Link prefetch={false} href="/quote" className="btn btn-gold service-hero-btn">
                  Get Instant Quote ({serviceData.price})
                </Link>
                <a
                  href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-light service-hero-btn"
                >
                  Schedule Online 24/7
                </a>
              </>
            )}
          </div>
          <div>
            {isQuoteByPhone ? (
              <Link prefetch={false} href="/quote" className="service-hero-sublink">
                Bundling with a full home inspection? Get an instant home quote &rarr;
              </Link>
            ) : (
              <a href="tel:678-480-2110" className="service-hero-sublink">
                Questions before booking? Call (678) 480-2110
              </a>
            )}
          </div>
          <div className="service-hero-trust">
            <span>4.8/5 Google Rating (53 Reviews)</span>
            <span aria-hidden="true">&bull;</span>
            <span>2 Certified Inspectors</span>
            <span aria-hidden="true">&bull;</span>
            <span>Under 24-Hour Digital Report</span>
          </div>
        </div>
      </section>

      {/* ── AEO / GEO DIRECT ANSWER SUMMARY BOX (AI Overviews & LLM Scraping) ── */}
      <section style={{ background: '#F8FAFC', padding: '2rem 0', borderBottom: '1px solid #E2E8F0' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', borderLeft: '5px solid var(--color-gold)', borderRadius: 'var(--radius-md)', padding: '1.5rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <h2 style={{ fontSize: '1.15rem', color: '#0F172A', margin: 0, fontWeight: 700 }}>
                How much does a {serviceData.name.toLowerCase()} cost in Metro Atlanta and what is included?
              </h2>
              <span style={{ fontSize: '0.78rem', background: '#F8FAFC', color: '#334155', border: '1px solid #CBD5E1', padding: '0.2rem 0.6rem', borderRadius: '4px', fontWeight: 600 }}>
                Reviewed by Christopher Boykin, CMI #MICB-1082 &bull; Updated Dec 2026
              </span>
            </div>
            <p id="aeo-direct-answer" style={{ fontSize: '0.975rem', lineHeight: 1.65, color: '#334155', margin: '0 0 0.85rem 0' }}>
              {canonicalService === 'sewer-scope-inspection' ? (
                <>Sewer scope pricing is quoted by phone because the camera work is contracted out and the final cost depends on cleanout access. A house with an exterior cleanout is the simplest case. If we have to pull a toilet to reach the line, the quote changes. Call <strong>(678) 480-2110</strong> and we will price it together with your home inspection. The camera runs from the cleanout toward the street main or septic tank, and you get video of roots, cracks, bellies and joint breaks. The recording is yours to share with your agent and the seller. Replacing a failed sewer line can cost $5,000 to $25,000, and homeowners insurance rarely covers it. Older homes with big trees in the yard are where we find trouble most often. Booking the scope inside your Georgia due diligence window lets you ask for repairs or a credit before you own the pipe.</>
              ) : canonicalService === 'radon-testing' ? (
                <>Continuous 48-hour radon testing starts <strong>From $175</strong>. Call <strong>(678) 480-2110</strong> to confirm distance, because properties in the outer ring of Metro Atlanta are contracted out. We place an electronic monitor on the lowest livable level, keep the house closed up, and collect hourly readings for two days. The monitor also logs temperature, air pressure and movement, so a moved or tampered device shows up in the data. You get a digital report the same day the test ends, and it follows EPA testing rules. North Georgia sits on granite soil, so levels can change from one street to the next, even for homes on a slab. The <a href="https://www.epa.gov/radon" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-red)', textDecoration: 'underline' }}>EPA</a> and the <a href="https://radon.uga.edu/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-red)', textDecoration: 'underline' }}>UGA Radon Program</a> recommend fixing a home at 4.0 pCi/L or higher. A fix often costs $1,200 to $1,800, and many buyers ask the seller to cover it. Testing early in your contingency window leaves time to negotiate.</>
              ) : canonicalService === 'mold-testing' ? (
                <>Mold and air quality testing is <strong>$295 bundled</strong> with a home inspection and <strong>$395 standalone</strong>. Each extra sample adds $75. Surface swabs and species identification are available if you want them. We collect one outdoor control sample and two indoor spore-trap samples, then send them to an accredited independent lab. Results come back in 24 to 48 hours with spore types and counts for indoor versus outdoor air. Infrared moisture scanning helps us trace damp walls, ceilings and crawlspaces to the source. Tell us which rooms worry you, and we will pick the sample spots with you. Georgia humidity and vented crawlspaces make hidden mold common, so a musty smell is worth checking. If the counts come back high, your report gives you facts to ask for cleanup and moisture repairs before closing. Qualifying full inspections also carry up to $2,250 in mold coverage under our $10,000 Elite Master Warranty.</>
              ) : canonicalService === 'commercial-property-inspection' ? (
                <>Commercial real estate due diligence inspection services are quoted by phone at <strong>(678) 480-2110</strong>. Have the square footage, roof type and tenant count handy when you call. Two certified inspectors, led by Christopher Boykin, complete a property condition assessment. They check flat roofs, rooftop HVAC units, three-phase electrical gear, plumbing, parking drainage and building exteriors. Share your address and closing date, and we&apos;ll confirm scope and timing. Your report lists urgent safety items first, then repair and replacement cost tables for the next one to five years. Lenders and investors can use those tables for underwriting and lease talks. We deliver the report within 24 to 48 hours. We cover retail, office, medical, warehouse and small multifamily buildings across the 20 Metro Atlanta counties we serve. We do not perform ADA assessments, so plan on a separate specialist for that part of your due diligence.</>
              ) : canonicalService === '11-month-warranty-inspection' ? (
                <>An 11-month builder warranty inspection with Foresight starts <strong>From $345</strong> for a house or townhome and <strong>From $295</strong> for a condo. Book it around month 10 or 11, so you have a few weeks before your one-year warranty ends. Year one is when lumber shrinks, foundations settle and roof flashing starts to leak. Two certified inspectors check the attic, roof, HVAC, plumbing, electrical and crawlspace or slab, with free infrared thermal imaging. Typical findings include attic duct leaks, loose flashing, settlement cracks and moisture in crawlspaces. You get a photo-backed punch list sorted by trade, and you can send it straight to your builder&apos;s warranty portal. A clear, dated list with photos is hard for a builder to ignore. The report arrives within 24 hours. The builder then fixes defects at their cost, instead of you paying for them later. Call <strong>(678) 480-2110</strong> if you are not sure of your warranty dates.</>
              ) : canonicalService === 'pre-drywall-inspection' ? (
                <>Pre-drywall inspections with Foresight start <strong>From $275</strong> for homes up to 2,500 sq ft. Homes of 2,501 to 4,000 sq ft are $325, homes of 4,001 to 5,500 sq ft are $375, and larger homes are custom quoted from $425. We visit after framing, rough plumbing, electrical and HVAC are in, and before insulation and drywall close the walls. Two certified inspectors check framing, trusses, nail plates, wire routing, duct runs and window flashing while everything is still visible. Problems such as notched studs or a missing nail plate are far easier to fix now. You get a photo-backed punch list your builder&apos;s trades can fix while the walls are open. The final walk-through of the finished home is a separate new construction inspection, <strong>From $345</strong>. Book as soon as your builder sets the rough-in dates, ideally two to three days before insulation starts. Call <strong>(678) 480-2110</strong> with questions.</>
              ) : canonicalService === 'new-construction-inspection' ? (
                <>A final new construction inspection with Foresight starts <strong>From $345</strong> and follows our single-family schedule, up to $895 at 6,000 sq ft. Estates over 6,000 sq ft are custom quoted. County sign-off checks minimum safety codes, and a builder walk-through is a quick look at cosmetics. Neither one is a second set of eyes working for you. Two certified inspectors check the roof, attic, crawlspace, electrical, plumbing and HVAC, with free infrared thermal imaging. You get an interactive digital report within 24 hours that doubles as a builder punch list. Your builder gets clear photos and plain notes instead of a vague list of complaints. Book three to five days before your walk-through so fixes can happen before closing. Many buyers add a pre-drywall inspection from $275 while the walls are open, and an 11-month warranty inspection from $345 a year later. Call <strong>(678) 480-2110</strong> to plan the phases.</>
              ) : canonicalService === 'pre-listing-inspection' ? (
                <>A pre-listing inspection with Foresight starts <strong>From $345</strong> for a house or townhome and <strong>From $295</strong> for a condo. You get the same interactive digital report a buyer&apos;s inspector would write, before your listing goes live. Two certified inspectors check the roof, structure, electrical, plumbing, HVAC and attic, and free infrared thermal imaging is included. That lets you fix items on your own schedule, collect your own contractor bids, or disclose problems up front. Surprises found during a buyer&apos;s due diligence period often stall negotiations or end contracts. Knowing the home&apos;s condition first gives you steadier footing at the table. Homes 50 or more years old add $75, and so do unfinished crawlspaces and basements. Reports arrive within 24 hours, so you can still hit your listing date. You can also share the report with buyers to show the home was cared for. Call <strong>(678) 480-2110</strong> with questions.</>
              ) : canonicalService === 'buyer-inspection' ? (
                <>A home inspection with Foresight starts <strong>From $345</strong> for a house or townhome and <strong>From $295</strong> for a condo. The price rises with square footage, up to $895 at 6,000 sq ft. Estates over 6,000 sq ft are quoted by phone. Homes 50 or more years old add $75, and so do unfinished crawlspaces and unfinished basements. Two certified inspectors, led by Christopher Boykin, walk the home together. Free infrared thermal imaging comes with every visit, and up to $35,000 in protection is included with a $0 deductible. You get an interactive digital report within 24 hours. Call or text us if your due diligence window is short. In-house add-ons are mold and air quality testing at $295 with your inspection, DeKalb low-flow plumbing checks at $75, and repair estimates at $85. Radon starts From $175. Sewer scope, termite and pool work are quoted by phone at <strong>(678) 480-2110</strong>.</>
              ) : canonicalService === 'pool-inspection' ? (
                <>Pool and spa inspections are quoted by phone at <strong>(678) 480-2110</strong>. Call us, tell us about the pool, and we will price it together with your home inspection so everything happens on one schedule. The pool check covers the pump, filter, heater, pipes and shell. It also covers safety items such as GFCI protection, electrical bonding, self-latching gates and drain covers. We also look at plaster or liner wear, coping and patio drainage around the pool. Findings go into your interactive digital report within 24 hours. Equipment and shell repairs can add up fast, so it pays to know the condition before closing. Tell us if the pool is gas heated or has a spa attached. Your Georgia due diligence period is short, so call early. A full home inspection from Foresight starts <strong>From $345</strong>, or <strong>From $295</strong> for a condo, with two certified inspectors and free infrared thermal imaging.</>
              ) : canonicalService === 'termite-inspection' ? (
                <>Termite and wood destroying organism inspections are quoted by phone at <strong>(678) 480-2110</strong>. Call us and we will coordinate the official Georgia Wood Infestation Inspection Report alongside your home inspection, so both land on one timeline. That keeps your closing date from slipping while you wait on paperwork. Lenders often ask for this report before a mortgage closes. Georgia sits in the highest-risk termite zone in North America, and termites often damage framing where nobody can see it. The inspection looks at crawlspaces, basements, sill plates, foundation edges and framing for active insects and past damage. It also flags carpenter ants, wood-boring beetles, wood rot and soil touching siding. Findings go into your report with photos. Tell us if the home has a slab or a crawlspace when you call. A full home inspection from Foresight starts <strong>From $345</strong>, or <strong>From $295</strong> for a condo, with free infrared thermal imaging.</>
              ) : canonicalService === 'str-short-term-rental-inspection' ? (
                <>Short-term rental inspections are quoted by phone at <strong>(678) 480-2110</strong>. We check what Airbnb and Vrbo hosts and investors need to know before guests arrive. That includes smoke and carbon monoxide alarms, egress windows and exit routes, handrails, water heater capacity, HVAC performance and the electrical panel. Infrared thermal imaging helps spot hot wiring and hidden moisture. Rentals see heavy use, so we also look at how the home&apos;s systems will hold up with a full house of guests. Hosts get a clear, photo-backed list of fixes to make before the first booking. Call us with the address and your expected guest count. You get a checklist that supports your city or county rental paperwork. Rules differ by city and county, so confirm your local requirements with the municipality. Two certified inspectors visit together, and your report arrives within 24 hours. A full home inspection starts <strong>From $345</strong>, or <strong>From $295</strong> for a condo.</>
              ) : (
                <>Foresight quotes {serviceData.name.toLowerCase()} by phone at <strong>(678) 480-2110</strong> across the 20 Metro Atlanta counties we serve. Call us and we will price it alone or together with a full home inspection. Christopher Boykin, a Certified Master Inspector (CMI #MICB-1082), leads a team of two certified inspectors on every job. You get an interactive digital report within 24 hours. A full home inspection starts <strong>From $345</strong> for a house or townhome and <strong>From $295</strong> for a condo, with free infrared thermal imaging and up to $35,000 in protection at a $0 deductible. Homes 50 or more years old add $75, and so do unfinished crawlspaces and basements. Radon testing starts From $175. Sewer scope, termite and pool work are quoted by phone. We do not perform ADA or stucco inspections, so tell us what you need and we will say plainly whether we can help.</>
              )}
            </p>
            <p style={{ fontSize: '0.86rem', color: '#475569', margin: '0 0 0.85rem 0', paddingLeft: '0.75rem', borderLeft: '3px solid #CBD5E1' }}>
              Clear photo documentation before your Georgia deadline closes turns repair guesswork into concrete numbers you can act on.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.75rem', paddingTop: '0.85rem', borderTop: '1px solid #E2E8F0', fontSize: '0.85rem', color: '#475569' }}>
              <div><strong>Lead Credential:</strong> Certified Master Inspector® (CMI)</div>
              <div><strong>Inspection Team:</strong> 2 Certified Inspectors (100% of jobs)</div>
              <div><strong>Coverage:</strong> Dedicated Structural + Mechanical Pair</div>
              <div><strong>Turnaround:</strong> Under 24 Hours (Same-Day Avg.)</div>
              <div><strong>Google Rating:</strong> 4.8/5.0 (53 Verified Reviews)</div>
              <div><strong>Protection:</strong> Up to $35,000 ($0 Deductible)</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: '#FFFFFF', padding: '4.5rem 0' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2rem', color: '#0F172A', fontWeight: 800, marginBottom: '1rem' }}>
              Why Choose Foresight for {serviceData.name}?
            </h2>
            <p style={{ fontSize: '1.1rem', color: '#334155', lineHeight: 1.8, marginBottom: '1.5rem' }}>
              {serviceData.description}
            </p>
            <figure style={{ margin: '0 0 1.75rem 0', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 'var(--radius-lg)', padding: '1rem', display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <Image
                src={activeFieldPhoto.src}
                alt={activeFieldPhoto.alt}
                width={820}
                height={820}
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 240px"
                style={{ width: '220px', maxWidth: '100%', height: 'auto', borderRadius: 'var(--radius-md)', objectFit: 'cover', flexShrink: 0 }}
              />
              <figcaption style={{ flex: 1, minWidth: '220px', fontSize: '0.96rem', color: '#334155', lineHeight: 1.6 }}>
                <strong style={{ display: 'block', color: '#0F172A', marginBottom: '0.25rem' }}>Foresight Two-Inspector Team &bull; Metro Atlanta Field Photo</strong>
                {activeFieldPhoto.caption}
              </figcaption>
            </figure>

            {canonicalService === 'new-construction-inspection' && (
              <div className="service-cert-banner">
                <Image src="/images/internachi_new_construction_inspector.webp" alt="InterNACHI Certified New Construction Inspector" width={140} height={95} style={{ height: '90px', width: 'auto', objectFit: 'contain' }} />
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <h3 style={{ color: 'var(--color-gold)', margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>InterNACHI® Certified New Construction Inspector</h3>
                  <p style={{ margin: '0.35rem 0 0', color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.5 }}>
                    Christopher Boykin holds a specialty certification for new-build homes, checking your foundation before concrete pours, framing before drywall, and systems before closing.
                  </p>
                </div>
              </div>
            )}

            {canonicalService === '11-month-warranty-inspection' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: '#0F172A', color: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', border: '1px solid rgba(212,175,55,0.3)', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <Image src="/images/11-month-warranty-logo.webp" alt="InterNACHI Certified 11th Month Warranty Inspector" width={100} height={100} style={{ height: '90px', width: 'auto', objectFit: 'contain' }} />
                  <Image src="/images/internachi_new_construction_inspector.webp" alt="InterNACHI Certified New Construction Inspector" width={140} height={95} style={{ height: '90px', width: 'auto', objectFit: 'contain' }} />
                </div>
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <h3 style={{ color: 'var(--color-gold)', margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>InterNACHI® Certified 11th Month Warranty Inspector</h3>
                  <p style={{ margin: '0.35rem 0 0', color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.5 }}>
                    Built for 1-year builder warranties across Metro Atlanta, including{' '}
                    <Link href="/services/11-month-warranty-inspection/marietta" style={{ color: 'var(--color-gold)', textDecoration: 'underline' }}>Marietta 11-month builder warranty inspections</Link>, East Cobb,{' '}
                    <Link href="/services/11-month-warranty-inspection/kennesaw" style={{ color: 'var(--color-gold)', textDecoration: 'underline' }}>Kennesaw 11-month builder warranty inspections</Link>, and Cherokee County new-build subdivisions. We check settling, attic trusses, and exterior seals to give you a clear photo list you can upload straight to your builder&apos;s warranty portal before month 12. See{' '}
                    <Link href="/service-areas/counties/cobb-county" style={{ color: 'var(--color-gold)', textDecoration: 'underline' }}>Cobb County home inspections</Link>{' '}
                    or get pricing in the{' '}
                    <Link href="/quote" style={{ color: 'var(--color-gold)', textDecoration: 'underline' }}>Home Inspection Quote &amp; Cost Calculator</Link>.
                  </p>
                </div>
              </div>
            )}

            {(canonicalService === 'thermal-imaging-inspection' || canonicalService === 'buyer-inspection' || canonicalService === 'home-buyer-inspection') && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: '#0F172A', color: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', border: '1px solid rgba(212,175,55,0.3)', flexWrap: 'wrap' }}>
                <Image src="/images/infrared-certified-white-text.webp" alt="InterNACHI Infrared Certified Inspector" width={100} height={100} style={{ height: '90px', width: 'auto', objectFit: 'contain' }} />
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <h3 style={{ color: 'var(--color-gold)', margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>InterNACHI® Infrared Certified® Inspector</h3>
                  <p style={{ margin: '0.35rem 0 0', color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.5 }}>
                    Infrared thermal cameras spot hidden plumbing leaks behind tile, hot electrical breakers, and missing attic insulation without damaging drywall. Included free on every inspection.
                  </p>
                </div>
              </div>
            )}

            {canonicalService === 'mold-testing' && (
              <div className="service-cert-banner" style={{ borderColor: 'rgba(52,211,153,0.3)' }}>
                <Image src="/images/internachi_moisture_intrusion_inspector.webp" alt="InterNACHI Certified Moisture Intrusion Inspector" width={90} height={90} style={{ height: '90px', width: 'auto', objectFit: 'contain' }} />
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <h3 style={{ color: '#34d399', margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>InterNACHI® Certified Moisture Intrusion Inspector</h3>
                  <p style={{ margin: '0.35rem 0 0', color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.5 }}>
                    Certified moisture and leak-tracing training. We spot damp wood, hidden condensation, and humid crawlspaces where mold grows before taking indoor air samples.
                  </p>
                </div>
              </div>
            )}

            {canonicalService === 'str-short-term-rental-inspection' && (
              <StrComplianceChecklist />
            )}

            <div className="service-overview-grid">
              <div style={{ background: '#F8FAFC', padding: '1.75rem', borderRadius: 'var(--radius-md)', border: '1px solid #E2E8F0', borderLeft: '4px solid var(--color-gold)' }}>
                <h3 style={{ fontSize: '1.18rem', color: '#0F172A', fontWeight: 700, marginBottom: '1rem' }}>
                  What&apos;s Included in Every Evaluation
                </h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                  {serviceData.included.map((item, idx) => (
                    <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', color: '#334155', fontSize: '0.96rem', lineHeight: 1.55 }}>
                      <span style={{ color: 'var(--color-gold)', fontWeight: 800 }}>✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="service-action-card">
                <div>
                  <span style={{ fontSize: '0.76rem', color: 'var(--color-gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {isQuoteByPhone ? 'Custom Property Quote' : 'Transparent Starting Rate'}
                  </span>
                  <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#FFFFFF', margin: '0.35rem 0 0.5rem', lineHeight: 1.2 }}>
                    {serviceData.price}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.92rem', color: '#CBD5E1', lineHeight: 1.55 }}>
                    {isQuoteByPhone
                      ? 'Book standalone or bundle alongside a full residential home inspection. Same-day digital report within 24 hours.'
                      : 'Includes two certified inspectors, calibrated infrared thermal scans, 4K aerial roof views, and up to $35,000 in protection.'}
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {isQuoteByPhone ? (
                    <>
                      <a href="tel:678-480-2110" className="btn btn-gold" style={{ width: '100%', minHeight: '48px' }}>
                        Call (678) 480-2110 for Quote
                      </a>
                      <Link prefetch={false} href="/quote" className="service-hero-sublink" style={{ fontSize: '0.88rem' }}>
                        Or price a full home inspection &rarr;
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link prefetch={false} href="/quote" className="btn btn-gold" style={{ width: '100%', minHeight: '48px' }}>
                        Calculate Instant Fee
                      </Link>
                      <a href="tel:678-480-2110" className="service-hero-sublink" style={{ fontSize: '0.88rem' }}>
                        Call (678) 480-2110 to book by phone
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div style={{ marginTop: '2rem', overflowX: 'auto', border: '1px solid #CBD5E1', borderRadius: 'var(--radius-md)', background: '#FFFFFF' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', textAlign: 'left' }}>
                <caption style={{ textAlign: 'left', padding: '0.7rem 1rem', background: '#0F172A', color: '#FFFFFF', fontWeight: 700, fontSize: '0.92rem' }}>
                  Foresight Two-Inspector Team vs. Solo Inspector (Metro Atlanta)
                </caption>
                <thead>
                  <tr style={{ background: '#F1F5F9', borderBottom: '1px solid #CBD5E1', color: '#0F172A' }}>
                    <th style={{ padding: '0.6rem 0.9rem' }}>Evaluation Factor</th>
                    <th style={{ padding: '0.6rem 0.9rem', color: 'var(--color-red)' }}>Foresight Two-Inspector Team</th>
                    <th style={{ padding: '0.6rem 0.9rem' }}>Typical Solo Inspector</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '0.55rem 0.9rem', fontWeight: 600 }}>Inspectors On Site</td>
                    <td style={{ padding: '0.55rem 0.9rem', fontWeight: 700, color: '#15803D' }}>2 Certified Inspectors (CMI-Led Parallel Review)</td>
                    <td style={{ padding: '0.55rem 0.9rem', color: '#475569' }}>1 Solo Inspector</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                    <td style={{ padding: '0.55rem 0.9rem', fontWeight: 600 }}>Infrared Thermal &amp; 4K Aerial</td>
                    <td style={{ padding: '0.55rem 0.9rem', fontWeight: 700, color: '#15803D' }}>
                      {serviceData.price === 'Call for Quote' ? 'Included on Full Home Inspections ($0 Upsell)' : 'Included Free ($0 Upsell)'}
                    </td>
                    <td style={{ padding: '0.55rem 0.9rem', color: '#475569' }}>$75–$150+ Extra or Omitted</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '0.55rem 0.9rem', fontWeight: 600 }}>Warranty Protection</td>
                    <td style={{ padding: '0.55rem 0.9rem', fontWeight: 700, color: '#15803D' }}>
                      {serviceData.price === 'Call for Quote' ? 'Up to $35,000 Included on Full Home Inspections ($0 Deductible)' : 'Up to $35,000 Combined ($0 Deductible)'}
                    </td>
                    <td style={{ padding: '0.55rem 0.9rem', color: '#475569' }}>None or High-Deductible Limited</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                    <td style={{ padding: '0.55rem 0.9rem', fontWeight: 600 }}>Report Delivery</td>
                    <td style={{ padding: '0.55rem 0.9rem', fontWeight: 700, color: '#0F172A' }}>Same-Day / Under 24 Hours (Interactive Digital)</td>
                    <td style={{ padding: '0.55rem 0.9rem', color: '#475569' }}>24–72 Hours (Static PDF)</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.55rem 0.9rem', fontWeight: 600 }}>
                      {serviceData.price === 'Call for Quote' ? `${serviceData.name} Rate` : `${serviceData.name} Starting Rate`}
                    </td>
                    <td style={{ padding: '0.55rem 0.9rem', fontWeight: 700, color: '#0F172A' }}>
                      {serviceData.price === 'Call for Quote' ? 'Call (678) 480-2110 for Quote (Quoted Separately)' : serviceData.price}
                    </td>
                    <td style={{ padding: '0.55rem 0.9rem', color: '#475569' }}>
                      {serviceData.price === 'Call for Quote' ? 'Varies by Property Scope' : '$425–$575+ Before Add-Ons'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <PractitionerProofCard />

      {matchedVideo && (
        <ServiceVideoEmbed
          title={matchedVideo.title}
          description={matchedVideo.description}
          videoUrl={matchedVideo.videoUrl}
          posterUrl={matchedVideo.posterUrl}
          durationDisplay={matchedVideo.durationDisplay}
          videoPageHref={`/videos/${matchedVideo.slug}`}
          takeaways={matchedVideo.takeaways}
        />
      )}

      {/* ── VISIBLE BUYER FAQ ACCORDION (Steve Chou Category Page Doctrine) ── */}
      <section className="section bg-white" style={{ padding: '3.5rem 0', borderTop: '1px solid #E2E8F0' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.15)', color: 'var(--color-gold)', border: '1px solid rgba(212, 175, 55, 0.4)', marginBottom: '0.75rem' }}>
              Frequently Asked Questions
            </span>
            <h2 style={{ fontSize: '2rem', color: '#0F172A', fontWeight: 800 }}>
              {serviceData.name} FAQs for Georgia Homeowners &amp; Buyers
            </h2>
          </div>
          <div>
            {activeFaqs.map((faq, i) => (
              <details key={i} className="faq-item" style={{ background: '#F8FAFC' }}>
                <summary style={{ color: '#0F172A', minHeight: '48px' }}>
                  {faq.q}
                </summary>
                <div className="faq-answer">
                  <p style={{ margin: 0, lineHeight: 1.7, color: '#334155', fontSize: '0.975rem' }}>
                    {faq.a}
                  </p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 87 City Silo Directory Grid */}
      <section className="section" style={{ background: '#F8FAFC', padding: '4rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
            <h2 style={{ fontSize: '2.1rem', color: '#0F172A', fontWeight: 800, marginBottom: '0.65rem' }}>
              {serviceData.name} Service Coverage by City
            </h2>
            <p style={{ color: '#475569', fontSize: '1.02rem', maxWidth: '680px', margin: '0 auto' }}>
              Select your city for local soil risks, municipal notes, and scheduling across all {cities.length} Metro Atlanta communities.
            </p>
          </div>

          <div className="service-city-grid">
            {featuredCities.map((city) => {
              const citySlug = getCitySlug(city);
              return (
                <Link key={citySlug} href={getCityHref(citySlug)} prefetch={false} className="service-city-link">
                  <span>{city['City Name']}</span>
                  <span style={{ color: 'var(--color-red)', fontSize: '0.85rem' }} aria-hidden="true">&rarr;</span>
                </Link>
              );
            })}
          </div>

          {remainingCities.length > 0 && (
            <details className="service-cities-more">
              <summary className="service-cities-summary">
                <span>View All {cities.length} Metro Atlanta Cities ({remainingCities.length} More)</span>
                <span aria-hidden="true">&#9662;</span>
              </summary>
              <div className="service-city-grid">
                {remainingCities.map((city) => {
                  const citySlug = getCitySlug(city);
                  return (
                    <Link key={citySlug} href={getCityHref(citySlug)} prefetch={false} className="service-city-link">
                      <span>{city['City Name']}</span>
                      <span style={{ color: 'var(--color-red)', fontSize: '0.85rem' }} aria-hidden="true">&rarr;</span>
                    </Link>
                  );
                })}
              </div>
            </details>
          )}

          <div
            aria-label="Authority and Calculator Hubs"
            style={{
              marginTop: '3rem',
              padding: '2rem',
              background: '#0F172A',
              color: '#FFFFFF',
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(212, 175, 55, 0.35)'
            }}
          >
            <div style={{ marginBottom: '1.25rem', textAlign: 'center' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-gold)' }}>
                Due Diligence Hubs &amp; Calculators
              </span>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF', margin: '0.35rem 0 0' }}>
                Explore Regional Codes, Defect Guides &amp; Lifespan Tools
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: '1rem' }}>
              <Link href="/service-areas/counties" prefetch={false} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 'var(--radius-sm)', padding: '1rem 1.15rem', textDecoration: 'none', color: '#FFFFFF' }}>
                <strong style={{ display: 'block', color: 'var(--color-gold)', marginBottom: '0.25rem' }}>20 Metro Atlanta Counties &rarr;</strong>
                <span style={{ fontSize: '0.88rem', color: '#CBD5E1' }}>Local county building codes, radon zones &amp; municipal guides</span>
              </Link>
              <Link href="/defects" prefetch={false} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 'var(--radius-sm)', padding: '1rem 1.15rem', textDecoration: 'none', color: '#FFFFFF' }}>
                <strong style={{ display: 'block', color: 'var(--color-gold)', marginBottom: '0.25rem' }}>Red-Flag Defect Guides &rarr;</strong>
                <span style={{ fontSize: '0.88rem', color: '#CBD5E1' }}>Polybutylene pipes, aluminum wiring, FPE panels &amp; crawlspace moisture</span>
              </Link>
              <Link href="/compare" prefetch={false} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 'var(--radius-sm)', padding: '1rem 1.15rem', textDecoration: 'none', color: '#FFFFFF' }}>
                <strong style={{ display: 'block', color: 'var(--color-gold)', marginBottom: '0.25rem' }}>Inspector Comparisons &rarr;</strong>
                <span style={{ fontSize: '0.88rem', color: '#CBD5E1' }}>Our two-inspector team vs. solo &amp; franchise companies</span>
              </Link>
              <Link href="/home-system-lifespan-calculator" prefetch={false} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 'var(--radius-sm)', padding: '1rem 1.15rem', textDecoration: 'none', color: '#FFFFFF' }}>
                <strong style={{ display: 'block', color: 'var(--color-gold)', marginBottom: '0.25rem' }}>System Lifespan Calculator &rarr;</strong>
                <span style={{ fontSize: '0.88rem', color: '#CBD5E1' }}>Georgia roof, HVAC &amp; water heater replacement cost grader</span>
              </Link>
            </div>
          </div>

          <div style={{ marginTop: '3.5rem', textAlign: 'center' }}>
            <GooglePreferredSource variant="card" />
          </div>
        </div>
      </section>
    </>
  );
}
