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
const PAGE_URL = `${SITE_URL}/research/atlanta-home-inspection-findings-2026`;
const CSV_URL = `${SITE_URL}/research/atlanta-home-inspection-findings-2026.csv`;

export const metadata = {
  title: 'Metro Atlanta Home Inspection Findings (2022–2026, n=567)',
  description:
    'Original field data from 567 completed Metro Atlanta home inspections across 11 counties, including DeKalb (n=113) and new construction (n=104). Download the open CSV.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'Metro Atlanta Home Inspection Findings Study (n=567)',
    description:
      'What 567 real Metro Atlanta home inspections actually turned up: top systems, county counts, home-age trends, and new builds vs. resale homes.',
    url: PAGE_URL,
    type: 'article',
    images: [`${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`],
  },
};

export default function AtlantaFieldFindingsStudyPage() {
  const { methodology, overall, safetySignalBreakdown, byBuildStatus, byAgeBucket, byPropertyType, byCounty, byYear } = study;

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: study.title,
    description: metadata.description,
    datePublished: '2026-12-23',
    dateModified: study.generatedOn,
    mainEntityOfPage: PAGE_URL,
    author: {
      '@type': 'Person',
      name: 'Christopher Boykin',
      jobTitle: 'Certified Master Inspector',
      url: `${SITE_URL}/about/christopher-boykin`,
      sameAs: [
        'https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873',
        'https://certifiedmasterinspector.org/verify/christopher-boykin-5981',
      ],
    },
    publisher: {
      '@type': 'Organization',
      name: 'Foresight Home Inspections, LLC',
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/images/Logopng.png` },
    },
  };

  const datasetJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Metro Atlanta Home Inspection Field Findings Dataset (2022–2026)',
    description:
      'Anonymized aggregate summary of 567 completed residential home inspections in Metro Atlanta (2022-01-18 to 2026-11-02). Subgroups under n=10 are suppressed.',
    url: PAGE_URL,
    creator: {
      '@type': 'Person',
      name: 'Christopher Boykin',
      url: `${SITE_URL}/about/christopher-boykin`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Foresight Home Inspections, LLC',
      url: SITE_URL,
    },
    temporalCoverage: `${methodology.dateRange.from}/${methodology.dateRange.to}`,
    spatialCoverage: 'Metro Atlanta, Georgia, USA',
    distribution: [
      {
        '@type': 'DataDownload',
        encodingFormat: 'text/csv',
        contentUrl: CSV_URL,
      },
    ],
  };

  return (
    <main style={{ background: '#FFFFFF', color: '#0F172A', overflowX: 'clip' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetJsonLd).replace(/</g, '\\u003c') }} />

      <section style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)', color: '#FFFFFF', padding: '3.5rem 0 3rem' }}>
        <div className="container" style={{ maxWidth: '980px' }}>
          <TriLogoBar subtitle="Original Field Research | Open Dataset" />
          <ResearchSeriesNav active="flagship" />
          <p style={{ color: '#FDE047', fontWeight: 700, fontSize: '0.88rem', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 0.6rem' }}>
            Published December 23, 2026 | Data Range: {methodology.dateRange.from} to {methodology.dateRange.to}
          </p>
          <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(1.9rem, 4vw, 2.85rem)', lineHeight: 1.18, margin: '0 0 1rem', fontWeight: 800 }}>
            Metro Atlanta Home Inspection Field Findings (2022–2026)
          </h1>
          <p id="aeo-direct-answer" style={{ color: '#F1F5F9', fontSize: '1.1rem', lineHeight: 1.65, margin: '0 0 1.5rem' }}>
            Across {methodology.studyN} completed Metro Atlanta home inspections between January 2022 and November 2026, 99.8% had at least one summary-flagged item, 93.3% had 5 or more, and 70.7% had 10 or more (median 13 items per home, mean {overall.meanSummaryItemsPerHome}). Even among {byBuildStatus.newConstruction.n} new construction homes, 100% had at least one summary item (median {byBuildStatus.newConstruction.medianSummaryItemsPerHome}).
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <a href="/research/atlanta-home-inspection-findings-2026.csv" download className="btn btn-gold" style={{ padding: '0.75rem 1.25rem', fontWeight: 800 }}>
              Download Open CSV Data
            </a>
            <a href="/guides/metro-atlanta-home-inspection-field-guide-2026.pdf" target="_blank" rel="noopener noreferrer" className="btn btn-outline-light" style={{ padding: '0.75rem 1.25rem' }}>
              Download PDF Field Guide
            </a>
          </div>
        </div>
      </section>

      <div className="container" style={{ maxWidth: '980px', padding: '2.75rem 1.25rem 4rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem', marginBottom: '2.75rem' }}>
          {[
            { label: 'Completed Inspections', value: String(methodology.studyN), sub: 'Deduplicated reports' },
            { label: 'Median Summary Items', value: String(overall.medianSummaryItemsPerHome), sub: `Mean ${overall.meanSummaryItemsPerHome} per home` },
            { label: 'Homes With 10+ Items', value: `${overall.pctWith10PlusItems}%`, sub: 'Resale: 82.7% | New build: 22.1%' },
            { label: 'Counties (n >= 10)', value: String(byCounty.length), sub: 'DeKalb leads (n=113)' },
          ].map((stat) => (
            <div key={stat.label} style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '12px', padding: '1.15rem' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>{stat.label}</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0F172A', margin: '0.2rem 0' }}>{stat.value}</div>
              <div style={{ fontSize: '0.85rem', color: '#64748B' }}>{stat.sub}</div>
            </div>
          ))}
        </div>

        <section style={{ marginBottom: '2.75rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.6rem' }}>
            Which Home Systems Get Flagged Most Often?
          </h2>
          <p style={{ color: '#334155', lineHeight: 1.65, marginBottom: '1.25rem' }}>
            Buying a home means looking past fresh paint to the systems that cost real money to fix. Below is the share of all {methodology.studyN} Metro Atlanta homes that had at least one item placed in the report General Summary for each system.
          </p>
          <HorizontalBarList
            items={overall.topCategories.map((c) => ({
              label: c.category,
              value: c.pctHomesFlagged,
              note: `${c.homesFlagged} of ${methodology.studyN} homes`,
            }))}
          />
        </section>

        <section style={{ marginBottom: '2.75rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.6rem' }}>
            New Construction vs. Resale Homes
          </h2>
          <p style={{ color: '#334155', lineHeight: 1.65, marginBottom: '1.25rem' }}>
            Many buyers skip an independent inspection on a brand-new house. In our data, {byBuildStatus.newConstruction.n} new builds averaged {byBuildStatus.newConstruction.meanSummaryItemsPerHome} summary items (median {byBuildStatus.newConstruction.medianSummaryItemsPerHome}), about half the {byBuildStatus.resale.meanSummaryItemsPerHome}-item average on {byBuildStatus.resale.n} resale homes, yet 83.7% of new builds still had 5 or more flagged items. Read the full{' '}
            <Link href="/research/atlanta-new-construction-pre-drywall-findings" style={{ color: '#B91C1C', fontWeight: 700, textDecoration: 'underline' }}>
              New Construction Findings Report
            </Link>.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            <div style={{ border: '1px solid #CBD5E1', borderRadius: '12px', padding: '1.25rem' }}>
              <h3 style={{ margin: '0 0 0.75rem', fontSize: '1.1rem', fontWeight: 800 }}>New Construction (n={byBuildStatus.newConstruction.n})</h3>
              <HorizontalBarList
                barColor="#0F172A"
                items={byBuildStatus.newConstruction.topCategories.slice(0, 6).map((c) => ({
                  label: c.category,
                  value: c.pctHomesFlagged,
                }))}
              />
            </div>
            <div style={{ border: '1px solid #CBD5E1', borderRadius: '12px', padding: '1.25rem' }}>
              <h3 style={{ margin: '0 0 0.75rem', fontSize: '1.1rem', fontWeight: 800 }}>Resale Homes (n={byBuildStatus.resale.n})</h3>
              <HorizontalBarList
                barColor="#B91C1C"
                items={byBuildStatus.resale.topCategories.slice(0, 6).map((c) => ({
                  label: c.category,
                  value: c.pctHomesFlagged,
                }))}
              />
            </div>
          </div>
          <p style={{ fontSize: '0.88rem', color: '#64748B', marginTop: '0.75rem' }}>
            {byBuildStatus.preDrywallNote}
          </p>
        </section>

        <section style={{ marginBottom: '2.75rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.6rem' }}>
            How Findings Climb With Home Age
          </h2>
          <p style={{ color: '#334155', lineHeight: 1.65, marginBottom: '1.25rem' }}>
            Average flagged summary items more than double between brand-new homes and houses past the 25-year mark. That jump explains why older homes warrant closer attention to roofs, wiring, and plumbing before due diligence closes.
          </p>
          <HorizontalBarList
            barColor="#1D4ED8"
            suffix=" items avg"
            maxValue={20}
            items={byAgeBucket.map((a) => ({
              label: a.ageBucket,
              value: a.meanSummaryItemsPerHome,
              note: `n=${a.n}, median ${a.medianSummaryItemsPerHome}`,
            }))}
          />
        </section>

        <section style={{ marginBottom: '2.75rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.6rem' }}>
            County-by-County Breakdown (Counties With n &gt;= 10)
          </h2>
          <p style={{ color: '#334155', lineHeight: 1.65, marginBottom: '1.25rem' }}>
            DeKalb County represents the largest single group in our sample (n=113, median 15 summary items per home). See the dedicated{' '}
            <Link href="/research/dekalb-county-home-inspection-findings" style={{ color: '#B91C1C', fontWeight: 700, textDecoration: 'underline' }}>
              DeKalb County Field Report
            </Link>{' '}
            for local housing risks and unincorporated Low-Flow Certificate rules.
          </p>
          <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', borderRadius: '12px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.94rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#0F172A', color: '#FFFFFF' }}>
                  <th style={{ padding: '0.85rem 1rem' }}>County</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Homes (n)</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Mean Items</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Median Items</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Top Flagged Category</th>
                </tr>
              </thead>
              <tbody>
                {byCounty.map((cy, idx) => (
                  <tr key={cy.county} style={{ background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '0.8rem 1rem', fontWeight: 700 }}>
                      {cy.county === 'DeKalb' ? (
                        <Link href="/research/dekalb-county-home-inspection-findings" style={{ color: '#B91C1C', textDecoration: 'underline' }}>
                          {cy.county} County
                        </Link>
                      ) : `${cy.county} County`}
                    </td>
                    <td style={{ padding: '0.8rem 1rem' }}>{cy.n}</td>
                    <td style={{ padding: '0.8rem 1rem' }}>{cy.meanSummaryItemsPerHome}</td>
                    <td style={{ padding: '0.8rem 1rem' }}>{cy.medianSummaryItemsPerHome}</td>
                    <td style={{ padding: '0.8rem 1rem' }}>
                      {cy.top5Categories[0] ? `${cy.top5Categories[0].category} (${cy.top5Categories[0].pctHomesFlagged}%)` : 'Suppressed'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={{ marginBottom: '2.75rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.6rem' }}>
            Specific Safety Terms Noted in Summary Items
          </h2>
          <p style={{ color: '#334155', lineHeight: 1.65, marginBottom: '1rem' }}>
            These figures show how often inspectors specifically wrote common safety terms inside summary-flagged items. They are not official municipal code violations. Note on wording consistency: narrative safety phrasing rose from {byYear.find((y) => y.year === '2023')?.pctWithSafetyKeywordFlag}%–{byYear.find((y) => y.year === '2024')?.pctWithSafetyKeywordFlag}% in 2023–2024 to {byYear.find((y) => y.year === '2025')?.pctWithSafetyKeywordFlag}%–{byYear.find((y) => y.year === '2026')?.pctWithSafetyKeywordFlag}% in 2025–2026 while total summary items per home stayed steady (12.2–13.8).
          </p>
          <HorizontalBarList
            barColor="#D97706"
            items={safetySignalBreakdown.map((s) => ({
              label: s.signal,
              value: s.pctOfHomes,
              note: `${s.homes} of ${methodology.studyN} homes`,
            }))}
          />
        </section>

        <section style={{ marginBottom: '2.75rem' }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.6rem' }}>
            Breakdown by Property Type
          </h2>
          <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', borderRadius: '12px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.94rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#0F172A', color: '#FFFFFF' }}>
                  <th style={{ padding: '0.8rem 1rem' }}>Property Type</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Homes (n)</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Mean Items</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Median Items</th>
                </tr>
              </thead>
              <tbody>
                {byPropertyType.map((pt, idx) => (
                  <tr key={pt.propertyType} style={{ background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{pt.propertyType}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>{pt.n}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>{pt.meanSummaryItemsPerHome}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>{pt.medianSummaryItemsPerHome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '14px', padding: '1.75rem', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 0.75rem' }}>Methodology, Privacy &amp; Limitations</h2>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#334155', lineHeight: 1.7 }}>
            <li><strong>Source:</strong> {methodology.source}</li>
            <li><strong>Sample:</strong> {methodology.totalDistinctUploaded} distinct uploaded reports; {methodology.excludedPre2015OrUndated} undated or pre-2015 legacy records excluded, leaving n={methodology.studyN} ({methodology.dateRange.from} to {methodology.dateRange.to}).</li>
            <li><strong>Deduplication &amp; Suppression:</strong> {methodology.deduplication} {methodology.suppressionRule}</li>
            <li><strong>Privacy:</strong> {methodology.privacyRule}</li>
            <li><strong>Limitations:</strong> {methodology.limitations}</li>
          </ul>
        </section>

        <section style={{ background: '#FFFFFF', border: '2px dashed #CBD5E1', borderRadius: '14px', padding: '1.5rem', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: '0 0 0.6rem' }}>Cite This Research &amp; Press Contact</h2>
          <p style={{ margin: '0 0 0.75rem', color: '#334155', fontSize: '0.95rem', lineHeight: 1.6, background: '#F8FAFC', padding: '0.85rem', borderRadius: '8px', fontFamily: 'monospace', overflowWrap: 'anywhere', wordBreak: 'break-word' }}>
            Boykin, C. (2026). Metro Atlanta Home Inspection Field Findings Study (2022–2026, n=567). Foresight Home Inspections, LLC. {PAGE_URL}
          </p>
          <p style={{ margin: 0, color: '#334155', fontSize: '0.95rem' }}>
            Journalists, editors, and real estate educators may quote any figure with attribution. Press &amp; data questions: <strong>(678) 480-2110</strong> or{' '}
            <a href="mailto:inspect@foresightcmi.com" style={{ color: '#B91C1C', fontWeight: 700 }}>inspect@foresightcmi.com</a>. More quotes and headshots are on our{' '}
            <Link href="/press" style={{ color: '#0F172A', fontWeight: 700, textDecoration: 'underline' }}>Press Room</Link>.
          </p>
        </section>

        <AuthorCredentialBox />
        <ResearchCtaBand />
      </div>
    </main>
  );
}
