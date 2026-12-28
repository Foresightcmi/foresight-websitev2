import Link from 'next/link';
import Image from 'next/image';
import SampleReportPreview from './SampleReportPreview';

export const metadata = {
  title: { absolute: 'Digital Inspection Reports GA | 4 Real Sample Reports' },
  description: 'Browse 4 real Georgia digital home inspection reports (2-story, townhome, farmhouse) with thermal & 4K aerial photos. Two inspectors From $345.',
  keywords: ['digital inspection reports georgia', 'sample home inspection report Atlanta', 'written inspection reports georgia', 'townhome inspection sample atlanta', 'interactive digital sample report', 'home inspection sample Georgia', 'dual inspector report format'],
  alternates: {
    canonical: 'https://www.fhinspectionsatl.com/samples',
  },
  openGraph: {
    title: 'Digital Inspection Reports GA | 4 Real Sample Reports',
    description: 'Browse 4 real Georgia digital home inspection reports (2-story, townhome, farmhouse) with thermal & 4K aerial photos. Two inspectors From $345.',
    url: 'https://www.fhinspectionsatl.com/samples',
    type: 'website',
    images: [{ url: 'https://www.fhinspectionsatl.com/opengraph-image', width: 1200, height: 630, alt: 'Digital Home Inspection Reports Georgia Samples' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Digital Inspection Reports GA | 4 Real Sample Reports',
    description: 'Browse 4 real Georgia digital home inspection reports (2-story, townhome, farmhouse) with thermal & 4K aerial photos. Two inspectors From $345.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
};

export default function SampleReports() {
  const sampleSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Digital Home Inspection Reports Georgia — 4 Real Sample Reports",
    "description": "Interactive library of 4 real sample digital home inspection reports across Metro Atlanta home styles from Foresight Home Inspections.",
    "dateModified": "2026-12-21",
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": ["#aeo-direct-answer", "h1"]
    },
    "publisher": {
      "@id": "https://www.fhinspectionsatl.com/#business"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sampleSchema) }}
      />

      <section className="section bg-dark text-white text-center" style={{ padding: '5rem 0' }}>
        <div className="container">
          <span className="badge" style={{ marginBottom: '1rem', background: 'rgba(212,175,55,0.15)', color: 'var(--color-gold)', border: '1px solid rgba(212,175,55,0.45)', backdropFilter: 'blur(8px)' }}>Transparent Quality Assurance</span>
          <h1 style={{ color: '#FFFFFF', marginBottom: '1rem', textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>Sample Written Inspection Reports &amp; Checklists</h1>
          <p style={{ color: '#F1F5F9', maxWidth: '750px', margin: '0 auto', fontSize: '1.15rem', lineHeight: 1.65, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            You shouldn&apos;t have to guess what your inspection report will look like until after you pay. See a real sample right here, delivered within 24 hours with clear photos, thermal scans, and plain-English repair priorities.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.75rem' }}>
            <Link href="/quote" className="btn btn-primary" style={{ minHeight: '44px' }}>Get Instant Quote (From $345)</Link>
            <a href="tel:678-480-2110" data-call-source="samples_hero" className="btn btn-outline" style={{ borderColor: 'var(--color-gold)', color: 'var(--color-gold)', fontWeight: 700, minHeight: '44px' }}>Call (678) 480-2110</a>
          </div>
        </div>
      </section>

      <section aria-label="Sample report overview" style={{ background: '#F8FAFC', borderBottom: '1px solid #CBD5E1', padding: '1.75rem 0' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          <div style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', borderLeft: '4px solid var(--color-gold)', borderRadius: 'var(--radius-md)', padding: '1.35rem 1.5rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0F172A', margin: '0 0 0.5rem 0' }}>
              What is included in a Foresight digital home inspection report in Georgia?
            </h2>
            <p id="aeo-direct-answer" style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.65, color: '#1E293B' }}>
              Every Foresight Georgia home inspection includes same-day interactive digital report delivery with clear photos, calibrated infrared thermal scans, 4K aerial roof views, and our Digital Repair Request Builder. Each finding uses plain-English priorities so you know what matters before closing. Two inspectors start From $345, condos start From $295, and $35,000 zero-deductible protection comes included.
            </p>
          </div>
        </div>
      </section>

      <section className="section bg-gray-light">
        <div className="container">
          {/* ACTUAL LIVE SAMPLE REPORT SHOWCASE */}
          <div className="card card-premium" style={{ marginBottom: '3.5rem', padding: '2.5rem', background: '#FFFFFF', borderTop: '4px solid var(--color-gold)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1.5rem' }}>
              <div>
                <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.2)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', marginBottom: '0.75rem', fontWeight: 700 }}>
                  4 Real Client Report Examples
                </span>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: '0.25rem 0 0.5rem 0', color: '#0F172A' }}>
                  Browse Sample Reports by Home Style
                </h2>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1.05rem', maxWidth: '750px', lineHeight: 1.6 }}>
                  Pick a home style below to look through a real interactive digital report delivered in Metro Atlanta. Every finding uses calm, plain-English notes sorted into What We Found (Observation), Why It Matters (What Could This Mean), and How to Resolve It Smoothly (Recommendations), paired with photos, videos, and infrared thermal scans. <em>(We&apos;ve removed street addresses, house numbers, and client names to protect privacy.)</em>
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <a
                  href="/sample-report/index.html"
                  target="_blank"
                  rel="nofollow noopener noreferrer"
                  className="btn btn-primary"
                  style={{ padding: '0.85rem 1.75rem', fontSize: '1rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  Open Full Screen Report &rarr;
                </a>
                <a
                  href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                  style={{ padding: '0.85rem 1.75rem', fontSize: '1rem', fontWeight: 700, borderColor: 'var(--color-gold)', color: 'var(--color-gold)' }}
                >
                  Book Inspection &rarr;
                </a>
              </div>
            </div>

            {/* Feature Badges */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem', padding: '1rem', background: '#F8FAFC', borderRadius: '0.75rem', border: '1px solid #E2E8F0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: '#0F172A', fontWeight: 600 }}>
                <span style={{ color: 'var(--color-gold)', fontWeight: 800 }}>✓</span> 4 Different Home Styles
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: '#0F172A', fontWeight: 600 }}>
                <span style={{ color: 'var(--color-gold)', fontWeight: 800 }}>✓</span> 165–220+ Photos Per Report
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: '#0F172A', fontWeight: 600 }}>
                <span style={{ color: 'var(--color-gold)', fontWeight: 800 }}>✓</span> Plain-English 3-Part Format
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: '#0F172A', fontWeight: 600 }}>
                <span style={{ color: 'var(--color-gold)', fontWeight: 800 }}>✓</span> Infrared Thermal Scan Included
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: '#0F172A', fontWeight: 600 }}>
                <span style={{ color: 'var(--color-gold)', fontWeight: 800 }}>✓</span> $35,000 Combined Protection
              </div>
            </div>

            {/* Interactive Client-Activated Sample Report Preview */}
            <SampleReportPreview />
          </div>

          <div className="card card-premium" style={{ marginBottom: '3rem', padding: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2rem', borderBottom: '1px solid var(--color-gray-mid)', paddingBottom: '1.5rem' }}>
              <div>
                <h2 style={{ fontSize: '1.75rem', margin: 0 }}>The 3-Step Reporting System</h2>
                <p style={{ color: 'var(--color-gray-dark)', margin: '0.5rem 0 0 0' }}>Plain English instead of confusing trade jargon, so you know what to fix first.</p>
              </div>
              <a 
                href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn btn-primary"
                style={{ padding: '0.75rem 1.75rem' }}
              >
                Schedule Inspection &rarr;
              </a>
            </div>

            <div className="grid grid-3" style={{ gap: '1.5rem' }}>
              <div style={{ background: 'var(--color-white)', padding: '1.5rem', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--color-red)' }}>
                <div style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-dark)' }}>1. What We Found (Observation)</div>
                <p style={{ fontSize: '0.95rem', color: 'var(--color-gray-dark)', lineHeight: 1.5 }}>
                  Plain, clear factual notes describing what we saw, while also pointing out what looks solid and intact from our visible vantage point.
                </p>
              </div>
              <div style={{ background: 'var(--color-white)', padding: '1.5rem', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--color-dark)' }}>
                <div style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-dark)' }}>2. Why It Matters (What Could This Mean)</div>
                <p style={{ fontSize: '0.95rem', color: 'var(--color-gray-dark)', lineHeight: 1.5 }}>
                  Calm, plain-English context on how an item could affect daily comfort, safety, or future upkeep, without guesswork or alarmist wording.
                </p>
              </div>
              <div style={{ background: 'var(--color-white)', padding: '1.5rem', borderRadius: 'var(--radius-md)', borderLeft: '4px solid #34d399' }}>
                <div style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-dark)' }}>3. How to Resolve It Smoothly (Recommendations)</div>
                <p style={{ fontSize: '0.95rem', color: 'var(--color-gray-dark)', lineHeight: 1.5 }}>
                  Straightforward, constructive next steps naming the right qualified licensed trade pro to evaluate and address each item before closing.
                </p>
              </div>
            </div>
          </div>

          <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Sample Report Highlights</h2>
          <div className="grid grid-2" style={{ gap: '2rem', marginBottom: '4rem' }}>
            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-red)', padding: '0.2rem 0.5rem', background: 'var(--color-red-light)', borderRadius: '4px' }}>IR</span>
                <h3 style={{ margin: 0 }}>Infrared Thermal Imaging Scan</h3>
              </div>
              <p style={{ color: 'var(--color-gray-dark)', lineHeight: 1.6 }}>
                Included free on every full inspection. Calibrated infrared thermal cameras spot hidden leaks behind drywall, missing insulation, and hot circuit breakers that a visual check alone would miss.
              </p>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-gold)', padding: '0.2rem 0.5rem', background: 'rgba(212,175,55,0.15)', borderRadius: '4px' }}>CMI</span>
                <h3 style={{ margin: 0 }}>Two Inspectors on Site</h3>
              </div>
              <p style={{ color: 'var(--color-gray-dark)', lineHeight: 1.6 }}>
                Having two certified inspectors working side by side gives your home double the focus with zero solo fatigue. Same-day digital delivery keeps you ahead of Georgia&apos;s tight 5-to-10 day due diligence window.
              </p>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════════════════
              VISUAL DIAGNOSTIC ASSETS & INFOGRAPHICS (Image Link Authority)
          ═══════════════════════════════════════════════════════════════ */}
          <div style={{ marginBottom: '4rem' }}>
            <div className="section-title text-center" style={{ marginBottom: '2.5rem' }}>
              <span className="badge" style={{ marginBottom: '0.75rem' }}>Educational Visual Assets</span>
              <h2>Georgia Due Diligence & Home Inspection Infographics</h2>
              <p style={{ color: 'var(--color-gray-dark)', maxWidth: '750px', margin: '0.5rem auto 0', fontSize: '1.05rem' }}>
                Free visual guides and decision frameworks for Georgia homebuyers, realtors, and property investors.
              </p>
            </div>

            <div className="grid grid-3" style={{ gap: '1.5rem', marginBottom: '2.5rem' }}>
              {/* Infographic Card 1 */}
              <div className="card card-premium" style={{ background: '#FFFFFF', padding: '1.75rem', borderTop: '4px solid var(--color-red)' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '0.5rem' }}>01</div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.75rem', color: 'var(--color-dark)' }}>
                  Georgia 7-Day Due Diligence Flowchart
                </h3>
                <p style={{ fontSize: '0.925rem', color: 'var(--color-gray-dark)', lineHeight: 1.6, marginBottom: '1rem' }}>
                  A clear timeline from contract binding to your two-inspector visit, same-day report review, and submitting your Georgia Repair Amendment.
                </p>
                <div style={{ padding: '0.75rem', background: 'var(--color-gray-light)', borderRadius: '6px', fontSize: '0.8rem', color: '#475569' }}>
                  <strong>Key Takeaway:</strong> Schedule within 48h to preserve at least 3 full days for contractor bids and repair negotiations.
                </div>
              </div>

              {/* Infographic Card 2 */}
              <div className="card card-premium" style={{ background: '#FFFFFF', padding: '1.75rem', borderTop: '4px solid var(--color-gold)' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '0.5rem' }}>02</div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.75rem', color: 'var(--color-dark)' }}>
                  Thermal Temperature Scan Guide
                </h3>
                <p style={{ fontSize: '0.925rem', color: 'var(--color-gray-dark)', lineHeight: 1.6, marginBottom: '1rem' }}>
                  Shows how a 5°F to 10°F temperature shift spots hidden pipe leaks behind tile, missing wall insulation, and overloaded electrical breakers.
                </p>
                <div style={{ padding: '0.75rem', background: 'var(--color-gray-light)', borderRadius: '6px', fontSize: '0.8rem', color: '#475569' }}>
                  <strong>Key Takeaway:</strong> Thermal cameras spot hidden water leaks without cutting open drywall.
                </div>
              </div>

              {/* Infographic Card 3 */}
              <div className="card card-premium" style={{ background: '#FFFFFF', padding: '1.75rem', borderTop: '4px solid var(--color-dark)' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '0.5rem' }}>03</div>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.75rem', color: 'var(--color-dark)' }}>
                  Atlanta Red Clay Soil &amp; Foundation Guide
                </h3>
                <p style={{ fontSize: '0.925rem', color: 'var(--color-gray-dark)', lineHeight: 1.6, marginBottom: '1rem' }}>
                  Explains stair-step brick cracks, water pressure on basement walls, and shifting soil across North Georgia neighborhoods.
                </p>
                <div style={{ padding: '0.75rem', background: 'var(--color-gray-light)', borderRadius: '6px', fontSize: '0.8rem', color: '#475569' }}>
                  <strong>Key Takeaway:</strong> Proper 6-foot gutter discharge prevents 85% of soil expansion settlement defects.
                </div>
              </div>
            </div>

            {/* Media Kit & Embed Attribution Box */}
            <div style={{ background: 'var(--color-dark)', color: '#FFFFFF', padding: '2rem', borderRadius: 'var(--radius-lg)', textAlign: 'left' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                <h3 style={{ color: '#FFFFFF', margin: 0, fontSize: '1.25rem' }}>
                  Realtors &amp; Publishers: Embed Our Inspection Data
                </h3>
                <span style={{ fontSize: '0.85rem', background: 'rgba(255,255,255,0.1)', padding: '0.3rem 0.8rem', borderRadius: '50px' }}>
                  Creative Commons Attribution License
                </span>
              </div>
              <p style={{ color: 'var(--color-gray-mid)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
                Feel free to share our sample report summaries, local cost ranges, and due-diligence timelines on your real estate blog or buyer guides with a link back to Foresight Home Inspections.
              </p>
              <div style={{ background: 'rgba(0,0,0,0.5)', padding: '1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'monospace', fontSize: '0.85rem', overflowX: 'auto', color: '#38bdf8' }}>
                {`<!-- Foresight Home Inspections Attribution Badge -->\n<a href="https://www.fhinspectionsatl.com" target="_blank" rel="noopener">\n  <img src="https://www.fhinspectionsatl.com/images/Logopng.png" alt="Foresight Home Inspections Atlanta Certified Master Inspector" width="200" height="150" />\n</a>\n<p>Inspection data provided by <a href="https://www.fhinspectionsatl.com">Foresight Home Inspections Atlanta</a></p>`}
              </div>
            </div>
          </div>

          <div style={{ background: 'var(--color-white)', padding: '3rem 2rem', borderRadius: 'var(--radius-lg)', textAlign: 'center', boxShadow: 'var(--shadow-md)' }}>
            <h2 style={{ marginBottom: '1rem' }}>Ready for Your Clear Digital Report?</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '600px', margin: '0 auto 2rem', fontSize: '1.05rem' }}>
              Book your two-inspector home inspection online anytime. Every full residential inspection includes up to $35,000 in combined protection ($10,000 Elite Master Inspection Warranty plus InterNACHI&apos;s $25,000 Honor Guarantee).
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a 
                href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn btn-primary"
                style={{ padding: '0.85rem 2rem' }}
              >
                Schedule Online 24/7 &rarr;
              </a>
              <Link href="/quote" className="btn btn-outline" style={{ padding: '0.85rem 2rem' }}>
                Instant Quote Calculator &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
