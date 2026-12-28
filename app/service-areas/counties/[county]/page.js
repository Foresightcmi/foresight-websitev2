import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import GooglePreferredSource from '../../../components/GooglePreferredSource';
import LocalDispatchTelemetryCard from '../../../components/LocalDispatchTelemetryCard';
import FieldVisualProofStrip from '../../../components/FieldVisualProofStrip';
import { buildCountyGuideSynthesis } from '../../../../lib/pseoLocalSynthesis';
import { clampTitle, clampDescription, buildSocialMeta } from '../../../../lib/pseoMetadata';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const dynamic = 'force-static';
export const dynamicParams = false;

const fmtNum = (n) => (n === null || n === undefined ? 'N/A' : Number(n).toLocaleString('en-US'));
const fmtMoney = (n) => (n === null || n === undefined ? 'N/A' : `$${Math.round(Number(n)).toLocaleString('en-US')}`);
const fmtPct = (n) => (n === null || n === undefined ? 'N/A' : `${Number(n).toFixed(1)}%`);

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
  const title = clampTitle(county.metaTitle, 60);
  const description = clampDescription(county.metaDescription, 158);

  return {
    title: { absolute: title },
    description,
    keywords: [
      `home inspector ${county.name} GA`,
      `home inspection ${county.name} Georgia`,
      `certified master inspector ${county.name}`,
      `radon testing ${county.name} GA`,
      `sewer scope inspection ${county.name}`,
      `11 month warranty inspection ${county.name}`,
      `new construction inspection ${county.name} GA`
    ],
    ...buildSocialMeta({
      title,
      description,
      url: canonicalUrl,
      imageAlt: `${county.name}, GA Home Inspection Services — Foresight Home Inspections`,
    }),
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

  const synthesis = buildCountyGuideSynthesis(resolvedParams.county);
  const faqs = synthesis?.faqs || [];
  const cityWikiBySlug = new Map((synthesis?.cityComparisonRows || []).map(r => [r.slug, r.wikidataUri]));

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${canonicalUrl}#package`,
    "name": `Two-Inspector Home Inspection Package - ${county.name}, GA`,
    "description": `Two certified inspectors on every job led by a Certified Master Inspector®. Includes complimentary high-resolution infrared thermal imaging, 4K aerial roof scans, and up to $35,000 in combined warranty protection in ${county.name}, GA.`,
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
    "@type": "Service",
    "@id": `${canonicalUrl}#service`,
    "name": `${county.name}, GA Home Inspection Services`,
    "url": canonicalUrl,
    "serviceType": "Home Inspection",
    "provider": {
      "@type": "HomeAndConstructionBusiness",
      "@id": `${SITE_URL}/#business`,
      "name": "Foresight Home Inspections, LLC",
      "url": SITE_URL,
      "image": `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`,
      "telephone": "+1-678-480-2110",
      "email": "inspect@foresightcmi.com",
      "priceRange": "$295 - $895+",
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
      ],
      "knowsAbout": [
        "Two-Inspector Residential Home Inspection",
        "Certified Master Inspector Evaluations",
        "Infrared Thermal Moisture Diagnostics",
        "4K Aerial Roof Inspections",
        "Pre-Drywall & New Construction Inspections",
        "11-Month Builder Warranty Inspections",
        ...county.keyRisks
      ],
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "1816 South Deshon Road",
        "addressLocality": "Lithonia",
        "addressRegion": "GA",
        "postalCode": "30058",
        "addressCountry": "US"
      }
    },
    "areaServed": {
      "@type": "AdministrativeArea",
      "name": `${county.name}, Georgia`,
      ...(synthesis?.wikidataUri ? { "sameAs": synthesis.wikidataUri } : {}),
      "containedInPlace": {
        "@type": "State",
        "name": "Georgia"
      },
      "containsPlace": countyCities.map(c => {
        const cSlug = c['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        const cWiki = cityWikiBySlug.get(cSlug);
        return {
          "@type": "City",
          "name": c['City Name'],
          "url": `${SITE_URL}/service-areas/${cSlug}`,
          ...(cWiki ? { "sameAs": cWiki } : {})
        };
      })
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
          "url": `${SITE_URL}/quote`,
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
    }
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
      { "@type": "ListItem", "position": 3, "name": "Counties", "item": `${SITE_URL}/service-areas/counties` },
      { "@type": "ListItem", "position": 4, "name": county.name, "item": canonicalUrl }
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
            <li><Link href="/service-areas/counties" style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>Counties</Link></li>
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
                color: '#ffffff',
                minHeight: '44px'
              }}
            >
              Instant Flat-Rate Quote
            </Link>
            <a
              href="tel:678-480-2110"
              data-call-source={`county_hero_${county.slug}`}
              className="btn btn-outline"
              style={{ padding: '0.875rem 2rem', fontSize: '1.05rem', fontWeight: 700, borderColor: 'var(--color-gold)', color: 'var(--color-gold)', minHeight: '44px' }}
            >
              Call (678) 480-2110
            </a>
          </div>
        </div>
      </section>

      {/* AEO / GEO Direct Diagnostic Box */}
      <section style={{ background: '#f8fafc', padding: '2rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderLeft: '5px solid var(--color-red)', borderRadius: 'var(--radius-md)', padding: '1.5rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
            <h2 style={{ fontSize: '1.15rem', color: '#0f172a', margin: '0 0 0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {synthesis?.uiCopy?.aeoHeading || `What does a certified home inspection in ${county.name}, GA include and cost?`}
            </h2>
            <p id="aeo-direct-answer" className="county-bluf-summary" style={{ fontSize: '0.95rem', color: '#334155', lineHeight: 1.6, margin: '0 0 1rem' }}>
              {synthesis?.aioCitableBlock || `Foresight Home Inspections, LLC (led by Certified Master Inspector Christopher Boykin, CMI #MICB-1082) serves all of ${county.name}, GA with two certified inspectors starting From $345 ($295 condos), thermal imaging, 4K aerial roof views, and $35,000 protection ($0 deductible).`}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: '0.65rem', fontSize: '0.84rem', color: '#475569', background: '#f1f5f9', padding: '0.8rem', borderRadius: 'var(--radius-sm)' }}>
              <div><strong>Housing Units:</strong> {synthesis ? fmtNum(synthesis.housingUnits) : 'Countywide'}</div>
              <div><strong>Median Build Year:</strong> {synthesis?.medianYearBuilt || 'Mixed Eras'}</div>
              <div><strong>Median Home Value:</strong> {synthesis ? fmtMoney(synthesis.medianHomeValue) : 'Local Market'}</div>
              <div><strong>Radon Zone:</strong> {synthesis?.radonZoneLabel || 'EPA Monitored'}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main County Content */}
      <section className="section bg-white" style={{ padding: '3rem 0' }}>
        <div className="container" style={{ maxWidth: '940px' }}>
          {synthesis?.summaryParagraphs?.length > 0 && (
            <div style={{ marginBottom: '2.25rem', display: 'grid', gap: '1rem' }}>
              <h2 style={{ fontSize: '1.6rem', color: '#0f172a', margin: 0 }}>
                {synthesis.uiCopy?.overviewHeading || `${county.name} Housing Stock & Field Overview (${synthesis.cohortLabel})`}
              </h2>
              {synthesis.summaryParagraphs.map((p, idx) => (
                <p key={idx} style={{ fontSize: '1rem', lineHeight: 1.7, color: '#334155', margin: 0 }}>{p}</p>
              ))}
            </div>
          )}

          {synthesis?.citySpreadBrief && (
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderLeft: '4px solid var(--color-red)', borderRadius: 'var(--radius-md)', padding: '1.4rem 1.6rem', marginBottom: '2rem', display: 'grid', gap: '0.85rem' }}>
              <h2 style={{ fontSize: '1.35rem', color: '#0f172a', margin: 0 }}>{synthesis.citySpreadBrief.heading}</h2>
              {synthesis.citySpreadBrief.paragraphs.map((p, idx) => (
                <p key={idx} style={{ fontSize: '0.96rem', lineHeight: 1.65, color: '#334155', margin: 0 }}>{p}</p>
              ))}
            </div>
          )}

          {synthesis?.marketBenchmarkBrief && (
            <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderTop: '4px solid var(--color-gold)', borderRadius: 'var(--radius-md)', padding: '1.5rem 1.65rem', marginBottom: '2.25rem' }}>
              <h2 style={{ fontSize: '1.3rem', color: '#0f172a', margin: '0 0 0.7rem' }}>{synthesis.marketBenchmarkBrief.heading}</h2>
              <p style={{ fontSize: '0.95rem', lineHeight: 1.65, color: '#334155', margin: '0 0 0.85rem' }}>{synthesis.marketBenchmarkBrief.concessionLine}</p>
              {synthesis.marketBenchmarkBrief.citySnapshots?.length > 0 && (
                <ul style={{ margin: '0 0 0.9rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.35rem', fontSize: '0.9rem', lineHeight: 1.55, color: '#334155' }}>
                  {synthesis.marketBenchmarkBrief.citySnapshots.map((line, idx) => <li key={idx}>{line}</li>)}
                </ul>
              )}
              {synthesis.marketBenchmarkBrief.eraLines?.length > 0 && (
                <ul style={{ margin: '0 0 0.9rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.3rem', fontSize: '0.88rem', lineHeight: 1.5, color: '#475569' }}>
                  {synthesis.marketBenchmarkBrief.eraLines.map((line, idx) => <li key={idx}>{line}</li>)}
                </ul>
              )}
              {synthesis.marketBenchmarkBrief.top5CategoryLines?.length > 0 && (
                <ul style={{ margin: '0 0 0.9rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.3rem', fontSize: '0.89rem', lineHeight: 1.5, color: '#0f172a' }}>
                  {synthesis.marketBenchmarkBrief.top5CategoryLines.map((line, idx) => <li key={idx}>{line}</li>)}
                </ul>
              )}
              <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '0.3rem', fontSize: '0.88rem', lineHeight: 1.5, color: '#475569' }}>
                {synthesis.marketBenchmarkBrief.tradeLines.map((line, idx) => <li key={idx}>{line}</li>)}
              </ul>
            </div>
          )}

          {synthesis?.eraRows?.length > 0 && (
            <div style={{ border: '1px solid #cbd5e1', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#ffffff', marginBottom: '2.25rem' }}>
              <div style={{ background: '#0f172a', color: '#ffffff', padding: '0.8rem 1.25rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.05rem', margin: 0, color: '#ffffff' }}>{synthesis.uiCopy?.eraTitle || `2024 U.S. Census Housing Era Distribution — ${county.name}, GA`}</h2>
                <span style={{ fontSize: '0.8rem', color: '#fbbf24', fontWeight: 600 }}>{fmtNum(synthesis.population)} Residents</span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.87rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1', color: '#0f172a' }}>
                      <th scope="col" style={{ padding: '0.55rem 1rem' }}>{synthesis.uiCopy?.eraCols?.[0] || 'Construction Era'}</th>
                      <th scope="col" style={{ padding: '0.55rem 1rem' }}>{synthesis.uiCopy?.eraCols?.[1] || 'Housing Units'}</th>
                      <th scope="col" style={{ padding: '0.55rem 1rem' }}>{synthesis.uiCopy?.eraCols?.[2] || `Share of ${county.name}`}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {synthesis.eraRows.map((row, idx) => (
                      <tr key={row.key} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 1 ? '#f8fafc' : '#ffffff' }}>
                        <td style={{ padding: '0.5rem 1rem', fontWeight: 600, color: '#0f172a' }}>{row.label}</td>
                        <td style={{ padding: '0.5rem 1rem', color: '#334155' }}>{fmtNum(row.count)} units</td>
                        <td style={{ padding: '0.5rem 1rem', fontWeight: 700, color: '#0f172a' }}>{row.sharePct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ margin: 0, padding: '0.65rem 1.25rem', fontSize: '0.77rem', color: '#64748b', background: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                Source: {synthesis.sourceCitation}
              </p>
            </div>
          )}

          {/* Clean Structured Risk Cards (Zero Stuttered Prefix) */}
          <div style={{ marginBottom: '2.25rem' }}>
            <h2 style={{ fontSize: '1.4rem', color: '#991b1b', marginBottom: '1rem' }}>
              {synthesis?.uiCopy?.risksHeading || `Key Property Defect Risks in ${county.name}`}
            </h2>
            <div className="grid grid-2" style={{ gap: '1rem' }}>
              {county.keyRisks.map((risk, idx) => (
                <div key={idx} style={{ background: '#fef2f2', padding: '1.15rem 1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid #fecaca', borderLeft: '4px solid var(--color-red)', color: '#7f1d1d', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  {risk}
                </div>
              ))}
            </div>
          </div>

          <LocalDispatchTelemetryCard countyName={cleanCountyName} />

          <div style={{ margin: '2rem 0', borderRadius: '12px', overflow: 'hidden' }}>
            <FieldVisualProofStrip
              locationLabel={county.name}
              countyName={cleanCountyName}
              canonicalUrl={canonicalUrl}
            />
          </div>

          {/* City-by-City 2024 Census Comparison Table */}
          {synthesis?.cityComparisonRows?.length > 0 && (
            <div style={{ marginTop: '2.25rem', marginBottom: '2.5rem', border: '1px solid #cbd5e1', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#ffffff' }}>
              <div style={{ background: '#0f172a', color: '#ffffff', padding: '0.8rem 1.25rem', fontWeight: 700, fontSize: '1.02rem' }}>
                {synthesis.uiCopy?.cityTableTitle || `${county.name} Cities — 2024 Housing Ages, Values & Direct Inspection Hubs`}
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1', color: '#0f172a' }}>
                      <th scope="col" style={{ padding: '0.55rem 0.75rem' }}>Municipality</th>
                      <th scope="col" style={{ padding: '0.55rem 0.75rem' }}>ZIP</th>
                      <th scope="col" style={{ padding: '0.55rem 0.75rem' }}>Med. Year</th>
                      <th scope="col" style={{ padding: '0.55rem 0.75rem' }}>Med. Value</th>
                      <th scope="col" style={{ padding: '0.55rem 0.75rem' }}>Pre-1980</th>
                      <th scope="col" style={{ padding: '0.55rem 0.75rem' }}>Direct Links</th>
                    </tr>
                  </thead>
                  <tbody>
                    {synthesis.cityComparisonRows.map((c, idx) => (
                      <tr key={c.slug} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 1 ? '#f8fafc' : '#ffffff' }}>
                        <td style={{ padding: '0.55rem 0.75rem', fontWeight: 700, color: '#0f172a' }}>{c.city}</td>
                        <td style={{ padding: '0.55rem 0.75rem', color: '#475569' }}>{c.zip}</td>
                        <td style={{ padding: '0.55rem 0.75rem', color: '#0f172a' }}>{c.medianYearBuilt}</td>
                        <td style={{ padding: '0.55rem 0.75rem', color: '#0f172a' }}>{fmtMoney(c.medianHomeValue)}</td>
                        <td style={{ padding: '0.55rem 0.75rem', color: '#475569' }}>{fmtPct(c.pctBuiltBefore1980)}</td>
                        <td style={{ padding: '0.55rem 0.75rem', whiteSpace: 'nowrap' }}>
                          <Link href={`/services/buyer-inspection/${c.slug}`} style={{ color: 'var(--color-red)', fontWeight: 700, textDecoration: 'none', marginRight: '0.75rem' }}>{c.city} Buyer Inspection</Link>
                          <Link href={`/services/commercial-property-inspection/${c.slug}`} style={{ color: '#0f172a', fontWeight: 600, textDecoration: 'none', marginRight: '0.75rem' }}>Commercial PCA</Link>
                          <Link href={`/service-areas/${c.slug}`} style={{ color: '#334155', fontWeight: 600, textDecoration: 'underline' }}>City Guide</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {countyNeighborhoods.length > 0 && (
            <div style={{ marginBottom: '2.5rem' }}>
              <h2 style={{ fontSize: '1.45rem', marginBottom: '1rem', color: '#0f172a' }}>
                {county.name} Neighborhood Inspection Guides ({countyNeighborhoods.length})
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))', gap: '0.85rem' }}>
                {countyNeighborhoods.map(hood => (
                  <Link key={hood.slug} href={`/neighborhoods/${hood.slug}`} style={{ display: 'block', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)', padding: '0.85rem 1rem', textDecoration: 'none', color: '#0f172a', fontWeight: 600 }}>
                    {hood.name}
                    <span style={{ display: 'block', fontSize: '0.76rem', color: '#64748b', marginTop: '0.2rem', fontWeight: 400 }}>{hood.city} &bull; {hood.era}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {synthesis?.municipalVsUnincorporatedGuide && (
            <div style={{ background: '#f8fafc', padding: '1.75rem', borderRadius: 'var(--radius-md)', border: '1px solid #cbd5e1', borderLeft: '4px solid #0f172a', marginBottom: '2.5rem' }}>
              <h2 style={{ fontSize: '1.35rem', color: '#0f172a', margin: '0 0 0.75rem' }}>
                {synthesis.municipalVsUnincorporatedGuide.heading}
              </h2>
              <p style={{ fontSize: '0.96rem', lineHeight: 1.65, color: '#334155', margin: '0 0 1rem' }}>
                {synthesis.municipalVsUnincorporatedGuide.body}
              </p>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '0.45rem', fontSize: '0.92rem', color: '#334155', lineHeight: 1.55 }}>
                {synthesis.municipalVsUnincorporatedGuide.keyPoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Compact Calculators & Regional Guides Bar */}
          <div style={{ background: '#ffffff', padding: '1.25rem 1.5rem', border: '1px solid #cbd5e1', borderRadius: 'var(--radius-md)', marginBottom: '2.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center', justifyContent: 'space-between' }}>
            <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>{county.name} Buyer Tools &amp; Hubs:</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
              <Link href="/services/11-month-warranty-inspection" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>11-Month Builder Warranty Inspection</Link>
              <Link href="/services/termite-inspection" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>Georgia WDO &amp; Termite Inspection</Link>
              <Link href="/services/commercial-property-inspection" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>Commercial Property Inspection</Link>
              <Link href="/service-areas/counties" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>All 20 Counties</Link>
              <Link href="/home-system-lifespan-calculator" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>System Lifespan Calculator</Link>
              <Link href="/repair-credit-calculator" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>Repair Credit Calculator</Link>
              <Link href="/samples" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>Real Sample Reports</Link>
              <Link href="/defects" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>Defect Guides</Link>
              <Link href="/compare" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>Inspector Comparisons</Link>
            </div>
          </div>

          {/* FAQ Accordion (6 County-Differentiated FAQs) */}
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.6rem', marginBottom: '1.25rem', color: '#0f172a', textAlign: 'center' }}>
              {synthesis?.uiCopy?.faqHeading || `${county.name}, GA Home Inspection FAQs`}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {faqs.map((faq, i) => (
                <details
                  key={i}
                  style={{ border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)', padding: '1.1rem 1.25rem', background: '#f8fafc' }}
                >
                  <summary style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.02rem', color: '#0f172a', listStyle: 'none' }}>
                    {faq.q}
                  </summary>
                  <div className="bluf-faq-answer" style={{ marginTop: '0.7rem', lineHeight: 1.65, color: '#475569', fontSize: '0.95rem' }}>
                    {faq.a}
                  </div>
                </details>
              ))}
            </div>
          </div>

          <GooglePreferredSource />

          <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', color: '#ffffff', padding: '2rem', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '2px solid var(--color-red)', marginTop: '2.5rem' }}>
            <h2 style={{ fontSize: '1.65rem', color: '#ffffff', marginBottom: '0.65rem', fontWeight: 800 }}>
              {synthesis?.uiCopy?.ctaHeading || `Schedule Your ${county.name} Inspection`}
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '0.98rem', margin: '0 auto 1.35rem', maxWidth: '600px' }}>
              {synthesis?.uiCopy?.ctaBody || 'Single-family homes and townhomes From $345, condos From $295 — two certified inspectors led by Christopher Boykin, CMI.'}
            </p>
            <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/quote" className="btn btn-primary" style={{ padding: '0.85rem 1.85rem', fontSize: '1rem', fontWeight: 700, minHeight: '44px' }}>Calculate Instant Quote</Link>
              <a href="tel:678-480-2110" data-call-source={`county_footer_${county.slug}`} className="btn btn-outline" style={{ padding: '0.85rem 1.85rem', fontSize: '1rem', borderColor: '#ffffff', color: '#ffffff', minHeight: '44px' }}>Call (678) 480-2110</a>
            </div>
          </div>

        </div>
      </section>
    </>
  );
}
