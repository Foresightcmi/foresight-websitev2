import Link from 'next/link';
import {
  TriLogoBar,
  AuthorCredentialBox,
  ResearchSeriesNav,
  ResearchCtaBand,
} from './_components/ResearchChrome';

const SITE_URL = 'https://www.fhinspectionsatl.com';
const PAGE_URL = `${SITE_URL}/research`;
const CSV_PATH = '/research/atlanta-home-inspection-findings-2026.csv';

export const metadata = {
  title: { absolute: 'Metro Atlanta Home Inspection Research & Open Data' },
  description:
    'Original Metro Atlanta field research from Foresight: 567 inspections, 104 new builds, 113 DeKalb homes, and repair cost ranges.',
  alternates: { canonical: 'https://www.fhinspectionsatl.com/research' },
  openGraph: {
    title: 'Metro Atlanta Home Inspection Research & Open Data',
    description:
      'Four original studies built from completed Metro Atlanta home inspections, with an open CSV and anonymized aggregate numbers.',
    url: PAGE_URL,
    type: 'website',
    images: [`${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`],
  },
};

const STUDIES = [
  {
    name: 'Metro Atlanta Home Inspection Findings',
    href: '/research/atlanta-home-inspection-findings-2026',
    sample: '567 homes, 2022 to 2026',
    focus: 'Which systems get flagged, by county and home age',
    finding: '99.8% had at least one flagged item, median 13 per home',
  },
  {
    name: 'New Construction and Pre-Drywall Findings',
    href: '/research/atlanta-new-construction-pre-drywall-findings',
    sample: '104 new builds',
    focus: 'What brand-new homes still turn up',
    finding: '100% had a flagged item, 83.7% had five or more',
  },
  {
    name: 'DeKalb County Home Inspection Findings',
    href: '/research/dekalb-county-home-inspection-findings',
    sample: '113 DeKalb homes',
    focus: 'DeKalb systems plus Low-Flow certificate rules',
    finding: 'Median 15 flagged items, against 13 for Metro Atlanta',
  },
  {
    name: 'Metro Atlanta Home Repair Credit Guide',
    href: '/research/metro-atlanta-home-repair-credit-guide',
    sample: '34 high-cost reports from 267',
    focus: 'Repair cost ranges by system',
    finding: 'Average range of $2,632 to $8,399 per report',
  },
];

export default function ResearchHubPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Metro Atlanta Home Inspection Research & Open Data',
    description: metadata.description,
    url: PAGE_URL,
    datePublished: '2026-12-23',
    dateModified: '2026-12-23',
    inLanguage: 'en-US',
    isPartOf: { '@type': 'WebSite', name: 'Foresight Home Inspections', url: SITE_URL },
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
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#aeo-direct-answer'] },
    mainEntity: {
      '@type': 'ItemList',
      name: 'Foresight field research studies',
      numberOfItems: STUDIES.length,
      itemListElement: STUDIES.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: s.name,
        url: `${SITE_URL}${s.href}`,
      })),
    },
  };

  return (
    <main style={{ background: '#FFFFFF', color: '#0F172A', overflowX: 'clip' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <section style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)', color: '#FFFFFF', padding: '3.5rem 0 3rem' }}>
        <div className="container" style={{ maxWidth: '980px' }}>
          <TriLogoBar subtitle="Original Field Research | Open Data" />
          <ResearchSeriesNav active="hub" />
          <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(1.9rem, 4vw, 2.75rem)', lineHeight: 1.18, margin: '0 0 1rem', fontWeight: 800 }}>
            Metro Atlanta Home Inspection Research
          </h1>
          <h2 style={{ color: '#FFFFFF', fontSize: '1.3rem', fontWeight: 800, lineHeight: 1.3, margin: '0 0 0.6rem' }}>What does Foresight&apos;s Metro Atlanta inspection research show?</h2>
          <p id="aeo-direct-answer" style={{ color: '#F1F5F9', fontSize: '1.1rem', lineHeight: 1.65, margin: '0 0 1.4rem' }}>
            Foresight publishes four original studies built from completed Metro Atlanta home inspections. The flagship study covers 567 homes from 2022 to 2026 and found that 99.8% had at least one flagged summary item, with a median of 13. It also breaks results down by county, home age, and property type. The new construction report covers 104 brand-new homes, where every home had at least one flagged item and 83.7% had five or more. The DeKalb County report covers 113 homes with a median of 15 items, plus the unincorporated Low-Flow certificate rules. The repair credit guide pairs anonymized findings with regional contractor cost ranges, which are planning figures and not quotes. Every figure is an aggregate with small groups suppressed, and no client names or addresses are published. Compare the four studies in the table below, or download the open CSV and cite any number with attribution.
          </p>
          <a href={CSV_PATH} download className="btn btn-gold" style={{ padding: '0.75rem 1.25rem', fontWeight: 800 }}>
            Download Open CSV Data
          </a>
        </div>
      </section>

      <div className="container" style={{ maxWidth: '980px', padding: '2.75rem 1.25rem 4rem' }}>
        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            How Do the Four Studies Compare?
          </h2>
          <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', borderRadius: '12px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.94rem', textAlign: 'left' }}>
              <caption style={{ captionSide: 'top', textAlign: 'left', padding: '0.75rem 1rem', fontWeight: 700, color: '#334155' }}>
                Foresight Metro Atlanta field research, December 2026
              </caption>
              <thead>
                <tr style={{ background: '#0F172A', color: '#FFFFFF' }}>
                  <th scope="col" style={{ padding: '0.8rem 1rem' }}>Study</th>
                  <th scope="col" style={{ padding: '0.8rem 1rem' }}>Sample</th>
                  <th scope="col" style={{ padding: '0.8rem 1rem' }}>Focus</th>
                  <th scope="col" style={{ padding: '0.8rem 1rem' }}>Headline finding</th>
                </tr>
              </thead>
              <tbody>
                {STUDIES.map((s, idx) => (
                  <tr key={s.href} style={{ background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>
                      <Link href={s.href} style={{ color: '#B91C1C', textDecoration: 'underline' }}>{s.name}</Link>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>{s.sample}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>{s.focus}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>{s.finding}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#64748B', lineHeight: 1.6, marginTop: '0.85rem' }}>
            The data comes from one Metro Atlanta inspection firm, so it describes local homes and is not a random survey of Georgia. The open dataset is a{' '}
            <a href={CSV_PATH} download style={{ color: '#0F172A', fontWeight: 700, textDecoration: 'underline' }}>CSV file you can download</a>
            {' '}and quote with attribution.
          </p>
        </section>

        <AuthorCredentialBox />
        <ResearchCtaBand />
      </div>
    </main>
  );
}
