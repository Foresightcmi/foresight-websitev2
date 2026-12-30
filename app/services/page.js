import Link from 'next/link';
import Image from 'next/image';
import ValueComparison from '../components/ValueComparison';
import QualityChecklist from '../components/QualityChecklist';
import ServiceVideoTrigger from './components/ServiceVideoTrigger';

export const metadata = {
  title: {
    absolute: 'Home Inspection Services Atlanta | Pricing From $295',
  },
  description: 'Compare Atlanta home inspection pricing. 2-inspector team, free thermal & 4K aerial scans. Homes from $345, condos $295. Up to $35,000 warranty included.',
  keywords: [
    'home inspection services Atlanta',
    'home inspection pricing Georgia 2026',
    'radon gas testing cost Atlanta',
    'sewer scope inspection Atlanta',
    'termite and WDO inspection Atlanta',
    'pool and spa inspection Atlanta GA',
    '11 month warranty inspection cost',
    'new construction home inspection Atlanta',
    'pre-listing seller inspection pricing',
    'luxury estate inspection Atlanta',
    'commercial and municipal rehab inspection Georgia',
    'infrared thermal imaging inspection Atlanta'
  ],
  alternates: {
    canonical: 'https://www.fhinspectionsatl.com/services',
  },
  openGraph: {
    title: 'Home Inspection Services & Pricing | Foresight Atlanta',
    description: 'Full home inspection services starting at $295 with two certified inspectors on every job across Metro Atlanta and North Georgia.',
    url: 'https://www.fhinspectionsatl.com/services',
    type: 'website',
    images: [{ url: 'https://www.fhinspectionsatl.com/opengraph-image', width: 1200, height: 630, alt: 'Home Inspection Services & Pricing | Foresight Atlanta' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Home Inspection Services Atlanta | Pricing From $295',
    description: 'Compare Atlanta home inspection pricing. 2-inspector team, free thermal & 4K aerial scans. Homes from $345, condos $295. Up to $35,000 warranty included.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
};

export default function Services() {
  const services = [
    {
      title: 'Estate & Luxury Home Inspection',
      price: 'Custom Quote',
      priceNote: 'Popular for $750k+ Estates & Custom Builds',
      description: 'An extended 4+ hour check for luxury estates and large grounds. Led by a Certified Master Inspector (CMI), it includes aerial roof photos, thermal scans, and a 1-on-1 call after your report.',
      details: ['Lead Certified Master Inspector® (CMI) + Senior Inspector', 'Extended 4+ hours on site', 'Aerial roof & grounds photos', 'Infrared thermal moisture & heat scans', '1-on-1 phone walkthrough after the report', '$10,000 Warranty protection included'],
      image: '/images/drone-2.webp',
      imageAlt: 'Two certified Foresight home inspectors reviewing aerial roof imagery at a Metro Atlanta luxury estate',
      slug: 'what-does-home-inspector-look-for-buying-house',
      serviceSlug: 'luxury-estate-inspection'
    },
    {
      title: 'Standard Buyer Inspection',
      price: 'From $295',
      priceNote: 'Condos From $295 | Single Family From $345',
      description: 'Our core full-home inspection covering the structure, roof, electrical, plumbing, HVAC, and built-in systems. Two certified inspectors walk the home together so nothing gets rushed.',
      details: ['Two inspectors on site', 'Thermal imaging scan included', 'Detailed digital report within 24 hours', '$10,000 Master Warranty included'],
      image: '/images/ac-pic.webp',
      imageAlt: 'Two certified Foresight home inspectors testing an exterior HVAC AC condenser unit in Metro Atlanta, GA',
      slug: 'what-does-home-inspector-look-for-buying-house',
      serviceSlug: 'buyer-inspection'
    },
    {
      title: 'Pre-Listing Seller Inspection',
      price: 'From $345',
      priceNote: 'Prevent transaction deal-killers before listing',
      description: 'Spot costly defects before your house hits the market. Fix or disclose issues on your timeline and avoid last-minute repair surprises during due diligence.',
      details: ['Full major systems review', 'Proactive repair planning tool', 'Increased transaction speed', 'Thermal scan included'],
      image: '/images/crawlspace.webp',
      imageAlt: 'Two certified Foresight home inspectors evaluating an encapsulated crawlspace in Metro Atlanta, GA',
      slug: 'pre-listing-seller-inspection-guide',
      serviceSlug: 'pre-listing-inspection'
    },
    {
      title: 'New Construction Inspections',
      price: 'From $275',
      priceNote: 'Pre-Drywall From $275 | Final Move-In From $345',
      description: 'Independent third-party quality checks for your new build. We work smoothly alongside site superintendents on pre-drywall framing checks and final move-in inspections.',
      details: ['InterNACHI® Certified New Construction Inspector', 'Pre-drywall framing & mechanical evaluation', 'Final phase move-in inspection', 'Objective builder punch list', 'Workmanship & code-reference review'],
      image: '/images/christopher-boykin-pre-drywall-new-construction-inspection-atlanta-ga.webp',
      imageAlt: 'Christopher Boykin and a second certified inspector checking Phase 1 pre-drywall framing in Metro Atlanta, GA',
      slug: 'why-new-construction-needs-inspections',
      serviceSlug: 'new-construction-inspection',
      briefing: {
        title: 'New Construction Inspections',
        duration: '30-Sec Video',
        tagline: 'Independent Third-Party Quality Control Collaborating with Site Builders',
        videoSrc: '/videos/services/new-construction.mp4',
        poster: '/images/services/new-construction-poster.webp',
        takeaways: [
          'Pre-drywall framing and rough-in evaluation to catch plumbing/electrical issues before walls close.',
          'Final move-in inspection validating HVAC balance, envelope seal, and code compliance.',
          'Objective, photo-documented builder punch list formatted for superintendent sign-off.'
        ]
      }
    },
    {
      title: '11-Month Warranty Inspection',
      price: 'From $345',
      description: 'Booked before your 1-year builder warranty runs out. You get an itemized, photo-backed repair list so the builder fixes settling, framing shifts, and mechanical issues before month 12.',
      details: ['Detailed builder-ready report', 'Mechanical & structural check', 'Saves thousands in future repairs', 'Get full value from your builder warranty'],
      image: '/images/gas-meter.webp',
      imageAlt: 'Christopher Boykin checking a gas water heater with a combustible gas detector in Atlanta, GA',
      slug: '11-month-warranty-inspection-guide',
      serviceSlug: '11-month-warranty-inspection',
      briefing: {
        title: '11-Month Warranty Inspection',
        duration: '40-Sec Video',
        tagline: 'Protect Your Investment Before the 1-Year Builder Warranty Expires',
        videoSrc: '/videos/services/11-month-warranty.mp4',
        poster: '/images/services/11-month-warranty-poster.webp',
        takeaways: [
          'Performed during month 11 to document 1 full year of structural settling and thermal cycling.',
          'Identifies hidden truss uplift, foundation cracks, duct leakage, and cosmetic stresses.',
          'Provides an itemized, builder-ready punch list to submit directly to your warranty portal.'
        ]
      }
    },
    {
      title: 'Pool & Spa Inspections',
      price: 'Call for Quote',
      description: 'Full mechanical and safety check for backyard pools and spas. We test pumps, filters, heaters, pipes, pool shells, safety gates, and GFCI shock protection.',
      details: ['Full pool & spa inspection', 'Pump & heater working tests', 'Safety fence & GFCI shock check', 'Filter and pipe leak check'],
      image: '/images/pool-inspecting.webp',
      imageAlt: 'Christopher Boykin inspecting residential pool equipment and water safety in Atlanta, GA',
      slug: 'pool-and-spa-inspection-guide',
      serviceSlug: 'pool-inspection',
      briefing: {
        title: 'Pool & Spa Inspections',
        duration: '40-Sec Video',
        tagline: 'Mechanical, Plumbing & Electrical Safety Checks',
        videoSrc: '/videos/services/pool-and-spa.mp4',
        poster: '/images/services/pool-and-spa-poster.webp',
        takeaways: [
          'Working tests on pool pumps, sand or DE filters, and gas or electric heaters.',
          'Life-safety checks: GFCI shock protection, underwater light grounding, and child safety gates.',
          'Pool plaster, coping, vinyl liner, and patio drainage checks.'
        ]
      }
    },
    {
      title: 'Sewer Scope Inspections',
      price: 'Call for Quote',
      description: 'We run a high-definition sewer camera down your main drain line from the cleanout to the street main or septic tank. It is a smart safeguard on older homes and tree-lined lots.',
      details: ['High-definition sewer video camera', 'Main lateral line inspection', 'Full digital video recording provided', 'Detects root intrusion, bellies, and cracks'],
      image: '/images/sewer-scope.webp',
      imageAlt: 'Christopher Boykin running a fiber-optic sewer scope camera into a residential cleanout in Atlanta, GA',
      slug: 'sewer-scope-inspection-guide',
      serviceSlug: 'sewer-scope-inspection',
      briefing: {
        title: 'Sewer Scope Inspections',
        duration: '36-Sec Video',
        tagline: 'High-Definition Video Inspection of Main Underground Lateral Line',
        videoSrc: '/videos/services/sewer-scope.mp4',
        poster: '/images/services/sewer-scope-poster.webp',
        takeaways: [
          'High-resolution fiber-optic camera travels the entire line from house cleanout to municipal main.',
          'Detects tree root intrusions, pipe bellies (standing water), cracked clay, and cast-iron scale.',
          'Protects home buyers from unexpected $8,000 to $15,000 underground excavation repairs.'
        ]
      }
    },
    {
      title: 'Termite & WDO Inspections',
      price: 'Call for Quote',
      description: 'Subterranean termites cause hidden framing damage across Georgia. We coordinate the Official Georgia Wood Infestation Inspection Report required for real estate closings.',
      details: ['Official GA WDO Inspection Report', 'Identifies active and past termite activity', 'Checks for wood-boring beetles & fungus', 'Standard requirement for mortgage approvals'],
      image: '/images/christopher-boykin-termite-wdo-inspection-atlanta-ga.webp',
      imageAlt: 'Christopher Boykin inspecting exterior foundation wood sill trim for termite and WDO clearance in Metro Atlanta, GA',
      slug: 'termite-and-wdo-inspection-guide',
      serviceSlug: 'termite-inspection',
      briefing: {
        title: 'Termite & WDO Clearance Inspection',
        duration: '35-Sec Video',
        tagline: 'Official Georgia Wood Infestation Inspection Report (GAR Compliant)',
        videoSrc: '/videos/services/termite-inspection.mp4',
        poster: '/images/services/termite-inspection-poster.webp',
        takeaways: [
          'Licensed specialist check for active subterranean termites, powder post beetles, and wood-decay fungus.',
          'Official Georgia Wood Infestation Inspection Report required for Georgia mortgage underwriting.',
          'Prevents mortgage closing delays on Conventional, FHA, and VA loan approvals.'
        ]
      }
    },
    {
      title: 'Radon Gas Testing',
      price: 'From $175',
      priceNote: 'Call to Confirm Distance (outer-ring areas contracted out)',
      description: 'Radon is an invisible, odorless gas common in Georgia granite soil. We place 48-hour continuous electronic monitors following EPA testing rules so you get hourly readings.',
      details: ['Continuous electronic radon monitors', '48-hour active monitoring', 'Follows EPA testing rules'],
      image: '/images/christopher-boykin-radon-testing-atlanta-ga.webp',
      imageAlt: 'Christopher Boykin placing a 48-hour continuous electronic radon monitor in an Atlanta basement',
      slug: 'hidden-dangers-of-radon-gas-georgia',
      serviceSlug: 'radon-testing',
      briefing: {
        title: 'Continuous Radon Gas Testing',
        duration: '30-Sec Video',
        tagline: '48-Hour Electronic Monitor Setup for Georgia Granite Soil',
        videoSrc: '/videos/services/radon-testing.mp4',
        poster: '/images/services/radon-testing-poster.webp',
        takeaways: [
          'Metro Atlanta sits on granite rock that can give off invisible, odorless radon gas.',
          'We place continuous electronic monitors for 48 hours to track hourly levels.',
          'Gives you an EPA-compliant report you can use to ask the seller for a radon fan.'
        ]
      }
    },
    {
      title: 'Mold & Indoor Air Quality Testing',
      price: '$295 / $395',
      priceNote: '1 outdoor + 2 indoor samples (+$75/extra) | Accredited Lab Analysis',
      description: 'Georgia humidity and vented crawlspaces create prime conditions for hidden mold. We collect calibrated indoor spore-trap air samples alongside an outdoor control sample for accredited lab testing.',
      details: ['InterNACHI® Certified Moisture Intrusion Inspector', 'Calibrated spore trap air sampling', 'Outdoor control baseline comparison', 'Accredited microbiology lab report', 'Infrared moisture mapping included', 'Optional surface swabs & species ID (Stachybotrys, etc.)'],
      image: '/images/christopher-boykin-mold-air-quality-testing-atlanta-ga.webp',
      imageAlt: 'Christopher Boykin setting up a calibrated mold spore-trap indoor air pump in Metro Atlanta, GA',
      slug: 'mold-testing-atlanta-indoor-air-quality-inspection-guide',
      serviceSlug: 'mold-testing',
      briefing: {
        title: 'Mold & Indoor Air Quality Testing',
        duration: '40-Sec Video',
        tagline: 'Calibrated Spore Trap Air Sampling & Accredited Microbiology Lab Reports',
        videoSrc: '/videos/services/mold-testing.mp4',
        poster: '/images/services/mold-testing-poster.webp',
        takeaways: [
          'High Georgia humidity causes hidden mold behind drywall and inside HVAC ducts.',
          'We bring calibrated air pumps and spore-trap cassettes to test indoor rooms against outdoor air.',
          'Independent accredited microbiology lab returns certified spore counts and species identification in 24–48 hours.'
        ]
      }
    },
    {
      title: 'Short-Term Rental (STR) Compliance Inspection',
      price: 'Call for Quote',
      priceNote: 'Airbnb & VRBO Safety & County Code Compliance',
      description: 'Running an Airbnb or Vrbo in Metro Atlanta means meeting local safety and egress rules. We check smoke and CO alarms, exit routes, water heater capacity, HVAC performance, and structure.',
      details: ['Life-safety & egress clearance evaluation', 'High-occupancy mechanical load check', 'Thermal imaging of electrical & HVAC', 'Municipal STR compliance checklist support'],
      image: '/images/luxury-home.webp',
      imageAlt: 'Metro Atlanta short-term rental property inspected for STR safety compliance',
      serviceSlug: 'str-short-term-rental-inspection',
      briefing: {
        title: 'Short-Term Rental (STR) Inspection',
        duration: '30-Sec Video',
        tagline: 'Life-Safety, Mechanical Capacity & Municipal Compliance Inspections',
        videoSrc: '/videos/services/short-term-rental.mp4',
        poster: '/images/services/short-term-rental-poster.webp',
        takeaways: [
          'Pre-screens properties against Metro Atlanta city and county STR regulations.',
          'Evaluates smoke/CO interconnected detectors, egress routes, and handrail code compliance.',
          'Delivers an investor-ready safety Inspection documentation package within 24 hours.'
        ]
      }
    },
    {
      title: 'Contractor Repair Cost & Pricing Estimates',
      price: '$85 / $125',
      priceNote: 'Bundled Add-On ($85) or Standalone Outside Report Review ($125)',
      description: 'Standard inspections find problems but don\'t list repair prices under InterNACHI rules. When you need hard numbers for talks with the seller, we write up local repair estimates formatted for Georgia repair requests.',
      details: ['Local labor & material breakdowns', 'Sample Georgia repair request wording', 'Available as an add-on for Foresight clients', 'Available for outside inspection reports'],
      image: '/images/christopher-boykin-homebuyer-report-walkthrough-atlanta-ga.webp',
      imageAlt: 'Christopher Boykin reviewing digital inspection repair findings with Atlanta homebuyers',
      guideHref: '/repair-credit-calculator',
      briefing: {
        title: 'Contractor Repair Cost & Pricing Estimates',
        duration: '45-Sec Video',
        tagline: 'Get Real Metro Atlanta Repair Costs for Your Inspection Report',
        takeaways: [
          'Standard home inspections list defects without prices. This add-on adds real repair estimates.',
          'Breaks down local labor and materials using current Metro Atlanta contractor cost data.',
          'Includes sample wording you can paste straight into your Georgia Repair Amendment.'
        ]
      }
    },
    {
      title: 'Municipal & Pre-Rehab Property Inspections',
      price: 'Call for Quote',
      priceNote: 'DeKalb Housing Bond, Housing Authorities & Non-Profit Rehab Scope',
      description: 'Independent pre-rehab baseline checks and post-rehab contractor sign-offs for municipal housing programs and affordable housing builders across DeKalb County and Metro Atlanta.',
      details: ['Pre-rehab scope documentation', 'Post-rehab draw verification', 'DeKalb Low-Flow Plumbing compliance', 'CMI-led two-inspector team'],
      image: '/images/two-inspectors-electrical-panel-inspection.webp',
      imageAlt: 'Christopher Boykin and second certified inspector evaluating a 200-amp electrical panel in Atlanta, GA',
      slug: 'pre-rehab-post-rehab-inspections-dekalb',
      serviceSlug: 'municipal-rehab-inspections'
    }
  ];

  const servicesSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Foresight Home Inspection Services",
    "image": "https://www.fhinspectionsatl.com/images/two-inspectors-electrical-panel-inspection.jpg",
    "serviceType": "Home Inspection",
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": ["#aeo-direct-answer", ".speakable-answer"]
    },
    "provider": {
      "@id": "https://www.fhinspectionsatl.com/#business"
    },
    "areaServed": {
      "@type": "GeoCircle",
      "geoMidpoint": {
        "@type": "GeoCoordinates",
        "latitude": "33.7258",
        "longitude": "-84.0955"
      },
      "geoRadius": "80467"
    },
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Home Inspection Services",
      "itemListElement": [
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Standard Buyer Home Inspection", "description": "Full home inspection covering structure, roof, electrical, plumbing, HVAC, and all major systems with two certified inspectors and a $10,000 warranty." }, "price": "345.00", "priceCurrency": "USD", "priceSpecification": { "@type": "UnitPriceSpecification", "price": "345.00", "priceCurrency": "USD", "unitText": "starting" }, "priceValidUntil": "2027-12-31", "validThrough": "2027-12-31", "validFrom": "2026-01-01" },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Condo Inspection", "description": "Focused interior and mechanical inspection made for condos. Townhomes share the Single-Family From $345 schedule." }, "price": "295.00", "priceCurrency": "USD", "priceSpecification": { "@type": "UnitPriceSpecification", "price": "295.00", "priceCurrency": "USD", "unitText": "starting" }, "priceValidUntil": "2027-12-31", "validThrough": "2027-12-31", "validFrom": "2026-01-01" },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Pre-Listing Seller Inspection", "description": "Spot repairs before listing so your closing goes smoothly and buyers stay confident." }, "price": "345.00", "priceCurrency": "USD", "priceSpecification": { "@type": "UnitPriceSpecification", "price": "345.00", "priceCurrency": "USD", "unitText": "starting" }, "priceValidUntil": "2027-12-31", "validThrough": "2027-12-31", "validFrom": "2026-01-01" },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Phase 1 Pre-Drywall Framing Inspection", "description": "Independent third-party structural framing, rough plumbing, electrical, and HVAC evaluation before drywall installation." }, "price": "275.00", "priceCurrency": "USD", "priceSpecification": { "@type": "UnitPriceSpecification", "price": "275.00", "priceCurrency": "USD", "unitText": "starting" }, "priceValidUntil": "2027-12-31", "validThrough": "2027-12-31", "validFrom": "2026-01-01" },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "New Construction Inspection", "description": "Independent third-party quality assurance for your newly built home with complete builder punch list." }, "price": "345.00", "priceCurrency": "USD", "priceSpecification": { "@type": "UnitPriceSpecification", "price": "345.00", "priceCurrency": "USD", "unitText": "starting" }, "priceValidUntil": "2027-12-31", "validThrough": "2027-12-31", "validFrom": "2026-01-01" },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "11-Month Warranty Inspection", "description": "Professional code-referenced punch list before your 1-year builder warranty expires." }, "price": "345.00", "priceCurrency": "USD", "priceSpecification": { "@type": "UnitPriceSpecification", "price": "345.00", "priceCurrency": "USD", "unitText": "starting" }, "priceValidUntil": "2027-12-31", "validThrough": "2027-12-31", "validFrom": "2026-01-01" },
        { "@type": "Service", "name": "Pool & Spa Inspection", "url": "https://www.fhinspectionsatl.com/services/pool-inspection", "description": "Evaluation of pumps, filters, heaters, electrical, plumbing, shell integrity, and safety boundaries. Call (678) 480-2110 for Quote." },
        { "@type": "Service", "name": "Termite & WDO Inspection", "url": "https://www.fhinspectionsatl.com/services/termite-inspection", "description": "Official Georgia Wood Infestation Report by licensed pest control specialists. Call (678) 480-2110 for Quote." },
        { "@type": "Service", "name": "Radon Gas Testing", "url": "https://www.fhinspectionsatl.com/services/radon-testing", "description": "48-hour continuous electronic radon monitor testing following EPA guidelines. Call (678) 480-2110 for Quote." },
        { "@type": "Service", "name": "HD Sewer Scope Camera Inspection", "url": "https://www.fhinspectionsatl.com/services/sewer-scope-inspection", "description": "Fiber-optic video inspection of main underground lateral sewer line from house to municipal street main. Call (678) 480-2110 for Quote." },
        { "@type": "Service", "name": "Mold & Indoor Air Quality Testing", "url": "https://www.fhinspectionsatl.com/services/mold-testing", "description": "Certified mold inspection, calibrated spore trap air sampling, and accredited independent microbiology laboratory analysis. Call (678) 480-2110 for Quote." },
        { "@type": "Service", "name": "Short-Term Rental (STR) Compliance Inspection", "url": "https://www.fhinspectionsatl.com/services/str-short-term-rental-inspection", "description": "Safety evaluations, egress route checks, and alarm pre-screening mapped to Metro Atlanta county guidelines. Call (678) 480-2110 for Quote." },
        { "@type": "Service", "name": "Contractor Repair Cost & Due Diligence Estimates", "url": "https://www.fhinspectionsatl.com/repair-credit-calculator", "description": "Optional contractor repair estimates and trade schedules formatted for Georgia repair amendment negotiation. Call (678) 480-2110 for Quote." }
      ]
    }
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What does a home inspection include?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "A Foresight inspection covers your home's major systems from roof to foundation. We check the structure, roofing, electrical, plumbing, HVAC, insulation, windows, doors, surfaces, and built-in appliances. Every full inspection also includes infrared thermal imaging to catch hidden moisture, insulation gaps, and hot wiring."
        }
      },
      {
        "@type": "Question",
        "name": "How long does a home inspection take?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Inspection time depends on the home's size, age, and condition. Because we send two certified inspectors working side by side, one focuses on the roof and structure while the other checks electrical, plumbing, and HVAC. You get thorough coverage without solo fatigue."
        }
      },
      {
        "@type": "Question",
        "name": "When do I get my inspection report?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Most of the time, you'll get your interactive digital report the same day, and always within 24 hours. It includes clear photos, video clips where needed, and our plain-English 3-step format: Observation, Implication, and Recommendation."
        }
      },
      {
        "@type": "Question",
        "name": "Do you offer a warranty?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. Every full Foresight inspection includes our $10,000 Elite Master Warranty ($0 deductible) at no extra cost, covering inspected items for 90 days after closing, plus InterNACHI's $25,000 Honor Guarantee."
        }
      },
      {
        "@type": "Question",
        "name": "What areas do you serve?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Foresight Home Inspections serves 87 cities across 20 counties in Metro Atlanta and North Georgia, including Atlanta, Marietta, Alpharetta, Roswell, Decatur, and Kennesaw. Visit our Service Areas page for the full list."
        }
      },
      {
        "@type": "Question",
        "name": "Does Foresight Home Inspections do mold testing in Atlanta?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes. We provide mold testing and indoor air quality checks across Metro Atlanta using calibrated spore-trap air sampling (2 indoor living areas compared to an outdoor baseline), with extra rooms or surface swabs available. An independent accredited microbiology lab sends certified spore counts and species results in 24 to 48 hours. Plus, our $10,000 Elite Master Warranty includes up to $2,250 in mold coverage. Call (678) 480-2110 for a quote."
        }
      }
    ]
  };

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "Foresight Home Inspection Services Package",
    "description": "Two-inspector home inspections across Metro Atlanta led by Certified Master Inspector Christopher Boykin. Includes infrared thermal imaging, aerial scans, and $10,000 warranty.",
    "image": [
      "https://www.fhinspectionsatl.com/images/two-inspectors-electrical-panel-inspection.jpg",
      "https://www.fhinspectionsatl.com/images/luxury-home.jpg",
      "https://www.fhinspectionsatl.com/images/Logopng.png"
    ],
    "sku": "FHI-SERVICES-PACKAGE-2026",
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(servicesSchema).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />

      <section className="section bg-dark text-white text-center" style={{ padding: '6rem 0' }}>
        <div className="container">
          <p className="slogan-heading">
            &ldquo;Hindsight is expensive... <span className="slogan-accent">call Foresight!</span>&rdquo;
          </p>
          <h1 style={{ color: '#FFFFFF', marginBottom: '1rem', textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>Inspection Services &amp; Pricing</h1>
          <p style={{ color: '#F1F5F9', maxWidth: '700px', margin: '0 auto', fontSize: '1.15rem', lineHeight: 1.7, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            Transparent pricing based on actual square footage. We provide Certified Master Inspector®-led inspections with thermal imaging included, plus a full range of specialty assessments. All inspections are conducted to InterNACHI Standards of Practice.
          </p>
          <h2 style={{ color: '#FFFFFF', maxWidth: '720px', margin: '1.75rem auto 0', fontSize: '1.3rem', lineHeight: 1.35, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>How much does a home inspection cost in Atlanta?</h2>
          <p id="aeo-direct-answer" style={{ color: '#E2E8F0', maxWidth: '720px', margin: '1rem auto 0', fontSize: '1.025rem', lineHeight: 1.6, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            A home inspection with Foresight starts From $345 for a house or townhome and From $295 for a condo. The price rises with square footage, and homes 50 or more years old, unfinished crawlspaces and unfinished basements add $75 each. Pre-listing and 11-month warranty inspections start From $345, a final new construction inspection starts From $345, and a pre-drywall visit starts From $275. Two certified inspectors work together on every job, and free infrared thermal imaging is included. You get an interactive digital report within 24 hours, often the same day, with photos and plain-English notes. Up to $35,000 in protection comes with a $0 deductible. Mold and air quality testing is $295 with an inspection, or $395 on its own. Repair estimates are $85 with an inspection, or $125 on their own. Radon starts From $175. Sewer scope, termite and pool work are quoted by phone at (678) 480-2110.
          </p>
        </div>
      </section>

      <section style={{ background: '#f8fafc', padding: '1.75rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          <div style={{ overflowX: 'auto', border: '1px solid #cbd5e1', borderRadius: 'var(--radius-md)', background: '#ffffff' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', textAlign: 'left' }}>
              <caption style={{ textAlign: 'left', padding: '0.7rem 1rem', background: '#0f172a', color: '#ffffff', fontWeight: 700, fontSize: '0.92rem' }}>
                2026 Metro Atlanta Home Inspection Pricing &amp; Inclusions Overview
              </caption>
              <thead>
                <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1', color: '#0f172a' }}>
                  <th style={{ padding: '0.6rem 0.9rem' }}>Inspection Package</th>
                  <th style={{ padding: '0.6rem 0.9rem' }}>Starting Rate</th>
                  <th style={{ padding: '0.6rem 0.9rem' }}>Included Standard</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '0.55rem 0.9rem', fontWeight: 600 }}>Condo Buyer Inspection (Interior / HOA)</td>
                  <td style={{ padding: '0.55rem 0.9rem', fontWeight: 700, color: '#15803d' }}>From $295</td>
                  <td style={{ padding: '0.55rem 0.9rem' }}>2 Certified Inspectors + Free Thermal + Up to $35,000 Protection ($0 Deductible)</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '0.55rem 0.9rem', fontWeight: 600 }}>Single-Family Buyer / Pre-Listing / 11-Month Warranty</td>
                  <td style={{ padding: '0.55rem 0.9rem', fontWeight: 700, color: '#15803d' }}>From $345</td>
                  <td style={{ padding: '0.55rem 0.9rem' }}>2 Certified Inspectors + Free Infrared Thermal + Free 4K Aerial + $35,000 Protection</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '0.55rem 0.9rem', fontWeight: 600 }}>Phase 1 Pre-Drywall Framing Inspection</td>
                  <td style={{ padding: '0.55rem 0.9rem', fontWeight: 700, color: '#15803d' }}>From $275</td>
                  <td style={{ padding: '0.55rem 0.9rem' }}>Structural Framing, Rough Plumbing/Electrical/HVAC &amp; Builder Punch List</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '0.55rem 0.9rem', fontWeight: 600 }}>New Construction Final Walkthrough</td>
                  <td style={{ padding: '0.55rem 0.9rem', fontWeight: 700, color: '#15803d' }}>From $345</td>
                  <td style={{ padding: '0.55rem 0.9rem' }}>Unified Single-Family Schedule &bull; 2 Certified Inspectors + Thermal + 4K Aerial + $35,000 Protection</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '0.55rem 0.9rem', fontWeight: 600 }}>In-House Add-Ons: Mold/IAQ, DeKalb Low-Flow &amp; Repair Estimates</td>
                  <td style={{ padding: '0.55rem 0.9rem', fontWeight: 700, color: '#15803d' }}>$295 / $75 / $85</td>
                  <td style={{ padding: '0.55rem 0.9rem' }}>Bundled with inspection (Standalone: $395 / $125 / $125)</td>
                </tr>
                <tr>
                  <td style={{ padding: '0.55rem 0.9rem', fontWeight: 600 }}>Partner / Variable Add-Ons: Radon, Sewer Scope, WDO, Pool &amp; Commercial</td>
                  <td style={{ padding: '0.55rem 0.9rem', fontWeight: 700 }}>Call (678) 480-2110</td>
                  <td style={{ padding: '0.55rem 0.9rem' }}>Radon From $175 (confirm distance); Sewer Scope depends on access/plumbing removal; Termite &amp; Pool partner-performed</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section bg-gray-light">
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Core Home Inspection Packages</h2>
          <div className="grid grid-3" style={{ marginBottom: '4rem' }}>
            {services.slice(0, 3).map((s, idx) => (
              <div key={idx} id={s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')} className={`card ${idx === 0 ? 'card-premium' : ''}`} style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
                {s.image && (
                  <div style={{ position: 'relative', width: '100%', height: '200px' }}>
                    <Image
                      src={s.image}
                      alt={s.imageAlt || s.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      style={{ objectFit: 'cover', objectPosition: '50% 25%' }}
                    />
                    {idx === 0 && <div className="badge" style={{ position: 'absolute', top: '1rem', left: '1rem', zIndex: 10 }}>Core Service</div>}
                  </div>
                )}
                <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  {!s.image && idx === 0 && <div className="badge" style={{ alignSelf: 'flex-start', marginBottom: '1rem' }}>Core Service</div>}
                  <h3 style={{ marginBottom: '0.5rem' }}>{s.title}</h3>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-red)', margin: '1rem 0' }}>{s.price}</div>
                  {s.priceNote && <p style={{ fontSize: '0.85rem', color: 'var(--color-gray)', marginTop: '-0.5rem', marginBottom: '0.5rem' }}>{s.priceNote}</p>}
                  <p style={{ color: 'var(--color-gray-dark)', flex: 1, marginBottom: '1.5rem' }}>{s.description}</p>
                  <ul style={{ listStyle: 'none', margin: '0 0 2rem 0', padding: 0 }}>
                    {s.details.map((d, i) => (
                      <li key={i} style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: 'var(--color-red)' }}>✓</span> {d}
                      </li>
                    ))}
                  </ul>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: 'auto' }}>
                    <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className={`btn ${idx === 0 ? 'btn-primary' : 'btn-outline'}`} style={{ width: '100%', borderColor: idx !== 0 ? 'var(--color-red)' : undefined, color: idx !== 0 ? 'var(--color-red)' : undefined }}>
                      Book Inspection
                    </a>
                    {s.serviceSlug && (
                      <Link href={`/services/${s.serviceSlug}`} className="btn btn-outline" style={{ width: '100%', borderWidth: '1px', fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
                        Service Hub
                      </Link>
                    )}
                    {s.briefing && (
                      <ServiceVideoTrigger briefing={s.briefing} label={s.briefing.duration || "45-Sec Video"} />
                    )}
                    <Link href="/quote" className="btn btn-outline" style={{ width: '100%', borderWidth: '1px', opacity: 0.8, fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
                      Calculate Price
                    </Link>
                    {(s.guideHref || s.slug) && (
                      <Link href={s.guideHref || `/blog/${s.slug}`} className="btn btn-outline" style={{ width: '100%', borderWidth: '1px', fontSize: '0.9rem', padding: '0.5rem 1rem', borderColor: 'var(--color-gray-dark)', color: 'var(--color-gray-dark)' }}>
                        In-Depth Guide
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Why Choose Foresight Home Inspections?</h2>
          <div style={{ overflowX: 'auto', marginBottom: '4rem', padding: '0 1rem' }}>
            <table className="comparison-table" style={{ width: '100%', maxWidth: '900px', margin: '0 auto', borderCollapse: 'collapse', background: 'var(--color-white)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
              <thead>
                <tr style={{ background: 'var(--color-dark)', color: 'var(--color-white)' }}>
                  <th style={{ padding: '1.5rem', textAlign: 'left', width: '40%' }}>Feature</th>
                  <th style={{ padding: '1.5rem', textAlign: 'center', width: '30%', borderLeft: '1px solid var(--color-gray-dark)' }}>Typical Competitor</th>
                  <th style={{ padding: '1.5rem', textAlign: 'center', width: '30%', background: 'var(--color-red)', color: 'var(--color-white)' }}>Foresight CMI Team</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid var(--color-gray-light)' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-dark)' }}>Inspectors on Site</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'center', color: 'var(--color-gray-dark)', borderLeft: '1px solid var(--color-gray-light)' }}>1</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'center', fontWeight: 700, color: 'var(--color-red)', borderLeft: '1px solid var(--color-gray-light)', background: 'rgba(211, 47, 47, 0.05)' }}>2 (Two Person Inspection Team Model)</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-gray-light)' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-dark)' }}>Thermal Imaging Scan</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'center', color: 'var(--color-gray-dark)', borderLeft: '1px solid var(--color-gray-light)' }}>Extra Charge ($99+)</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'center', fontWeight: 700, color: '#34d399', borderLeft: '1px solid var(--color-gray-light)', background: 'rgba(211, 47, 47, 0.05)' }}>✓ Included Free</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-gray-light)' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-dark)' }}>Aerial Roof Scan</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'center', color: 'var(--color-gray-dark)', borderLeft: '1px solid var(--color-gray-light)' }}>Rarely Offered</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'center', fontWeight: 700, color: '#34d399', borderLeft: '1px solid var(--color-gray-light)', background: 'rgba(211, 47, 47, 0.05)' }}>✓ Included Free</td>
                </tr>
                <tr style={{ borderBottom: '1px solid var(--color-gray-light)' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-dark)' }}>Post-Inspection Warranty</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'center', color: 'var(--color-gray-dark)', borderLeft: '1px solid var(--color-gray-light)' }}>None</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'center', fontWeight: 700, color: '#34d399', borderLeft: '1px solid var(--color-gray-light)', background: 'rgba(211, 47, 47, 0.05)' }}><cite style={{ fontStyle: 'normal' }}>✓ $10,000 Elite Master Warranty</cite></td>
                </tr>
                <tr>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: 'var(--color-dark)' }}>Lead Inspector Credential</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'center', color: 'var(--color-gray-dark)', borderLeft: '1px solid var(--color-gray-light)' }}>Standard Certification</td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'center', fontWeight: 700, color: 'var(--color-red)', borderLeft: '1px solid var(--color-gray-light)', background: 'rgba(211, 47, 47, 0.05)' }}><cite style={{ fontStyle: 'normal' }}>Certified Master Inspector®</cite></td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Specialty & Add-on Services</h2>
          <div className="grid grid-2">
            {services.slice(3).map((s, idx) => (
              <div key={idx} id={s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')} className="card" style={{ display: 'flex', flexDirection: 'row', gap: '1.5rem', alignItems: 'center', padding: '1.5rem', flexWrap: 'wrap' }}>
                {s.image && (
                  <div style={{ position: 'relative', width: '110px', height: '110px', flexShrink: 0, overflow: 'hidden', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                    <Image
                      src={s.image}
                      alt={s.imageAlt || s.title}
                      fill
                      sizes="110px"
                      style={{ objectFit: 'cover', objectPosition: '50% 25%' }}
                    />
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 'min(240px, 100%)' }}>
                  <h3 style={{ marginBottom: '0.25rem' }}>{s.title}</h3>
                  <div style={{ fontSize: 'clamp(1.45rem, 4.5vw, 1.75rem)', fontWeight: 800, color: 'var(--color-red)', margin: '0.25rem 0' }}>{s.price}</div>
                  <p style={{ color: 'var(--color-gray-dark)', marginBottom: '0.75rem', fontSize: '0.95rem', lineHeight: 1.5 }}>{s.description}</p>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: '0.25rem' }}>
                    {s.details.map((d, i) => (
                      <li key={i} style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: 'var(--color-red)' }}>✓</span> {d}
                      </li>
                    ))}
                  </ul>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center', justifyContent: 'center', flexShrink: 0, width: '100%', mdWidth: 'auto', marginTop: '1rem', minWidth: '160px' }}>
                  <Link href="/quote" className="btn btn-outline" style={{ whiteSpace: 'nowrap', width: '100%', textAlign: 'center' }}>Add to Quote</Link>
                  {s.serviceSlug && (
                    <Link href={`/services/${s.serviceSlug}`} className="btn btn-outline" style={{ whiteSpace: 'nowrap', width: '100%', textAlign: 'center', fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
                      Service Hub
                    </Link>
                  )}
                  {s.briefing && (
                    <ServiceVideoTrigger briefing={s.briefing} label={s.briefing.duration || "45-Sec Video"} />
                  )}
                  {(s.guideHref || s.slug) && (
                    <Link href={s.guideHref || `/blog/${s.slug}`} className="btn btn-outline" style={{ whiteSpace: 'nowrap', width: '100%', textAlign: 'center', borderColor: 'var(--color-gray-dark)', color: 'var(--color-gray-dark)', fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
                      Read Guide
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '3rem', padding: '2rem', background: 'var(--color-red-light)', borderRadius: 'var(--radius-lg)' }}>
            <p style={{ fontWeight: 600, fontSize: '1.125rem', marginBottom: '1rem' }}>Serving 87 cities across 20 Metro Atlanta counties</p>
            <Link href="/service-areas" className="btn btn-outline">View All Service Areas</Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          SHORT-TERM RENTAL (STR) COMPLIANCE ASSIST
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section bg-white" style={{ borderBottom: '1px solid var(--color-gray-mid)' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '4rem' }}>
            <span className="badge" style={{ marginBottom: '1rem' }}>Metro Atlanta Short-Term Rental (STR) Support</span>
            <h2>Short-Term Rental (STR) Compliance Assist</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '800px', margin: '1rem auto 0', fontSize: '1.1rem', lineHeight: 1.6 }}>
              Surrounding counties and cities across the Metro Atlanta area (including DeKalb, Fulton, Gwinnett, Cobb, and more) require active compliance inspections for short-term rental (STR) operators on Airbnb and Vrbo. Since every county has its own local ordinances, zoning rules, and safety checklists, Foresight provides third-party safety evaluations (Call (678) 480-2110 for Quote) to help keep your property active and compliant.
            </p>
          </div>

          <div style={{ maxWidth: '800px', margin: '0 auto 4rem' }}>
            <div className="card card-premium" style={{ borderTop: '5px solid var(--color-red)', padding: '2.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--color-gray-mid)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
                <div>
                  <span className="badge" style={{ background: 'var(--color-red-light)', color: 'var(--color-red)', fontWeight: 700 }}>Host Safety Compliance Check</span>
                  <h3 style={{ marginTop: '0.5rem', fontSize: '1.75rem', fontWeight: 800 }}>Short-Term Rental (STR) Compliance Assist</h3>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-gray-dark)', display: 'block' }}>Custom Municipal Scope</span>
                  <strong style={{ color: 'var(--color-red)', fontSize: '1.85rem', fontWeight: 800 }}>Call for Quote</strong>
                </div>
              </div>

              <p style={{ color: 'var(--color-gray-dark)', fontSize: '1rem', lineHeight: 1.6, marginBottom: '2rem' }}>
                Every local jurisdiction has slightly different requirements, but they almost all require a certified third-party physical inspection of basic safety systems to secure or renew your operating permit. We assist hosts by thoroughly inspecting and verifying standard county compliance items:
              </p>

              <div className="grid grid-2" style={{ gap: '1.5rem', marginBottom: '2.5rem' }}>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.95rem' }}>
                  <li><strong>Life-Safety Alarms:</strong> Placement and functional testing of smoke detectors (minimum one per level and inside every sleeping room) and carbon monoxide alarms (minimum one per level).</li>
                  <li><strong>Fire Extinguishers:</strong> Verification and documentation of visible, accessible fire extinguishers (at least one per level).</li>
                  <li><strong>Exit Safety:</strong> Checks of stairs, handrails, guards, and escape windows for clear emergency exits.</li>
                </ul>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.95rem' }}>
                  <li><strong>Local Agent Signage:</strong> Checking that mandatory 24-hour local contact info and exit maps are posted clearly.</li>
                  <li><strong>Historic Rules:</strong> Pre-checks for local historic district rules so you don't waste non-refundable application fees.</li>
                  <li><strong>Custom Quote:</strong> Call our office at <a href="tel:678-480-2110" style={{ color: 'var(--color-red)', fontWeight: 700 }}>(678) 480-2110</a> for pricing based on your home's size and county STR rules.</li>
                </ul>
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                <Link href="/quote" className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>
                  Estimate Short-Term Rental (STR) Price
                </Link>
                <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ padding: '0.75rem 2rem', color: 'var(--color-red)', borderColor: 'var(--color-red)' }}>
                  Schedule Inspection
                </a>
                <Link href="/blog/metro-atlanta-short-term-rental-str-compliance-guide" className="btn btn-outline" style={{ padding: '0.75rem 2rem' }}>
                  Read STR Guide
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          ADVANCED INSPECTION TOOLS
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section" style={{ background: 'var(--color-white)', borderBottom: '1px solid var(--color-gray-mid)' }}>
        <div className="container">
          <div className="section-title" style={{ marginBottom: '4rem' }}>
            <span className="badge" style={{ marginBottom: '1rem' }}>Advanced Equipment</span>
            <h2>Tools We Bring to Every Home</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '1rem auto 0', fontSize: '1.1rem' }}>
              We go far beyond a flashlight walk-through. Foresight brings infrared cameras, moisture meters, and high-resolution roof viewers on every job to catch hidden problems early.
            </p>
          </div>

          <div className="grid grid-2" style={{ gap: '2.5rem' }}>
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0, overflow: 'hidden', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                <Image
                  src="/images/christopher-boykin-thermal-imaging-inspection-atlanta-ga.webp"
                  alt="Christopher Boykin and a second certified inspector scanning residential walls with a calibrated infrared thermal camera in Atlanta, GA"
                  fill
                  sizes="90px"
                  style={{ objectFit: 'cover', objectPosition: '50% 20%' }}
                />
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>Infrared Thermal Imaging</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  Our professional thermal cameras scan walls, ceilings, and electrical panels to locate hidden plumbing leaks, electrical fire hazards, and missing insulation without damaging any drywall. Included on every inspection at no extra charge.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0, overflow: 'hidden', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                <Image
                  src="/images/drone-2.webp"
                  alt="Christopher Boykin and a second certified inspector using an aerial roof controller in Metro Atlanta, GA"
                  fill
                  sizes="90px"
                  style={{ objectFit: 'cover', objectPosition: '50% 20%' }}
                />
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>High-Resolution Aerial Imaging</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  We use specialized aerial cameras to capture clear photos of roofs, chimneys, eaves, and gutters that are too steep, tall, or fragile to walk on safely.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0, overflow: 'hidden', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}><Image src="/images/sewer-scope.webp" alt="Christopher Boykin feeding a fiber-optic sewer camera into a residential cleanout" fill sizes="90px" style={{ objectFit: 'cover', objectPosition: '50% 20%' }} />
                
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>HD Sewer Scope &amp; Continuous Radon Monitors</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  We run self-leveling HD fiber-optic cameras down underground sewer lines from cleanout to street main, along with 48-hour continuous electronic radon monitors built for Georgia&apos;s granite soil.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0, overflow: 'hidden', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                <Image
                  src="/images/moisture-meter.webp"
                  alt="Christopher Boykin checking interior drywall moisture levels with a pinless scanner in Metro Atlanta, GA"
                  fill
                  sizes="90px"
                  style={{ objectFit: 'cover', objectPosition: '50% 20%' }}
                />
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>Digital Moisture & Combustible Gas Detectors</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  We use electronic moisture scanners to trace hidden leaks through subflooring and walls, plus combustible gas detectors to check appliance lines and gas meters for micro-leaks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-dark text-white">
        <div className="container" style={{ maxWidth: '900px' }}>
          <div className="section-title text-center" style={{ marginBottom: '3.5rem' }}>
            <h2 style={{ color: 'var(--color-white)', fontSize: '2.5rem' }}>Our 3-Step Report System</h2>
            <p style={{ color: 'var(--color-gray-mid)', maxWidth: '600px', margin: '1rem auto 0', fontSize: '1.125rem' }}>
              We write every finding in plain English so it's easy to read and even easier to use at the negotiating table.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 'var(--radius-lg)', padding: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
              <div style={{ background: 'var(--color-red)', color: 'white', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.2rem', flexShrink: 0 }}>
                1
              </div>
              <div>
                <h3 style={{ color: 'var(--color-white)', marginBottom: '0.5rem' }}>Step 1: The Observation</h3>
                <p style={{ color: 'var(--color-gray-mid)', margin: 0, fontSize: '1.05rem' }}>
                  We state exactly what we observed during the inspection in clear, plain language (e.g., &ldquo;The water heater&apos;s temperature-pressure relief valve is missing a discharge pipe.&rdquo;).
                </p>
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 'var(--radius-lg)', padding: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
              <div style={{ background: 'var(--color-red)', color: 'white', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.2rem', flexShrink: 0 }}>
                2
              </div>
              <div>
                <h3 style={{ color: 'var(--color-white)', marginBottom: '0.5rem' }}>Step 2: What This Could Mean</h3>
                <p style={{ color: 'var(--color-gray-mid)', margin: 0, fontSize: '1.05rem' }}>
                  We explain the real-world implications, risks, and potential safety or financial consequences (e.g., &ldquo;If the water heater ever overheats, super-heated water could release directly onto anyone standing nearby, causing severe burns.&rdquo;).
                </p>
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 'var(--radius-lg)', padding: '2rem', display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
              <div style={{ background: 'var(--color-red)', color: 'white', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.2rem', flexShrink: 0 }}>
                3
              </div>
              <div>
                <h3 style={{ color: 'var(--color-white)', marginBottom: '0.5rem' }}>Step 3: Our Recommendations</h3>
                <p style={{ color: 'var(--color-gray-mid)', margin: 0, fontSize: '1.05rem' }}>
                  To follow InterNACHI standards, our recommendations tell you which licensed trade should evaluate and repair each issue (e.g., &ldquo;Have a licensed plumbing contractor evaluate and repair as needed.&rdquo;).
                </p>
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '3.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.125rem' }}>
                Schedule Your Inspection
              </a>
              <Link href="/quote" className="btn btn-outline" style={{ padding: '1rem 2.5rem', fontSize: '1.125rem', borderColor: 'var(--color-white)', color: 'var(--color-white)' }}>
                Calculate Pricing First
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="section bg-white" style={{ borderBottom: '1px solid var(--color-gray-mid)' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '3.5rem' }}>
            <span className="badge" style={{ marginBottom: '1rem' }}>Foresight Client & Agent Perks</span>
            <h2>Added Value & Realtor Conveniences</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '1rem auto 0', fontSize: '1.1rem' }}>
              We partner with trusted service providers and equip our inspectors with the right tools to make every transaction smooth.
            </p>
          </div>

          <div className="grid grid-2" style={{ gap: '2.5rem' }}>
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'flex-start', borderTop: '4px solid var(--color-red)' }}>
              <div className="font-mono text-sm font-bold text-primary mb-2">[ACCESS]</div>
              <div>
                <h3 style={{ marginBottom: '0.75rem', fontWeight: 700 }}>Active SUPRA Key Access</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '0.975rem', lineHeight: 1.6 }}>
                  For the ultimate convenience of Metro Atlanta real estate agents, our inspectors carry active <strong>SUPRA key access</strong> to gain entry to the property securely and independently. Realtors do not need to take time out of their busy schedules to drive over and open the home.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'flex-start', borderTop: '4px solid var(--color-red)' }}>
              <div className="font-mono text-sm font-bold text-primary mb-2">[SYSTEMS]</div>
              <div>
                <h3 style={{ marginBottom: '0.75rem', fontWeight: 700 }}>Complimentary Utility Concierge Service</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '0.975rem', lineHeight: 1.6 }}>
                  Moving is stressful enough. Once your inspection is paid, you&apos;ll get a VIP introduction to <a href="https://utilities-plus.com/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-red)', fontWeight: 600, textDecoration: 'underline' }}>Utilities Plus</a>. With one call, they help you compare local rates for power, water, gas, internet, and security at no charge, with an easy opt-out.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ValueComparison />
      <QualityChecklist />

      <section className="section bg-white" style={{ borderTop: '1px solid var(--color-gray-mid)' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '2rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>87+ Metro Atlanta Cities Served</span>
            <h2>Popular Metro Atlanta Inspection Locations</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '720px', margin: '0.75rem auto 0' }}>
              Compare 2-inspector availability, thermal &amp; 4K aerial coverage, and transparent starting rates across high-demand Georgia communities.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', justifyContent: 'center', marginBottom: '1.75rem' }}>
            {[
              ['Atlanta', 'atlanta'], ['Marietta', 'marietta'], ['Alpharetta', 'alpharetta'],
              ['Norcross', 'norcross'], ['Austell', 'austell'], ['Lilburn', 'lilburn'],
              ['Snellville', 'snellville'], ['Acworth', 'acworth'], ['Woodstock', 'woodstock'],
              ['Johns Creek', 'johns-creek'], ['Buford', 'buford'], ['Stone Mountain', 'stone-mountain'],
              ['Smyrna', 'smyrna'], ['Powder Springs', 'powder-springs'], ['Chattahoochee Hills', 'chattahoochee-hills'],
              ['Fairburn', 'fairburn'], ['Fayetteville', 'fayetteville'], ['McDonough', 'mcdonough'],
              ['Suwanee', 'suwanee'], ['Duluth', 'duluth'], ['Clarkston', 'clarkston'],
              ['Redan', 'redan'], ['Cumming', 'cumming'], ['Peachtree Corners', 'peachtree-corners'],
              ['Canton', 'canton'], ['Dallas', 'dallas'],
            ].map(([name, cSlug]) => (
              <Link
                key={cSlug}
                href={`/services/buyer-inspection/${cSlug}`}
                style={{ padding: '0.45rem 0.9rem', borderRadius: '999px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#0f172a', fontSize: '0.88rem', fontWeight: 600, textDecoration: 'none' }}
              >
                {name}, GA Home Inspection (From $345)
              </Link>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center', fontSize: '0.88rem' }}>
            <Link href="/services/buyer-inspection/acworth" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Acworth Buyer Home Inspection (From $345)</Link>
            <Link href="/services/buyer-inspection/fairburn" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Fairburn Buyer Home Inspection (From $345)</Link>
            <Link href="/services/termite-inspection" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Georgia Wood Destroying Organism (WDO) &amp; Termite Inspection</Link>
            <Link href="/services/new-construction-inspection/palmetto" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Palmetto New Construction (From $345)</Link>
            <Link href="/services/pre-drywall-inspection/tyrone" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Tyrone Pre-Drywall (From $275)</Link>
            <Link href="/services/mold-testing/woodstock" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Woodstock Mold Testing</Link>
            <Link href="/services/sewer-scope-inspection/atlanta" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Atlanta Sewer Scope</Link>
            <Link href="/services/sewer-scope-inspection/suwanee" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Suwanee Sewer Scope</Link>
            <Link href="/services/commercial-property-inspection" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Georgia Commercial Property Inspection Hub</Link>
            <Link href="/services/commercial-property-inspection/alpharetta" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Alpharetta Commercial Property Inspection</Link>
            <Link href="/services/commercial-property-inspection/duluth" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Duluth Commercial Property Inspection</Link>
            <Link href="/services/commercial-property-inspection/marietta" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Marietta Commercial Property Inspection</Link>
            <Link href="/services/commercial-property-inspection/peachtree-corners" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Peachtree Corners Commercial Property Inspection</Link>
            <Link href="/services/commercial-property-inspection/cumming" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Cumming Commercial Inspection</Link>
            <Link href="/services/commercial-property-inspection/fairburn" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Fairburn Commercial Inspection</Link>
            <Link href="/services/11-month-warranty-inspection/marietta" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Marietta 11-Month Builder Warranty</Link>
            <Link href="/services/condo-townhome-inspection" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Condo &amp; Townhome Inspection (From $295)</Link>
            <Link href="/services/rental-property-inspection" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Rental Property &amp; Landlord Inspection (From $345)</Link>
            <Link href="/services/investor-due-diligence-inspection" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Investor &amp; Cash Buyer Inspection (From $345)</Link>
            <Link href="/services/luxury-estate-inspection" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Luxury &amp; 5,000+ Sq Ft Estate Inspection (From $725)</Link>
            <Link href="/services/fha-va-loan-home-inspection" style={{ color: 'var(--color-red)', fontWeight: 600 }}>FHA &amp; VA Loan Home Inspection (From $345)</Link>
          </div>
        </div>
      </section>

      <section className="section bg-gray-light">
        <div className="container" style={{ maxWidth: '800px' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '0.75rem' }}>Frequently Asked Questions</h2>
          <p style={{ textAlign: 'center', color: 'var(--color-gray-dark)', marginBottom: '2.5rem' }}>
            Get answers to the most common questions about our home inspection services.
          </p>

          <details style={{ border: '1px solid var(--color-gray-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1rem', background: 'white' }}>
            <summary className="faq-question" style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem' }}>What does a home inspection include?</summary>
            <p className="speakable-answer" style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
              A Foresight inspection covers your home&apos;s major systems from roof to foundation. We check the structure, roofing, electrical, plumbing, HVAC, insulation, windows, doors, surfaces, and built-in appliances. Every full inspection also includes infrared thermal imaging to catch hidden moisture, insulation gaps, and hot wiring.
            </p>
          </details>

          <details style={{ border: '1px solid var(--color-gray-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1rem', background: 'white' }}>
            <summary className="faq-question" style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem' }}>How long does a home inspection take?</summary>
            <p className="speakable-answer" style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
              Inspection time depends on the home&apos;s size, age, and condition. Because we send two certified inspectors working side by side, one focuses on the roof and structure while the other checks electrical, plumbing, and HVAC. You get thorough coverage without solo fatigue.
            </p>
          </details>

          <details style={{ border: '1px solid var(--color-gray-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1rem', background: 'white' }}>
            <summary className="faq-question" style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem' }}>When do I get my inspection report?</summary>
            <p className="speakable-answer" style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
              Most of the time, you&apos;ll get your interactive digital report the same day, and always within 24 hours. It includes clear photos, video clips where needed, and our plain-English 3-step format: Observation, Implication, and Recommendation.
            </p>
          </details>

          <details style={{ border: '1px solid var(--color-gray-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1rem', background: 'white' }}>
            <summary className="faq-question" style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem' }}>Do you offer a warranty?</summary>
            <p className="speakable-answer" style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
              Yes. Every full Foresight inspection includes our $10,000 Elite Master Warranty ($0 deductible) at no extra cost, covering inspected items for 90 days after closing, plus InterNACHI&apos;s $25,000 Honor Guarantee.
            </p>
          </details>

          <details style={{ border: '1px solid var(--color-gray-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1rem', background: 'white' }}>
            <summary className="faq-question" style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem' }}>What areas do you serve?</summary>
            <p className="speakable-answer" style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
              Foresight Home Inspections serves 87 cities across 20 counties in Metro Atlanta and North Georgia, including Atlanta, Marietta, Alpharetta, Roswell, Decatur, and Kennesaw. Visit our <Link href="/service-areas" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Service Areas</Link> page for the full list.
            </p>
          </details>

          <details style={{ border: '1px solid var(--color-gray-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1rem', background: 'white' }}>
            <summary className="faq-question" style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem' }}>Should I attend the home inspection?</summary>
            <p className="speakable-answer" style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
              We strongly encourage it. In our experience, buyers who attend their inspection walk away with a dramatically better understanding of their new home. Our inspectors walk you through every finding in real time, explain what is normal wear versus a legitimate concern, and answer your questions on the spot. We have found that buyers who attend feel significantly more confident during negotiations because they have seen the issues firsthand.
            </p>
          </details>

          <details style={{ border: '1px solid var(--color-gray-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1rem', background: 'white' }}>
            <summary className="faq-question" style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem' }}>Can a house actually fail a home inspection?</summary>
            <p className="speakable-answer" style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
              Technically, no. A home inspection is not a pass/fail test. It is an objective evaluation of the property's current condition. In our 1,000+ inspections across Metro Atlanta, we have never written a report that says "this house failed." Instead, we document what we observe, explain the implications, and recommend next steps. This gives you and your agent the information needed to negotiate repairs, credits, or make an informed decision about proceeding with the purchase.
            </p>
          </details>

          <details style={{ border: '1px solid var(--color-gray-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1rem', background: 'white' }}>
            <summary className="faq-question" style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem' }}>Are home inspection costs part of closing costs?</summary>
            <p className="speakable-answer" style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
              The inspection fee is paid directly at the time of service rather than at closing. Still, it&apos;s part of your buying expenses, and Georgia buyers choose and pay their own inspector. Most clients see it pay for itself fast when findings lead to repair credits or price drops.
            </p>
          </details>

          <details style={{ border: '1px solid var(--color-gray-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1rem', background: 'white' }}>
            <summary className="faq-question" style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem' }}>What is not covered in a standard home inspection?</summary>
            <p className="speakable-answer" style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
              Per InterNACHI Standards of Practice, a standard home inspection does not include testing for environmental hazards like radon gas, termite/WDO infestation, mold, or lead paint. It also does not include sewer line camera scoping, pool or spa evaluation, or septic system testing. However, Foresight offers all of these as add-on services that can be bundled with your inspection. We recommend radon testing and WDO inspections on virtually every Georgia home purchase due to the region's geological and climate conditions.
            </p>
          </details>

          <details style={{ border: '1px solid var(--color-gray-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1rem', background: 'white' }}>
            <summary className="faq-question" style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem' }}>Do you provide mold testing and indoor air quality assessments in Atlanta?</summary>
            <p className="speakable-answer" style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
              Yes. We provide mold testing and indoor air quality checks across Metro Atlanta using calibrated spore-trap air sampling (2 indoor living areas compared to an outdoor baseline), with extra rooms or surface swabs available. An independent accredited microbiology lab sends certified spore counts and species results in 24 to 48 hours. Plus, our $10,000 Elite Master Warranty includes up to $2,250 in mold coverage. Call (678) 480-2110 for a quote.
            </p>
          </details>

          <details style={{ border: '1px solid var(--color-gray-mid)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', marginBottom: '1rem', background: 'white' }}>
            <summary className="faq-question" style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem' }}>Can I see a sample inspection report before booking?</summary>
            <p className="speakable-answer" style={{ marginTop: '1rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
              You get an interactive <strong>cloud-based digital report</strong> with clear photos, video clips, and plain-English Observation-Implication-Recommendation notes. It also includes our <strong>Digital Repair Request List Builder</strong> so you and your agent can create a repair amendment in minutes. Want to see a sample first? Just <Link href="/contact" style={{ color: 'var(--color-red)', fontWeight: 600 }}>contact us</Link> and we&apos;ll send one over.
            </p>
          </details>
        </div>
      </section>
    </>
  );
}
