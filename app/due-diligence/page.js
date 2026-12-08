import Link from 'next/link';
import GooglePreferredSource from '../components/GooglePreferredSource';
import DueDiligenceCalculator from '../components/DueDiligenceCalculator';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const metadata = {
  title: { absolute: 'Georgia Due Diligence & Repair Negotiator | Foresight' },
  description: 'Protect your Georgia Due Diligence window. Price repairs with local trade benchmarks, draft amendment clauses, and book 48-hour CMI inspections.',
  keywords: [
    'Georgia due diligence period home inspection',
    'home inspection repair credit calculator',
    'GAR amendment repair list inspection',
    'fast home inspection Atlanta',
    '48 hour home inspector Georgia',
    'due diligence timeline real estate Georgia',
    'repair credit negotiator Atlanta'
  ],
  alternates: { canonical: `${SITE_URL}/due-diligence` },
  openGraph: {
    title: 'Georgia Due Diligence & Repair Negotiator | Foresight',
    description: 'Calculate your contingency deadlines, price inspection repairs with regional contractor cost benchmarks, and generate sample Georgia contract amendment language.',
    url: `${SITE_URL}/due-diligence`,
    type: 'website',
    images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'Georgia Due Diligence & Repair Negotiator' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Georgia Due Diligence & Repair Negotiator | Foresight',
    description: 'Protect your Georgia Due Diligence window. Price repairs with local trade benchmarks, draft amendment clauses, and book 48-hour CMI inspections.',
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const dueDiligenceFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  url: `${SITE_URL}/due-diligence`,
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How long is the typical Georgia Due Diligence period?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'In standard Georgia Association of Realtors (GAR) contracts, due diligence periods typically range from 5 to 10 calendar days. During this strict window, the buyer must complete all physical evaluations, negotiate repairs or credits via an Amendment to Address Concerns, or terminate the contract with earnest money returned.',
      },
    },
    {
      '@type': 'Question',
      name: 'How quickly can Foresight conduct an inspection after contract binding?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Through our dual-inspector operational model, we guarantee scheduling availability within 48 hours of contract binding. You can also self-schedule online 24/7 directly through our automated online scheduling portal.',
      },
    },
    {
      '@type': 'Question',
      name: 'When will I receive my digital inspection report?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Guaranteed within 24 hours of inspection completion (and frequently the same evening). Our reports include high-definition photos, infrared thermal imaging scans, drone footage, and the interactive Digital Repair Request List Builder tool to generate repair amendments in one click.',
      },
    },
    {
      '@type': 'Question',
      name: 'How does the two-inspector team help protect my due diligence timeline?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'A solo inspector typically takes 3.5 to 5 hours on site and requires 24 to 48 hours to draft a narrative report. Foresight sends two certified inspectors who complete the comprehensive on-site diagnostic through parallel two-inspector focus, allowing same-day report finalization so your agent has maximum days left to negotiate.',
      },
    },
  ],
};

const dueDiligenceServiceSchema = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${SITE_URL}/due-diligence#service`,
  name: 'Georgia Due Diligence Defense System',
  serviceType: 'Rapid Turnaround Due Diligence Inspection',
  provider: {
    '@type': 'HomeAndConstructionBusiness',
    '@id': `${SITE_URL}/#business`,
    name: 'Foresight Home Inspections, LLC',
    image: `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`,
    telephone: '+1-678-480-2110',
    priceRange: '$295 - $985',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '1816 South Deshon Road',
      addressLocality: 'Lithonia',
      addressRegion: 'GA',
      postalCode: '30058',
      addressCountry: 'US',
    },
  },
  areaServed: {
    '@type': 'State',
    name: 'Georgia',
  },
  description: 'Fast-turnaround residential home inspection service designed specifically for Georgia 5-to-10 day due diligence contract deadlines. 48-hour scheduling window guarantee, same-day report delivery, and up to $35,000 in combined warranty & guarantee protection.',
};

export default function DueDiligencePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dueDiligenceFaqSchema).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dueDiligenceServiceSchema).replace(/</g, '\\u003c') }}
      />

      {/* Hero Section */}
      <section className="section bg-dark text-white text-center" style={{ padding: '5.5rem 0 4.5rem', position: 'relative', overflow: 'hidden' }}>
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <span className="badge" style={{ marginBottom: '1.25rem', background: 'rgba(212,175,55,0.15)', color: 'var(--color-gold)', border: '1px solid rgba(212,175,55,0.45)', fontSize: '0.9rem', backdropFilter: 'blur(8px)' }}>
            Contract Timeline Protection &bull; Last updated: December 2026
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)', fontWeight: 800, marginBottom: '1.5rem', lineHeight: 1.15, textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>
            The Georgia Due Diligence<br />
            <span style={{ color: 'var(--color-gold)', textShadow: '0 2px 14px rgba(212, 175, 55, 0.45)' }}>Defense System</span>
          </h1>
          <p style={{ color: '#F1F5F9', maxWidth: '800px', margin: '0 auto 2.25rem', fontSize: '1.2rem', lineHeight: 1.6, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            In Georgia real estate, you have a strict 5-to-10 day Due Diligence clock. Don't let a slow inspector burn your negotiation window. Foresight pairs dual-inspector speed with guaranteed 48-hour scheduling and same-day reports.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a
              href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ padding: '0.95rem 2.25rem', fontSize: '1.1rem', fontWeight: 700 }}
            >
              Priority Schedule Inspection (24/7) &rarr;
            </a>
            <a
              href="tel:6784802110"
              className="btn btn-outline"
              style={{ padding: '0.95rem 2.25rem', fontSize: '1.1rem', borderColor: 'var(--color-gold)', color: 'var(--color-gold)', fontWeight: 700 }}
            >
              Call for Rush Slot: (678) 480-2110
            </a>
          </div>
        </div>
      </section>

      {/* Interactive Georgia Due Diligence Calculator (Semrush Link Magnet) */}
      <section className="section bg-light" style={{ padding: '4.5rem 0 3.5rem' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '2.5rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem', background: 'rgba(212,175,55,0.15)', color: 'var(--color-gold-dark)' }}>
              Georgia Real Estate Contingency &amp; Repair Underwriter
            </span>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800 }}>Due Diligence Timeline &amp; Repair Credit Negotiator</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '800px', margin: '0.75rem auto 0', fontSize: '1.1rem' }}>
              Protect your earnest money and maximize seller concession leverage. Calculate your legal contingency deadlines, quantify inspection repairs with regional contractor cost benchmarks, and generate sample repair amendment wording in seconds.
            </p>
          </div>
          <DueDiligenceCalculator />
        </div>
      </section>

      {/* The 3 Ironclad Guarantees */}
      <section className="section bg-white" style={{ padding: '4.5rem 0' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '3.5rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>Our Commitment</span>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800 }}>The 3 Pillars of Your Due Diligence Defense</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '0.75rem auto 0', fontSize: '1.1rem' }}>
              Engineered so buyers and agents never risk missing contract milestones or leaving repair credits on the table.
            </p>
          </div>

          <div className="grid grid-3" style={{ gap: '2rem' }}>
            {/* Pillar 1 */}
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', padding: '2.5rem 2rem', borderRadius: '12px', borderTop: '4px solid var(--color-red)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '1.25rem' }}>01</div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                Guaranteed 48-Hour Scheduling Window
              </h3>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '1rem', lineHeight: 1.6, flexGrow: 1 }}>
                Once your purchase agreement is binding, you cannot afford to wait 4 to 6 days for an open slot. Our dual-inspector team guarantees an on-site appointment within 48 hours across 87 Metro Atlanta cities.
              </p>
            </div>

            {/* Pillar 2 */}
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', padding: '2.5rem 2rem', borderRadius: '12px', borderTop: '4px solid var(--color-red)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '1.25rem' }}>02</div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                Same-Day Digital Report Delivery
              </h3>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '1rem', lineHeight: 1.6, flexGrow: 1 }}>
                Your complete digital report is delivered within 24 hours of inspection (usually the same evening). Complete with HD photos, infrared thermal imaging, drone captures, and the 1-click Digital Repair Request List Builder tool for instant GAR repair addendums.
              </p>
            </div>

            {/* Pillar 3 */}
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', padding: '2.5rem 2rem', borderRadius: '12px', borderTop: '4px solid var(--color-gold)', display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '1.25rem' }}>03</div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                Up to $35,000 Warranty &amp; Guarantee Protection
              </h3>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '1rem', lineHeight: 1.6, flexGrow: 1 }}>
                Eliminate closing anxiety. Every standard buyer inspection includes our complimentary $10,000 Elite Master Inspection Warranty ($0 deductible) covering major appliances, structural framing, HVAC, electrical, plumbing, mold, and roof leaks for 90 days from closing, plus InterNACHI&rsquo;s $25,000 Honor Guarantee backing member integrity.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Georgia Due Diligence Timeline Breakdown */}
      <section className="section bg-light" style={{ padding: '4.5rem 0' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '3.5rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>The Due Diligence Timeline</span>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800 }}>How Foresight Wins Back Your 7-Day Window</h2>
          </div>

          <div className="grid grid-2" style={{ gap: '3rem', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                  <span style={{ background: 'var(--color-red)', color: '#fff', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>1</span>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.35rem' }}>Day 1: Binding Contract Acceptance</h3>
                    <p style={{ margin: 0, color: 'var(--color-gray-dark)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                      You book online in 60 seconds or call our priority desk. We confirm your inspection time and coordinate SUPRA key access automatically.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                  <span style={{ background: 'var(--color-red)', color: '#fff', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>2</span>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.35rem' }}>Day 2–3: Dual-Inspector Diagnostic Evaluation</h3>
                    <p style={{ margin: 0, color: 'var(--color-gray-dark)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                      Two certified inspectors evaluate structure, electrical, HVAC, plumbing, roof, and foundation with dedicated parallel coverage with infrared thermal and drones.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                  <span style={{ background: 'var(--color-red)', color: '#fff', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>3</span>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.35rem' }}>Day 3 Evening: Same-Day Report &amp; Repair List Builder</h3>
                    <p style={{ margin: 0, color: 'var(--color-gray-dark)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                      You receive your digital report with prioritized defects, repair estimates, and 1-click clause generation for your agent's GAR amendment.
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
                  <span style={{ background: 'var(--color-gold)', color: 'var(--color-dark)', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>4</span>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 0.35rem' }}>Day 4–7: Confident Negotiation Leverage</h3>
                    <p style={{ margin: 0, color: 'var(--color-gray-dark)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                      Your agent submits the amendment with days to spare, securing repair credits or contractor fixes with zero panic before the deadline expires.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ background: 'var(--color-dark)', color: 'var(--color-white)', padding: '2.5rem', borderRadius: '12px' }}>
              <span className="badge" style={{ background: 'rgba(212,175,55,0.2)', color: 'var(--color-gold)', marginBottom: '1rem', fontSize: '0.85rem' }}>
                Why Solo Inspectors Fail the Clock
              </span>
              <h3 style={{ color: 'var(--color-white)', fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.25rem' }}>
                The "Discount" Inspector Bottleneck
              </h3>
              <p style={{ color: 'var(--color-gray-mid)', fontSize: '1rem', lineHeight: 1.65, marginBottom: '1.5rem' }}>
                A typical solo inspector takes 4+ hours on site and requires 24–48 hours just to type up a PDF report. If they don't inspect until Day 4, you might not receive your report until Day 6 — leaving your agent less than 24 hours to obtain contractor bids and submit the amendment.
              </p>
              <div style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', borderLeft: '4px solid var(--color-red-light)' }}>
                <strong style={{ color: 'var(--color-white)', display: 'block', marginBottom: '0.35rem' }}>
                  The Foresight Difference:
                </strong>
                <p style={{ margin: 0, color: 'var(--color-gray-mid)', fontSize: '0.92rem', lineHeight: 1.5 }}>
                  Two certified inspectors finish the inspection faster and deliver comprehensive findings the same evening, preserving maximum days for your negotiations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Due Diligence FAQs */}
      <section className="section bg-white" style={{ padding: '4.5rem 0' }}>
        <div className="container" style={{ maxWidth: '850px' }}>
          <div className="section-title text-center" style={{ marginBottom: '2.5rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>Common Questions</span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Georgia Due Diligence FAQs</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {dueDiligenceFaqSchema.mainEntity.map((faq, idx) => (
              <details
                key={idx}
                style={{
                  background: 'var(--color-gray-light)',
                  padding: '1.25rem 1.5rem',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0'
                }}
              >
                <summary style={{ fontWeight: 700, fontSize: '1.05rem', cursor: 'pointer', color: 'var(--color-dark)' }}>
                  {faq.name}
                </summary>
                <p style={{ marginTop: '0.75rem', color: 'var(--color-gray-dark)', fontSize: '0.98rem', lineHeight: 1.65, margin: '0.75rem 0 0' }}>
                  {faq.acceptedAnswer.text}
                </p>
              </details>
            ))}
          </div>

          <div style={{ marginTop: '3rem' }}>
            <GooglePreferredSource 
              customTitle="Make Foresight a Preferred Source on Google AI"
              customText="Need Georgia real estate due diligence guides, repair cost benchmarks, and inspection timelines? Click below to make Foresight a preferred source in your Google AI search results so you always find our certified master inspector data first."
            />
          </div>
        </div>
      </section>

      {/* Bottom Conversion Section */}
      <section className="section bg-dark text-white text-center" style={{ padding: '4.5rem 0' }}>
        <div className="container" style={{ maxWidth: '750px' }}>
          <h2 style={{ color: '#FFFFFF', fontSize: '2.4rem', fontWeight: 800, marginBottom: '1rem', textShadow: '0 2px 14px rgba(0,0,0,0.5)' }}>
            Ready to Protect Your Due Diligence Window?
          </h2>
          <p style={{ color: '#F1F5F9', fontSize: '1.15rem', lineHeight: 1.6, marginBottom: '2rem', textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            Book now to lock in your 48-hour inspection slot. Certified Master Inspector Christopher Boykin and our two-inspector team are ready across Metro Atlanta.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a
              href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ padding: '0.95rem 2.25rem', fontSize: '1.1rem', fontWeight: 700 }}
            >
              Book Online 24/7 (Instant Confirmation) &rarr;
            </a>
            <Link
              href="/quote"
              className="btn btn-outline"
              style={{ padding: '0.95rem 2.25rem', fontSize: '1.1rem', borderColor: 'var(--color-white)', color: 'var(--color-white)' }}
            >
              Instant Fee Calculator &rarr;
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
