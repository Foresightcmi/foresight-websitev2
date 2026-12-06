import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import GooglePreferredSource from '../../../components/GooglePreferredSource';
import LocalDispatchTelemetryCard from '../../../components/LocalDispatchTelemetryCard';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const dynamic = 'force-static';
export const dynamicParams = false;

function loadCounties() {
  const filePath = path.join(process.cwd(), 'data', 'counties-pseo.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContents);
}

function loadCities() {
  const filePath = path.join(process.cwd(), 'data', 'cities.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContents);
}

function loadNeighborhoods() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'neighborhoods-pseo.json');
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

export async function generateStaticParams() {
  const counties = loadCounties();
  return counties.map(c => ({ county: c.slug }));
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const counties = loadCounties();
  const county = counties.find(c => c.slug === resolvedParams.county);

  if (!county) {
    return { title: 'County Inspection Services Not Found' };
  }

  const canonicalUrl = `${SITE_URL}/service-areas/counties/${resolvedParams.county}`;

  return {
    title: county.metaTitle,
    description: county.metaDescription,
    keywords: [
      `home inspector ${county.name} GA`,
      `home inspection ${county.name} Georgia`,
      `best home inspectors ${county.name}`,
      `certified master inspector ${county.name}`,
      `radon testing ${county.name} GA`,
      `sewer scope inspection ${county.name}`,
      `11 month warranty inspection ${county.name}`,
      `new construction inspection ${county.name} GA`
    ],
    openGraph: {
      title: county.metaTitle,
      description: county.metaDescription,
      url: canonicalUrl,
      type: 'website',
    },
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default async function CountyPage({ params }) {
  const resolvedParams = await params;
  const counties = loadCounties();
  const county = counties.find(c => c.slug === resolvedParams.county);

  if (!county) {
    notFound();
  }

  const allCities = loadCities();
  const canonicalUrl = `${SITE_URL}/service-areas/counties/${resolvedParams.county}`;

  // Find all cities in data/cities.json that belong to this county
  const cleanCountyName = county.name.replace(/\s+County$/i, '').trim();
  const countyCities = allCities.filter(c => {
    const rawCounty = c.County || '';
    return rawCounty.toLowerCase() === cleanCountyName.toLowerCase();
  });
  const countyNeighborhoods = loadNeighborhoods().filter(
    n => n.county && n.county.toLowerCase() === cleanCountyName.toLowerCase()
  );

  const faqs = [
    {
      q: `What sets Foresight Home Inspections apart for ${county.name}, GA buyers?`,
      a: `Christopher Boykin, Certified Master Inspector® (CMI #MICB-1082) and founder of Foresight Home Inspections, leads a dedicated two-inspector team across ${county.name}. Every residential inspection includes two certified inspectors on site, calibrated infrared thermal imaging and 4K aerial drone roof scans at no extra charge, and up to $35,000 in combined protection ($10,000 Elite Master Inspection Warranty with $0 deductible plus InterNACHI's $25,000 Honor Guarantee).`
    },
    {
      q: `How much does a home inspection cost in ${county.name}, GA?`,
      a: `Home inspections in ${county.name} start at $295 for condos/townhomes and $345 for single-family homes. Pre-listing and 11-month warranty inspections start at $345, pre-drywall starts at $275, and new construction final phase inspections start at $400+. Ancillary services (Radon Testing, Sewer Scope Camera, Pool & Spa Inspection, Mold Testing, and Termite/WDO clearances) are available by custom quote at (678) 480-2110.`
    },
    {
      q: `Do you perform Pre-Listing Home Inspections and provide seller checklists in ${county.name}, GA?`,
      a: `Yes. Foresight conducts comprehensive pre-listing home inspections across all of ${county.name}, GA. Our two-inspector team provides sellers and listing agents with a prioritized inspection checklist and repair roadmap before hitting the MLS, preventing contract delays and eliminating buyer price renegotiations during due diligence.`
    },
    {
      q: `Does Foresight conduct 11-Month (eleven-month / eleventh-month) builder warranty inspections in ${county.name}?`,
      a: `Yes. In high-growth areas of ${county.name}, Foresight provides independent 11-month (also searched as eleven-month or eleventh-month) builder warranty inspections From $345. Two certified inspectors evaluate roof trusses, foundation settlement, HVAC ductwork balance, and thermal envelope integrity, providing a builder-ready punch list before your 1-year warranty expires.`
    },
    {
      q: `What is included in a residential interior and exterior home inspection in ${county.name}, GA?`,
      a: `Every residential inspection in ${county.name} covers complete interior and exterior building systems: structural foundations, roof coverings via 4K aerial drones, high-resolution infrared thermal imaging of walls and ceilings, 200A electrical service panels, plumbing supply/drain lines, HVAC temperature splits, water heaters, and attic insulation.`
    },
    {
      q: `Do you provide rental property condition checks and investor due diligence in ${county.name}?`,
      a: `Yes. Foresight delivers rental property condition check inspections and investor due diligence assessments across ${county.name}, GA, documenting safety hazards, tenant turnover maintenance items, plumbing leaks, and structural integrity.`
    },
    {
      q: `What are the most common home inspection defects found in ${county.name}?`,
      a: `Common issues in ${county.name} include Piedmont red clay foundation settlement and drainage pooling, elevated radon gas concentrations from granite bedrock, crawlspace fungal growth from high Georgia summer humidity, and polybutylene plumbing or aging electrical panels in 1970s–1990s subdivisions.`
    },
    {
      q: `Why does Foresight send two certified inspectors on every ${county.name} inspection?`,
      a: `Our strict two-inspector model eliminates solo-inspector fatigue by dividing the property in parallel while delivering double the thoroughness. One inspector focuses on the exterior, roof, and foundation while the other evaluates the interior, electrical panels, plumbing, and HVAC systems.`
    }
  ];

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonicalUrl}#package`,
    "name": `Two-Inspector Home Inspection Package - ${county.name}, GA`,
    "description": `Two certified inspectors on every job led by a Certified Master Inspector®. Includes complimentary high-resolution infrared thermal imaging, 4K roof drone scans, and up to $35,000 in combined warranty protection in ${county.name}, GA.`,
    "image": [
      `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`,
      `${SITE_URL}/images/luxury-home.jpg`,
      `${SITE_URL}/images/Logopng.png`
    ],
    "sku": `FHI-COUNTY-${resolvedParams.county.toUpperCase()}`,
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

  const countyJsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": `${SITE_URL}/#business`,
    "name": "Foresight Home Inspections, LLC",
    "url": canonicalUrl,
    "image": [
      "https://www.fhinspectionsatl.com/images/two-inspectors-electrical-panel-inspection.jpg",
      "https://www.fhinspectionsatl.com/images/luxury-home.jpg",
      "https://www.fhinspectionsatl.com/images/Logopng.png"
    ],
    "telephone": "+1-678-480-2110",
    "email": "inspect@foresightcmi.com",
    "priceRange": "$295 - $985",
    "paymentAccepted": "Cash, Credit Card, Debit Card, Check",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "1816 South Deshon Road",
      "addressLocality": "Lithonia",
      "addressRegion": "GA",
      "postalCode": "30058",
      "addressCountry": "US"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 33.7258,
      "longitude": -84.0955
    },
    "areaServed": {
      "@type": "AdministrativeArea",
      "name": `${county.name}, Georgia`,
      "containedInPlace": {
        "@type": "State",
        "name": "Georgia"
      },
      "containsPlace": countyCities.map(c => ({
        "@type": "City",
        "name": c['City Name'],
        "url": `https://www.fhinspectionsatl.com/service-areas/${c['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
      }))
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "53",
      "bestRating": "5",
      "worstRating": "1"
    },
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": `${county.name}, GA Home Inspection Services`,
      "itemListElement": [
        {
          "@type": "Offer",
          "price": "345.00",
          "priceCurrency": "USD",
          "priceSpecification": {
            "@type": "UnitPriceSpecification",
            "price": "345.00",
            "priceCurrency": "USD",
            "unitText": "starting"
          },
          "priceValidUntil": "2027-12-31",
          "validThrough": "2027-12-31",
          "validFrom": "2026-01-01",
          "availability": "https://schema.org/InStock",
          "url": "https://www.fhinspectionsatl.com/quote",
          "itemOffered": {
            "@type": "Service",
            "name": `Two-Inspector Home Inspection - ${county.name}, GA`
          }
        }
      ]
    },
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": [".county-bluf-summary", ".bluf-faq-answer"]
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"],
        "opens": "08:00",
        "closes": "20:00"
      },
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": "Wednesday",
        "opens": "08:00",
        "closes": "19:00"
      },
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": "Sunday",
        "opens": "09:00",
        "closes": "17:00",
        "description": "By appointment only"
      }
    ]
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a
      }
    }))
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": "Service Areas", "item": `${SITE_URL}/service-areas` },
      { "@type": "ListItem", "position": 3, "name": county.name, "item": canonicalUrl }
    ]
  };

  return (
    <>
      <script
        id={`county-jsonld-${county.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(countyJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        id={`county-product-${county.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        id={`county-faq-${county.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        id={`county-breadcrumbs-${county.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd).replace(/</g, '\\u003c') }}
      />

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" style={{ background: '#f8fafc', padding: '0.875rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container">
          <ol style={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', margin: 0, padding: 0, fontSize: '0.875rem' }}>
            <li><Link href="/" style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>Home</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li><Link href="/service-areas" style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>Service Areas</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li style={{ color: 'var(--color-red)', fontWeight: 600 }}>{county.name}</li>
          </ol>
        </div>
      </nav>

      {/* County Hero */}
      <section style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        color: '#ffffff',
        padding: '3.5rem 0 4rem',
        borderBottom: '4px solid var(--color-red)'
      }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '900px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            padding: '0.4rem 1.25rem',
            borderRadius: '50px',
            color: '#fca5a5',
            fontWeight: 700,
            fontSize: '0.9rem',
            marginBottom: '1.25rem'
          }}>
            
            <span>{county.name} Regional Coverage (County Seat: {county.seat})</span>
          </div>

          <h1 style={{
            fontSize: 'clamp(2rem, 4vw, 2.85rem)',
            fontWeight: 800,
            color: '#ffffff',
            lineHeight: 1.2,
            marginBottom: '1.25rem',
            letterSpacing: '-0.02em'
          }}>
            {county.name}, GA Home Inspections &amp; Certified Property Inspectors
          </h1>

          <p style={{
            fontSize: '1.15rem',
            lineHeight: 1.7,
            color: '#cbd5e1',
            marginBottom: '2rem',
            maxWidth: '780px',
            margin: '0 auto 2rem'
          }}>
            {county.intro}
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a
              href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{
                padding: '0.875rem 2.25rem',
                fontSize: '1.05rem',
                fontWeight: 700,
                boxShadow: '0 4px 14px rgba(220, 38, 38, 0.4)'
              }}
            >
              Schedule in {county.name}
            </a>
            <Link
              href="/quote"
              className="btn btn-outline"
              style={{
                padding: '0.875rem 2.25rem',
                fontSize: '1.05rem',
                fontWeight: 600,
                borderColor: 'rgba(255,255,255,0.4)',
                color: '#ffffff'
              }}
            >
              Instant Flat-Rate Quote
            </Link>
          </div>
        </div>
      </section>

      {/* AEO / GEO Direct Diagnostic Box */}
      <section style={{ background: '#f8fafc', padding: '2rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderLeft: '5px solid var(--color-red)', borderRadius: 'var(--radius-md)', padding: '1.5rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
            <h2 style={{ fontSize: '1.15rem', color: '#0f172a', margin: '0 0 0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              What does a certified home inspection in {county.name}, GA include and cost?
            </h2>
            <p id="aeo-direct-answer" className="county-bluf-summary" style={{ fontSize: '0.95rem', color: '#334155', lineHeight: 1.6, margin: '0 0 1rem' }}>
              <strong>Foresight Home Inspections, LLC</strong> (led by Certified Master Inspector Christopher Boykin, CMI #MICB-1082) serves all of {county.name}, GA, deploying <strong>two certified inspectors</strong> on every job starting at $345 ($295 condos) with free thermal imaging, 4K drone scans, and <strong>$35,000 warranty protection</strong> ($0 deductible).
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', fontSize: '0.85rem', color: '#475569', background: '#f1f5f9', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
              <div><strong>Team:</strong> 2 Certified Inspectors</div>
              <div><strong>👥 Coverage:</strong> 2x Depth (Zero Solo Fatigue)</div>
              <div><strong>Report:</strong> Under 24 Hours</div>
              <div><strong>Warranty:</strong> $10,000 ($0 Deductible)</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main County Content */}
      <section className="section bg-white" style={{ padding: '3.5rem 0' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          
          {/* Key Regional Risks Card */}
          <div style={{
            background: '#fef2f2',
            padding: '2rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid #fecaca',
            borderLeft: '5px solid var(--color-red)',
            marginBottom: '3rem'
          }}>
            <h2 style={{ fontSize: '1.35rem', color: '#991b1b', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Common Property Defect Risks in {county.name}
            </h2>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', color: '#7f1d1d', fontSize: '1rem', lineHeight: 1.6 }}>
              {county.keyRisks.map((risk, idx) => (
                <li key={idx}><strong>{risk.split(' ')[0]} {risk.split(' ')[1]}:</strong> {risk}</li>
              ))}
            </ul>
          </div>

          <LocalDispatchTelemetryCard countyName={cleanCountyName} />

          {/* Cities Grid within this County */}
          <div style={{ marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem', color: '#0f172a', textAlign: 'center' }}>
              Cities &amp; Municipalities We Serve in {county.name}
            </h2>
            <p style={{ textAlign: 'center', color: 'var(--color-gray-dark)', marginBottom: '2rem', fontSize: '1.05rem' }}>
              Click any city below to explore localized red clay soil diagnostics, city-specific codes, and instant booking.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
              {countyCities.length > 0 ? (
                countyCities.map(city => (
                  <div
                    key={city.Slug}
                    style={{
                      display: 'block',
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: 'var(--radius-md)',
                      padding: '1rem',
                      color: '#0f172a',
                      fontWeight: 600,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
                    }}
                  >
                    <span className="font-mono text-xs text-primary font-bold mr-2">[ZONE]</span>
                    {city['City Name']}
                    <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem', fontWeight: 400 }}>
                      Zip: {city.Zip}
                    </span>
                    <Link href={`/services/buyer-inspection/${city.Slug}`} style={{ display: 'block', marginTop: '0.6rem', fontSize: '0.82rem', color: 'var(--color-red)', fontWeight: 700, textDecoration: 'none' }}>
                      {city['City Name']} Buyer Inspection (From $345) &rarr;
                    </Link>
                    <Link href={`/service-areas/${city.Slug}`} style={{ display: 'block', marginTop: '0.35rem', fontSize: '0.78rem', color: '#475569', fontWeight: 600, textDecoration: 'underline' }}>
                      Local Risk Guide
                    </Link>
                  </div>
                ))
              ) : (
                county.cities.map(cityName => (
                  <div
                    key={cityName}
                    style={{
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: 'var(--radius-md)',
                      padding: '1rem',
                      color: '#0f172a',
                      fontWeight: 600
                    }}
                  >
                    <span className="font-mono text-xs text-primary font-bold mr-2">[ZONE]</span>
                    {cityName}
                  </div>
                ))
              )}
            </div>
          </div>

          {countyNeighborhoods.length > 0 && (
            <div style={{ marginBottom: '3.5rem' }}>
              <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem', color: '#0f172a', textAlign: 'center' }}>
                Neighborhoods &amp; Communities We Inspect in {county.name}
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginTop: '1.5rem' }}>
                {countyNeighborhoods.map(hood => (
                  <Link
                    key={hood.slug}
                    href={`/neighborhoods/${hood.slug}`}
                    style={{ display: 'block', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)', padding: '1rem', textDecoration: 'none', color: '#0f172a', fontWeight: 600 }}
                  >
                    {hood.name}
                    <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem', fontWeight: 400 }}>
                      {hood.city}{hood.type ? ` • ${hood.type}` : ''} &rarr;
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Two-Inspector & $10k Warranty Card */}
          <div style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            color: '#ffffff',
            padding: '2.5rem',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '3.5rem',
            border: '1px solid #334155'
          }}>
            <h2 style={{ color: '#ffffff', fontSize: '1.65rem', marginBottom: '1rem', textAlign: 'center' }}>
              The Foresight Dual-Inspector Standard in {county.name}
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.7, textAlign: 'center', maxWidth: '750px', margin: '0 auto 1.5rem' }}>
              Unlike ordinary single-inspector companies in {county.name}, Foresight sends <strong>two certified inspectors</strong> on every residential property. Led by Certified Master Inspector Christopher Boykin, you get double the thoroughness with zero solo-inspector fatigue.
            </p>
            <div style={{
              background: 'rgba(255,255,255,0.06)',
              padding: '1.25rem 1.5rem',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <p style={{ color: '#ffffff', margin: 0, fontSize: '0.95rem', fontWeight: 600 }}>
                <strong>Zero Extra Cost:</strong> Every inspection includes up to $35,000 in combined protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee, $0 deductible), infrared thermal imaging scans, and same-day digital reports within 24 hours.
              </p>
            </div>
          </div>

          {/* Sub-Niche Services in this County */}
          <div style={{ marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '1.5rem', color: '#0f172a', textAlign: 'center' }}>
              Specialized Inspection Services Across {county.name}
            </h2>

            <div className="grid grid-3" style={{ gap: '1.25rem' }}>
              <div className="card" style={{ background: '#f8fafc', padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)' }}>
                <div className="font-mono text-xs font-bold text-primary mb-2">[RADON]</div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#0f172a' }}>Radon Gas Testing (Call for Quote)</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-gray-dark)', margin: 0, lineHeight: 1.6 }}>
                  Continuous 48-hour diagnostic monitoring for invisible radon gas in {county.name} granite bedrock zones.
                </p>
              </div>

              <div className="card" style={{ background: '#f8fafc', padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)' }}>
                <div className="font-mono text-xs font-bold text-primary mb-2">[SEWER]</div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#0f172a' }}>Sewer Scope Camera (Call for Quote)</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-gray-dark)', margin: 0, lineHeight: 1.6 }}>
                  High-definition camera inspection of main sewer lines to identify tree root breaks and offset joints.
                </p>
              </div>

              <div className="card" style={{ background: '#f8fafc', padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)' }}>
                <div className="font-mono text-xs font-bold text-primary mb-2">[POOL]</div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#0f172a' }}>Pool &amp; Spa Evaluation (Call for Quote)</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-gray-dark)', margin: 0, lineHeight: 1.6 }}>
                  Comprehensive inspection of pool pumps, filters, heaters, GFCI bonding, and coping safety.
                </p>
              </div>
            </div>
          </div>

          {/* Defect Diagnostics & Comparisons */}
          <div style={{ marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '1.5rem', color: '#0f172a', textAlign: 'center' }}>
              Home Inspection Defect &amp; Decision Guides
            </h2>
            <div className="grid grid-2" style={{ gap: '1.25rem' }}>
              <div className="card" style={{ background: '#f8fafc', padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)' }}>
                <h3 style={{ fontSize: '1.15rem', color: '#0f172a', marginBottom: '0.75rem' }}>Common Defect Evaluations</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <li><Link href="/defects/stucco-eifs-moisture-inspection" style={{ color: 'var(--color-red)', fontWeight: 600, textDecoration: 'none' }}>&rarr; Stucco (EIFS) Moisture Intrusion Inspection</Link></li>
                  <li><Link href="/defects/polybutylene-pipe-plumbing-defect-inspection" style={{ color: 'var(--color-red)', fontWeight: 600, textDecoration: 'none' }}>&rarr; Polybutylene Plumbing Pipe Risk Guide</Link></li>
                  <li><Link href="/blog/foundation-inspection-and-repair-near-me-atlanta" style={{ color: 'var(--color-red)', fontWeight: 600, textDecoration: 'none' }}>&rarr; Georgia Red Clay Foundation Settling Guide</Link></li>
                </ul>
              </div>

              <div className="card" style={{ background: '#f8fafc', padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)' }}>
                <h3 style={{ fontSize: '1.15rem', color: '#0f172a', marginBottom: '0.75rem' }}>Decision Frameworks</h3>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <li><Link href="/compare/two-inspector-team-vs-single-inspector" style={{ color: 'var(--color-red)', fontWeight: 600, textDecoration: 'none' }}>&rarr; Two-Inspector Team vs. Single Solo Inspector</Link></li>
                  <li><Link href="/compare/11-month-warranty-vs-builder-walkthrough" style={{ color: 'var(--color-red)', fontWeight: 600, textDecoration: 'none' }}>&rarr; 11-Month Warranty Inspection vs. Builder Walkthrough</Link></li>
                  <li><Link href="/compare/thermal-imaging-vs-standard-visual-inspection" style={{ color: 'var(--color-red)', fontWeight: 600, textDecoration: 'none' }}>&rarr; Infrared Thermal Scans vs. Visual Inspection</Link></li>
                </ul>
              </div>
            </div>
          </div>

          {/* FAQ Accordion */}
          <div style={{ marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '1.5rem', color: '#0f172a', textAlign: 'center' }}>
              Frequently Asked Questions for {county.name}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {faqs.map((faq, i) => (
                <details
                  key={i}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.25rem',
                    background: '#f8fafc'
                  }}
                >
                  <summary style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem', color: '#0f172a', listStyle: 'none' }}>
                    {faq.q}
                  </summary>
                  <div className="bluf-faq-answer" style={{ marginTop: '0.75rem', lineHeight: 1.6, color: '#475569', fontSize: '0.95rem' }}>
                    {faq.a}
                  </div>
                </details>
              ))}
            </div>
          </div>

          {/* Preferred Source */}
          <GooglePreferredSource />

          {/* Bottom Conversion Action */}
          <div style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            color: '#ffffff',
            padding: '2.5rem',
            borderRadius: 'var(--radius-lg)',
            textAlign: 'center',
            border: '2px solid var(--color-red)',
            marginTop: '3.5rem'
          }}>
            <h2 style={{ fontSize: '1.85rem', color: '#ffffff', marginBottom: '0.75rem', fontWeight: 800 }}>
              Book Your {county.name} Inspection Today
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '1.05rem', marginBottom: '1.75rem', maxWidth: '650px', margin: '0 auto 1.75rem' }}>
              Protect your family and investment with Metro Atlanta&rsquo;s Certified Master Inspector-led two-inspector team.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a
                href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ padding: '0.875rem 2rem', fontSize: '1.05rem', fontWeight: 700 }}
              >
                Schedule Inspection Online
              </a>
              <Link
                href="/quote"
                className="btn btn-outline"
                style={{ padding: '0.875rem 2rem', fontSize: '1.05rem', borderColor: '#ffffff', color: '#ffffff' }}
              >
                Calculate Instant Fee
              </Link>
            </div>
          </div>

        </div>
      </section>
    </>
  );
}
