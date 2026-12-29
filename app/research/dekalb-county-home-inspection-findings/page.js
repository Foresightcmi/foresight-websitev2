import Link from 'next/link';
import study from '../../../data/field-findings-2026.json';
import {
  TriLogoBar,
  HorizontalBarList,
  AuthorCredentialBox,
  ResearchSeriesNav,
  ResearchCtaBand,
} from '../_components/ResearchChrome';

const SITE_URL = 'https://www.fhinspectionsatl.com';
const PAGE_URL = `${SITE_URL}/research/dekalb-county-home-inspection-findings`;

export const metadata = {
  title: { absolute: 'DeKalb County Home Inspection Findings (n=113)' },
  description:
    'What 113 DeKalb County home inspections found, plus the unincorporated DeKalb Low-Flow certificate rules for buyers.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'DeKalb County Home Inspection Findings (n=113)',
    description:
      'What 113 DeKalb County inspections found: median 15 summary items per home, top systems flagged, and Low-Flow Plumbing Certificate steps.',
    url: PAGE_URL,
    type: 'article',
    images: [`${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`],
  },
};

export default function DeKalbFindingsPage() {
  const dekalb = study.byCounty.find((c) => c.county === 'DeKalb');
  const fulton = study.byCounty.find((c) => c.county === 'Fulton');
  const gwinnett = study.byCounty.find((c) => c.county === 'Gwinnett');
  const cobb = study.byCounty.find((c) => c.county === 'Cobb');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'DeKalb County Home Inspection Findings (2022–2026, n=113)',
    description: metadata.description,
    datePublished: '2026-12-23',
    dateModified: study.generatedOn,
    mainEntityOfPage: PAGE_URL,
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#aeo-direct-answer'] },
    author: {
      '@type': 'Person',
      name: 'Christopher Boykin',
      jobTitle: 'Certified Master Inspector',
      url: `${SITE_URL}/about/christopher-boykin`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Foresight Home Inspections, LLC',
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/images/Logopng.png` },
    },
    about: { '@type': 'AdministrativeArea', name: 'DeKalb County, Georgia' },
  };

  return (
    <main style={{ background: '#FFFFFF', color: '#0F172A', overflowX: 'clip' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <section style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)', color: '#FFFFFF', padding: '3.5rem 0 3rem' }}>
        <div className="container" style={{ maxWidth: '980px' }}>
          <TriLogoBar subtitle="DeKalb County Field Research | Lithonia to Decatur" />
          <ResearchSeriesNav active="dekalb" />
          <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(1.9rem, 4vw, 2.75rem)', lineHeight: 1.18, margin: '0 0 1rem', fontWeight: 800 }}>
            DeKalb County Home Inspection Findings (n={dekalb.n})
          </h1>
          <h2 style={{ color: '#FFFFFF', fontSize: '1.3rem', fontWeight: 800, lineHeight: 1.3, margin: '0 0 0.6rem' }}>What do DeKalb County home inspections usually find?</h2>
          <p id="aeo-direct-answer" style={{ color: '#F1F5F9', fontSize: '1.1rem', lineHeight: 1.65, margin: '0 0 1.4rem' }}>
            Across 113 completed DeKalb County home inspections, the median home had 15 flagged summary items and the average was 14.7, compared with a Metro Atlanta median of 13. Interiors, doors and windows and plumbing each appeared in 96.5% of homes, electrical in 90.3%, exterior and drainage in 85.8%, and heating and cooling in 82.3%. Fulton averaged 12.9 items, Gwinnett 14.3, and Cobb 11.9, while Rockdale and Clayton, two smaller samples, ran higher at 15.6 and 15.1. DeKalb is the largest county in our 567-home study, though it is still one firm&apos;s sample and not a random survey. If you are closing on a home in unincorporated DeKalb, the county also asks for a signed Low-Flow Plumbing Fixture Certificate before water service transfers. We check fixture flow rates and sign it for $75 with a home inspection or $125 on its own.
          </p>
          <a href="/guides/dekalb-county-homebuyer-low-flow-guide-2026.pdf" target="_blank" rel="noopener noreferrer" className="btn btn-gold" style={{ padding: '0.75rem 1.25rem', fontWeight: 800 }}>
            Download DeKalb Buyer &amp; Low-Flow PDF Guide
          </a>
        </div>
      </section>

      <div className="container" style={{ maxWidth: '980px', padding: '2.75rem 1.25rem 4rem' }}>
        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: '0.6rem' }}>
            Top 5 Systems Flagged in DeKalb County Homes
          </h2>
          <p style={{ color: '#334155', lineHeight: 1.65, marginBottom: '1.15rem' }}>
            Across Lithonia, Stone Mountain, Decatur, Tucker, Brookhaven, and Chamblee, older bungalows and mid-century ranches show heavy plumbing, electrical, and exterior maintenance needs.
          </p>
          <HorizontalBarList
            items={dekalb.top5Categories.map((c) => ({
              label: c.category,
              value: c.pctHomesFlagged,
              note: `${c.homesFlagged} of ${dekalb.n} homes`,
            }))}
          />
        </section>

        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: '0.6rem' }}>
            How DeKalb Compares to Neighboring Metro Counties
          </h2>
          <HorizontalBarList
            barColor="#1D4ED8"
            suffix=" items avg"
            maxValue={20}
            items={[dekalb, gwinnett, fulton, cobb].filter(Boolean).map((cy) => ({
              label: `${cy.county} County`,
              value: cy.meanSummaryItemsPerHome,
              note: `n=${cy.n}, median ${cy.medianSummaryItemsPerHome}`,
            }))}
          />
          <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', borderRadius: '12px', marginTop: '1.25rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.94rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#0F172A', color: '#FFFFFF' }}>
                  <th style={{ padding: '0.85rem 1rem' }}>County</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Homes (n)</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Mean Items</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Median Items</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Safety Terms Flagged</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Top Flagged System</th>
                </tr>
              </thead>
              <tbody>
                {[dekalb, gwinnett, fulton, cobb].filter(Boolean).map((cy, idx) => (
                  <tr key={cy.county} style={{ background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '0.8rem 1rem', fontWeight: 700 }}>{cy.county} County</td>
                    <td style={{ padding: '0.8rem 1rem' }}>{cy.n}</td>
                    <td style={{ padding: '0.8rem 1rem' }}>{cy.meanSummaryItemsPerHome}</td>
                    <td style={{ padding: '0.8rem 1rem' }}>{cy.medianSummaryItemsPerHome}</td>
                    <td style={{ padding: '0.8rem 1rem' }}>{cy.pctWithSafetyKeywordFlag}%</td>
                    <td style={{ padding: '0.8rem 1rem' }}>
                      {cy.top5Categories[0] ? `${cy.top5Categories[0].category} (${cy.top5Categories[0].pctHomesFlagged}%)` : 'Suppressed'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={{ background: '#FFFBEB', border: '1px solid #F59E0B', borderRadius: '14px', padding: '1.6rem', marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 0.6rem', color: '#78350F' }}>
            Unincorporated DeKalb Low-Flow Plumbing Certificate
          </h2>
          <p style={{ color: '#451A03', lineHeight: 1.65, margin: '0 0 0.85rem' }}>
            Closing on a property inside unincorporated DeKalb County? DeKalb Watershed Management requires a signed Low-Flow Plumbing Fixture Certificate of Compliance before transferring water service, verified by the county Tax District field (never by mailing city name alone). Foresight checks fixture flow rates and signs the form for $75 bundled with a home inspection or $125 standalone.
          </p>
          <Link href="/service-areas/dekalb-county-compliance" style={{ fontWeight: 800, color: '#92400E', textDecoration: 'underline' }}>
            Read the Full DeKalb Low-Flow Compliance Guide
          </Link>
        </section>

        <section style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            Local DeKalb Housing Notes by City
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            {[
              { city: 'Lithonia & Stonecrest', slug: 'lithonia', text: 'Mix of mid-century ranches, split-levels, and newer subdivisions on granite bedrock. Watch drainage, crawlspace moisture, and radon levels.' },
              { city: 'Decatur & Avondale Estates', slug: 'decatur', text: 'Historic bungalows and renovations. Prioritize electrical panels, older clay sewer laterals, and crawlspace framing.' },
              { city: 'Stone Mountain', slug: 'stone-mountain', text: '1970s–1990s homes near granite formations. Check roof flashings, deck ledgers, HVAC age, and continuous radon testing.' },
              { city: 'Tucker & Brookhaven', slug: 'tucker', text: 'Older ranches alongside modern infill. Look closely at remodeled wiring, plumbing vents, and grading around additions.' },
            ].map((item) => (
              <div key={item.slug} style={{ border: '1px solid #CBD5E1', borderRadius: '12px', padding: '1.15rem', background: '#F8FAFC' }}>
                <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.05rem', fontWeight: 800 }}>{item.city}</h3>
                <p style={{ margin: '0 0 0.6rem', color: '#334155', fontSize: '0.94rem', lineHeight: 1.55 }}>{item.text}</p>
                <Link href={`/services/buyer-inspection/${item.slug}`} style={{ fontSize: '0.9rem', fontWeight: 700, color: '#B91C1C', textDecoration: 'underline' }}>
                  {item.city.split(' ')[0]} buyer inspection guide
                </Link>
              </div>
            ))}
          </div>
        </section>

        <p style={{ fontSize: '0.9rem', color: '#64748B', lineHeight: 1.6 }}>
          Methodology: Convenience sample of {dekalb.n} completed DeKalb County inspections from our n={study.methodology.studyN} Metro Atlanta archive ({study.methodology.dateRange.from} to {study.methodology.dateRange.to}). See the full{' '}
          <Link href="/research/atlanta-home-inspection-findings-2026" style={{ color: '#0F172A', textDecoration: 'underline', fontWeight: 600 }}>
            flagship study and CSV download
          </Link>.
        </p>

        <AuthorCredentialBox />
        <ResearchCtaBand />
      </div>
    </main>
  );
}
