import Link from 'next/link';
import rc from '../../../data/repair-credit-study-2026.json';
import {
  TriLogoBar,
  HorizontalBarList,
  AuthorCredentialBox,
  ResearchSeriesNav,
  ResearchCtaBand,
} from '../_components/ResearchChrome';

const SITE_URL = 'https://www.fhinspectionsatl.com';
const PAGE_URL = `${SITE_URL}/research/metro-atlanta-home-repair-credit-guide`;

export const metadata = {
  title: { absolute: 'Metro Atlanta Home Repair Credit Guide: Cost Ranges' },
  description:
    'Typical Metro Atlanta repair cost ranges by system, paired with anonymized inspection findings for your Georgia Repair Amendment.',
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: 'Metro Atlanta Home Repair Credit Guide',
    description:
      'Typical Metro Atlanta repair ranges by system based on regional contractor cost data and anonymized field narratives.',
    url: PAGE_URL,
    type: 'article',
    images: [`${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`],
  },
};

export default function RepairCreditGuidePage() {
  const catEntries = Object.entries(rc.categoryCounts || {}).sort((a, b) => b[1] - a[1]);
  const maxCat = Math.max(...catEntries.map(([, v]) => v), 1);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: rc.title,
    description: metadata.description,
    datePublished: '2026-12-23',
    dateModified: rc.retrieved_on,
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
          <TriLogoBar subtitle="Metro Atlanta Repair Cost & Due Diligence Guide" />
          <ResearchSeriesNav active="repair-credit" />
          <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(1.9rem, 4vw, 2.75rem)', lineHeight: 1.18, margin: '0 0 1rem', fontWeight: 800 }}>
            Metro Atlanta Home Repair Credit Guide
          </h1>
          <h2 style={{ color: '#FFFFFF', fontSize: '1.3rem', fontWeight: 800, lineHeight: 1.3, margin: '0 0 0.6rem' }}>How much do common Metro Atlanta home repairs cost?</h2>
          <p id="aeo-direct-answer" style={{ color: '#F1F5F9', fontSize: '1.1rem', lineHeight: 1.65, margin: '0 0 1.4rem' }}>
            In a targeted subset of 34 inspection reports with high-cost findings, drawn from 267 reports with searchable narratives, estimated repair credit ranges averaged $2,632 to $8,399 per report. Typical Metro Atlanta planning ranges run from $4,800 to $14,200 for roofing, $2,800 to $9,800 for structural framing, and $1,850 to $7,400 for HVAC. Crawlspace moisture runs $2,200 to $6,800, electrical $1,250 to $3,850, plumbing $1,350 to $3,200, and roof and envelope work $1,400 to $4,600. Crawlspace and moisture was the most common high-cost category in the subset, at 13 reports. These are regional contractor cost ranges, not quotes, so treat each range as a planning figure only, and the sample leans toward homes with expensive problems. Get written bids from licensed Georgia contractors before you finalize a Georgia Repair Amendment. We offer an itemized repair estimate for $85 with a home inspection or $125 on its own.
          </p>
          <Link href="/repair-credit-calculator" className="btn btn-gold" style={{ padding: '0.75rem 1.25rem', fontWeight: 800 }}>
            Open Interactive Repair Credit Calculator
          </Link>
        </div>
      </section>

      <div className="container" style={{ maxWidth: '980px', padding: '2.75rem 1.25rem 4rem' }}>
        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: '0.6rem' }}>
            High-Cost Defect Narratives by System
          </h2>
          <p style={{ color: '#334155', lineHeight: 1.65, marginBottom: '1.15rem' }}>
            Distribution of the {rc.uniqueCostlyDefectNarratives} anonymized high-cost repair narratives matched to Metro Atlanta regional contractor cost ranges.
          </p>
          <HorizontalBarList
            barColor="#B91C1C"
            suffix=" findings"
            maxValue={maxCat}
            items={catEntries.map(([label, count]) => ({ label, value: count }))}
          />
        </section>

        <section style={{ marginBottom: '2.5rem' }}>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: '0.75rem' }}>
            Anonymized Examples &amp; Typical Regional Cost Ranges
          </h2>
          <div style={{ overflowX: 'auto', border: '1px solid #CBD5E1', borderRadius: '12px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.94rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#0F172A', color: '#FFFFFF' }}>
                  <th style={{ padding: '0.85rem 1rem' }}>Category</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Typical Range</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Trade Specialist</th>
                  <th style={{ padding: '0.85rem 1rem' }}>Why It Matters to a Buyer</th>
                </tr>
              </thead>
              <tbody>
                {rc.samples.map((s, idx) => (
                  <tr key={`${s.category}-${idx}`} style={{ background: idx % 2 === 0 ? '#FFFFFF' : '#F8FAFC', borderTop: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '0.8rem 1rem', fontWeight: 700 }}>{s.category}</td>
                    <td style={{ padding: '0.8rem 1rem', fontWeight: 700, color: '#B91C1C', whiteSpace: 'nowrap' }}>{s.repairRange}</td>
                    <td style={{ padding: '0.8rem 1rem' }}>{s.tradeSpecialist}</td>
                    <td style={{ padding: '0.8rem 1rem', color: '#334155', lineHeight: 1.5 }}>{s.plainSummary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: '0.86rem', color: '#64748B', marginTop: '0.75rem' }}>
            Source: Metro Atlanta regional contractor cost data (1.04x to 1.08x index). All examples are 100% anonymized, with no client names, street addresses, report dates, or report IDs. Note: These {rc.reportsWithCostlyLeverage} reports are a targeted subset with high-cost findings, not a random average across every home inspected. Estimates are planning ranges only; always obtain written bids from licensed Georgia contractors before finalizing a Georgia Repair Amendment.
          </p>
        </section>

        <section style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '14px', padding: '1.5rem', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '0 0 0.5rem' }}>
            Need an Itemized Repair Cost Estimate?
          </h2>
          <p style={{ margin: 0, color: '#334155', lineHeight: 1.65 }}>
            Foresight offers an Itemized Contractor Repair Cost Estimate for $85 bundled with a home inspection ($125 standalone) so you can pair photo-documented findings with regional contractor cost ranges during due diligence.
          </p>
        </section>

        <AuthorCredentialBox />
        <ResearchCtaBand />
      </div>
    </main>
  );
}
