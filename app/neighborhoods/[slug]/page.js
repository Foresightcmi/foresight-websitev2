import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import LocalDispatchTelemetryCard from '../../components/LocalDispatchTelemetryCard';
import FieldVisualProofStrip from '../../components/FieldVisualProofStrip';
import NeighborhoodBuyerBriefShare from '../../components/NeighborhoodBuyerBriefShare';
import { clampTitle, clampDescription, buildSocialMeta } from '../../../lib/pseoMetadata';
import { buildCityHousingProfile, buildNeighborhoodSynthesis } from '../../../lib/pseoLocalSynthesis';
import { shouldIndexNeighborhood } from '../../../lib/pseoIndexPolicy';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const dynamic = 'force-static';
export const dynamicParams = false;

function toSlug(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const fmtNum = (n) => (n === null || n === undefined ? 'N/A' : Number(n).toLocaleString('en-US'));
const fmtMoney = (n) => (n === null || n === undefined ? 'N/A' : `$${Math.round(Number(n)).toLocaleString('en-US')}`);
const fmtPct = (n) => (n === null || n === undefined ? 'N/A' : `${Number(n).toFixed(1)}%`);

function loadNeighborhoods() {
  const filePath = path.join(process.cwd(), 'data', 'neighborhoods-pseo.json');
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function loadCountyCensus() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'county-census-2024.json');
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

export async function generateStaticParams() {
  const neighborhoods = loadNeighborhoods();
  return neighborhoods.map(n => ({ slug: n.slug }));
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const neighborhoods = loadNeighborhoods();
  const hood = neighborhoods.find(n => n.slug === resolvedParams.slug);

  if (!hood) {
    return { title: 'Neighborhood Not Found | Foresight Home Inspections' };
  }

  const primaryTitle = `${hood.name} Home Inspections (${hood.city}, GA)`;
  const compactTitle = `${hood.name} Inspections | ${hood.county} Co. GA`;
  const title = clampTitle(primaryTitle.length <= 60 ? primaryTitle : compactTitle, 60);
  const description = clampDescription(
    `${hood.name} (${hood.city}, GA) two-inspector home and condo inspections From $345 ($295 condos). ${hood.era} ${hood.type.toLowerCase()} checks, infrared scans, and $35K protection.`,
    158
  );
  const canonicalUrl = `${SITE_URL}/neighborhoods/${resolvedParams.slug}`;

  return {
    title: { absolute: title },
    description,
    keywords: [
      `${hood.name} home inspection`,
      `home inspector ${hood.name} GA`,
      `${hood.name} Atlanta home inspector`,
      `historic home inspection ${hood.name}`,
      `luxury home inspection ${hood.name}`,
      `${hood.name} condo and townhome inspection`
    ],
    ...buildSocialMeta({
      title,
      description,
      url: canonicalUrl,
      imageAlt: `${hood.name}, ${hood.city}, GA Home Inspections — Foresight Home Inspections`,
    }),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: shouldIndexNeighborhood(hood.slug)
      ? { index: true, follow: true }
      : { index: false, follow: true },
  };
}

export default async function NeighborhoodPage({ params }) {
  const resolvedParams = await params;
  const neighborhoods = loadNeighborhoods();
  const hood = neighborhoods.find(n => n.slug === resolvedParams.slug);

  if (!hood) {
    notFound();
  }

  const canonicalUrl = `${SITE_URL}/neighborhoods/${hood.slug}`;
  const citySlug = toSlug(hood.city);
  const countySlug = `${toSlug(hood.county)}-county`;
  const cityProfile = buildCityHousingProfile(citySlug);
  const hoodSynthesis = buildNeighborhoodSynthesis(hood, cityProfile);
  const hui = hoodSynthesis.uiCopy;
  const countyCensusList = loadCountyCensus();
  const countyWikidataUri = countyCensusList.find(
    c => c.slug === countySlug || String(c.county || '').toLowerCase() === String(hood.county || '').toLowerCase()
  )?.wikidataUri || null;

  const isCurrentIndexable = shouldIndexNeighborhood(hood.slug);
  const otherNeighborhoods = neighborhoods.filter(n =>
    n.slug !== hood.slug && (!isCurrentIndexable || shouldIndexNeighborhood(n.slug))
  );
  const sameCounty = otherNeighborhoods.filter(n => n.county === hood.county);
  const otherCounties = otherNeighborhoods.filter(n => n.county !== hood.county);
  const currentIdx = neighborhoods.findIndex(n => n.slug === hood.slug);
  const offset = otherCounties.length > 0 ? currentIdx % otherCounties.length : 0;
  const rotatedOthers = [...otherCounties.slice(offset), ...otherCounties.slice(0, offset)];
  const adjacentNeighborhoods = [...sameCounty, ...rotatedOthers].slice(0, 6);

  const breadcrumbsJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Neighborhoods', item: `${SITE_URL}/neighborhoods` },
      { '@type': 'ListItem', position: 3, name: `${hood.name}, ${hood.city} GA`, item: canonicalUrl },
    ],
  };

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${canonicalUrl}#service`,
    name: `Home Inspection Services in ${hood.name}, GA`,
    serviceType: 'Residential Home Inspection',
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['#aeo-direct-answer', 'h1'],
    },
    provider: {
      '@type': 'HomeAndConstructionBusiness',
      '@id': `${SITE_URL}/#business`,
      name: 'Foresight Home Inspections, LLC',
      url: SITE_URL,
      email: 'inspect@foresightcmi.com',
      image: `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`,
      telephone: '+1-678-480-2110',
      priceRange: '$295 - $895+',
      hasMap: 'https://maps.google.com/?cid=7877073596469852578',
      sameAs: [
        'https://maps.google.com/?cid=7877073596469852578',
        'https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873',
        'https://certifiedmasterinspector.org/verify/christopher-boykin-5981',
        'https://www.youtube.com/@fhinspectionsatl',
        'https://www.facebook.com/fhinspectionsatl/',
        'https://www.instagram.com/fhinspectionsatl/',
        'https://www.linkedin.com/company/foresight-home-inspections-llc/',
      ],
      knowsAbout: [
        ...hood.keyDefects.map((d) => d.title),
        'Two-Inspector Residential Home Inspection',
        'Infrared Thermal Moisture Diagnostics',
        '4K Aerial Roof Scans',
        'Georgia Due Diligence Repair Credit Documentation',
      ],
      address: {
        '@type': 'PostalAddress',
        streetAddress: '1816 South Deshon Road',
        addressLocality: 'Lithonia',
        addressRegion: 'GA',
        postalCode: '30058',
        addressCountry: 'US',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      dateModified: '2026-12-21',
    },
    areaServed: {
      '@type': 'Place',
      name: `${hood.name}, ${hood.city}, GA`,
      containedInPlace: {
        '@type': 'City',
        name: hood.city,
        url: `${SITE_URL}/service-areas/${citySlug}`,
        ...(cityProfile?.zip ? { postalCode: cityProfile.zip } : {}),
        ...(cityProfile?.wikidataUri ? { sameAs: cityProfile.wikidataUri } : {}),
        containedInPlace: {
          '@type': 'AdministrativeArea',
          name: `${hood.county} County`,
          url: `${SITE_URL}/service-areas/counties/${countySlug}`,
          ...(countyWikidataUri ? { sameAs: countyWikidataUri } : {}),
          containedInPlace: { '@type': 'State', name: 'Georgia' },
        },
      },
    },
    offers: {
      '@type': 'Offer',
      price: '345.00',
      priceCurrency: 'USD',
      priceValidUntil: '2027-12-31',
      availability: 'https://schema.org/InStock',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: '345.00',
        priceCurrency: 'USD',
        unitText: 'starting',
      },
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${hood.name}, ${hood.city} Inspection Services`,
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: `Single-Family & Townhome Inspection — ${hood.name}` },
          price: '345.00',
          priceCurrency: 'USD',
          priceValidUntil: '2027-12-31',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '345.00',
            priceCurrency: 'USD',
            unitText: 'starting',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: `Condo Inspection — ${hood.name}` },
          price: '295.00',
          priceCurrency: 'USD',
          priceValidUntil: '2027-12-31',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '295.00',
            priceCurrency: 'USD',
            unitText: 'starting',
          },
        },
      ],
    },
    description: hood.intro,
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: hood.faqs.map(f => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer,
      },
    })),
  };

  return (
    <>
      <script
        id={`hood-breadcrumbs-${hood.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        id={`hood-service-${hood.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        id={`hood-faq-${hood.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />

      {/* Breadcrumb Navigation Bar */}
      <nav aria-label="Breadcrumb" className="bg-light" style={{ padding: '0.75rem 0', borderBottom: '1px solid #eaeaea' }}>
        <div className="container">
          <ol style={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', margin: 0, padding: 0, fontSize: '0.875rem' }}>
            <li><Link href="/" style={{ color: 'var(--color-gray-dark)' }}>Home</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li><Link href="/neighborhoods" style={{ color: 'var(--color-gray-dark)' }}>Neighborhoods</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li style={{ color: 'var(--color-red)', fontWeight: 600 }}>{hood.name}</li>
          </ol>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="section bg-dark text-white text-center" style={{ padding: '4.5rem 0 4rem', position: 'relative', overflow: 'hidden' }}>
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span className="badge" style={{ background: 'rgba(212,175,55,0.15)', color: 'var(--color-gold)', border: '1px solid rgba(212,175,55,0.45)', fontSize: '0.85rem', backdropFilter: 'blur(8px)' }}>
              {hood.type}
            </span>
            <span className="badge" style={{ background: 'rgba(212,175,55,0.15)', color: 'var(--color-gold)', border: '1px solid rgba(212,175,55,0.45)', fontSize: '0.85rem', backdropFilter: 'blur(8px)' }}>
              Era: {hood.era}
            </span>
          </div>

          <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(2.2rem, 4vw, 3.25rem)', fontWeight: 800, marginBottom: '1.25rem', lineHeight: 1.15, textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>
            Home &amp; Condo Inspections in <span style={{ color: 'var(--color-gold)', textShadow: '0 2px 14px rgba(212, 175, 55, 0.45)' }}>{hood.name}</span>
          </h1>

          <p style={{ color: '#F1F5F9', maxWidth: '780px', margin: '0 auto 2rem', fontSize: '1.15rem', lineHeight: 1.6, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            {hui.heroSub}
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              href="/quote"
              className="btn btn-primary"
              style={{ padding: '0.9rem 2rem', fontSize: '1.05rem', fontWeight: 700 }}
            >
              Schedule {hood.name} Inspection
            </Link>
            <a
              href="tel:678-480-2110"
              data-call-source={`neighborhood_hero_${hood.slug}`}
              className="btn btn-outline"
              style={{ padding: '0.9rem 2rem', fontSize: '1.05rem', borderColor: 'var(--color-gold)', color: 'var(--color-gold)', fontWeight: 700, minHeight: '44px' }}
            >
              Call (678) 480-2110
            </a>
          </div>
        </div>
      </section>

      {/* Overview & Architecture Context */}
      <section className="section bg-white">
        <div className="container">
          <div className="grid grid-2" style={{ gap: '3rem', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '0.85rem', fontSize: '0.82rem' }}>
                <span className="badge" style={{ margin: 0 }}>Architectural Insight</span>
                <span style={{ fontWeight: 700, color: '#0f172a' }}>
                  Reviewed by Christopher Boykin, Certified Master Inspector® (CMI #MICB-1082)
                </span>
                <span style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '0.18rem 0.6rem', borderRadius: '4px', fontWeight: 600, color: '#334155' }}>
                  Last updated: December 2026
                </span>
              </div>
              <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '1.25rem' }}>
                {hui.overviewH2}
              </h2>
              <p id="aeo-direct-answer" style={{ color: 'var(--color-gray-dark)', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '0.9rem' }}>
                {hoodSynthesis.aioCitableBlock}
              </p>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '1rem', lineHeight: 1.7, marginBottom: '1.25rem' }}>
                {hood.intro}
              </p>
              <div style={{ padding: '1.1rem 1.25rem', background: 'var(--color-gray-light)', borderRadius: '8px', borderLeft: '4px solid var(--color-red)' }}>
                <strong style={{ color: 'var(--color-dark)', display: 'block', marginBottom: '0.5rem', fontSize: '0.92rem' }}>
                  {hood.name} Upward Links ({hood.city}, {hood.county} County):
                </strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem 1rem', fontSize: '0.9rem' }}>
                  <Link href="/" style={{ color: 'var(--color-dark)', fontWeight: 700, textDecoration: 'underline' }}>Atlanta Home Inspections</Link>
                  <Link href={`/services/buyer-inspection/${citySlug}`} style={{ color: 'var(--color-red)', fontWeight: 700, textDecoration: 'underline' }}>{hood.city} Buyer Inspection ($345+)</Link>
                  <Link href={`/service-areas/${citySlug}`} style={{ color: 'var(--color-dark)', fontWeight: 600, textDecoration: 'underline' }}>{hood.city} Risk Guide</Link>
                  <Link href={`/service-areas/counties/${countySlug}`} style={{ color: 'var(--color-red)', fontWeight: 600, textDecoration: 'underline' }}>{hood.county} County Hub</Link>
                  <Link href="/services/buyer-inspection" style={{ color: 'var(--color-dark)', fontWeight: 600, textDecoration: 'underline' }}>Main Buyer Service Hub</Link>
                </div>
              </div>
            </div>

            {cityProfile ? (
              <div style={{ background: 'var(--color-dark)', color: 'var(--color-white)', padding: '1.75rem', borderRadius: '12px' }}>
                <span style={{ color: 'var(--color-gold)', fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.4rem' }}>
                  2024 Census Benchmark — {hood.name} ({hood.city})
                </span>
                <h3 style={{ color: '#FFFFFF', fontSize: '1.22rem', marginBottom: '0.85rem', fontWeight: 700 }}>
                  {hood.name} ({hood.era}) vs. {hood.city} Market
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '0.65rem', marginBottom: '0.85rem', fontSize: '0.85rem' }}>
                  <div style={{ background: 'rgba(255,255,255,0.06)', padding: '0.6rem 0.8rem', borderRadius: '8px' }}>
                    <span style={{ color: '#94A3B8', display: 'block', fontSize: '0.73rem' }}>{hood.city} Med. Build Year</span>
                    <strong style={{ color: '#FFFFFF', fontSize: '0.98rem' }}>{cityProfile.medianYearBuilt}</strong>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.06)', padding: '0.6rem 0.8rem', borderRadius: '8px' }}>
                    <span style={{ color: '#94A3B8', display: 'block', fontSize: '0.73rem' }}>{hood.city} Med. Home Value</span>
                    <strong style={{ color: 'var(--color-gold)', fontSize: '0.98rem' }}>{fmtMoney(cityProfile.medianHomeValue)}</strong>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.06)', padding: '0.6rem 0.8rem', borderRadius: '8px' }}>
                    <span style={{ color: '#94A3B8', display: 'block', fontSize: '0.73rem' }}>Detached / Attached</span>
                    <strong style={{ color: '#FFFFFF', fontSize: '0.92rem' }}>{fmtPct(cityProfile.pctSingleFamilyDetached)} / {fmtPct(cityProfile.pctAttachedOrMultiUnit)}</strong>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.06)', padding: '0.6rem 0.8rem', borderRadius: '8px' }}>
                    <span style={{ color: '#94A3B8', display: 'block', fontSize: '0.73rem' }}>Radon Zone</span>
                    <strong style={{ color: '#FFFFFF', fontSize: '0.88rem' }}>{cityProfile.radonZoneLabel}</strong>
                  </div>
                </div>
                <p style={{ color: '#CBD5E1', fontSize: '0.86rem', lineHeight: 1.55, margin: 0 }}>
                  {hood.name}&rsquo;s {hood.era} {hood.type.toLowerCase()} homes sit inside {hood.city}&rsquo;s {fmtNum(cityProfile.housingUnits)}-unit market ({fmtPct(cityProfile.pctBuiltBefore1980)} pre-1980; 2024 ACS).
                </p>
              </div>
            ) : (
              <div style={{ background: 'var(--color-dark)', color: 'var(--color-white)', padding: '1.75rem', borderRadius: '12px' }}>
                <h3 style={{ color: 'var(--color-gold)', fontSize: '1.25rem', marginBottom: '0.75rem', fontWeight: 700 }}>
                  {hood.name} Two-Inspector Scope
                </h3>
                <p style={{ color: '#CBD5E1', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>
                  Two certified inspectors led by CMI Christopher Boykin, infrared thermal scans, 4K aerial roof views, and $35,000 combined protection ($0 deductible).
                </p>
              </div>
            )}
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', background: '#0F172A', color: '#FFFFFF', borderRadius: '10px', padding: '1.25rem 1.5rem', border: '1px solid rgba(212, 175, 55, 0.35)' }}>
            <div style={{ fontSize: '0.94rem', color: '#E2E8F0' }}>
              <strong style={{ color: 'var(--color-gold)' }}>4.8★ (53 Reviews)</strong> &bull; {hood.name} Repair Credit Tools:
            </div>
            <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
              <Link href="/repair-credit-calculator" className="btn btn-gold" style={{ padding: '0.55rem 0.95rem', fontSize: '0.86rem' }}>Repair Credit Calculator</Link>
              <Link href="/home-system-lifespan-calculator" className="btn btn-outline-light" style={{ padding: '0.55rem 0.95rem', fontSize: '0.86rem' }}>Lifespan Calculator</Link>
              <Link href="/homebuyer-red-flags" className="btn btn-outline-light" style={{ padding: '0.55rem 0.95rem', fontSize: '0.86rem' }}>Red-Flag Guide</Link>
            </div>
          </div>

          <NeighborhoodBuyerBriefShare
            hoodName={hood.name}
            city={hood.city}
            county={hood.county}
            era={hood.era}
            slug={hood.slug}
            topDefects={(hood.keyDefects || []).slice(0, 3).map((d) => d.title)}
          />

          <div style={{ marginTop: '2rem', background: '#f8fafc', border: '1px solid #cbd5e1', borderLeft: '4px solid var(--color-red)', borderRadius: '10px', padding: '1.5rem 1.75rem' }}>
            <h2 style={{ fontSize: '1.35rem', color: '#0f172a', margin: '0 0 0.75rem' }}>{hoodSynthesis.localFieldBrief.heading}</h2>
            {hoodSynthesis.localFieldBrief.paragraphs.map((para, idx) => (
              <p key={idx} style={{ fontSize: '0.96rem', lineHeight: 1.65, color: '#334155', margin: idx === hoodSynthesis.localFieldBrief.paragraphs.length - 1 ? '0 0 1rem' : '0 0 0.8rem' }}>{para}</p>
            ))}
            <div className="grid grid-3" style={{ gap: '0.9rem', marginBottom: '1.25rem' }}>
              {hoodSynthesis.localFieldBrief.tradeCards.map((tc) => (
                <div key={tc.tradeId} style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderTop: '3px solid var(--color-red)', borderRadius: '8px', padding: '1rem' }}>
                  <strong style={{ display: 'block', fontSize: '0.93rem', color: '#0f172a', marginBottom: '0.25rem' }}>{tc.label}</strong>
                  <div style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--color-red)', marginBottom: '0.3rem' }}>{tc.rangeText}</div>
                  <p style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.5, color: '#475569' }}>{tc.localNote}</p>
                </div>
              ))}
            </div>
            <h3 style={{ fontSize: '1.15rem', color: '#0f172a', margin: '0 0 0.5rem' }}>{hoodSynthesis.peerComparisonBrief.heading}</h3>
            <p style={{ fontSize: '0.93rem', lineHeight: 1.6, color: '#334155', margin: '0 0 0.75rem' }}>{hoodSynthesis.peerComparisonBrief.concessionLine}</p>
            <ul style={{ margin: '0 0 0.75rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.35rem', fontSize: '0.89rem', lineHeight: 1.55, color: '#334155' }}>
              {hoodSynthesis.peerComparisonBrief.defectWalkLines.map((line, idx) => <li key={idx}>{line}</li>)}
            </ul>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '0.3rem', fontSize: '0.87rem', lineHeight: 1.5, color: '#475569' }}>
              {hoodSynthesis.peerComparisonBrief.peerLines.map((line, idx) => <li key={idx}>{line}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* Local Dispatch Field Telemetry */}
      <LocalDispatchTelemetryCard cityName={hood.city} citySlug={citySlug} countyName={hood.county} />

      {/* Hyper-Local Defect Risk Matrix */}
      <section className="section bg-light">
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '3rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>Local Defect Checklist</span>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800 }}>
              {hui.defectsHeading}
            </h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '650px', margin: '0.5rem auto 0', fontSize: '1rem' }}>
              {hui.defectsSub}
            </p>
          </div>

          <div className="grid grid-2" style={{ gap: '1.75rem' }}>
            {hood.keyDefects.map((defect, idx) => (
              <div
                key={idx}
                className="card card-premium"
                style={{ padding: '2rem', background: 'var(--color-white)', borderRadius: '10px', borderTop: '4px solid var(--color-red)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <span style={{ background: 'var(--color-red)', color: 'var(--color-white)', width: '28px', height: '28px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700 }}>
                    {idx + 1}
                  </span>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>
                    {defect.title}
                  </h3>
                </div>
                <p style={{ color: 'var(--color-gray-dark)', fontSize: '0.98rem', lineHeight: 1.6, margin: 0 }}>
                  {defect.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recommended Ancillary Services for this Neighborhood */}
      <section className="section bg-white">
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '2.5rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>Recommended Add-On Checks</span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800 }}>
              {hui.addonsHeading}
            </h2>
          </div>

          <div className="grid grid-3" style={{ gap: '1.5rem' }}>
            {hood.recommendedServices.map((srv, idx) => {
              const titles = {
                'sewer-scope-inspection': 'Sewer Scope HD Camera',
                'radon-testing': '48-Hour Continuous Radon Test',
                'termite-inspection': 'Official GA WDO Termite Letter',
                'pool-inspection': 'Pool & Spa Inspection',
                'new-construction-inspection': 'New Construction Inspection (From $345)',
                '11-month-warranty-inspection': '11-Month Builder Warranty (From $345)',
                'pre-drywall-inspection': 'Pre-Drywall Framing Inspection (From $275)',
                'pre-listing-inspection': 'Pre-Listing Seller Inspection (From $345)',
                'mold-testing': 'Certified Mold & Air Quality Lab Testing'
              };
              const descriptions = {
                'sewer-scope-inspection': '200ft HD camera run through the main sewer pipe to check for tree roots, shifted joints, or cracked clay lines. Call (678) 480-2110 for Quote.',
                'radon-testing': 'Continuous digital monitors tracking radon gas levels inside basements and living areas for 48 hours. Call (678) 480-2110 for Quote.',
                'termite-inspection': 'Full check for termites, old treatment signs, and wet wood framing with an official state clearance letter. Call (678) 480-2110 for Quote.',
                'pool-inspection': 'Safety and equipment check covering pool pumps, heaters, filters, barriers, and grounding safety. Call (678) 480-2110 for Quote.',
                'new-construction-inspection': 'Independent final walk-through catching framing, HVAC, and exterior items before you close with the builder.',
                '11-month-warranty-inspection': 'Two-inspector full check before your 1-year builder warranty expires so the builder pays for needed repairs.',
                'pre-drywall-inspection': 'Framing, rough wiring, and rough plumbing check before insulation and drywall cover everything up.',
                'pre-listing-inspection': 'Pre-listing home check for sellers so you can fix surprise repair items before putting the home on the market.',
                'mold-testing': 'Air sample and swab testing checked by an accredited lab. Call (678) 480-2110 for Quote.'
              };

              return (
                <Link key={idx} href={`/services/${srv}/${citySlug}`} className="card" style={{ padding: '1.25rem', background: 'var(--color-gray-light)', borderRadius: '8px', display: 'flex', flexDirection: 'column', textDecoration: 'none', color: 'inherit', borderTop: '3px solid var(--color-red)' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--color-dark)' }}>
                    {titles[srv] || srv.replace(/-/g, ' ')}
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: '#475569', lineHeight: 1.5, margin: '0 0 0.5rem' }}>
                    {hui.svcBlurbs[srv] || descriptions[srv] || ''}
                  </p>
                  <span style={{ color: 'var(--color-red)', fontWeight: 600, fontSize: '0.86rem' }}>
                    {hood.name} &amp; {hood.city} Scope &rarr;
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Real Field Photos & Sample Reports Strip */}
      <FieldVisualProofStrip
        locationLabel={`${hood.name} (${hood.city}, GA)`}
        countyName={hood.county}
        canonicalUrl={canonicalUrl}
      />

      {/* Local FAQ Section */}
      <section className="section bg-light" aria-label={`${hood.name} frequently asked questions`}>
        <div className="container" style={{ maxWidth: '850px' }}>
          <div className="section-title text-center" style={{ marginBottom: '2.5rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>Local Questions</span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800 }}>
              {hui.faqHeading}
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {hood.faqs.map((faq, idx) => (
              <details
                key={idx}
                style={{
                  background: 'var(--color-white)',
                  padding: '1.25rem 1.5rem',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.03)'
                }}
              >
                <summary style={{ fontWeight: 700, fontSize: '1.05rem', cursor: 'pointer', color: 'var(--color-dark)' }}>
                  {faq.question}
                </summary>
                <p style={{ marginTop: '0.75rem', color: 'var(--color-gray-dark)', fontSize: '0.98rem', lineHeight: 1.65, margin: '0.75rem 0 0' }}>
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Adjacent Metro Atlanta Neighborhood Clusters (Deterministic) */}
      <section className="section bg-white">
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '2.25rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>Concentric Ring Exploration</span>
            <h2 style={{ fontSize: '2.1rem', fontWeight: 800 }}>
              {hui.adjacentHeading}
            </h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '680px', margin: '0.5rem auto 0', fontSize: '1rem' }}>
              Compare construction eras, radon zones, and structural risks across neighboring {hood.county} County and Metro Atlanta communities.
            </p>
          </div>

          <div className="grid grid-3" style={{ gap: '1.25rem' }}>
            {adjacentNeighborhoods.map((adj) => (
              <Link
                key={adj.slug}
                href={`/neighborhoods/${adj.slug}`}
                className="card"
                style={{ padding: '1.5rem', background: 'var(--color-gray-light)', borderRadius: '10px', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', borderTop: '3px solid var(--color-gold)' }}
              >
                <div>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--color-red)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {adj.city}, GA &bull; {adj.county} County
                  </span>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-dark)', margin: '0.4rem 0 0.5rem' }}>
                    {adj.name}
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-dark)', margin: 0, lineHeight: 1.55 }}>
                    {adj.tagline}
                  </p>
                </div>
                <span style={{ marginTop: '1rem', fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-red)' }}>
                  Explore Cluster Guide →
                </span>
              </Link>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/neighborhoods" className="btn btn-outline" style={{ borderColor: 'var(--color-dark)', color: 'var(--color-dark)' }}>
              View All {neighborhoods.length} Neighborhood Clusters
            </Link>
            <Link href="/" className="btn btn-outline" style={{ borderColor: 'var(--color-red)', color: 'var(--color-red)' }}>
              Atlanta Home Inspections — Foresight Home Inspections
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom Conversion CTA */}
      <section className="section bg-dark text-white text-center" style={{ padding: '4.5rem 0' }}>
        <div className="container" style={{ maxWidth: '750px' }}>
          <h2 style={{ color: '#FFFFFF', fontSize: '2.4rem', fontWeight: 800, marginBottom: '1rem', textShadow: '0 2px 14px rgba(0,0,0,0.5)' }}>
            {hui.ctaHeading}
          </h2>
          <p style={{ color: '#F1F5F9', fontSize: '1.15rem', lineHeight: 1.6, marginBottom: '2rem', textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            {hui.ctaBody}
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              href="/quote"
              className="btn btn-primary"
              style={{ padding: '0.9rem 2.25rem', fontSize: '1.1rem', fontWeight: 700 }}
            >
              Get Your Quote & Book
            </Link>
            <a
              href="tel:678-480-2110"
              data-call-source={`neighborhood_footer_${hood.slug}`}
              className="btn btn-outline"
              style={{ padding: '0.9rem 2.25rem', fontSize: '1.1rem', borderColor: 'var(--color-white)', color: 'var(--color-white)', minHeight: '44px' }}
            >
              Call (678) 480-2110
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
