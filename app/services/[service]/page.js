import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import GooglePreferredSource from '../../components/GooglePreferredSource';
import StrComplianceChecklist from '../components/StrComplianceChecklist';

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
    metaDescription: '4.8★ Buyer home inspection in Atlanta, GA from $345 ($295 condos). 2 certified inspectors led by a CMI, free thermal, 4K drones & $35,000 warranty!',
    description: 'Every Foresight full home inspection includes two certified inspectors on site led by Christopher Boykin, Certified Master Inspector® (CMI). We evaluate the entire structural, mechanical, electrical, plumbing, roof, and attic systems, delivering comprehensive reports within 24 hours backed by up to $35,000 in combined warranty protection.',
    included: [
      'Two certified inspectors on site for 2x diagnostic thoroughness with zero solo-inspector fatigue',
      'Infrared thermal imaging and moisture meter diagnostics included free',
      'Aerial camera drone roof scanning for high or steep roofs',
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
    metaDescription: '4.8★ Buyer home inspection in Atlanta, GA from $345 ($295 condos). 2 certified inspectors led by a CMI, free thermal, 4K drones & $35,000 warranty!',
    description: 'Every Foresight full home inspection includes two certified inspectors on site led by Christopher Boykin, Certified Master Inspector® (CMI). We evaluate the entire structural, mechanical, electrical, plumbing, roof, and attic systems, delivering comprehensive reports within 24 hours backed by up to $35,000 in combined warranty protection.',
    included: [
      'Two certified inspectors on site for 2x diagnostic thoroughness with zero solo-inspector fatigue',
      'Infrared thermal imaging and moisture meter diagnostics included free',
      'Aerial camera drone roof scanning for high or steep roofs',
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
    metaDescription: 'EPA-certified 48-hour continuous electronic radon testing across Metro Atlanta. Precision hourly pCi/L graph & same-day report. Call 678-480-2110 for a quote!',
    description: 'Radon is an odorless, invisible radioactive gas that represents the second leading cause of lung cancer in the United States. Northern Georgia geology contains significant granite bedrock with naturally occurring uranium deposits. Foresight uses state-of-the-art continuous electronic radon monitors delivering precision hourly graphs and EPA-compliant action reports.',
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
    headline: 'Comprehensive Swimming Pool, Spa & Equipment Diagnostic Evaluations',
    metaTitle: 'Pool & Spa Inspection Atlanta GA | Certified Evaluation',
    metaDescription: 'Certified swimming pool & spa inspections in Metro Atlanta. Pumps, heaters, electrical bonding, filtration & barrier checks. Call (678) 480-2110 for quote.',
    description: 'Swimming pools and integrated spas involve high-voltage electricity, pressurized plumbing, structural gunite/vinyl membranes, and complex heating systems. Our InterNACHI Certified Pool Inspector verifies equipment operation, safety coping, GFCI and bonding compliance, surface integrity, and safety fencing.',
    included: [
      'Pump, filtration, and circulation system pressure testing',
      'Pool heater ignition, burner, and heat exchanger evaluation',
      'Electrical safety, GFCI, and equipotential bonding Check',
      'Safety barriers, self-latching gates, and anti-entrapment drains'
    ]
  },
  'pool-spa-inspection': {
    name: 'Pool & Spa Inspection',
    price: 'Call for Quote',
    icon: '04',
    headline: 'Comprehensive Swimming Pool, Spa & Equipment Diagnostic Evaluations',
    metaTitle: 'Pool & Spa Inspection Atlanta GA | Certified Evaluation',
    metaDescription: 'Certified swimming pool & spa inspections in Metro Atlanta. Pumps, heaters, electrical bonding, filtration & barrier checks. Call (678) 480-2110 for quote.',
    description: 'Swimming pools and integrated spas involve high-voltage electricity, pressurized plumbing, structural gunite/vinyl membranes, and complex heating systems. Our InterNACHI Certified Pool Inspector verifies equipment operation, safety coping, GFCI and bonding compliance, surface integrity, and safety fencing.',
    included: [
      'Pump, filtration, and circulation system pressure testing',
      'Pool heater ignition, burner, and heat exchanger evaluation',
      'Electrical safety, GFCI, and equipotential bonding Check',
      'Safety barriers, self-latching gates, and anti-entrapment drains'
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
      'Comprehensive crawlspace, basement, and foundation perimeter sweep',
      'Inspection for subterranean termites, carpenter ants, and powderpost beetles',
      'Identification of wood rot, high-moisture contact, and earth-to-wood conditions',
      'Official Georgia WDO clearance letter for lenders and mortgage closing'
    ]
  },
  'termite-wdo-inspection': {
    name: 'Termite & WDO Clearance Inspection',
    price: 'Call for Quote',
    icon: '05',
    headline: 'Official Georgia Wood Destroying Organism (WDO) Clearance Letters',
    metaTitle: 'Termite & WDO Clearance Inspection Atlanta GA | Zone 1',
    metaDescription: 'Official Georgia Wood Infestation (WDO) clearance letters for buyers & mortgage loans in Metro Atlanta. Licensed scheduling: call (678) 480-2110.',
    description: 'Georgia is located in the highest-risk termite zone in North America (Zone 1). Subterranean termites, carpenter ants, and wood-boring beetles cause billions of dollars in structural damage annually. We inspect all crawlspaces, sill plates, foundation perimeters, and framing for active infestations and past damage.',
    included: [
      'Comprehensive crawlspace, basement, and foundation perimeter sweep',
      'Inspection for subterranean termites, carpenter ants, and powderpost beetles',
      'Identification of wood rot, high-moisture contact, and earth-to-wood conditions',
      'Official Georgia WDO clearance letter for lenders and mortgage closing'
    ]
  },
  'new-construction-inspection': {
    name: 'New Construction & Phased Inspection',
    price: 'From $400',
    icon: '06',
    headline: 'Independent Phased & Final New Construction Inspections in Metro Atlanta',
    metaTitle: 'New Construction Inspection Atlanta GA | From $400',
    metaDescription: 'Independent new construction & pre-drywall inspections in Metro Atlanta. 2 certified inspectors, thermal scans & builder punch lists. From $400.',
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
      'Prioritized repair roadmap to eliminate buyer negotiation leverage',
      'Shareable inspection report to build buyer confidence and justify asking price'
    ]
  },
  '11-month-warranty-inspection': {
    name: '11-Month Builder Warranty Inspection',
    price: 'From $345',
    icon: '06',
    headline: 'Protect Your New Construction Equity Before the 1-Year Builder Warranty Expires',
    metaTitle: '11-Month Warranty Inspection Atlanta | From $345',
    metaDescription: 'Independent 11-month builder warranty inspection in Metro Atlanta from $345. Two certified inspectors, infrared thermal scans & builder punch lists.',
    description: 'Most new construction homes include a 1-year builder warranty covering materials and workmanship. Over the first year, homes settle, framing contracts, roof shingles experience storm cycles, and HVAC ductwork can detach. Our two-inspector team provides a comprehensive punch list backed by thermal imaging to submit directly to your builder.',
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
    price: 'Call for Quote',
    icon: '09',
    headline: 'Certified Spore Trap Air Quality & Mold Lab Diagnostics in Metro Atlanta',
    metaTitle: 'Certified Mold Testing Atlanta GA | Indoor Air Quality Lab',
    metaDescription: 'Certified mold testing & indoor air quality lab analysis in Metro Atlanta. Spore trap cassettes, moisture mapping & lab report. Call (678) 480-2110.',
    description: 'Georgia\'s high humidity, red clay soil, and vented crawlspaces create optimal conditions for hidden toxic mold blooms (including Stachybotrys, Aspergillus, and Penicillium). Certified Master Inspector® Christopher Boykin combines precision infrared thermal moisture mapping with calibrated spore-trap air sampling analyzed by an accredited independent microbiology laboratory, with optional surface swabs or extra samples available as needed.',
    included: [
      'Comprehensive moisture intrusion & thermal infrared wall/ceiling scan',
      'Calibrated baseline sampling (indoor air samples vs. outdoor control baseline)',
      'Spore trap cassette analysis for toxigenic & allergenic fungal species',
      'Optional surface swabs or additional zone air samples available',
      'Certified independent microbiology laboratory report within 24–48 hours',
      'Actionable remediation protocol recommendations if elevated spore counts are detected'
    ]
  },
  'mold-inspection': {
    name: 'Mold & Indoor Air Quality Testing',
    price: 'Call for Quote',
    icon: '09',
    headline: 'Certified Spore Trap Air Quality & Mold Lab Diagnostics in Metro Atlanta',
    metaTitle: 'Certified Mold Testing Atlanta GA | Indoor Air Quality Lab',
    metaDescription: 'Certified mold testing & indoor air quality lab analysis in Metro Atlanta. Spore trap cassettes, moisture mapping & lab report. Call (678) 480-2110.',
    description: 'Georgia\'s high humidity, red clay soil, and vented crawlspaces create optimal conditions for hidden toxic mold blooms (including Stachybotrys, Aspergillus, and Penicillium). Certified Master Inspector® Christopher Boykin combines precision infrared thermal moisture mapping with calibrated spore-trap air sampling analyzed by an accredited independent microbiology laboratory, with optional surface swabs or extra samples available as needed.',
    included: [
      'Comprehensive moisture intrusion & thermal infrared wall/ceiling scan',
      'Calibrated baseline sampling (indoor air samples vs. outdoor control baseline)',
      'Spore trap cassette analysis for toxigenic & allergenic fungal species',
      'Optional surface swabs or additional zone air samples available',
      'Certified independent microbiology laboratory report within 24–48 hours',
      'Actionable remediation protocol recommendations if elevated spore counts are detected'
    ]
  },
  'commercial-property-inspection': {
    name: 'Commercial Real Estate Due Diligence & Property Condition Assessments',
    price: 'Call for Quote',
    icon: '10',
    headline: 'Commercial Real Estate Due Diligence Inspection Services in Metro Atlanta',
    metaTitle: '4.8★ Commercial Property Inspection Atlanta GA | ASTM PCA',
    metaDescription: '4.8★ Commercial real estate due diligence inspection services and ASTM E2018 Property Condition Assessments (PCA) in Metro Atlanta led by a CMI. Fast quotes!',
    description: 'Commercial real estate acquisitions carry substantial capital expenditure liabilities. From flat commercial roofing membranes and 3-phase high-voltage electrical switchgear to multi-zone rooftop HVAC units and ADA accessibility compliance, Foresight Home Inspections delivers forensic Property Condition Assessments adhering to ASTM E2018-15 standards.',
    included: [
      'ASTM E2018-15 compliant Property Condition Assessment (PCA) & Baseline Report',
      'Evaluation of commercial roof membranes, rooftop HVAC package units, and 3-phase electrical switchgear',
      'Immediate life-safety repair vs. 1-to-5 year capital replacement reserve cost tables',
      'ADA Title III accessibility compliance checklist and building envelope moisture diagnostics',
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
    description: 'Once drywall is hung, over 80% of your home structural framing, rough plumbing stacks, electrical loops, and HVAC ductwork become permanently sealed behind walls. Our two-inspector team conducts a comprehensive Phase 1 pre-drywall framing and mechanical evaluation before sheetrock concealment.',
    included: [
      'Two certified inspectors on site evaluating structural framing, roof trusses, and load headers',
      'Rough-in plumbing DWV, supply line pressure, and nail plate puncture safety Inspection',
      'Electrical rough-in wire routing, junction box placement, and circuit arc protection checks',
      'Attic and wall HVAC duct routing, airflow volume checks, and exterior air barrier alignment',
      'Builder-ready digital punch list with high-definition photos delivered within 24 hours'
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
      a: `Our signature Two-Inspector Protocol pairs Lead Certified Master Inspector® Christopher Boykin with a senior inspector, completing thorough structural, mechanical, and diagnostic checks with dedicated two-inspector parallel coverage rather than an exhausted solo walkthrough, eliminating fatigue and delivering double verification.`
    },
    {
      q: `How fast do I receive the ${serviceData.name} report?`,
      a: `All digital inspection reports are delivered within 24 hours (often the same evening). Reports include high-definition photos, thermal scans, drone imagery, and 1-click repair request list builders.`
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
        a: 'Our ASTM E2018-15 Property Condition Assessments evaluate retail storefronts, office suites, medical buildings, flex spaces, light industrial warehouses, and multi-family properties across 20 Metro Atlanta counties. Two certified inspectors led by Certified Master Inspector Christopher Boykin inspect TPO and EPDM flat roof membranes via thermal drone, 3-phase electrical switchgear, rooftop HVAC package units, plumbing mains, and ADA Title III access, delivering immediate repair and 1-to-5 year capital reserve tables within 24 to 48 hours. Call (678) 480-2110 for a custom quote.'
      }
    : canonicalService === '11-month-warranty-inspection'
    ? {
        q: 'When should Georgia new construction homeowners book an eleven-month builder warranty inspection, and how is the report formatted for builder portals?',
        a: 'Book during Month 10 or early Month 11 so you have 2 to 4 weeks before Day 365 to upload findings to your builder warranty portal. Starting From $345 (Condos From $295), two certified inspectors check attic truss settlement, roof flashing seals via 4K drone, HVAC static airflow, crawlspace or slab moisture, and hidden insulation gaps with calibrated infrared thermal cameras, delivering a photo-documented punch list within 24 hours.'
      }
    : {
        q: `How do I combine ${serviceData.name.toLowerCase()} with other due diligence checks during a tight Georgia inspection contingency window?`,
        a: `Call (678) 480-2110 or book online to schedule ${serviceData.name.toLowerCase()} (${serviceData.price === 'Call for Quote' ? 'Call for Quote' : serviceData.price}) alongside sewer camera scoping, 48-hour electronic radon monitoring, mold air testing, or WDO termite clearance in a single coordinated visit with interactive digital reporting within 24 hours.`
      };

  const activeFaqs = [
    ...((pseoMatch?.faqs && pseoMatch.faqs.length > 0)
      ? pseoMatch.faqs.map(f => ({
          q: f.q.replace(/{city}/g, 'Metro Atlanta'),
          a: f.a.replace(/{city}/g, 'Metro Atlanta')
        }))
      : defaultFaqs),
    complexFanOutFaq
  ];

  const serviceImages = {
    'sewer-scope-inspection': `${SITE_URL}/images/sewer-scope.png`,
    'pool-spa-inspection': `${SITE_URL}/images/pool-inspecting.png`,
    'pool-inspection': `${SITE_URL}/images/pool-inspecting.png`,
    'thermal-imaging': `${SITE_URL}/images/thermal-1.png`,
    'mold-testing': `${SITE_URL}/images/thermal-1.png`,
    'mold-inspection': `${SITE_URL}/images/thermal-1.png`,
    'termite-inspection': `${SITE_URL}/images/crawlspace.png`,
    'termite-wdo-inspection': `${SITE_URL}/images/crawlspace.png`,
    '11-month-warranty-inspection': `${SITE_URL}/images/luxury-home.jpg`,
    'pre-listing-inspection': `${SITE_URL}/images/luxury-home.jpg`,
    'new-construction-inspection': `${SITE_URL}/images/luxury-home.jpg`,
    'pre-drywall-inspection': `${SITE_URL}/images/luxury-home.jpg`,
    'commercial-property-inspection': `${SITE_URL}/images/luxury-home.jpg`,
    'buyer-inspection': `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`,
    'home-buyer-inspection': `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`
  };
  const primaryProductImage = serviceImages[canonicalService] || `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`;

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
      "@type": "HomeAndConstructionBusiness",
      "@id": `${SITE_URL}/#business`,
      "name": "Foresight Home Inspections, LLC",
      "image": `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`,
      "telephone": "+1-678-480-2110",
      "email": "inspect@foresightcmi.com",
      "url": SITE_URL,
      "priceRange": "$295 - $985",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "1816 South Deshon Road",
        "addressLocality": "Lithonia",
        "addressRegion": "GA",
        "postalCode": "30058",
        "addressCountry": "US"
      },
      "hasMap": "https://maps.google.com/?cid=7877073596469852578",
      "sameAs": [
        "https://maps.google.com/?cid=7877073596469852578",
        "https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873",
        "https://certifiedmasterinspector.org/verify/christopher-boykin-5981",
        "https://www.youtube.com/@fhinspectionsatl",
        "https://www.yelp.com/biz/foresight-home-inspections-lithonia-2",
        "https://nextdoor.com/pages/foresight-home-inspections-llc-lithonia-ga/",
        "https://www.linkedin.com/company/foresight-home-inspections-llc/",
        "https://www.facebook.com/fhinspectionsatl/",
        "https://www.instagram.com/fhinspectionsatl/",
        "https://www.tiktok.com/@fhinspectionsatl"
      ]
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `${SITE_URL}/services/${canonicalService}#webpage`,
      "url": `${SITE_URL}/services/${canonicalService}`,
      "dateModified": "2026-12-08",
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

  const productJsonLd = serviceJsonLd.offers ? {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": `${serviceData.name} Package in Metro Atlanta`,
    "description": `Comprehensive ${serviceData.name.toLowerCase()} in Metro Atlanta by Certified Master Inspector Christopher Boykin of Foresight Home Inspections. Includes two certified inspectors, professional diagnostic equipment, full digital report within 24 hours, and up to $35,000 in combined warranty protection on qualifying residential inspections.`,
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
    "offers": serviceJsonLd.offers,
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "53",
      "bestRating": "5",
      "worstRating": "1"
    }
  } : null;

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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replace(/</g, '\\u003c') }}
      />
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />

      <section style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)', color: '#FFFFFF', padding: '4.5rem 0 3.5rem', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.2)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', marginBottom: '1.25rem' }}>
            Specialized Inspection Service
          </span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, color: '#FFFFFF', marginBottom: '1.25rem', lineHeight: 1.2 }}>
            {serviceData.name} in Metro Atlanta
          </h1>
          <p style={{ fontSize: '1.15rem', color: '#E2E8F0', lineHeight: 1.7, maxWidth: '750px', margin: '0 auto 2rem' }}>
            {serviceData.headline}. {serviceData.price === 'Call for Quote' ? <>Call <strong style={{ color: 'var(--color-gold)' }}>(678) 480-2110</strong> for a custom quote.</> : <>Transparent pricing starting at <strong style={{ color: 'var(--color-gold)' }}>{serviceData.price.replace(/^From\s+/i, '')}</strong>.</>}
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {serviceData.price === 'Call for Quote' ? (
              <>
                <a href="tel:678-480-2110" className="btn btn-gold" style={{ padding: '0.9rem 2rem' }}>
                  Call (678) 480-2110 — Instant Quote
                </a>
                <a
                  href={`sms:+16784802110?body=${encodeURIComponent(`Hi Christopher, I need a quote for ${serviceData.name} in Metro Atlanta.`)}`}
                  className="btn btn-outline-light"
                  style={{ padding: '0.9rem 2rem' }}
                >
                  Text Us for Quote
                </a>
              </>
            ) : (
              <>
                <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-gold" style={{ padding: '0.9rem 2rem' }}>
                  Schedule {serviceData.name}
                </a>
                <Link href="/quote" className="btn btn-outline-light" style={{ padding: '0.9rem 2rem' }}>
                  Calculate Instant Fee
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ── AEO / GEO DIRECT ANSWER & HARD-NUMBER EVIDENCE BOX (AI Overviews & LLM Scraping) ── */}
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
                <>Sewer scope pricing is by quote. Call <strong>(678) 480-2110</strong> and we will price it with your home inspection. A camera runs through the sewer line from the house toward the street, so you can see roots, cracks, bellies and breaks before closing. Repairs under a yard or driveway are costly, so it helps to know first.</>
              ) : canonicalService === 'radon-testing' ? (
                <>Radon testing is quoted by phone because it depends on the home. Call <strong>(678) 480-2110</strong> for a quote. We place a continuous monitor in the lowest livable level for 48 hours and give you an hourly report. The <a href="https://www.epa.gov/radon" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-red)', textDecoration: 'underline' }}>EPA</a> and <a href="https://radon.uga.edu/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-red)', textDecoration: 'underline' }}>UGA Radon Program</a> recommend fixing a home at 4.0 pCi/L or higher.</>
              ) : canonicalService === 'mold-testing' ? (
                <>Mold and air quality testing is quoted by phone because the number of samples depends on the home. Call <strong>(678) 480-2110</strong> for a quote. Testing includes indoor air samples plus an outdoor control sample, which go to an accredited lab. The lab report lists the spore types and counts so you can see what is in the air.</>
              ) : canonicalService === 'commercial-property-inspection' ? (
                <>Commercial property inspections across Fulton, Gwinnett, DeKalb, and all 20 Metro Atlanta counties are quoted by phone at <strong>(678) 480-2110</strong>. Two inspectors follow ASTM E2018-15 to review flat roofs by thermal drone, rooftop HVAC units, 3-phase panels, plumbing, and ADA access, with capital reserve tables delivered in 24 to 48 hours.</>
              ) : canonicalService === '11-month-warranty-inspection' ? (
                <>An 11-month builder warranty inspection with Foresight starts <strong>From $345</strong> for a house and <strong>From $295</strong> for a townhome. Roof flashing leaks, plumbing drips, HVAC wear, and settling cracks tend to show up in year one, and our two inspectors give you a photo-backed punch list to submit before your one-year warranty expires.</>
              ) : canonicalService === 'pre-drywall-inspection' ? (
                <>Pre-drywall inspections with Foresight start <strong>From $275</strong>. We visit after the framing, rough plumbing, electrical and HVAC are in, before insulation and drywall close the walls. Two inspectors walk the house together. The final walk-through of the finished home is a separate New Construction inspection, <strong>From $400</strong>.</>
              ) : canonicalService === 'new-construction-inspection' ? (
                <>A final new construction inspection with Foresight starts <strong>From $400</strong>. County sign-off and a builder walk-through are not the same as a second set of eyes on your side. We check the roof, attic, crawlspace, electrical, plumbing and HVAC, then give you an interactive digital report to hand your builder as a punch list.</>
              ) : canonicalService === 'pre-listing-inspection' ? (
                <>A pre-listing inspection with Foresight starts <strong>From $345</strong> for a house and <strong>From $295</strong> for a condo or townhome. You get the same interactive digital report a buyer&apos;s inspector would write, before your listing goes live. That lets you fix or disclose items on your terms instead of negotiating them under a deadline.</>
              ) : canonicalService === 'buyer-inspection' ? (
                <>A home inspection with Foresight starts <strong>From $345</strong> for a house and <strong>From $295</strong> for a condo or townhome. The price rises with square footage. Homes 50 or more years old, and unfinished crawlspaces or basements, add $75 each. Radon, sewer scope, mold and termite work are quoted by phone at <strong>(678) 480-2110</strong>.</>
              ) : (
                <>Foresight quotes {serviceData.name.toLowerCase()} by phone at <strong>(678) 480-2110</strong> across 20 Metro Atlanta counties. Led by Certified Master Inspector Christopher Boykin (CMI #MICB-1082), we schedule standalone or bundled alongside full home inspections (<strong>From $345</strong>) with interactive digital reports delivered within 24 hours.</>
              )}
            </p>
            <p style={{ fontSize: '0.86rem', fontStyle: 'italic', color: '#475569', margin: '0 0 0.85rem 0', paddingLeft: '0.75rem', borderLeft: '3px solid #CBD5E1' }}>
              &ldquo;Clear documentation before your Georgia deadline closes turns repair guesswork into concrete numbers you can act on.&rdquo; &mdash; Christopher Boykin, CMI #MICB-1082
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid #F1F5F9', fontSize: '0.85rem', color: '#475569' }}>
              <div><strong>Lead Credential:</strong> Certified Master Inspector® (CMI)</div>
              <div><strong>Deployment:</strong> 2 Certified Inspectors (100% of jobs)</div>
              <div><strong>👥 Coverage:</strong> Dedicated Structural + Mechanical Pair</div>
              <div><strong>Turnaround:</strong> Under 24 Hours (Same-Day Evening Avg.)</div>
              <div><strong>⭐ Rating:</strong> 4.8/5.0 (53+ Verified 5-Star Reviews)</div>
              <div><strong>Protection:</strong> $35,000 Warranty / Guarantee ($0 Deductible)</div>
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

            {canonicalService === 'new-construction-inspection' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: '#0F172A', color: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', border: '1px solid rgba(212,175,55,0.3)' }}>
                <Image src="/images/internachi_new_construction_inspector.webp" alt="InterNACHI Certified New Construction Inspector" width={140} height={95} style={{ height: '90px', width: 'auto', objectFit: 'contain' }} />
                <div>
                  <h3 style={{ color: 'var(--color-gold)', margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>InterNACHI® Certified New Construction Inspector</h3>
                  <p style={{ margin: '0.35rem 0 0', color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.5 }}>
                    Christopher Boykin holds specialized certification for phased residential builds, ensuring pre-pour foundation assessments, pre-drywall framing diagnostics, and pre-closing builder warranty inspections meet strict national structural standards.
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
                    Specialized builder warranty verification. We evaluate structural settlement, roof truss movement, and envelope seal integrity to generate an airtight, photo-documented punch list formatted directly for your builder&apos;s warranty portal before month 12.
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
                    Certified high-resolution radiometric infrared thermal imaging. We detect hidden plumbing seepage behind tile, electrical breaker hot spots, and missing attic insulation voids with zero drywall damage. Included on every inspection.
                  </p>
                </div>
              </div>
            )}

            {canonicalService === 'mold-testing' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', background: '#0F172A', color: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginBottom: '2rem', border: '1px solid rgba(52,211,153,0.3)' }}>
                <Image src="/images/internachi_moisture_intrusion_inspector.webp" alt="InterNACHI Certified Moisture Intrusion Inspector" width={90} height={90} style={{ height: '90px', width: 'auto', objectFit: 'contain' }} />
                <div>
                  <h3 style={{ color: '#34d399', margin: 0, fontSize: '1.15rem', fontWeight: 700 }}>InterNACHI® Certified Moisture Intrusion Inspector</h3>
                  <p style={{ margin: '0.35rem 0 0', color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.5 }}>
                    Certified building envelope and moisture science diagnostics. We pinpoint active condensation points, plumbing seepage, and crawlspace relative humidity to identify mold breeding grounds before taking calibrated indoor air spore trap samples.
                  </p>
                </div>
              </div>
            )}

            {canonicalService === 'str-short-term-rental-inspection' && (
              <StrComplianceChecklist />
            )}

            <div style={{ background: '#F8FAFC', padding: '2rem', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--color-gold)' }}>
              <h3 style={{ fontSize: '1.2rem', color: '#0F172A', fontWeight: 700, marginBottom: '1rem' }}>
                What&apos;s Included in Every Evaluation:
              </h3>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {serviceData.included.map((item, idx) => (
                  <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', color: '#334155', fontSize: '1rem' }}>
                    <span style={{ color: 'var(--color-gold)', fontWeight: 'bold' }}>✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
              <div style={{ background: '#0F172A', color: '#FFFFFF', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(212,175,55,0.35)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-gold)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.35rem' }}>Foresight 2-Inspector Team</div>
                <p style={{ margin: 0, fontSize: '0.92rem', color: '#E2E8F0', lineHeight: 1.55 }}>
                  Two certified inspectors divide structural and mechanical checks in parallel with calibrated infrared thermal scans and 4K drone roof views included.
                </p>
              </div>
              <div style={{ background: '#F8FAFC', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.35rem' }}>Typical Solo Inspector</div>
                <p style={{ margin: 0, fontSize: '0.92rem', color: '#334155', lineHeight: 1.55 }}>
                  One inspector covers every system alone, often charging extra fees for thermal cameras or skipping steep roof elevations without a drone.
                </p>
              </div>
              <div style={{ background: '#F8FAFC', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: '0.8rem', color: '#0F172A', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.35rem' }}>Fee &amp; Turnaround</div>
                <p style={{ margin: 0, fontSize: '0.92rem', color: '#334155', lineHeight: 1.55 }}>
                  {serviceData.price === 'Call for Quote' ? 'Call (678) 480-2110 for Quote' : `${serviceData.price} starting rate`} • Interactive digital report within 24 hours.
                </p>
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
                    <td style={{ padding: '0.55rem 0.9rem', fontWeight: 600 }}>Infrared Thermal &amp; 4K Drone</td>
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
              <details
                key={i}
                style={{
                  border: '1px solid #E2E8F0',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1rem',
                  padding: '1.25rem 1.5rem',
                  background: '#F8FAFC',
                }}
              >
                <summary style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem', color: '#0F172A' }}>
                  {faq.q}
                </summary>
                <p style={{ marginTop: '0.85rem', marginBottom: 0, lineHeight: 1.7, color: '#334155', fontSize: '0.975rem' }}>
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 87 City Silo Directory Grid */}
      <section className="section" style={{ background: '#F8FAFC', padding: '4.5rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2.25rem', color: '#0F172A', fontWeight: 800, marginBottom: '0.75rem' }}>
              {serviceData.name} Service Coverage by City
            </h2>
            <p style={{ color: '#64748B', fontSize: '1.05rem', maxWidth: '700px', margin: '0 auto' }}>
              Select your local municipality to view localized soil risks, local infrastructure notes, and dedicated scheduling options.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
            {cities.map((city) => {
              const citySlug = city.Slug || city['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-');
              const cityName = city['City Name'];
              const pseoServices = [
                'radon-testing',
                'termite-inspection',
                'sewer-scope-inspection',
                'new-construction-inspection',
                'pool-inspection',
                'pre-listing-inspection',
                'mold-testing',
                'buyer-inspection',
                '11-month-warranty-inspection',
                'commercial-property-inspection',
                'pre-drywall-inspection'
              ];
              const href = pseoServices.includes(canonicalService)
                ? `/services/${canonicalService}/${citySlug}`
                : `/service-areas/${citySlug}`;

              return (
                <Link
                  key={citySlug}
                  href={href}
                  prefetch={false}
                  style={{
                    background: '#FFFFFF',
                    borderRadius: 'var(--radius-sm)',
                    padding: '1rem 1.25rem',
                    border: '1px solid #E2E8F0',
                    textDecoration: 'none',
                    color: '#0F172A',
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'border-color 0.2s, transform 0.2s'
                  }}
                >
                  <span>{cityName}</span>
                  <span style={{ color: 'var(--color-red)', fontSize: '0.85rem' }}>&rarr;</span>
                </Link>
              );
            })}
          </div>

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
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <Link href="/service-areas/counties" prefetch={false} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 'var(--radius-sm)', padding: '1rem 1.15rem', textDecoration: 'none', color: '#FFFFFF' }}>
                <strong style={{ display: 'block', color: 'var(--color-gold)', marginBottom: '0.25rem' }}>20 Metro Atlanta Counties &rarr;</strong>
                <span style={{ fontSize: '0.88rem', color: '#CBD5E1' }}>Local county building codes, radon zones &amp; municipal guides</span>
              </Link>
              <Link href="/defects" prefetch={false} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 'var(--radius-sm)', padding: '1rem 1.15rem', textDecoration: 'none', color: '#FFFFFF' }}>
                <strong style={{ display: 'block', color: 'var(--color-gold)', marginBottom: '0.25rem' }}>Red-Flag Defect Guides &rarr;</strong>
                <span style={{ fontSize: '0.88rem', color: '#CBD5E1' }}>Polybutylene, synthetic stucco, FPE panels &amp; crawlspace rot</span>
              </Link>
              <Link href="/compare" prefetch={false} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.16)', borderRadius: 'var(--radius-sm)', padding: '1rem 1.15rem', textDecoration: 'none', color: '#FFFFFF' }}>
                <strong style={{ display: 'block', color: 'var(--color-gold)', marginBottom: '0.25rem' }}>Inspector Comparisons &rarr;</strong>
                <span style={{ fontSize: '0.88rem', color: '#CBD5E1' }}>Two-inspector CMI protocol vs. solo &amp; franchise models</span>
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
