import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import { shouldIndexNeighborhood } from '../../lib/pseoIndexPolicy';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const metadata = {
  title: { absolute: 'Metro Atlanta Neighborhood Inspections | Foresight' },
  description: 'Home inspection guides for Metro Atlanta historic districts, luxury enclaves, and master-planned neighborhoods by Certified Master Inspectors.',
  keywords: [
    'Atlanta neighborhood home inspection',
    'historic district home inspection Atlanta',
    'Buckhead home inspector',
    'Inman Park home inspection',
    'Grant Park home inspection',
    'Virginia Highland home inspector',
    'Windward Alpharetta home inspection',
    'Sugarloaf Duluth home inspector'
  ],
  alternates: { canonical: `${SITE_URL}/neighborhoods` },
  openGraph: {
    title: 'Metro Atlanta Neighborhood Inspections | Foresight',
    description: 'Diagnostic inspections tailored to the specific construction eras and defect risks of Metro Atlanta\'s distinct communities.',
    url: `${SITE_URL}/neighborhoods`,
    type: 'website',
    images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'Metro Atlanta Neighborhood Home Inspections' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Metro Atlanta Neighborhood Inspections | Foresight',
    description: 'Home inspection guides for Metro Atlanta historic districts, luxury enclaves, and master-planned neighborhoods by Certified Master Inspectors.',
    images: [`${SITE_URL}/opengraph-image`],
  },
};

function loadNeighborhoods() {
  const filePath = path.join(process.cwd(), 'data', 'neighborhoods-pseo.json');
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

export default function NeighborhoodsIndexPage() {
  const neighborhoods = loadNeighborhoods();

  const webPageJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE_URL}/neighborhoods#webpage`,
    url: `${SITE_URL}/neighborhoods`,
    name: 'Metro Atlanta Neighborhood & Subdivision Home Inspection Guides',
    description: 'Hyper-local home inspection guides covering historic Intown Atlanta, East DeKalb Ring-1 corridors, and North & South Metro communities.',
    dateModified: '2026-12-21',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['#aeo-direct-answer', 'h1'],
    },
  };

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Metro Atlanta Neighborhood Home Inspection Guides',
    itemListElement: neighborhoods.filter((n) => shouldIndexNeighborhood(n.slug)).map((n, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `${n.name}, ${n.city} GA Home Inspection`,
      url: `${SITE_URL}/neighborhoods/${n.slug}`,
    })),
  };

  return (
    <>
      <script
        id="neighborhoods-webpage-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        id="neighborhoods-itemlist-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd).replace(/</g, '\\u003c') }}
      />

      {/* Breadcrumb Navigation Bar */}
      <nav aria-label="Breadcrumb" className="bg-light" style={{ padding: '0.75rem 0', borderBottom: '1px solid #eaeaea' }}>
        <div className="container">
          <ol style={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', margin: 0, padding: 0, fontSize: '0.875rem' }}>
            <li><Link href="/" style={{ color: 'var(--color-gray-dark)' }}>Home</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li style={{ color: 'var(--color-red)', fontWeight: 600 }}>Neighborhoods</li>
          </ol>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="section bg-dark text-white text-center" style={{ padding: '5rem 0 4rem', position: 'relative', overflow: 'hidden' }}>
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <span className="badge" style={{ marginBottom: '1.25rem', background: 'rgba(212,175,55,0.15)', color: 'var(--color-gold)', border: '1px solid rgba(212,175,55,0.45)', fontSize: '0.9rem', backdropFilter: 'blur(8px)' }}>
            Hyper-Local Neighborhood Expertise
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(2.2rem, 4vw, 3.5rem)', fontWeight: 800, marginBottom: '1.5rem', lineHeight: 1.15, textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>
            Atlanta Neighborhood &amp; Subdivision Hubs
          </h1>
          <p style={{ color: '#F1F5F9', maxWidth: '780px', margin: '0 auto 2rem', fontSize: '1.2rem', lineHeight: 1.6, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            Each Atlanta neighborhood has its own home age, soil conditions, and common repair issues. Read our local buyer guides for historic districts and planned subdivisions.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/service-areas" className="btn btn-outline" style={{ borderColor: 'var(--color-gold)', color: 'var(--color-gold)', minHeight: '44px' }}>
              View All 87 Service Cities
            </Link>
            <Link href="/quote" className="btn btn-primary" style={{ minHeight: '44px' }}>
              Calculate Instant Fee
            </Link>
            <a href="tel:678-480-2110" data-call-source="neighborhoods_index_hero" className="btn btn-outline" style={{ borderColor: '#FFFFFF', color: '#FFFFFF', minHeight: '44px' }}>
              Call (678) 480-2110
            </a>
          </div>
        </div>
      </section>

      {/* AEO Direct Answer & Upward Metro Equity Navigation */}
      <section className="section bg-white" style={{ padding: '2.75rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container" style={{ maxWidth: '1000px' }}>
          <div style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderLeft: '4px solid var(--color-red)', borderRadius: '10px', padding: '1.75rem 2rem' }}>
            <span className="badge" style={{ marginBottom: '0.65rem' }}>Direct Neighborhood Overview</span>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--color-dark)', marginBottom: '0.65rem' }}>
              Which Metro Atlanta neighborhoods does Foresight Home Inspections evaluate and what does an inspection cost?
            </h2>
            <p id="aeo-direct-answer" style={{ color: 'var(--color-gray-dark)', fontSize: '1rem', lineHeight: 1.65, marginBottom: '1.25rem' }}>
              Foresight Home Inspections (CMI #MICB-1082) covers {neighborhoods.length} Metro Atlanta neighborhoods starting From $345 ($295 for condos), with two certified inspectors, free thermal camera scans, aerial roof checks, and $35,000 in warranty protection.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}>
              <Link href="/" className="btn btn-outline" style={{ padding: '0.55rem 1.1rem', fontSize: '0.88rem', borderColor: 'var(--color-dark)', color: 'var(--color-dark)' }}>
                Atlanta Home Inspections — Foresight Home Inspections →
              </Link>
              <Link href="/services/buyer-inspection" className="btn btn-primary" style={{ padding: '0.55rem 1.1rem', fontSize: '0.88rem' }}>
                Buyer Home Inspections (From $345) →
              </Link>
              <Link href="/service-areas" className="btn btn-outline" style={{ padding: '0.55rem 1.1rem', fontSize: '0.88rem', borderColor: 'var(--color-red)', color: 'var(--color-red)' }}>
                All 87 Metro Atlanta City Guides →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Grid of Neighborhoods */}
      <section className="section bg-light" style={{ padding: '4rem 0' }}>
        <div className="container">
          <div className="grid grid-2" style={{ gap: '2rem' }}>
            {neighborhoods.map((hood) => {
              const isIndexed = shouldIndexNeighborhood(hood.slug);
              return (
              <div
                key={hood.slug}
                className="card card-premium"
                style={{
                  background: isIndexed ? 'var(--color-white)' : '#F8FAFC',
                  padding: '2.25rem',
                  borderRadius: '12px',
                  borderTop: isIndexed ? '4px solid var(--color-red)' : '4px solid #CBD5E1',
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span className="badge" style={{ fontSize: '0.8rem', background: 'rgba(211,47,47,0.1)', color: 'var(--color-red)' }}>
                    {hood.type}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-gray-mid)', fontWeight: 600 }}>
                    {hood.city}, GA ({hood.county} Co.)
                  </span>
                </div>

                <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.75rem' }}>
                  {isIndexed ? (
                    <Link href={`/neighborhoods/${hood.slug}`} style={{ color: 'var(--color-dark)', textDecoration: 'none' }}>
                      {hood.name}
                    </Link>
                  ) : (
                    <span style={{ color: '#334155' }}>{hood.name}</span>
                  )}
                </h2>

                <p style={{ color: 'var(--color-gray-dark)', fontSize: '0.98rem', lineHeight: 1.6, flexGrow: 1, marginBottom: '1.25rem' }}>
                  {hood.intro}
                </p>

                <div style={{ padding: '0.85rem', background: 'var(--color-gray-light)', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.88rem' }}>
                  <strong style={{ color: 'var(--color-dark)' }}>Top Things We Check Here:</strong>
                  <ul style={{ margin: '0.4rem 0 0', paddingLeft: '1.2rem', color: 'var(--color-gray-dark)' }}>
                    {hood.keyDefects.slice(0, 2).map((kd, i) => (
                      <li key={i}>{kd.title}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-gold)', fontWeight: 700 }}>
                    Era: {hood.era}
                  </span>
                  {isIndexed ? (
                    <Link
                      href={`/neighborhoods/${hood.slug}`}
                      className="btn btn-primary"
                      style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem', fontWeight: 700 }}
                    >
                      View Due Diligence Guide →
                    </Link>
                  ) : (
                    <span style={{ fontSize: '0.82rem', color: '#475569', background: '#E2E8F0', padding: '0.35rem 0.75rem', borderRadius: '999px', fontWeight: 600 }}>
                      Served Area &bull; Covered Daily
                    </span>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Conversion Card */}
      <section className="section bg-white text-center" style={{ padding: '4rem 0' }}>
        <div className="container" style={{ maxWidth: '700px' }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '1rem' }}>
            Need an Inspection in Another Neighborhood?
          </h2>
          <p style={{ color: 'var(--color-gray-dark)', fontSize: '1.1rem', lineHeight: 1.6, marginBottom: '2rem' }}>
            Foresight covers all 87 cities and hundreds of neighborhoods across Metro Atlanta with two certified inspectors and same-day digital reports.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/service-areas" className="btn btn-primary">
              Browse All 87 Service Areas
            </Link>
            <Link href="/quote" className="btn btn-outline" style={{ borderColor: 'var(--color-dark)', color: 'var(--color-dark)' }}>
              Calculate Inspection Fee
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
