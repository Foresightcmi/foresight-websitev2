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
const PAGE_URL = `${SITE_URL}/research/atlanta-new-construction-pre-drywall-findings`;

export const metadata = {
  title: { absolute: 'Atlanta New Construction Inspection Findings (n=104)' },
  description:
    'What 104 Metro Atlanta new construction inspections found: every home had flagged items and 83.7% had five or more.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'Atlanta New Construction Inspection Findings (n=104)',
    description:
      'Why passing a city code check is not the same as a buyer inspection: real findings from 104 Metro Atlanta new builds.',
    url: PAGE_URL,
    type: 'article',
    images: [`${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`],
  },
};

export default function NewConstructionFindingsPage() {
  const nc = study.byBuildStatus.newConstruction;
  const rs = study.byBuildStatus.resale;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Atlanta New Construction & Pre-Drywall Inspection Findings (n=104)',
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
  };

  return (
    <main style={{ background: '#FFFFFF', color: '#0F172A', overflowX: 'clip' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <section style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)', color: '#FFFFFF', padding: '3.5rem 0 3rem' }}>
        <div className="container" style={{ maxWidth: '980px' }}>
          <TriLogoBar subtitle="New Construction Field Research | Metro Atlanta" />
          <ResearchSeriesNav active="new-build" />
          <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(1.9rem, 4vw, 2.75rem)', lineHeight: 1.18, margin: '0 0 1rem', fontWeight: 800 }}>
            New Construction Findings: {nc.n} Brand-New Metro Atlanta Homes
          </h1>
          <h2 style={{ color: '#FFFFFF', fontSize: '1.3rem', fontWeight: 800, lineHeight: 1.3, margin: '0 0 0.6rem' }}>Do brand-new Atlanta homes still need an independent inspection?</h2>
          <p id="aeo-direct-answer" style={{ color: '#F1F5F9', fontSize: '1.1rem', lineHeight: 1.65, margin: '0 0 1.4rem' }}>
            Yes. Across 104 completed new construction inspections in our Metro Atlanta archive, 100% had at least one item flagged in the report summary, 83.7% had five or more, and 22.1% had ten or more. The median new build had 7 flagged items and the average was 7.6, about half the 14.7 average on 457 resale homes. Interiors, doors and windows led at 89.4%, followed by exterior and drainage at 78.8% and plumbing at 75%. Electrical items showed up in 51.9% of new builds, and structure and foundation items in 23.1%. Garages and roofs matter too, with 29.8% of new builds showing garage items and 42.3% showing roofing items. A city code check covers minimum permit rules, not the punch list a buyer cares about. A Phase 1 Pre-Drywall inspection From $275 catches framing and rough-in problems before drywall hides them, and a final inspection From $345 checks the finished home.
          </p>
          <a href="/guides/atlanta-new-construction-pre-drywall-guide-2026.pdf" target="_blank" rel="noopener noreferrer" className="btn btn-gold" style={{ padding: '0.75rem 1.25rem', fontWeight: 800 }}>
            Download New Construction PDF Guide
          </a>
        </div>
      </section>

      <div className="container" style={{ maxWidth: '980px', padding: '2.75rem 1.25rem 4rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
          {[
            { label: 'New Builds Analyzed', value: `n=${nc.n}`, sub: `vs. n=${rs.n} resale homes` },
            { label: 'With 5+ Summary Items', value: `${nc.pctWith5PlusItems}%`, sub: `Median ${nc.medianSummaryItemsPerHome} items/home` },
            { label: 'Exterior & Drainage', value: `${nc.topCategories.find((c) => c.category === 'Exterior & Drainage')?.pctHomesFlagged}%`, sub: 'Grading, flashing, siding' },
            { label: 'Electrical Flagged', value: `${nc.topCategories.find((c) => c.category === 'Electrical System')?.pctHomesFlagged}%`, sub: 'Over half of new builds' },
          ].map((st) => (
            <div key={st.label} style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '12px', padding: '1.15rem' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>{st.label}</div>
              <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#0F172A', margin: '0.2rem 0' }}>{st.value}</div>
              <div style={{ fontSize: '0.85rem', color: '#64748B' }}>{st.sub}</div>
            </div>
          ))}
        </div>

        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: '0.6rem' }}>
            Top Flagged Systems in New Construction (n={nc.n})
          </h2>
          <HorizontalBarList
            items={nc.topCategories.map((c) => ({
              label: c.category,
              value: c.pctHomesFlagged,
              note: `${c.homesFlagged} of ${nc.n} new builds`,
            }))}
          />
        </section>

        <section style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '14px', padding: '1.6rem', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 0.75rem' }}>
            The 3 Independent Checkpoints on a New Build
          </h2>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#334155', lineHeight: 1.75 }}>
            <li><strong>Phase 1 Pre-Drywall (From $275):</strong> Inspects framing, roof dry-in, rough plumbing, wiring, and nail plates before insulation and drywall hide them. Note: {study.byBuildStatus.preDrywallNote}</li>
            <li><strong>Final New Construction (From $345):</strong> Full two-inspector check before closing, including thermal imaging and 4K aerial roof scans where safe.</li>
            <li><strong>11-Month Builder Warranty (From $345):</strong> Documents items after the home goes through a full Georgia weather cycle, before the builder&apos;s 1-year workmanship warranty closes.</li>
          </ul>
          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', marginTop: '1.1rem' }}>
            <Link href="/services/pre-drywall-inspection" style={{ fontWeight: 700, color: '#B91C1C', textDecoration: 'underline' }}>
              Phase 1 Pre-Drywall (From $275)
            </Link>
            <Link href="/services/new-construction-inspection" style={{ fontWeight: 700, color: '#B91C1C', textDecoration: 'underline' }}>
              Final New Construction (From $345)
            </Link>
            <Link href="/services/11-month-warranty-inspection" style={{ fontWeight: 700, color: '#B91C1C', textDecoration: 'underline' }}>
              11-Month Warranty (From $345)
            </Link>
          </div>
        </section>

        <AuthorCredentialBox />
        <ResearchCtaBand />
      </div>
    </main>
  );
}
