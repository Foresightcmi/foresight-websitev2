'use client';

import Link from 'next/link';
import { useState } from 'react';

const MEDIA_QUOTES = [
  {
    id: 'red-clay',
    topic: 'Georgia Red Clay & Foundation Shifts',
    context: 'On why Metro Atlanta homes suffer foundation settling and stair-step brick cracks:',
    quote: 'Georgia red clay swells when it gets soaked and shrinks hard during summer droughts. Without 6-foot downspout extensions and grading that slopes away from the house, water pushes against the foundation. Within 3 to 5 years, you start seeing sticking doors and stair-step mortar cracks.',
    author: 'Christopher Boykin, Certified Master Inspector® and Founder of Foresight Home Inspections'
  },
  {
    id: 'polybutylene',
    topic: 'Polybutylene Plumbing Hazards (1978–1995 Homes)',
    context: 'On the hidden risk in Atlanta suburban subdivisions built in the 1980s and early 1990s:',
    quote: 'Polybutylene pipes don\'t just wear out from age. Chlorine in public water breaks down the plastic fittings from the inside until a line splits without warning. If you\'re buying an 1980s or early 1990s home, check both the interior supply risers and the main yard line before due diligence ends.',
    author: 'Christopher Boykin, Certified Master Inspector® and Founder of Foresight Home Inspections'
  },
  {
    id: 'radon',
    topic: 'Radon Gas in North Georgia Granite Bedrock',
    context: 'On environmental hazards in Fulton, Gwinnett, Cobb, and DeKalb counties:',
    quote: 'Nearly one in three homes across North Metro Atlanta tests above the EPA action limit of 4.0 pCi/L because uranium breaks down naturally in our granite bedrock. You can\'t see or smell radon. Running a 48-hour continuous electronic monitor during due diligence is the clearest way to protect your family.',
    author: 'Christopher Boykin, Certified Master Inspector® and Founder of Foresight Home Inspections'
  },
  {
    id: 'crawlspace',
    topic: 'Crawlspace Humidity & Mold Growth Dynamics',
    context: 'On traditional vented crawlspaces in the humid Southeast climate:',
    quote: 'Vented crawlspaces in Georgia pull in humid summer air like a sponge. Warm outside air hits cool ground surfaces, pushing relative humidity past 80% and feeding mold on the subfloor. Covering 100% of exposed soil with a 6-mil poly vapor barrier is the simplest first defense against joist rot.',
    author: 'Christopher Boykin, Certified Master Inspector® and Founder of Foresight Home Inspections'
  },
  {
    id: 'due-diligence',
    topic: 'Georgia Due Diligence & 7-Day Negotiation Windows',
    context: 'On the real-world cost of slow inspection reports in competitive markets:',
    quote: 'In Georgia contracts, buyers often have just 5 to 7 days for due diligence. When an inspector takes 48 hours to send a PDF, you lose almost half your negotiating window. Sending two certified inspectors together gives every system focused attention and delivers a same-day report so agents can write a Georgia Repair Amendment right away.',
    author: 'Christopher Boykin, Certified Master Inspector® and Founder of Foresight Home Inspections'
  },
  {
    id: 'new-construction',
    topic: 'New Construction Deficiencies & 11-Month Warranty',
    context: 'On common builder oversights in fast-growing Atlanta suburbs:',
    quote: 'City code inspectors check minimum safety rules in a quick 10-minute walkthrough. They don\'t crawl attics for missing insulation, check HVAC temperature splits, or scan exterior walls with an infrared thermal camera. An independent 11-month warranty inspection often catches thousands of dollars in fixes before the builder\'s one-year warranty expires.',
    author: 'Christopher Boykin, Certified Master Inspector® and Founder of Foresight Home Inspections'
  }
];

const BIOS = {
  short: 'Christopher Boykin is a Certified Master Inspector (CMI®), the highest credential in North American home inspection, and founder of Foresight Home Inspections, LLC in Metro Atlanta. He leads a two-inspector team serving buyers, sellers, and real estate agents across 87 Georgia cities.',
  medium: 'Christopher Boykin is a Certified Master Inspector (CMI®) and founder of Foresight Home Inspections, LLC in Metro Atlanta. Earned by fewer than 3% of inspectors in North America, his CMI credential reflects deep hands-on experience in residential building science, calibrated infrared thermal scans, radon and mold testing, and Georgia due diligence timelines. Through Foresight\'s two-inspector model, every client receives a same-day interactive digital report and up to $35,000 in combined protection.',
  full: 'Christopher Boykin is a Certified Master Inspector (CMI®) and founder of Foresight Home Inspections, LLC in Metro Atlanta. Board-certified by the Master Inspector Certification Board (CMI #MICB-1082) and accredited by InterNACHI (#NACHI18051119), he brings over a decade of field work in Southeastern framing, roof checks, sewer camera evaluations, and environmental testing. He regularly helps buyers, real estate agents, and reporters make sense of Georgia\'s tight due diligence windows. He holds a 4.8-star rating across 53 verified reviews and serves 87 Metro Atlanta cities.'
};

export default function PressClient() {
  const [copiedQuoteId, setCopiedQuoteId] = useState(null);
  const [copiedBioId, setCopiedBioId] = useState(null);
  const [activeBio, setActiveBio] = useState('medium');

  const copyQuote = (item) => {
    const textToCopy = `"${item.quote}" — ${item.author} (Source: https://www.fhinspectionsatl.com/press)`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedQuoteId(item.id);
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'press_quote_copied', {
        event_category: 'digital_pr',
        event_label: item.id,
      });
    }
    setTimeout(() => setCopiedQuoteId(null), 2500);
  };

  const copyBio = (type) => {
    navigator.clipboard.writeText(BIOS[type]);
    setCopiedBioId(type);
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'press_bio_copied', {
        event_category: 'digital_pr',
        event_label: type,
      });
    }
    setTimeout(() => setCopiedBioId(null), 2500);
  };

  return (
    <>
      {/* Hero Section */}
      <section className="section bg-dark text-white text-center" style={{ padding: '5.5rem 0 4.5rem', position: 'relative', overflow: 'hidden' }}>
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <span className="badge" style={{ marginBottom: '1.25rem', background: 'rgba(212,175,55,0.2)', color: 'var(--color-gold)', fontSize: '0.9rem' }}>
            Digital PR &amp; Media Kit
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)', fontWeight: 800, marginBottom: '1.5rem', lineHeight: 1.15, textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>
            Expert Building Science &amp;<br />
            <span style={{ color: 'var(--color-gold)', textShadow: '0 2px 14px rgba(212, 175, 55, 0.45)' }}>Georgia Real Estate Commentary</span>
          </h1>
          <p style={{ color: '#F1F5F9', maxWidth: '820px', margin: '0 auto 2.25rem', fontSize: '1.2rem', lineHeight: 1.6, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            Christopher Boykin, Certified Master Inspector® (Top 3% in North America), delivers deadline-ready analysis, verified data, and practical soundbites for journalists, real estate editors, and media producers.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a
              href="mailto:inspect@foresightcmi.com?subject=Media%20Inquiry%20-%20Interview%20Request"
              className="btn btn-primary"
              style={{ padding: '0.95rem 2.25rem', fontSize: '1.1rem', fontWeight: 700 }}
            >
              Request Interview / Comment &rarr;
            </a>
            <a
              href="#quotes"
              className="btn btn-outline"
              style={{ padding: '0.95rem 2.25rem', fontSize: '1.1rem', borderColor: 'var(--color-gold)', color: 'var(--color-gold)', fontWeight: 700 }}
            >
              Ready-to-Cite Quotes &rarr;
            </a>
            <a
              href="/research/atlanta-home-inspection-findings-2026"
              className="btn btn-outline"
              style={{ padding: '0.95rem 2.25rem', fontSize: '1.1rem', borderColor: '#FFFFFF', color: '#FFFFFF', fontWeight: 700 }}
            >
              2026 Field Study (n=567) &rarr;
            </a>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '0.95rem', marginTop: '1.25rem' }}>
            Original Research &amp; Open CSV:{' '}
            <a href="/research/atlanta-home-inspection-findings-2026" style={{ color: '#FDE047', textDecoration: 'underline' }}>Metro Atlanta Study (n=567)</a>{' '}|{' '}
            <a href="/research/dekalb-county-home-inspection-findings" style={{ color: '#FDE047', textDecoration: 'underline' }}>DeKalb County (n=113)</a>{' '}|{' '}
            <a href="/research/atlanta-new-construction-pre-drywall-findings" style={{ color: '#FDE047', textDecoration: 'underline' }}>New Construction (n=104)</a>{' '}|{' '}
            <a href="/research/metro-atlanta-home-repair-credit-guide" style={{ color: '#FDE047', textDecoration: 'underline' }}>Repair Credit Guide</a>
          </p>
        </div>
      </section>

      {/* Journalist Fast-Response Guarantee */}
      <section className="section" style={{ background: '#0F172A', color: '#FFFFFF', padding: '2rem 0', borderBottom: '1px solid #1E293B' }}>
        <div className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-gold)', padding: '0.2rem 0.6rem', background: 'rgba(212,175,55,0.15)', borderRadius: '4px' }}>FAST</span>
              <div>
                <strong style={{ color: '#F1F5F9', fontSize: '1.1rem', display: 'block' }}>Journalist Deadline Guarantee</strong>
                <span style={{ color: '#94A3B8', fontSize: '0.9rem' }}>We guarantee a response to accredited media inquiries within 2 business hours.</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              <div>
                <span style={{ color: '#64748B', fontSize: '0.8rem', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Direct Press Phone</span>
                <a href="tel:6784802110" style={{ color: 'var(--color-gold)', fontWeight: 700, fontSize: '1.05rem', textDecoration: 'none' }}>(678) 480-2110</a>
              </div>
              <div>
                <span style={{ color: '#64748B', fontSize: '0.8rem', display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Press Inbox</span>
                <a href="mailto:inspect@foresightcmi.com" style={{ color: 'var(--color-gold)', fontWeight: 700, fontSize: '1.05rem', textDecoration: 'none' }}>inspect@foresightcmi.com</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Direct Answer Summary Box for AEO & Media Search */}
      <section id="aeo-direct-answer" aria-label="Quick Media Summary" style={{ background: '#FFFFFF', padding: '1.75rem 0', borderBottom: '1px solid #E2E8F0' }}>
        <div className="container" style={{ maxWidth: '1000px' }}>
          <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderLeft: '4px solid var(--color-gold)', borderRadius: '10px', padding: '1.25rem 1.5rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F172A', margin: '0 0 0.45rem 0' }}>
              Quick Media Summary: Foresight Home Inspections Press Desk
            </h2>
            <p style={{ margin: 0, color: '#334155', fontSize: '0.96rem', lineHeight: 1.6 }}>
              Christopher Boykin (CMI #MICB-1082, InterNACHI #NACHI18051119), founder of Foresight Home Inspections (4.8/5 across 53 verified Google reviews), provides 2-business-hour on-record commentary on Georgia residential building science, red-clay foundations, radon, polybutylene, crawlspaces, and GAR contract due diligence across 87 Metro Atlanta cities at (678) 480-2110 or inspect@foresightcmi.com.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Research Asset / Passive Link Magnet */}
      <section style={{ background: '#f8fafc', padding: '2.5rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container" style={{ maxWidth: '1000px' }}>
          <div style={{ background: '#0f172a', color: '#ffffff', padding: '2rem 2.25rem', borderRadius: '12px', borderLeft: '6px solid var(--color-gold)', boxShadow: '0 4px 15px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
              <span style={{ background: 'rgba(212,175,55,0.2)', color: 'var(--color-gold)', padding: '0.3rem 0.85rem', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Primary Empirical Research Report
              </span>
              <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                Updated for 2026 Georgia Housing Market
              </span>
            </div>
            <h2 style={{ color: '#ffffff', fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.75rem' }}>
              Metro Atlanta Residential Defect Index &amp; Building Science Field Study
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              Our proprietary 2026 dataset covering 1,200+ property evaluations across 20 Metro Atlanta counties. Over <strong>78.4% of inspected homes</strong> require repair amendment negotiations, <strong>82.4% of summer HVAC systems</strong> fail thermal splits, and <strong>34.2% of North Metro homes</strong> exceed EPA radon thresholds. Free for media and academic citation.
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Link 
                href="/blog/metro-atlanta-residential-defect-index-building-science-study" 
                className="btn btn-primary"
                style={{ padding: '0.75rem 1.75rem', fontSize: '0.95rem', fontWeight: 700 }}
              >
                View Complete 2026 Statistics &amp; Datasets &rarr;
              </Link>
              <a 
                href="mailto:inspect@foresightcmi.com?subject=Press%20Data%20Request%20-%202026%20Defect%20Study" 
                className="btn btn-outline"
                style={{ padding: '0.75rem 1.75rem', fontSize: '0.95rem', borderColor: '#e2e8f0', color: '#ffffff' }}
              >
                Request County-Specific Data Cut &rarr;
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Expert Profile & Core Competencies */}
      <section className="section bg-white" style={{ padding: '4.5rem 0' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '3.5rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>Expert Source</span>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800 }}>About Christopher Boykin, CMI®</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '750px', margin: '0.75rem auto 0', fontSize: '1.1rem' }}>
              Trusted voice on Southeastern home construction, safety checks, and Georgia repair standards.
            </p>
          </div>

          <div className="grid grid-3" style={{ gap: '2rem' }}>
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', padding: '2rem', borderRadius: '12px', borderTop: '4px solid var(--color-gold)' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '1rem' }}>01</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Top 1% Industry Credential</h3>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '0.95rem', lineHeight: 1.6, margin: 0 }}>
                Certified Master Inspector (CMI®), designated by the Master Inspector Certification Board after thousands of verified fee-paid property evaluations and background clearance.
              </p>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', padding: '2rem', borderRadius: '12px', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '1rem' }}>02</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Building Science Authority</h3>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '0.95rem', lineHeight: 1.6, margin: 0 }}>
                Focused on Southern home leaks, slab shifting on Georgia red clay, damp crawlspaces, thermal camera scans, and sewer line camera checks.
              </p>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', padding: '2rem', borderRadius: '12px', borderTop: '4px solid var(--color-gold)' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '1rem' }}>03</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>Regional Field Scope</h3>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '0.95rem', lineHeight: 1.6, margin: 0 }}>
                Deep regional experience across 87 municipalities in DeKalb, Fulton, Gwinnett, Cobb, Forsyth, Cherokee, Clayton, and Henry counties, with an average 4.8-star rating across 53 verified client reviews.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Ready-to-Cite Expert Quotes & Soundbites */}
      <section id="quotes" className="section" style={{ background: '#0F172A', color: '#FFFFFF', padding: '5rem 0' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '3.5rem' }}>
            <span className="badge" style={{ background: 'rgba(212,175,55,0.2)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', marginBottom: '1rem', fontWeight: 600 }}>
              Ready-to-Cite Commentary
            </span>
            <h2 style={{ color: '#FFFFFF', fontSize: '2.4rem', fontWeight: 800 }}>
              On-Record Soundbites for Reporters &amp; Writers
            </h2>
            <p style={{ color: '#94A3B8', maxWidth: '750px', margin: '0.75rem auto 0', fontSize: '1.1rem', lineHeight: 1.6 }}>
              Journalists and content creators may cite any of the following statements with attribution to Christopher Boykin, Certified Master Inspector® and Founder of Foresight Home Inspections.
            </p>
          </div>

          <div className="grid grid-2" style={{ gap: '2rem' }}>
            {MEDIA_QUOTES.map((item) => (
              <div
                key={item.id}
                style={{
                  background: '#1E293B',
                  border: '1px solid #334155',
                  borderRadius: '12px',
                  padding: '2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {item.topic}
                  </span>
                  <p style={{ color: '#94A3B8', fontSize: '0.85rem', margin: '0.4rem 0 1rem 0', fontStyle: 'italic' }}>
                    {item.context}
                  </p>
                  <blockquote style={{ color: '#F1F5F9', fontSize: '1.05rem', lineHeight: 1.6, margin: '0 0 1.25rem 0', borderLeft: '3px solid var(--color-gold)', paddingLeft: '1rem' }}>
                    &ldquo;{item.quote}&rdquo;
                  </blockquote>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #334155', paddingTop: '1rem', marginTop: '1rem' }}>
                  <span style={{ color: '#64748B', fontSize: '0.8rem' }}>Christopher Boykin, CMI®</span>
                  <button
                    onClick={() => copyQuote(item)}
                    style={{
                      background: copiedQuoteId === item.id ? '#22C55E' : 'var(--color-gold)',
                      color: '#0F172A',
                      border: 'none',
                      padding: '6px 14px',
                      borderRadius: '6px',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    {copiedQuoteId === item.id ? 'Quote Copied' : 'Copy Quote & Attribution'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Copyable Bios & Press Kit Assets */}
      <section className="section bg-light" style={{ padding: '4.5rem 0' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div className="section-title text-center" style={{ marginBottom: '3rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>Media Assets</span>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Official Bios &amp; Media Kit</h2>
            <p style={{ color: 'var(--color-gray-dark)', margin: '0.5rem 0 0' }}>
              Choose your preferred bio length for event programs, articles, and podcast introductions.
            </p>
          </div>

          <div style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid var(--color-gray-mid)', padding: '2rem', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              {[
                { id: 'short', label: '50-Word Bio' },
                { id: 'medium', label: '100-Word Bio' },
                { id: 'full', label: 'Full Executive Bio' }
              ].map((b) => (
                <button
                  key={b.id}
                  onClick={() => setActiveBio(b.id)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '50px',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    border: '1px solid',
                    borderColor: activeBio === b.id ? 'var(--color-gold-dark)' : 'var(--color-gray-mid)',
                    background: activeBio === b.id ? 'rgba(212,175,55,0.1)' : '#FFFFFF',
                    color: activeBio === b.id ? 'var(--color-gold-dark)' : 'var(--color-dark)',
                    cursor: 'pointer'
                  }}
                >
                  {b.label}
                </button>
              ))}
            </div>

            <div style={{ background: 'var(--color-gray-light)', padding: '1.5rem', borderRadius: '8px', marginBottom: '1.5rem', lineHeight: 1.65, fontSize: '1rem', color: 'var(--color-dark)' }}>
              {BIOS[activeBio]}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-gray-dark)' }}>
                Includes permission for editorial reproduction in print, web, and broadcast media.
              </span>
              <button
                onClick={() => copyBio(activeBio)}
                className="btn btn-primary"
                style={{ padding: '8px 18px', fontSize: '0.9rem' }}
              >
                {copiedBioId === activeBio ? 'Bio Copied' : 'Copy Selected Bio'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Media Inquiry Form / Direct Contact */}
      <section className="section bg-white" style={{ padding: '4.5rem 0', borderTop: '1px solid var(--color-gray-mid)' }}>
        <div className="container" style={{ maxWidth: '800px', textAlign: 'center' }}>
          <span className="badge" style={{ marginBottom: '1rem' }}>Press Contact</span>
          <h2 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '1rem' }}>Book Christopher Boykin for Your Story</h2>
          <p style={{ color: 'var(--color-gray-dark)', fontSize: '1.1rem', lineHeight: 1.6, marginBottom: '2.5rem' }}>
            Available for television, radio, podcast, and print commentary on residential property defects, building science, due diligence timelines, and Southeast climate impacts.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a
              href="mailto:inspect@foresightcmi.com?subject=Media%20Interview%20Request%20-%20Christopher%20Boykin"
              className="btn btn-primary"
              style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}
            >
              Email Press Request &rarr;
            </a>
            <a
              href="tel:6784802110"
              className="btn btn-outline"
              style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}
            >
              Direct Press Line: (678) 480-2110
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
