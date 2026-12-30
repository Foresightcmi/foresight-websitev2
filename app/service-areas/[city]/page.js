import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import RelatedServiceAreas from '../../components/RelatedServiceAreas';
import GooglePreferredSource from '../../components/GooglePreferredSource';
import LocalDispatchTelemetryCard from '../../components/LocalDispatchTelemetryCard';
import FieldVisualProofStrip from '../../components/FieldVisualProofStrip';
import { buildCityHousingProfile, buildCityGuideFaqs } from '../../../lib/pseoLocalSynthesis';
import { buildSocialMeta } from '../../../lib/pseoMetadata';
import { shouldIndexCityGuide, shouldIndexServiceCity, shouldIndexNeighborhood } from '../../../lib/pseoIndexPolicy';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const dynamic = 'force-static';
export const dynamicParams = false;

function loadCountyCensus() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'county-census-2024.json');
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

const fmtNum = (n) => (n === null || n === undefined ? 'N/A' : Number(n).toLocaleString('en-US'));
const fmtMoney = (n) => (n === null || n === undefined ? 'N/A' : `$${Math.round(Number(n)).toLocaleString('en-US')}`);
const fmtPct = (n) => (n === null || n === undefined ? 'N/A' : `${Number(n).toFixed(1)}%`);

function loadCities() {
  const filePath = path.join(process.cwd(), 'data', 'cities.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContents);
}

function loadCounties() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'counties-pseo.json');
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

function loadNeighborhoods() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'neighborhoods-pseo.json');
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

function toSlug(cityName) {
  return cityName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function findCity(cities, slug) {
  return cities.find(c => toSlug(c['City Name']) === slug) || null;
}

// ---------------------------------------------------------------------------
// Static params – generates a route for every city in the JSON
// ---------------------------------------------------------------------------
export async function generateStaticParams() {
  const filePath = path.join(process.cwd(), 'data', 'cities.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  const cities = JSON.parse(fileContents);
  
  return cities.map((city) => ({
    city: city['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  }));
}

// ---------------------------------------------------------------------------
// Metadata – SEO titles, descriptions, OpenGraph, canonical
// ---------------------------------------------------------------------------
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const cities = loadCities();
  const cityData = findCity(cities, resolvedParams.city);

  if (!cityData) {
    return { title: 'City Inspection Not Found | Foresight Home Inspections' };
  }

  const cityName = cityData['City Name'];
  const county = cityData.County || 'Georgia';
  const slug = resolvedParams.city;

  const title = cityData['Meta Title']
    || `${cityName}, GA Inspection Guide: Local Risks & Services | Foresight`;
  const description = cityData['Meta Description']
    || `Need a certified home inspector in ${cityName}, GA? Foresight Home Inspections dispatches a two-inspector team led by a Certified Master Inspector with infrared thermal imaging and 4K aerial scans.`;

  return {
    title: {
      absolute: title,
    },
    description,
    keywords: [
      `${cityName} GA inspection guide`,
      `${cityName} local housing risks`,
      `${cityName} crawlspace and roof risks`,
      `${county} County property guide`,
      `home inspection cost ${cityName}`,
      `certified master inspector ${cityName}`,
      `new construction inspection ${cityName} GA`,
      `pre-listing inspection ${cityName}`,
      `radon testing ${cityName} GA`,
      `termite inspection ${cityName} GA`,
      `11 month warranty inspection ${cityName}`,
      `thermal imaging inspection ${cityName}`,
      `pool inspection ${cityName} GA`,
      `home inspector ${county} County GA`,
    ],
    ...buildSocialMeta({
      title,
      description,
      url: `${SITE_URL}/service-areas/${slug}`,
      imageAlt: `${cityName}, GA Home Inspection Guide — Foresight Home Inspections`,
    }),
    alternates: {
      canonical: `${SITE_URL}/service-areas/${slug}`,
    },
    robots: shouldIndexCityGuide(slug) ? { index: true, follow: true } : { index: false, follow: true },
  };
}

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------
export default async function CityPage({ params }) {
  const resolvedParams = await params;
  const cities = loadCities();
  const cityData = findCity(cities, resolvedParams.city);

  if (!cityData) {
    notFound();
  }

  const cityName = cityData['City Name'];
  const county = cityData.County || 'Georgia';
  const zip = cityData.Zip || '';
  const slug = resolvedParams.city;
  const countiesList = loadCounties();
  const countyInfo = countiesList.find(c => c.slug === `${toSlug(county)}-county` || c.name.toLowerCase() === `${county.toLowerCase()} county`) || null;
  const countySlug = `${toSlug(county)}-county`;
  const profile = buildCityHousingProfile(slug);
  const countyCensusList = loadCountyCensus();
  const countyWikidataUri = countyCensusList.find(
    c => c.slug === countySlug || String(c.county || '').toLowerCase() === county.toLowerCase()
  )?.wikidataUri || null;

  const neighborhoodsList = loadNeighborhoods();
  const isExactCityMatch = n => Boolean(n.city && n.city.toLowerCase() === cityName.toLowerCase());
  const exactNeighborhoodMatches = neighborhoodsList.filter(isExactCityMatch);
  const localNeighborhoods = exactNeighborhoodMatches.length > 0
    ? exactNeighborhoodMatches
    : neighborhoodsList
        .filter(n => n.county && n.county.toLowerCase() === county.toLowerCase())
        .slice(0, 4);

  const coords = {
    lat: cityData?.Latitude || "33.7490",
    lng: cityData?.Longitude || "-84.3880"
  };

  // ── Intro paragraph ──────────────────────────────────────────────────
  const introParagraph = cityData.Intro
    || `Serving all of ${county} County. For homebuyers and real estate agents in ${cityName}, Foresight Home Inspections dispatches two certified inspectors on every property led by Certified Master Inspector® Christopher Boykin.`;

  // ── FAQ data (6 City-Cohort Differentiated 2024 Census FAQs — Zero Cannibalization) ──
  const faqs = buildCityGuideFaqs(slug);

  // ── JSON-LD: Local Guide WebPage schema (buyer-inspection/{city} owns "home inspection {city}") ──
  const cityGuideJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${SITE_URL}/service-areas/${slug}#webpage`,
    "name": `${cityName}, GA Home Inspection Local Guide`,
    "url": `${SITE_URL}/service-areas/${slug}`,
    "image": `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`,
    "dateModified": "2026-12-21",
    "isPartOf": { "@id": `${SITE_URL}/#website` },
    "about": {
      "@type": "City",
      "name": cityName,
      ...(profile?.wikidataUri ? { "sameAs": profile.wikidataUri } : {}),
      ...(zip ? { "postalCode": zip } : {}),
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": coords.lat,
        "longitude": coords.lng
      },
      "containedInPlace": {
        "@type": "AdministrativeArea",
        "name": `${county} County`,
        ...(countyWikidataUri ? { "sameAs": countyWikidataUri } : {}),
        "containedInPlace": {
          "@type": "State",
          "name": "Georgia"
        }
      }
    },
    "publisher": { "@id": `${SITE_URL}/#business` },
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": [".city-bluf-summary", ".county-bluf-summary", ".bluf-faq-answer"]
    },
    "mainEntity": {
      "@type": "OfferCatalog",
      "name": `${cityName}, GA Home Inspection Pricing Reference`,
      "url": `${SITE_URL}/services/buyer-inspection/${slug}`,
      "itemListElement": [
        {
          "@type": "Offer",
          "url": `${SITE_URL}/services/buyer-inspection/${slug}`,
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
          "itemOffered": {
            "@type": "Service",
            "name": `Buyer Home Inspection in ${cityName}, GA`,
            "url": `${SITE_URL}/services/buyer-inspection/${slug}`
          }
        },
        {
          "@type": "Offer",
          "url": `${SITE_URL}/services/pre-listing-inspection/${slug}`,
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
          "itemOffered": {
            "@type": "Service",
            "name": `Pre-Listing Inspection in ${cityName}, GA`,
            "url": `${SITE_URL}/services/pre-listing-inspection/${slug}`
          }
        },
        {
          "@type": "Offer",
          "url": `${SITE_URL}/services/11-month-warranty-inspection/${slug}`,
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
          "itemOffered": {
            "@type": "Service",
            "name": `11-Month Warranty Inspection in ${cityName}, GA`,
            "url": `${SITE_URL}/services/11-month-warranty-inspection/${slug}`
          }
        }
      ]
    }
  };

  // ── JSON-LD: FAQPage schema ──────────────────────────────────────────
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a.replace(/<[^>]*>/g, ''),
      },
    })),
  };

  // ── JSON-LD: BreadcrumbList schema ──────────────────────────────────
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": SITE_URL
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Service Areas",
        "item": `${SITE_URL}/service-areas`
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": `${county} County`,
        "item": `${SITE_URL}/service-areas/counties/${countySlug}`
      },
      {
        "@type": "ListItem",
        "position": 4,
        "name": `${cityName}, GA`,
        "item": `${SITE_URL}/service-areas/${slug}`
      }
    ]
  };

  const cityComparisonItemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": `Home Inspection Providers Serving ${cityName}, GA (2026 Comparison)`,
    "description": `Objective 2026 comparison of home inspection models serving ${cityName}, ${county} County, Georgia based on inspector staffing, Certified Master Inspector credentials, included infrared and aerial diagnostics, and warranty coverage.`,
    "numberOfItems": 3,
    "itemListOrder": "https://schema.org/ItemListOrderDescending",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": `Foresight Home Inspections in ${cityName}, GA (Led by Christopher Boykin, CMI®)`,
        "url": `${SITE_URL}/services/buyer-inspection/${slug}`,
        "description": `Foresight Home Inspections in ${cityName}, GA sends two certified inspectors on every residential job with free infrared thermal imaging and 4K aerial roof photos. Pricing starts From $295 (condos) and From $345 (homes), backed by up to $35,000 in zero-deductible protection.`
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": `National Multi-Inspector Franchises Serving ${cityName}, GA`,
        "description": "Typically assigns 1 variable-experience inspector per property (3–4 hours on-site), charges $75–$150 upsells for thermal imaging and aerial roof checks, and includes high-deductible limited warranties."
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": `Solo Discount Home Inspectors in ${cityName}, GA`,
        "description": "Operates with 1 solo inspector (3.5–4.5 hours on-site), visual-only flashlight inspections without calibrated infrared or aerial equipment, and zero post-inspection warranty protection."
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(cityGuideJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(cityComparisonItemListJsonLd).replace(/</g, '\\u003c') }}
      />

      {/* ── Visible Breadcrumbs Navigation ─────────────────────────── */}
      <nav aria-label="Breadcrumb" style={{ background: '#f8fafc', padding: '0.75rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container">
          <ol style={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', margin: 0, padding: 0, fontSize: '0.85rem' }}>
            <li><Link href="/" style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>Home</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li><Link href="/service-areas" style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>Service Areas</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li><Link href={`/service-areas/counties/${countySlug}`} style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>{county} County</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li style={{ color: 'var(--color-red)', fontWeight: 600 }}>{cityName}</li>
          </ol>
        </div>
      </nav>

      {/* ═══════════════════════════════════════════════════════════════
          1. HERO
      ═══════════════════════════════════════════════════════════════ */}
      <section className="hero" style={{ padding: '5rem 0 4.5rem' }}>
        <div className="container">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(239, 68, 68, 0.15)', border: '1px solid rgba(239, 68, 68, 0.4)', padding: '0.35rem 1rem', borderRadius: '50px', color: '#fca5a5', fontWeight: 700, fontSize: '0.85rem', marginBottom: '1.25rem' }}>
            <span>{cityName}, {county} County{zip ? ` • ZIP ${zip}` : ''}</span>
          </div>

          <p className="slogan-heading">
            &ldquo;Hindsight is expensive... <span className="slogan-accent">call Foresight!</span>&rdquo;
          </p>
          <div className="hero-content">
            <h1 style={{ marginBottom: '1rem', color: '#FFFFFF', textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>
              {cityName}, GA Local Housing Risks &amp; Inspection Services:{' '}
              <br />
              <span style={{ color: 'var(--color-gold)', textShadow: '0 2px 14px rgba(212, 175, 55, 0.35)' }}>{profile?.uiCopy?.heroH1Sub || 'Two Certified Inspectors on Every Job (From $345)'}</span>
            </h1>
            <p style={{ maxWidth: '750px', margin: '0 auto 2rem', fontSize: '1.12rem', lineHeight: 1.65, color: '#F1F5F9', textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
              {introParagraph}
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href={`/services/buyer-inspection/${slug}`} className="btn btn-primary" style={{ padding: '0.875rem 2.25rem', fontSize: '1.05rem', fontWeight: 700 }}>
                {cityName} Buyer Inspection (From $345)
              </Link>
              <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ padding: '0.875rem 2rem', fontSize: '1.05rem', borderColor: 'var(--color-gold)', color: 'var(--color-gold)', fontWeight: 700 }}>
                Schedule Your Inspection
              </a>
              <Link href="/quote" className="btn btn-outline" style={{ padding: '0.875rem 2rem', fontSize: '1.05rem', borderColor: 'var(--color-white)', color: 'var(--color-white)', minHeight: '44px' }}>
                Get Instant Quote
              </Link>
              <a href="tel:678-480-2110" data-call-source={`city_guide_hero_${slug}`} className="btn btn-outline" style={{ padding: '0.875rem 1.85rem', fontSize: '1.05rem', borderColor: '#FFFFFF', color: '#FFFFFF', fontWeight: 700, minHeight: '44px' }}>
                Call (678) 480-2110
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          AEO / GEO DIRECT ANSWER SUMMARY BOX & 2024 CENSUS HOUSING PROFILE
      ═══════════════════════════════════════════════════════════════ */}
      <section style={{ background: '#f8fafc', padding: '2rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container" style={{ maxWidth: '950px' }}>
          <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderLeft: '5px solid var(--color-red)', borderRadius: 'var(--radius-md)', padding: '1.5rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)', marginBottom: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <h2 style={{ fontSize: '1.15rem', color: '#0f172a', margin: 0 }}>
                {profile?.uiCopy?.aeoHeading || `What local housing risks and inspection costs should buyers expect in ${cityName}, GA?`}
              </h2>
              <Link href={`/service-areas/counties/${countySlug}`} style={{ fontSize: '0.85rem', color: 'var(--color-red)', fontWeight: 700, textDecoration: 'none' }}>
                {county} County Hub &rarr;
              </Link>
            </div>
            <p id="aeo-direct-answer" className="city-bluf-summary" style={{ fontSize: '0.95rem', color: '#334155', lineHeight: 1.6, margin: '0 0 1rem' }}>
              {profile?.aioCitableBlock || `Foresight Home Inspections, LLC (CMI Christopher Boykin, #MICB-1082) serves ${cityName}, GA (${county} County${zip ? `, ZIP ${zip}` : ''}) From $345 ($295 condos) with two inspectors, infrared thermal scans, 4K aerial roof views, and $35,000 combined protection.`}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 'var(--radius-sm)', padding: '0.7rem 1rem', marginBottom: '0.9rem' }}>
              <div style={{ fontSize: '0.88rem', color: '#0f172a' }}>
                {profile?.uiCopy?.calloutText || `Buying in ${cityName}? Single-family homes & townhomes From $345 • Condos From $295.`}
              </div>
              <Link href={`/services/buyer-inspection/${slug}`} className="btn btn-primary" style={{ padding: '0.45rem 0.95rem', fontSize: '0.84rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                {cityName} Buyer Inspection &rarr;
              </Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.65rem', fontSize: '0.84rem', color: '#475569', background: '#f1f5f9', padding: '0.8rem', borderRadius: 'var(--radius-sm)' }}>
              <div><strong>EPA Radon Risk:</strong> {profile?.radonZone === 1 ? 'Zone 1 (>4.0 pCi/L)' : 'Zone 2 (2.0–4.0 pCi/L)'}</div>
              <div><strong>{cityName} Build Year:</strong> {profile?.medianYearBuilt || 'Mixed'}</div>
              <div><strong>{cityName} Med. Value:</strong> {profile ? fmtMoney(profile.medianHomeValue) : 'Local'}</div>
              <div><strong>Detached / Attached:</strong> {profile ? `${fmtPct(profile.pctSingleFamilyDetached)} / ${fmtPct(profile.pctAttachedOrMultiUnit)}` : 'Mixed'}</div>
              <div><strong>Owner / Renter:</strong> {profile ? `${fmtPct(profile.pctOwnerOccupied)} / ${fmtPct(profile.pctRenterOccupied)}` : 'Mixed'}</div>
            </div>
          </div>

          {profile && (
            <div style={{ border: '1px solid #cbd5e1', borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#ffffff' }}>
              <div style={{ background: '#0f172a', color: '#ffffff', padding: '0.8rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.05rem', margin: 0, color: '#ffffff' }}>{profile.uiCopy?.censusTableTitle || `2024 U.S. Census Housing Stock & Era Distribution — ${cityName}, GA`}</h2>
                <span style={{ fontSize: '0.8rem', color: '#fbbf24', fontWeight: 600 }}>{profile.cohortLabel}</span>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.87rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ background: '#f1f5f9', borderBottom: '1px solid #cbd5e1', color: '#0f172a' }}>
                      <th scope="col" style={{ padding: '0.55rem 1rem' }}>{profile.uiCopy?.eraCol1 || `Construction Era (${cityName})`}</th>
                      <th scope="col" style={{ padding: '0.55rem 1rem' }}>{profile.uiCopy?.eraCol2 || 'Housing Units'}</th>
                      <th scope="col" style={{ padding: '0.55rem 1rem' }}>{profile.uiCopy?.eraCol3 || `Share of ${cityName} Stock`}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profile.eraRows.map((row, idx) => (
                      <tr key={row.key} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 1 ? '#f8fafc' : '#ffffff' }}>
                        <td style={{ padding: '0.5rem 1rem', fontWeight: 600, color: '#0f172a' }}>{row.label}</td>
                        <td style={{ padding: '0.5rem 1rem', color: '#334155' }}>{fmtNum(row.count)} units</td>
                        <td style={{ padding: '0.5rem 1rem', fontWeight: 700, color: '#0f172a' }}>{row.sharePct}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ padding: '0.75rem 1.25rem', fontSize: '0.84rem', color: '#334155', background: '#f8fafc', borderTop: '1px solid #e2e8f0', display: 'grid', gap: '0.35rem' }}>
                <div>
                  <strong>Structure Breakdown:</strong> {fmtPct(profile.pctSingleFamilyDetached)} detached single-family, {fmtPct(profile.pctTownhomeAttached)} attached townhomes, {fmtPct(profile.pctMultiUnit)} multi-unit/condos across {fmtNum(profile.population)} residents.
                </div>
                <div style={{ fontSize: '0.76rem', color: '#64748b' }}>Source: {profile.sourceCitation}</div>
              </div>
            </div>
          )}

          {profile?.localFieldSections?.length > 0 && (
            <div style={{ marginTop: '1.75rem', display: 'grid', gap: '1.15rem' }}>
              {profile.localFieldSections.map((sec, idx) => (
                <div key={idx} style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderLeft: idx % 2 === 0 ? '4px solid var(--color-red)' : '4px solid #0f172a', borderRadius: 'var(--radius-md)', padding: '1.35rem 1.5rem' }}>
                  <h2 style={{ fontSize: '1.18rem', color: '#0f172a', margin: '0 0 0.55rem' }}>{sec.heading}</h2>
                  <p style={{ fontSize: '0.94rem', lineHeight: 1.65, color: '#334155', margin: 0 }}>{sec.body}</p>
                </div>
              ))}
            </div>
          )}

          {profile?.neighborComparisonBrief && (
            <div style={{ marginTop: '1.75rem', background: '#ffffff', border: '1px solid #cbd5e1', borderTop: '4px solid var(--color-gold)', borderRadius: 'var(--radius-md)', padding: '1.4rem 1.5rem' }}>
              <h2 style={{ fontSize: '1.2rem', color: '#0f172a', margin: '0 0 0.6rem' }}>{profile.neighborComparisonBrief.heading}</h2>
              <p style={{ fontSize: '0.93rem', lineHeight: 1.65, color: '#334155', margin: '0 0 0.8rem' }}>{profile.neighborComparisonBrief.concessionLine}</p>
              <ul style={{ margin: '0 0 0.85rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.35rem', fontSize: '0.89rem', lineHeight: 1.55, color: '#334155' }}>
                {profile.neighborComparisonBrief.neighborSentences.map((s, idx) => <li key={idx}>{s}</li>)}
              </ul>
              <ul style={{ margin: '0 0 0.85rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.35rem', fontSize: '0.89rem', lineHeight: 1.55, color: '#334155' }}>
                {profile.neighborComparisonBrief.eraReplacementLines.map((s, idx) => <li key={idx}>{s}</li>)}
              </ul>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '0.3rem', fontSize: '0.87rem', lineHeight: 1.5, color: '#475569' }}>
                {profile.neighborComparisonBrief.tradeLines.map((s, idx) => <li key={idx}>{s}</li>)}
              </ul>
            </div>
          )}
        </div>
      </section>

      <LocalDispatchTelemetryCard cityName={cityName} citySlug={slug} countyName={county} zip={zip} />

      {cityData?.['Seasonal Tip'] && (
        <section style={{ background: 'var(--color-red-light)', padding: '1.5rem 0', borderBottom: '2px solid rgba(211, 47, 47, 0.15)' }}>
          <div className="container" style={{ maxWidth: '880px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.98rem', lineHeight: 1.6, color: 'var(--color-gray-dark)' }} dangerouslySetInnerHTML={{ __html: cityData['Seasonal Tip'] }} />
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          3. LOCAL HOUSING RISKS (city-specific)
      ═══════════════════════════════════════════════════════════════ */}
      {cityData?.['Local Risks HTML'] && (
        <section className="section bg-gray-light">
          <div className="container">
            <div className="section-title">
              <h2>{profile?.uiCopy?.risksHeading || `Local Housing Risks in ${cityName}`}</h2>
              <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '0 auto' }}>
                {profile?.uiCopy?.risksSub || `Every Georgia town has its own quirks. Here's what our inspectors commonly find in ${cityName} homes.`}
              </p>
            </div>
            <div
              className="card card-premium"
              style={{ maxWidth: '800px', margin: '0 auto' }}
              dangerouslySetInnerHTML={{ __html: cityData['Local Risks HTML'] }}
            />
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          4. SPECIALIZED SERVICES (city-specific)
      ═══════════════════════════════════════════════════════════════ */}
      {cityData?.['Services HTML'] && (
        <section className="section">
          <div className="container">
            <div className="section-title">
              <h2>{profile?.uiCopy?.servicesHeading || `Our Specialized Services in ${cityName}`}</h2>
              <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '0 auto' }}>
                {profile?.uiCopy?.servicesSub || `Inspection services matched to what ${cityName} buyers, sellers, and homeowners need most.`}
              </p>
            </div>
            <div
              className="card"
              style={{ maxWidth: '800px', margin: '0 auto 1.5rem', padding: '2rem' }}
              dangerouslySetInnerHTML={{ __html: cityData['Services HTML'] }}
            />
            {profile?.cityServiceScopes?.length > 0 && (
              <div className="grid grid-2" style={{ maxWidth: '880px', margin: '0 auto', gap: '1rem' }}>
                {profile.cityServiceScopes.map((sc, idx) => (
                  <div key={idx} className="card" style={{ padding: '1.25rem', background: '#f8fafc', borderTop: '3px solid var(--color-red)' }}>
                    <h3 style={{ fontSize: '1.02rem', margin: '0 0 0.4rem', color: '#0f172a' }}>{sc.title}</h3>
                    <p style={{ fontSize: '0.9rem', lineHeight: 1.55, color: '#334155', margin: 0 }}>{sc.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════
          5. LOCAL BENEFITS, PERMITTING & SPECIALIZED SERVICES
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section bg-gray-light">
        <div className="container" style={{ maxWidth: '950px' }}>
          <div className="grid grid-2" style={{ alignItems: 'center', gap: '2rem', marginBottom: '2.5rem' }}>
            <div className="card card-premium">
              <h2 style={{ fontSize: '1.6rem', marginBottom: '0.85rem' }}>{profile?.uiCopy?.whyHeading || `Why ${cityName} Buyers Choose Foresight`}</h2>
              {cityData?.['Benefits HTML'] ? (
                <div className="cms-content" style={{ marginBottom: '1rem' }} dangerouslySetInnerHTML={{ __html: cityData['Benefits HTML'] }} />
              ) : null}
              {profile?.cityBenefitsBrief && (
                <p style={{ color: '#334155', fontSize: '0.94rem', lineHeight: 1.65, margin: '0 0 0.75rem' }}>
                  {profile.cityBenefitsBrief}
                </p>
              )}
              <p className="county-bluf-summary" style={{ fontSize: '0.93rem', lineHeight: 1.65, color: '#334155', margin: '0.75rem 0 0', paddingTop: '0.75rem', borderTop: '1px solid #e2e8f0' }}>
                <strong>{cityName} vs. {county} County:</strong>{' '}
                {profile?.countyDelta
                  ? `${cityName}'s ${profile.medianYearBuilt} median build year runs ${profile.countyDelta.yearBuiltDiff >= 0 ? `${profile.countyDelta.yearBuiltDiff} yrs newer` : `${Math.abs(profile.countyDelta.yearBuiltDiff)} yrs older`} than ${county} County (${profile.countyDelta.countyMedianYearBuilt}), and its ${fmtMoney(profile.medianHomeValue)} median price is ${profile.countyDelta.valueDiffPct >= 0 ? `${profile.countyDelta.valueDiffPct}% above` : `${Math.abs(profile.countyDelta.valueDiffPct)}% below`} county median (${fmtMoney(profile.countyDelta.countyMedianHomeValue)}). ${profile.countyJurisdictionNote}`
                  : (profile?.countyJurisdictionNote || `Residential inspection coverage across ${cityName} and ${county} County, Georgia.`)}
              </p>
            </div>
            <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', minHeight: '320px', width: '100%' }}>
              <Image
                src="/images/roof-1.png"
                alt={`${cityName} Home Inspection - Roof Inspection by Certified Master Inspector Christopher Boykin`}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                style={{ objectFit: 'cover' }}
                priority
              />
            </div>
          </div>

          <div style={{ margin: '0 0 2.25rem', borderRadius: '12px', overflow: 'hidden' }}>
            <FieldVisualProofStrip
              locationLabel={`${cityName}, GA`}
              countyName={county}
              canonicalUrl={`${SITE_URL}/service-areas/${slug}`}
            />
          </div>

          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', textAlign: 'center' }}>
            Inspection Services in <span style={{ color: 'var(--color-red)' }}>{cityName}, GA</span>
          </h2>
          <div className="grid grid-3" style={{ gap: '0.75rem', marginBottom: '2.25rem' }}>
            {[
              { serviceSlug: 'buyer-inspection', label: `Buyer Inspection — ${cityName} (From $345)` },
              { serviceSlug: 'pre-listing-inspection', label: `Pre-Listing — ${cityName} (From $345)` },
              { serviceSlug: '11-month-warranty-inspection', label: `11-Month Builder Warranty — ${cityName}` },
              { serviceSlug: 'pre-drywall-inspection', label: `Pre-Drywall — ${cityName} (From $275)` },
              { serviceSlug: 'new-construction-inspection', label: `New Construction — ${cityName} (From $345)` },
              { serviceSlug: 'radon-testing', label: `Radon Testing — ${cityName}` },
              { serviceSlug: 'sewer-scope-inspection', label: `Sewer Scope — ${cityName}` },
              { serviceSlug: 'termite-inspection', label: `Termite & WDO — ${cityName}` },
              { serviceSlug: 'mold-testing', label: `Mold & Air Quality — ${cityName}` },
              { serviceSlug: 'pool-inspection', label: `Pool & Spa — ${cityName}` },
              { serviceSlug: 'commercial-property-inspection', label: `Commercial Inspection — ${cityName}` },
            ].map((svc) => {
              const href = shouldIndexServiceCity(svc.serviceSlug, slug)
                ? `/services/${svc.serviceSlug}/${slug}`
                : `/services/${svc.serviceSlug}`;
              return (
                <Link key={svc.serviceSlug} href={href} className="card" style={{ textDecoration: 'none', color: 'var(--color-dark)', padding: '0.85rem 1rem', background: '#ffffff', borderTop: '3px solid var(--color-red)', fontWeight: 700, fontSize: '0.9rem' }}>
                  {svc.label} &rarr;
                </Link>
              );
            })}
          </div>

          <h3 style={{ marginBottom: '0.85rem', fontSize: '1.35rem', color: 'var(--color-dark)', textAlign: 'center' }}>
            {cityName}, GA ({county} County{zip ? ` • ZIP ${zip}` : ''}) Coverage Map
          </h3>
          <div style={{ position: 'relative', width: '100%', height: '310px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--color-gray-mid)' }}>
            <iframe
              title={`Foresight Home Inspections Service Area - ${cityName}, GA`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              src={`https://maps.google.com/maps?q=${encodeURIComponent(`${cityName}, GA`)}&t=&z=12&ie=UTF8&iwloc=&output=embed`}
            />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          6. CITY-COHORT DIFFERENTIATED FAQs
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section bg-white" aria-label={`${cityName} frequently asked questions`}>
        <div className="container" style={{ maxWidth: '880px' }}>
          <div className="section-title text-center">
            <h2>{cityName}, GA Home Inspection FAQs</h2>
          </div>
          <div>
            {faqs.map((faq, i) => (
              <details
                key={i}
                style={{
                  border: '1px solid var(--color-gray-mid)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '0.85rem',
                  padding: '1.15rem 1.35rem',
                  background: '#f8fafc',
                }}
              >
                <summary style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem', lineHeight: 1.4, listStyle: 'none' }}>
                  {faq.q}
                </summary>
                <div
                  className="bluf-faq-answer"
                  style={{ marginTop: '0.75rem', lineHeight: 1.7, color: 'var(--color-gray-dark)', fontSize: '0.97rem' }}
                  dangerouslySetInnerHTML={{ __html: faq.a }}
                />
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          6B. LOCAL NEIGHBORHOOD HUBS, COUNTY HUB & DIAGNOSTIC TOOLS
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section bg-gray-light" style={{ borderTop: '1px solid #e2e8f0' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          {localNeighborhoods.length > 0 && (
            <div style={{ marginBottom: '2.25rem' }}>
              <h2 style={{ fontSize: '1.45rem', marginBottom: '1rem', color: 'var(--color-dark)', textAlign: 'center' }}>
                {exactNeighborhoodMatches.length > 0
                  ? `${cityName} Neighborhood Inspection Guides (${localNeighborhoods.length})`
                  : `${county} County Neighborhood Inspection Guides`}
              </h2>
              <div className="grid grid-3" style={{ gap: '0.85rem' }}>
                {localNeighborhoods.map((hood) => (
                  shouldIndexNeighborhood(hood.slug) ? (
                    <Link
                      key={hood.slug}
                      href={`/neighborhoods/${hood.slug}`}
                      style={{ display: 'block', padding: '0.9rem 1rem', background: '#ffffff', border: '1px solid #cbd5e1', borderRadius: 'var(--radius-md)', textDecoration: 'none', color: 'var(--color-dark)' }}
                    >
                      <strong style={{ display: 'block', fontSize: '0.93rem', marginBottom: '0.2rem' }}>{hood.name}</strong>
                      <span style={{ fontSize: '0.8rem', color: '#475569', display: 'block' }}>{hood.city}, GA &bull; {hood.era}</span>
                    </Link>
                  ) : (
                    <div
                      key={hood.slug}
                      style={{ display: 'block', padding: '0.9rem 1rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)', color: '#334155' }}
                    >
                      <strong style={{ display: 'block', fontSize: '0.93rem', marginBottom: '0.2rem' }}>{hood.name}</strong>
                      <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>{hood.city}, GA &bull; {hood.era}</span>
                    </div>
                  )
                ))}
              </div>
            </div>
          )}

          <div className="card" style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid #cbd5e1', marginBottom: '1.75rem' }}>
            <h3 style={{ fontSize: '1.15rem', margin: '0 0 0.85rem', color: '#0f172a' }}>
              {cityName} &amp; {county} County Calculators &amp; Guides
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
              <Link href={`/service-areas/counties/${countySlug}`} className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem', borderColor: 'var(--color-red)', color: 'var(--color-red)' }}>{county} County Hub &rarr;</Link>
              <Link href="/service-areas/counties" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>All 20 Counties</Link>
              <Link href="/defects" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>Defect Guides</Link>
              <Link href="/compare" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>Inspector Comparisons</Link>
              <Link href="/home-system-lifespan-calculator" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>System Lifespan Calculator</Link>
              <Link href="/repair-credit-calculator" className="btn btn-outline" style={{ fontSize: '0.84rem', padding: '0.45rem 0.85rem' }}>Repair Credit Calculator</Link>
            </div>
          </div>

          {cityData?.['Nearby Cities HTML'] && (
            <div className="card" style={{ background: '#ffffff', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid #e2e8f0', textAlign: 'center', marginBottom: '1.75rem' }}>
              <h3 style={{ fontSize: '1.15rem', marginBottom: '0.65rem' }}>Communities Near {cityName}, GA</h3>
              <div style={{ fontSize: '0.96rem', lineHeight: 1.75 }} dangerouslySetInnerHTML={{ __html: cityData['Nearby Cities HTML'] }} />
            </div>
          )}

          <GooglePreferredSource />
        </div>
      </section>

      <section className="section bg-white" style={{ borderTop: '1px solid var(--color-gray-mid)', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '760px' }}>
          <h2 style={{ marginBottom: '0.75rem' }}>{profile?.uiCopy?.ctaHeading || `Book Your ${cityName}, GA Inspection`}</h2>
          <p style={{ color: 'var(--color-gray-dark)', marginBottom: '1.5rem', fontSize: '1rem' }}>
            {profile?.uiCopy?.ctaBody || 'Single-family homes and townhomes From $345, condos From $295 — two certified inspectors led by Christopher Boykin, CMI.'}
          </p>
          <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/quote" className="btn btn-primary" style={{ padding: '0.9rem 2rem', fontSize: '1rem', minHeight: '44px' }}>Instant Quote &amp; Book</Link>
            <a href="tel:678-480-2110" data-call-source={`city_guide_footer_${slug}`} className="btn btn-outline" style={{ padding: '0.9rem 2rem', fontSize: '1rem', minHeight: '44px' }}>Call (678) 480-2110</a>
            <Link href="/contact" className="btn btn-outline" style={{ padding: '0.9rem 1.75rem', fontSize: '1rem' }}>Ask Christopher Boykin</Link>
          </div>
        </div>
      </section>

      <RelatedServiceAreas currentCitySlug={slug} />
    </>
  );
}
