import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import CitySearch from '../components/CitySearch';
import { shouldIndexCityGuide } from '../../lib/pseoIndexPolicy';

export const metadata = {
  title: { absolute: 'Home Inspection Service Areas Atlanta | 87 Cities' },
  description: '4.8★ home inspections across 87 Metro Atlanta municipalities. 2-inspector team led by a CMI from $345. Free thermal & 4K aerial scans. Pick your city.',
  openGraph: {
    title: 'Home Inspection Service Areas Atlanta | 87 Cities',
    description: '4.8★ home inspections across 87 Metro Atlanta cities with two certified inspectors on every job led by a Certified Master Inspector®.',
    url: 'https://www.fhinspectionsatl.com/service-areas',
    type: 'website',
    images: [{ url: 'https://www.fhinspectionsatl.com/opengraph-image', width: 1200, height: 630, alt: 'Metro Atlanta Home Inspection Service Areas' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Home Inspection Service Areas Atlanta | 87 Cities',
    description: '4.8★ home inspections across 87 Metro Atlanta municipalities. 2-inspector team led by a CMI from $345. Free thermal & 4K aerial scans. Pick your city.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
  alternates: {
    canonical: 'https://www.fhinspectionsatl.com/service-areas',
  },
};

export default function ServiceAreasDirectory() {
  const filePath = path.join(process.cwd(), 'data', 'cities.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  const cities = JSON.parse(fileContents);

  // Group cities by County
  const citiesByCounty = cities.reduce((acc, city) => {
    const county = city.County || 'Other';
    if (!acc[county]) acc[county] = [];
    acc[county].push(city);
    return acc;
  }, {});

  const sortedCounties = Object.keys(citiesByCounty).sort();

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Foresight Home Inspections Service Areas",
    "description": "All cities served by Foresight Home Inspections across Metro Atlanta, Georgia.",
    "numberOfItems": cities.length,
    "itemListElement": cities.map((city, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "name": `Home Inspections in ${city['City Name']}, GA`,
      "url": `https://www.fhinspectionsatl.com/service-areas/${city['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
    }))
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />

      <section className="section bg-dark text-white text-center" style={{ padding: '6rem 0' }}>
        <div className="container">
          <h1 style={{ color: '#FFFFFF', textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>Areas We Serve</h1>
          <p style={{ color: '#F1F5F9', maxWidth: '600px', margin: '0 auto 2rem', fontSize: '1.15rem', lineHeight: 1.7, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            Two certified inspectors on every Georgia home inspection, led by a Certified Master Inspector. Pick your city or ZIP code below to see local pricing and risks.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/quote" className="btn btn-primary" style={{ padding: '0.875rem 2rem', minHeight: '44px' }}>
              Instant Quote &amp; Book Online
            </Link>
            <a href="tel:678-480-2110" data-call-source="service_areas_hero" className="btn btn-outline" style={{ padding: '0.875rem 2rem', borderColor: 'var(--color-gold)', color: 'var(--color-gold)', fontWeight: 700, minHeight: '44px' }}>
              Call (678) 480-2110
            </a>
          </div>
        </div>
      </section>

      {/* Interactive Instant City/ZIP Search */}
      <section className="section bg-white" style={{ padding: '3rem 0' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '2rem' }}>
            <h2>Instant Service Area Finder</h2>
            <p style={{ color: 'var(--color-gray-dark)' }}>Type your city, county, or ZIP code below to find your dedicated local inspection page.</p>
          </div>
          <CitySearch cities={cities} />
        </div>
      </section>

      {/* ── SPECIALIZED SUB-NICHE INSPECTION HUBS ──────────────────── */}
      <section className="section bg-white" style={{ padding: '0 0 3rem 0', borderBottom: '1px solid var(--color-gray-mid)' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '2rem' }}>
            <span className="badge" style={{ marginBottom: '0.5rem' }}>Sub-Niche Specialization</span>
            <h2>Specialized Inspection Services Across Metro Atlanta</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '0 auto' }}>
              We provide dedicated, certified inspection teams for every major property evaluation category.
            </p>
          </div>

          <div className="grid grid-3" style={{ gap: '1.5rem' }}>
            <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--color-red)' }}>
              <div className="font-mono text-xs font-bold text-primary mb-2">[RADON]</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Radon Gas Testing</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-dark)', marginBottom: '1rem' }}>
                48-hour continuous electronic radon monitoring for granite-zone foundations.
              </p>
              <Link href="/services/radon-testing" style={{ color: 'var(--color-red)', fontWeight: 600, fontSize: '0.875rem' }}>
                View Metro Atlanta Radon Testing &rarr;
              </Link>
            </div>

            <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--color-gold)' }}>
              <div className="font-mono text-xs font-bold text-primary mb-2">[TERMITE]</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Termite & WDO Clearances</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-dark)', marginBottom: '1rem' }}>
                Official Georgia Wood Infestation Reports for loan closing and pest defense.
              </p>
              <Link href="/services/termite-inspection" style={{ color: 'var(--color-red)', fontWeight: 600, fontSize: '0.875rem' }}>
                View Georgia Termite Clearances &rarr;
              </Link>
            </div>

            <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--color-dark)' }}>
              <div className="font-mono text-xs font-bold text-primary mb-2">[SEWER]</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>HD Sewer Scope Cameras</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-dark)', marginBottom: '1rem' }}>
                Fiber-optic underground lateral pipe evaluations to locate roots and collapses.
              </p>
              <Link href="/services/sewer-scope-inspection" style={{ color: 'var(--color-red)', fontWeight: 600, fontSize: '0.875rem' }}>
                View Metro Atlanta Sewer Scopes &rarr;
              </Link>
            </div>

            <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--color-red)' }}>
              <div className="font-mono text-xs font-bold text-primary mb-2">[NEW BUILD]</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>New Construction Inspections</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-dark)', marginBottom: '1rem' }}>
                Independent builder punch-list inspections for pre-drywall and final phase.
              </p>
              <Link href="/services/new-construction-inspection" style={{ color: 'var(--color-red)', fontWeight: 600, fontSize: '0.875rem' }}>
                View New Construction Inspections &rarr;
              </Link>
            </div>

            <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--color-gold)' }}>
              <div className="font-mono text-xs font-bold text-primary mb-2">[POOL/SPA]</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Pool & Spa Inspections</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-dark)', marginBottom: '1rem' }}>
                Complete shell, pump, heater, hydraulic, and electrical bonding evaluations.
              </p>
              <Link href="/services/pool-inspection" style={{ color: 'var(--color-red)', fontWeight: 600, fontSize: '0.875rem' }}>
                View Pool &amp; Spa Inspections &rarr;
              </Link>
            </div>

            <div className="card" style={{ padding: '1.5rem', borderLeft: '4px solid var(--color-dark)' }}>
              <div className="font-mono text-xs font-bold text-primary mb-2">[PRE-LIST]</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>Pre-Listing Seller Inspections</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-gray-dark)', marginBottom: '1rem' }}>
                Identify defects before hitting MLS to protect asking price and speed closing.
              </p>
              <Link href="/services/pre-listing-inspection" style={{ color: 'var(--color-red)', fontWeight: 600, fontSize: '0.875rem' }}>
                View Pre-Listing Seller Inspections &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-gray-light">
        <div className="container">
          <div style={{ columnCount: 1, columnGap: '2rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
              {sortedCounties.map(county => {
                const countySlug = `${county.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-county`;
                return (
                  <div key={county} className="card" style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', padding: '1.75rem', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid var(--color-red)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1.3rem', color: '#0f172a' }}>
                        {county} County
                      </h3>
                      <Link href={`/service-areas/counties/${countySlug}`} style={{ color: 'var(--color-red)', fontSize: '0.85rem', fontWeight: 700, textDecoration: 'none' }}>
                        County Hub &rarr;
                      </Link>
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {citiesByCounty[county].sort((a, b) => a['City Name'].localeCompare(b['City Name'])).map(city => {
                        const slug = city['City Name'].toLowerCase().replace(/[^a-z0-9]+/g, '-');
                        return (
                          <li key={slug}>
                            {shouldIndexCityGuide(slug) ? (
                              <Link href={`/service-areas/${slug}`} style={{ color: '#334155', textDecoration: 'none', fontSize: '0.95rem', fontWeight: 600 }}>
                                {city['City Name']} Home Inspections
                              </Link>
                            ) : (
                              <span style={{ display: 'inline-block', color: '#475569', fontSize: '0.9rem', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '999px', padding: '0.15rem 0.65rem' }}>
                                {city['City Name']}, GA
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
