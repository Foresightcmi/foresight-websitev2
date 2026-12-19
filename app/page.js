import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { preload } from 'react-dom';
import ProcessSteps from './components/ProcessSteps';
import LatestPosts from './components/LatestPosts';

const HomeVideoPlayer = dynamic(() => import('./components/HomeVideoPlayer'));
const NewsletterSignup = dynamic(() => import('./components/NewsletterSignup'));

import TrueValueComparison from './components/TrueValueComparison';
import Testimonials from './components/Testimonials';
import LazyThermalSlider from './components/LazyThermalSlider';
import FaqSearch from './components/FaqSearch';

export const metadata = {
  title: {
    absolute: 'Atlanta Home Inspection & Certified Inspectors | From $345',
  },
  description: '4.8★ full home inspections in Atlanta, GA from $345 ($295 condos). Two certified inspectors on every home, free thermal & aerial scans, and $35,000 coverage.',
  keywords: [
    'full home inspection',
    'home inspection Atlanta GA',
    'home inspectors atlanta',
    'home inspectors atlanta ga',
    'residential home inspector in atlanta, ga',
    'greater atlanta home inspectors',
    'certified home inspector Atlanta',
    'certified master inspector Atlanta',
    'two inspector team Atlanta',
    'home inspection cost Atlanta',
    'radon testing Atlanta GA',
    'termite inspection Atlanta GA',
    'pool and spa inspection Atlanta',
    'sewer scope inspection Atlanta',
    'thermal imaging home inspection Atlanta',
    'aerial roof inspection Atlanta',
    '11 month warranty inspection Atlanta',
    'new construction inspection Atlanta',
    'pre-listing seller inspection Atlanta',
    'historic home inspection Atlanta',
    'due diligence home inspection Georgia',
    'short term rental STR inspection Atlanta',
    'crawlspace moisture inspection Atlanta'
  ],
  alternates: { canonical: 'https://www.fhinspectionsatl.com' },
  openGraph: {
    title: 'Foresight Home Inspections | Two Inspectors on Every Job',
    description: 'Atlanta home inspections led by a Certified Master Inspector®. Two inspectors. Up to $35,000 in warranty & guarantee protection included. Serving Metro Atlanta and surrounding North Georgia.',
    url: 'https://www.fhinspectionsatl.com',
    siteName: 'Foresight Home Inspections',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: 'https://www.fhinspectionsatl.com/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Foresight Home Inspections — Two Certified Inspectors on Every Job in Metro Atlanta',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Foresight Home Inspections | Two Inspectors on Every Job',
    description: 'Atlanta home inspections led by a Certified Master Inspector®. Two inspectors. Up to $35,000 in warranty & guarantee protection included. Serving Metro Atlanta and surrounding North Georgia.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
};

export const HOME_FAQS = [
  {
    q: "How much does a certified home inspection cost in Metro Atlanta?",
    a: "A home inspection with Foresight starts From $345 for a house and From $295 for a condo or townhome, scaling with square footage. Pre-Listing and 11-Month Builder Warranty checks also start From $345. Phase 1 Pre-Drywall starts From $275, and Final New Construction starts From $400. Homes 50 or more years old, unfinished crawlspaces, and unfinished basements add $75 each. Call (678) 480-2110 for quotes on radon, sewer scope, mold, pool, or termite services."
  },
  {
    q: "Does Foresight Home Inspections provide mold testing and air quality sampling?",
    a: "Yes. We offer certified mold testing and indoor air quality sampling across Metro Atlanta (Call (678) 480-2110 for Quote). Baseline testing pairs two indoor living-zone air samples against an outdoor control baseline, with optional surface swabs if you see staining. An independent, accredited microbiology lab analyzes every cassette and returns spore counts in 24 to 48 hours. Your included $10,000 Elite Master Inspection Warranty also adds up to $2,250 in mold remediation coverage."
  },
  {
    q: "Why does Foresight send two home inspectors on every job?",
    a: "Buying a home is too big a decision to rush with one tired set of eyes. We send two certified inspectors to every property at no extra cost. One inspects the roof, structure, foundation, and exterior while the other tests electrical panels, plumbing, and HVAC. Splitting the work gives your home twice the focus without solo-inspector fatigue."
  },
  {
    q: "What does Christopher Boykin's Certified Master Inspector® credential mean?",
    a: "Georgia doesn't require a state license for home inspectors, so credentials matter. Christopher Boykin holds the Certified Master Inspector® (CMI #MICB-1082) designation, the highest credential in North America. It verifies over 1,000 fee-paid inspections or equivalent hours, background vetting, continuing education, and strict InterNACHI Standards of Practice."
  },
  {
    q: "What is the difference between a solo home inspection and Foresight's two-inspector team?",
    a: "Georgia doesn't license home inspectors, so quality varies a lot. One solo inspector often spends four or more hours walking a house alone, getting tired near the end, and charging extra for thermal or aerial roof photos. With Foresight, two certified inspectors split the work at the same time. You get calibrated infrared thermal scans, 4K aerial roof photos, a same-day digital report, and up to $35,000 in protection."
  },
  {
    q: "What is covered under Foresight's up to $35,000 in warranties and guarantees?",
    a: "Every full residential inspection includes two layers of backing at no extra cost. First is the $10,000 Elite Master Inspection Warranty ($0 deductible), active for 90 days after closing or 120 days from inspection. It covers major appliances up to $2,250 with no age limits, plus up to $2,250 each for structure, HVAC/plumbing/electrical, and mold remediation, and $1,000 for roof leaks. Second is InterNACHI's $25,000 Honor Guarantee protecting your personal property."
  },
  {
    q: "What areas does Foresight Home Inspections serve?",
    a: "We inspect homes across 87 cities in 20 Metro Atlanta counties within 50 miles of Lithonia. That includes Atlanta, Decatur, Sandy Springs, Alpharetta, Johns Creek, Roswell, Marietta, Smyrna, Lawrenceville, and surrounding North Georgia communities."
  },
  {
    q: "How quickly will I receive my home inspection report?",
    a: "Most days, you'll have your interactive digital report the same evening, and always within 24 hours. Every report includes high-resolution photos, thermal images, plain-English summaries, and our Digital Repair Request Builder for your Georgia Repair Amendment."
  },
  {
    q: "When should I schedule a new construction home inspection in Atlanta?",
    a: "For a new build, we recommend three independent checkpoints: pre-pour foundation, Phase 1 Pre-Drywall framing (From $275), and Final New Construction before closing (From $400). Our two-inspector team gives you a clear, code-referenced punch list so your builder fixes issues before you get the keys."
  },
  {
    q: "How do I schedule a certified home inspection near me in Metro Atlanta?",
    a: "You can book online 24/7 or call (678) 480-2110, Monday through Saturday, with Sunday inspections available By Appointment Only. Every full inspection includes two certified inspectors, calibrated infrared thermal scans, 4K aerial roof photos, and 24-hour digital reports."
  },
  {
    q: "Can I get an itemized repair cost estimate for contractor repairs?",
    a: "Yes. Standard Georgia inspections follow InterNACHI Standards of Practice, so inspectors report defects rather than repair prices by default. If you'd like hard numbers for seller negotiations, we offer an optional Itemized Contractor Repair Cost Estimate (Call (678) 480-2110 for Quote). It uses regional contractor cost data and includes plain sample wording for your Georgia Repair Amendment, even if another company did your inspection."
  }
];

export default function Home() {
  preload('/images/luxury-home-mobile.webp', {
    as: 'image',
    type: 'image/webp',
    media: '(max-width: 640px)',
    fetchPriority: 'high',
  });
  preload('/images/luxury-home.webp', {
    as: 'image',
    type: 'image/webp',
    media: '(min-width: 641px)',
    fetchPriority: 'high',
  });
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": "https://www.fhinspectionsatl.com/#webpage",
        "url": "https://www.fhinspectionsatl.com",
        "name": "Foresight Home Inspections | Certified Master Inspector® | Atlanta GA",
        "description": "Two certified inspectors on every job. Led by a Certified Master Inspector® providing thorough home inspections across Metro Atlanta.",
        "dateModified": "2026-12-05",
        "isPartOf": { "@id": "https://www.fhinspectionsatl.com/#website" },
        "about": { "@id": "https://www.fhinspectionsatl.com/#business" },
        "relatedLink": [
          "https://www.fhinspectionsatl.com/videos",
          "https://www.fhinspectionsatl.com/videos/complete-home-systems-diagnostic",
          "https://www.fhinspectionsatl.com/due-diligence",
          "https://www.fhinspectionsatl.com/services/buyer-inspection"
        ],
        "speakable": {
          "@type": "SpeakableSpecification",
          "cssSelector": [".hero-heading", ".hero-description", "#aeo-direct-answer"]
        }
      },
      {
        "@type": "FAQPage",
        "mainEntity": HOME_FAQS.map((item) => ({
          "@type": "Question",
          "name": item.q,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": item.a
          }
        }))
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <section className="hero hero-section-responsive">
        {/* Full-bleed background image */}
        <picture>
          <source media="(min-width: 641px)" srcSet="/images/luxury-home.webp" type="image/webp" />
          <source media="(max-width: 640px)" srcSet="/images/luxury-home-mobile.webp" type="image/webp" />
          <img
            src="/images/luxury-home-mobile.webp"
            alt="Luxury Atlanta GA Estate Home Inspected by Foresight Home Inspections"
            width={400}
            height={222}
            fetchPriority="high"
            loading="eager"
            decoding="async"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 40%' }}
          />
        </picture>
        {/* Dark gradient overlay for text readability */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(15,23,42,0.82) 0%, rgba(15,23,42,0.68) 40%, rgba(15,23,42,0.85) 100%)', zIndex: 1 }} />

        <div className="container" style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          <span className="badge hero-eyebrow-badge">
            TWO-INSPECTOR CMI HOME INSPECTIONS ACROSS METRO ATLANTA
          </span>

          <h1 className="hero-heading">
            Atlanta Full Home Inspections<br />
            <span style={{ color: '#FDE047', display: 'inline-block' }}>
              Two Certified Inspectors on Every Job.
            </span>
          </h1>

          <p className="hero-description">
            Buying a home in Metro Atlanta is a big decision, and Georgia&apos;s 5-to-10 day due diligence window moves fast. Led by Certified Master Inspector® Christopher Boykin, we send two certified inspectors to every home across 20 counties. Every visit includes calibrated infrared thermal scans, 4K aerial roof photos, and up to $35,000 in warranty protection.
          </p>

          <div className="hero-cta-group">
            <Link prefetch={false} href="/quote" className="btn btn-gold hero-cta-primary">
              Get Instant Quote
            </Link>
            <a href="tel:678-480-2110" className="btn btn-outline-light hero-cta-secondary">
              Call (678) 480-2110
            </a>
          </div>

          <div className="hero-sub-links">
            <a
              href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-text-link"
            >
              Schedule Online 24/7 &rarr;
            </a>
            <span className="hero-link-sep" aria-hidden="true">&bull;</span>
            <a href="#field-video" className="hero-text-link">
              Watch Atlanta Inspection Video
            </a>
          </div>

          <div className="hero-trust-row">
            <a
              href="https://g.page/r/CaK5MZOz_FBtEBM/review"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-trust-rating"
            >
              <span style={{ color: 'var(--color-gold)', letterSpacing: '2px' }} aria-hidden="true">★★★★★</span>
              <span>4.8/5 Rating &bull; 53 Verified Google Reviews</span>
            </a>
            <span className="hero-link-sep" aria-hidden="true">&bull;</span>
            <span className="hero-trust-perk">
              ✓ Free Utilities Plus Concierge ($150 Value)
            </span>
          </div>

          <div className="hero-credentials-container">
            <div className="hero-credentials-eyebrow">
              <span>Board-Certified Master Accreditations</span>
            </div>

            <div className="hero-credentials-dock">
              {/* PRIMARY TIER: Certified Master Inspector (CMI), 10+ Years Experience, InterNACHI CPI */}
              <div className="hero-credentials-primary-row">
                {/* Certified Master Inspector (CMI) */}
                <div className="hero-cred-card hero-cred-featured">
                  <Image
                    src="/images/cmi_logo.webp"
                    alt="Certified Master Inspector Christopher Boykin"
                    width={160}
                    height={160}
                    sizes="(max-width: 768px) 115px, 155px"
                    className="hero-cred-img-cmi"
                    loading="eager"
                  />
                  <div className="hero-cred-caption">
                    <span className="hero-cred-title">Certified Master Inspector®</span>
                    <span className="hero-cred-sub">Highest Designation in North America</span>
                    <span className="hero-cred-tag">Top 3% In Nation</span>
                  </div>
                </div>

                {/* 10+ Years Experience Badge */}
                <div className="hero-cred-card hero-cred-exp">
                  <span className="hero-cred-exp-num">10+</span>
                  <span className="hero-cred-exp-text">Years Trusted<br />Metro Atlanta Experience</span>
                </div>

                {/* InterNACHI Certified Professional Inspector (CPI) */}
                <div className="hero-cred-card hero-cred-featured">
                  <Image
                    src="/images/cpi_logo.webp"
                    alt="InterNACHI Certified Professional Inspector"
                    width={160}
                    height={160}
                    sizes="(max-width: 768px) 115px, 155px"
                    className="hero-cred-img-primary"
                    loading="eager"
                  />
                  <div className="hero-cred-caption">
                    <span className="hero-cred-title">InterNACHI® Certified</span>
                    <span className="hero-cred-sub">InterNACHI® Standards of Practice</span>
                    <span className="hero-cred-tag">Board-Accredited</span>
                  </div>
                </div>
              </div>

              {/* SECONDARY TIER: Specialized Diagnostic Certifications (Collapsed by Default) */}
              <details className="hero-secondary-certs">
                <summary className="hero-secondary-certs-summary">
                  <span>See Our 4 Extra InterNACHI® Certifications</span>
                  <span className="hero-secondary-certs-chevron" aria-hidden="true" />
                </summary>
                <div className="hero-credentials-secondary-row">
                  {/* Infrared Certified - High Contrast White Text */}
                  <div className="hero-cred-subcard">
                    <Image
                      src="/images/infrared-certified-white-text.webp"
                      alt="InterNACHI Infrared Certified Inspector"
                      width={130}
                      height={130}
                      sizes="(max-width: 768px) 95px, 120px"
                      className="hero-cred-img-secondary"
                    />
                    <span className="hero-cred-sublabel">Infrared Thermal Certified</span>
                  </div>

                  {/* Moisture Intrusion Specialist */}
                  <div className="hero-cred-subcard">
                    <Image
                      src="/images/internachi_moisture_intrusion_inspector.webp"
                      alt="InterNACHI Certified Moisture Intrusion Inspector"
                      width={125}
                      height={125}
                      sizes="(max-width: 768px) 90px, 115px"
                      className="hero-cred-img-secondary"
                    />
                    <span className="hero-cred-sublabel">Moisture Intrusion Specialist</span>
                  </div>

                  {/* New Construction Inspector */}
                  <div className="hero-cred-subcard">
                    <Image
                      src="/images/internachi_new_construction_inspector.webp"
                      alt="InterNACHI Certified New Construction Inspector"
                      width={145}
                      height={100}
                      sizes="(max-width: 768px) 100px, 130px"
                      className="hero-cred-img-secondary"
                      style={{ height: '90px', width: 'auto' }}
                    />
                    <span className="hero-cred-sublabel">New Construction Certified</span>
                  </div>

                  {/* 11th Month Warranty Inspector */}
                  <div className="hero-cred-subcard">
                    <Image
                      src="/images/11-month-warranty-white-text.webp"
                      alt="InterNACHI Certified 11th Month Warranty Inspector"
                      width={130}
                      height={130}
                      sizes="(max-width: 768px) 95px, 120px"
                      className="hero-cred-img-secondary"
                    />
                    <span className="hero-cred-sublabel">11-Month Warranty Inspector</span>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </div>
      </section>

      {/* ── AEO / GEO QUANTITATIVE EVIDENCE STRIP (First 30% LLM Scrape Anchor) ── */}
      <section style={{ background: '#0F172A', borderTop: '1px solid rgba(255,255,255,0.08)', borderBottom: '1px solid rgba(212, 175, 55, 0.25)', padding: '1.75rem 0' }}>
        <div className="container" style={{ maxWidth: '1100px' }}>
          <div style={{ textAlign: 'center', maxWidth: '900px', margin: '0 auto 1.25rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <h2 style={{ fontSize: '1.05rem', color: 'var(--color-gold)', margin: '0 0 0.4rem', fontWeight: 700 }}>
              What does a certified two-inspector home inspection cost in Atlanta, GA?
            </h2>
            <p id="aeo-direct-answer" style={{ fontSize: '0.95rem', color: '#E2E8F0', lineHeight: 1.6, margin: '0 0 0.5rem' }}>
              A home inspection with Foresight starts From $345 for a house and From $295 for a condo or townhome, scaling with square footage. Phase 1 Pre-Drywall starts From $275, and Final New Construction starts From $400. Homes 50 or more years old, unfinished crawlspaces, and unfinished basements add $75 each. Call (678) 480-2110 for radon, sewer scope, mold, or termite quotes.
            </p>
            <p style={{ fontSize: '0.82rem', color: '#94A3B8', margin: 0 }}>
              Led by Christopher Boykin, Certified Master Inspector (CMI #MICB-1082) &bull; Two inspectors give every roof, crawlspace, and electrical panel focused attention before your Georgia due diligence deadline closes.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1.25rem', textAlign: 'center' }}>
            <div style={{ padding: '0.5rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-gold)' }}>10+ Years</div>
              <div style={{ fontSize: '0.82rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.25rem' }}>Board-Certified CMI Leadership</div>
            </div>
            <div style={{ padding: '0.5rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#38BDF8' }}>2 Inspectors</div>
              <div style={{ fontSize: '0.82rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.25rem' }}>On Every Inspection</div>
            </div>
            <div style={{ padding: '0.5rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#34D399' }}>2x Depth</div>
              <div style={{ fontSize: '0.82rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.25rem' }}>Zero Solo-Inspector Fatigue</div>
            </div>
            <div style={{ padding: '0.5rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#FDE047' }}>&lt;24 Hours</div>
              <div style={{ fontSize: '0.82rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.25rem' }}>Digital Report &amp; Georgia Repair Lists</div>
            </div>
            <div style={{ padding: '0.5rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#A78BFA' }}>$35,000</div>
              <div style={{ fontSize: '0.82rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.25rem' }}>Warranty Protection ($0 Deductible)</div>
            </div>
            <div style={{ padding: '0.5rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#F87171' }}>87 Cities</div>
              <div style={{ fontSize: '0.82rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '0.25rem' }}>Across 20 Metro Atlanta Counties</div>
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO SHOWCASE SECTION (Home Systems Commercial & Field Proof) */}
      <section id="field-video" className="section bg-dark text-white" style={{ padding: '4.5rem 0', position: 'relative', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '2.5rem' }}>
            <span className="badge" style={{ background: 'rgba(211,47,47,0.2)', color: 'var(--color-red-light)', marginBottom: '0.75rem', fontSize: '0.85rem' }}>
              Atlanta Home Inspection Videos
            </span>
            <h2 style={{ color: 'var(--color-white)', fontSize: '2.4rem', fontWeight: 800 }}>
              Atlanta Home Inspection Videos: Watch Our Two-Inspector Team
            </h2>
            <p style={{ color: 'var(--color-gray-mid)', maxWidth: '720px', margin: '0.5rem auto 0', fontSize: '1.05rem', lineHeight: 1.6 }}>
              Wondering what really happens during a two-inspector visit? Watch Lead Certified Master Inspector® Christopher Boykin walk through a home&apos;s roof, panel, plumbing, and HVAC in the field.
            </p>
          </div>

          <div style={{ maxWidth: '980px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: '2.5rem', alignItems: 'center' }}>
            {/* 9:16 Video Player Container */}
            <HomeVideoPlayer />

            {/* Video Feature & Direct-Response Summary */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ background: '#0F172A', border: '1px solid rgba(212, 175, 55, 0.25)', borderRadius: 'var(--radius-md)', padding: '1.75rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  What You Will See In This Field Inspection
                </span>
                <ul style={{ listStyle: 'none', padding: 0, margin: '1rem 0 0 0', display: 'flex', flexDirection: 'column', gap: '0.9rem', color: '#E2E8F0', fontSize: '0.95rem' }}>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                    <span style={{ color: 'var(--color-gold)', fontSize: '1.1rem' }}>✓</span>
                    <div><strong>Complete Home Systems Evaluation:</strong> Roof, framing, electrical panel, plumbing, and HVAC checked in depth.</div>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                    <span style={{ color: 'var(--color-gold)', fontSize: '1.1rem' }}>✓</span>
                    <div><strong>Two Certified Inspectors:</strong> Lead CMI® on site with senior inspector for dedicated structural + mechanical coverage and zero solo fatigue.</div>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                    <span style={{ color: 'var(--color-gold)', fontSize: '1.1rem' }}>✓</span>
                    <div><strong>Included Thermal &amp; Roof Tools:</strong> Free infrared thermal imaging and 4K aerial roof photos.</div>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                    <span style={{ color: 'var(--color-gold)', fontSize: '1.1rem' }}>✓</span>
                    <div><strong>Up to $35,000 Protection:</strong> $10,000 Master Warranty ($0 deductible) + InterNACHI® $25,000 Honor Guarantee.</div>
                  </li>
                </ul>
              </div>

              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <a
                  href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-gold"
                  style={{ padding: '0.9rem 2rem', fontSize: '1rem', flexGrow: 1, textAlign: 'center' }}
                >
                  Schedule Your Inspection
                </a>
                <Link
                  prefetch={false}
                  href="/quote"
                  className="btn btn-outline-light"
                  style={{ padding: '0.9rem 2rem', fontSize: '1rem', flexGrow: 1, textAlign: 'center' }}
                >
                  Instant Quote
                </Link>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.55rem', marginTop: '0.25rem' }}>
                <Link
                  prefetch={false}
                  href="/videos"
                  style={{
                    color: 'var(--color-gold)',
                    fontSize: '0.96rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px'
                  }}
                >
                  Browse All 9 Atlanta Home Inspection Videos &rarr;
                </Link>
                <Link
                  prefetch={false}
                  href="/videos/complete-home-systems-diagnostic"
                  style={{
                    color: '#CBD5E1',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px'
                  }}
                >
                  Watch Full Systems Walkthrough &amp; Transcript &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── QUICK NAVIGATION FOR BUYERS & AGENTS ── */}
      <section className="section bg-white" style={{ padding: '4rem 0', borderBottom: '1px solid #E2E8F0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 2.5rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem', fontWeight: 700 }}>
              Start Here
            </span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.75rem' }}>
              What Brings You Here Today?
            </h2>
            <p style={{ color: '#475569', fontSize: '1.05rem', lineHeight: 1.6, margin: 0 }}>
              Pick where you&apos;d like to start. Whether you spotted a red flag at a showing, want to check Christopher Boykin&apos;s credentials, or need to estimate repair costs, you&apos;ll find plain answers here.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem' }}>
            <Link
              prefetch={false}
              href="/homebuyer-red-flags"
              className="card"
              style={{ padding: '1.65rem', background: '#FFF5F5', border: '1px solid #FECACA', borderTop: '4px solid var(--color-red)', borderRadius: 'var(--radius-lg)', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--color-red)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Spotted a Warning Sign?
                </span>
                <h3 style={{ fontSize: '1.18rem', fontWeight: 800, color: '#0F172A', margin: '0.4rem 0 0.6rem' }}>
                  Homebuyer Red Flags &amp; Warning Signs
                </h3>
                <p style={{ fontSize: '0.92rem', color: '#334155', lineHeight: 1.55, margin: 0 }}>
                  Smell musty air in a crawlspace, or spot brick cracks or an old breaker box? See what they mean in plain English.
                </p>
              </div>
              <span style={{ marginTop: '1rem', fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-red)' }}>
                Check Common Red Flags →
              </span>
            </Link>

            <Link
              prefetch={false}
              href="/about/christopher-boykin"
              className="card"
              style={{ padding: '1.65rem', background: '#F8FAFC', border: '1px solid #CBD5E1', borderTop: '4px solid var(--color-gold)', borderRadius: 'var(--radius-lg)', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#92400E', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Meet Your Lead Inspector
                </span>
                <h3 style={{ fontSize: '1.18rem', fontWeight: 800, color: '#0F172A', margin: '0.4rem 0 0.6rem' }}>
                  Meet Christopher Boykin, CMI &amp; Our Two-Inspector Team
                </h3>
                <p style={{ fontSize: '0.92rem', color: '#334155', lineHeight: 1.55, margin: 0 }}>
                  Check CMI #MICB-1082 &amp; InterNACHI #NACHI18051119 credentials and see how two certified inspectors cover every home.
                </p>
              </div>
              <span style={{ marginTop: '1rem', fontSize: '0.88rem', fontWeight: 700, color: '#0F172A' }}>
                View CMI Profile &amp; CV →
              </span>
            </Link>

            <Link
              prefetch={false}
              href="/repair-credit-calculator"
              className="card"
              style={{ padding: '1.65rem', background: '#F8FAFC', border: '1px solid #CBD5E1', borderTop: '4px solid var(--color-gold)', borderRadius: 'var(--radius-lg)', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#92400E', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Due Diligence ROI
                </span>
                <h3 style={{ fontSize: '1.18rem', fontWeight: 800, color: '#0F172A', margin: '0.4rem 0 0.6rem' }}>
                  Estimate Seller Repair Credits
                </h3>
                <p style={{ fontSize: '0.92rem', color: '#334155', lineHeight: 1.55, margin: 0 }}>
                  Compare $1,250–$14,200+ in typical Metro Atlanta repair costs on a Georgia Repair Amendment against a From $345 inspection.
                </p>
              </div>
              <span style={{ marginTop: '1rem', fontSize: '0.88rem', fontWeight: 700, color: '#0F172A' }}>
                Open Credit Calculator →
              </span>
            </Link>

            <Link
              prefetch={false}
              href="/services/buyer-inspection"
              className="card bg-dark"
              style={{ padding: '1.65rem', background: '#0F172A', border: '1px solid #1E293B', borderTop: '4px solid var(--color-gold)', borderRadius: 'var(--radius-lg)', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: '#FFFFFF' }}
            >
              <div>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--color-gold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Book Your Team
                </span>
                <h3 style={{ fontSize: '1.18rem', fontWeight: 800, color: '#FFFFFF', margin: '0.4rem 0 0.6rem' }}>
                  Buyer Inspections From $345
                </h3>
                <p style={{ fontSize: '0.92rem', color: '#CBD5E1', lineHeight: 1.55, margin: 0 }}>
                  Condos from $295, Pre-Drywall from $275, New Construction from $400. Free thermal, 4K aerial scans &amp; $35,000 protection.
                </p>
              </div>
              <span style={{ marginTop: '1rem', fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-gold)' }}>
                Explore Buyer Inspections →
              </span>
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginTop: '1.25rem' }}>
            <Link
              prefetch={false}
              href="/homeowner-care"
              className="card"
              style={{ padding: '1.5rem', background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: 'var(--radius-lg)', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--color-red)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Already Closed?
                </span>
                <h3 style={{ fontSize: '1.12rem', fontWeight: 800, color: '#0F172A', margin: '0.35rem 0 0.5rem' }}>
                  Post-Closing Homeowner Care &amp; 11-Month Warranty Hub
                </h3>
                <p style={{ fontSize: '0.9rem', color: '#334155', lineHeight: 1.55, margin: 0 }}>
                  4-season Atlanta maintenance checklists, $35,000 protection guide, free utility concierge &amp; 11-Month checks (From $345).
                </p>
              </div>
              <span style={{ marginTop: '0.85rem', fontSize: '0.88rem', fontWeight: 700, color: 'var(--color-red)' }}>
                Open Homeowner Care Hub →
              </span>
            </Link>

            <Link
              prefetch={false}
              href="/service-areas"
              className="card"
              style={{ padding: '1.5rem', background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: 'var(--radius-lg)', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Regional Coverage
                </span>
                <h3 style={{ fontSize: '1.12rem', fontWeight: 800, color: '#0F172A', margin: '0.35rem 0 0.5rem' }}>
                  87 Metro Atlanta Cities
                </h3>
                <p style={{ fontSize: '0.9rem', color: '#334155', lineHeight: 1.55, margin: 0 }}>
                  Local soil, EPA Zone 1 granite radon, and municipal compliance guides across 20 Metro Atlanta counties.
                </p>
              </div>
              <span style={{ marginTop: '0.85rem', fontSize: '0.88rem', fontWeight: 700, color: '#0F172A' }}>
                Browse All 87 Cities →
              </span>
            </Link>

            <Link
              prefetch={false}
              href="/neighborhoods"
              className="card"
              style={{ padding: '1.5rem', background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: 'var(--radius-lg)', textDecoration: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
            >
              <div>
                <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Hyper-Local Subdivisions
                </span>
                <h3 style={{ fontSize: '1.12rem', fontWeight: 800, color: '#0F172A', margin: '0.35rem 0 0.5rem' }}>
                  22 Neighborhood Clusters
                </h3>
                <p style={{ fontSize: '0.9rem', color: '#334155', lineHeight: 1.55, margin: 0 }}>
                  Construction-era guides from Intown Victorians and Arabia Mountain to Snellville, Sandy Springs &amp; Johns Creek.
                </p>
              </div>
              <span style={{ marginTop: '0.85rem', fontSize: '0.88rem', fontWeight: 700, color: '#0F172A' }}>
                Explore 22 Neighborhoods →
              </span>
            </Link>
          </div>

          {/* ── FREE BENEFITS ($0 EXTRA CHARGE) & 5 FREE SELF-SERVE TOOLS SPOTLIGHT ── */}
          <div style={{ marginTop: '2.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
            {/* 6 Free Included Inspection Benefits ($0 Extra Charge) */}
            <div style={{ background: '#0F172A', color: '#FFFFFF', borderRadius: 'var(--radius-lg)', padding: '2rem', border: '1px solid #1E293B', borderTop: '4px solid var(--color-gold)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.16)', color: 'var(--color-gold)', border: '1px solid rgba(212, 175, 55, 0.45)', marginBottom: '0.75rem', fontWeight: 700 }}>
                  $0 Extra Charge &bull; Included on Every Full Inspection
                </span>
                <h3 style={{ color: '#FFFFFF', fontSize: '1.42rem', fontWeight: 800, marginBottom: '0.6rem' }}>
                  6 Free Included Inspection Benefits
                </h3>
                <p style={{ color: '#CBD5E1', fontSize: '0.94rem', lineHeight: 1.55, marginBottom: '1.25rem' }}>
                  Single-family inspections start From $345 (Condos &amp; Townhomes From $295, Pre-Drywall From $275, Final New Construction From $400). You won&apos;t see surprise upcharges for core tools:
                </p>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.93rem', color: '#F1F5F9' }}>
                  <li style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--color-gold)', fontWeight: 800 }}>✓</span>
                    <div><strong>2nd Certified Inspector ($0 Extra):</strong> Parallel structural and mechanical coverage on every home with zero solo-inspector fatigue.</div>
                  </li>
                  <li style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--color-gold)', fontWeight: 800 }}>✓</span>
                    <div><strong>Free Calibrated Infrared Thermal Scan:</strong> Non-invasive moisture, insulation void, and electrical breaker hot-spot detection.</div>
                  </li>
                  <li style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--color-gold)', fontWeight: 800 }}>✓</span>
                    <div><strong>Free 4K Aerial Roof Scan:</strong> High-definition shingle, chimney, flashing, and valley inspection on steep or high roofs.</div>
                  </li>
                  <li style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--color-gold)', fontWeight: 800 }}>✓</span>
                    <div><strong>Free $35,000 Combined Protection ($0 Deductible):</strong> $10,000 Elite Master Warranty plus InterNACHI&apos;s $25,000 Honor Guarantee.</div>
                  </li>
                  <li style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--color-gold)', fontWeight: 800 }}>✓</span>
                    <div>
                      <strong>Free $150-Value Utilities Plus Concierge:</strong> Fast power, gas, water, fiber internet &amp; security setup via{' '}
                      <Link prefetch={false} href="/free-utility-setup" style={{ color: 'var(--color-gold)', textDecoration: 'underline', fontWeight: 700 }}>
                        Utilities Plus Setup →
                      </Link>
                    </div>
                  </li>
                  <li style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                    <span style={{ color: 'var(--color-gold)', fontWeight: 800 }}>✓</span>
                    <div><strong>Free Digital Repair Request List Builder:</strong> Same-day interactive digital report with 1-click Georgia Repair List exporting.</div>
                  </li>
                </ul>
              </div>
              <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link prefetch={false} href="/quote" className="btn btn-gold" style={{ padding: '0.75rem 1.35rem', fontSize: '0.92rem', flex: 1, minWidth: '170px' }}>
                  Calculate Instant Price →
                </Link>
                <Link prefetch={false} href="/free-utility-setup" className="btn btn-outline-light" style={{ padding: '0.75rem 1.35rem', fontSize: '0.92rem', flex: 1, minWidth: '170px' }}>
                  Free Utility Setup →
                </Link>
              </div>
            </div>

            {/* 5 Free Metro Atlanta Self-Serve Tools */}
            <div style={{ background: '#F8FAFC', color: '#0F172A', borderRadius: 'var(--radius-lg)', padding: '2rem', border: '1px solid #CBD5E1', borderTop: '4px solid var(--color-red)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span className="badge" style={{ marginBottom: '0.75rem', fontWeight: 700 }}>
                  100% Free Self-Serve Buyer &amp; Realtor Tools
                </span>
                <h3 style={{ color: '#0F172A', fontSize: '1.42rem', fontWeight: 800, marginBottom: '0.6rem' }}>
                  5 Free Metro Atlanta Self-Serve Tools
                </h3>
                <p style={{ color: '#334155', fontSize: '0.94rem', lineHeight: 1.55, marginBottom: '1.25rem' }}>
                  Use our Metro Atlanta calculators and comparison guides anytime, with no signup or fee required:
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <Link prefetch={false} href="/homebuyer-red-flags" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.85rem 1rem', textDecoration: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                    <div>
                      <strong style={{ color: '#0F172A', display: 'block', fontSize: '0.96rem' }}>1. Homebuyer Red Flags &amp; Warning Signs</strong>
                      <span style={{ color: '#475569', fontSize: '0.85rem' }}>See what musty odors, cracks, and old panels actually mean</span>
                    </div>
                    <span style={{ color: 'var(--color-red)', fontWeight: 800, flexShrink: 0 }}>Open →</span>
                  </Link>
                  <Link prefetch={false} href="/repair-credit-calculator" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.85rem 1rem', textDecoration: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                    <div>
                      <strong style={{ color: '#0F172A', display: 'block', fontSize: '0.96rem' }}>2. Seller Repair Credit Calculator</strong>
                      <span style={{ color: '#475569', fontSize: '0.85rem' }}>Estimate $1,250–$14,200+ in Georgia Repair Amendment credits</span>
                    </div>
                    <span style={{ color: 'var(--color-red)', fontWeight: 800, flexShrink: 0 }}>Open →</span>
                  </Link>
                  <Link prefetch={false} href="/risk-scanner" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.85rem 1rem', textDecoration: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                    <div>
                      <strong style={{ color: '#0F172A', display: 'block', fontSize: '0.96rem' }}>3. Georgia Property Risk &amp; Age Scanner</strong>
                      <span style={{ color: '#475569', fontSize: '0.85rem' }}>Check polybutylene, aluminum wiring, EPA Zone 1 radon &amp; clay risk</span>
                    </div>
                    <span style={{ color: 'var(--color-red)', fontWeight: 800, flexShrink: 0 }}>Open →</span>
                  </Link>
                  <Link prefetch={false} href="/list-of-3" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.85rem 1rem', textDecoration: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                    <div>
                      <strong style={{ color: '#0F172A', display: 'block', fontSize: '0.96rem' }}>4. Realtor List-of-3 Inspector Comparator</strong>
                      <span style={{ color: '#475569', fontSize: '0.85rem' }}>Compare 3 Atlanta inspectors in 60 seconds side by side</span>
                    </div>
                    <span style={{ color: 'var(--color-red)', fontWeight: 800, flexShrink: 0 }}>Open →</span>
                  </Link>
                  <Link prefetch={false} href="/homeowner-care" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.85rem 1rem', textDecoration: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                    <div>
                      <strong style={{ color: '#0F172A', display: 'block', fontSize: '0.96rem' }}>5. Post-Closing Homeowner Care &amp; Warranty Hub</strong>
                      <span style={{ color: '#475569', fontSize: '0.85rem' }}>4-season checklists, warranty activation &amp; 11-Month checks (From $345)</span>
                    </div>
                    <span style={{ color: 'var(--color-red)', fontWeight: 800, flexShrink: 0 }}>Open →</span>
                  </Link>
                </div>
              </div>
              <div style={{ marginTop: '1.25rem', fontSize: '0.85rem', color: '#475569', borderTop: '1px solid #E2E8F0', paddingTop: '0.85rem' }}>
                Auxiliary diagnostics (Sewer Scope, Radon, Pool &amp; Spa, Termite/WDO, Mold) are custom-quoted at (678) 480-2110. Verified Licensed Georgia Realtors receive a -$25 courtesy discount with an active GREC License #.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — 4-Step Process Flow */}
      <ProcessSteps />

      {/* TIERED SERVICE ARCHITECTURE */}
      <section className="section" style={{ background: '#0F172A', color: '#FFFFFF', padding: '4.5rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '750px', margin: '0 auto 3rem' }}>
            <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.15)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', marginBottom: '1rem' }}>
              Inspection Options
            </span>
            <h2 style={{ color: '#FFFFFF', fontSize: '2.25rem', marginBottom: '1rem' }}>
              Choose the Home Inspection Tier Right for Your Property
            </h2>
            <p style={{ color: '#94A3B8', fontSize: '1.1rem', lineHeight: 1.6 }}>
              Whether you&apos;re buying your first home or looking at a larger estate, you shouldn&apos;t have to guess what&apos;s hiding behind the walls. Our two-inspector team scales its focus to fit your property.
            </p>
          </div>

          <div className="grid grid-2" style={{ gap: '2rem', alignItems: 'stretch' }}>
            {/* TIER 1: CORE PROPERTY INSPECTION */}
            <div style={{ background: '#1E293B', borderRadius: 'var(--radius-lg)', padding: '2.5rem', border: '1px solid #334155', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span className="badge" style={{ background: '#334155', color: '#F1F5F9', marginBottom: '1rem' }}>
                  Core Home Inspection Tier
                </span>
                <h3 style={{ color: '#FFFFFF', fontSize: '1.75rem', marginBottom: '0.75rem' }}>
                  Standard Buyer &amp; Seller Home Inspection
                </h3>
                <p style={{ color: '#94A3B8', marginBottom: '1.5rem', fontSize: '1rem', lineHeight: 1.6 }}>
                  Ideal for single-family homes, townhomes, condos, and pre-listing seller inspections across Metro Atlanta.
                </p>
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', color: '#CBD5E1', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <li>✓ <strong>Two Certified Inspectors</strong> on every job</li>
                  <li>✓ Standard infrared thermal imaging &amp; Moisture Detection</li>
                  <li>✓ Same-day digital photo report within 24 hours</li>
                  <li>✓ Compliments of Foresight: <strong>Up to $35,000 Protection</strong> ($10K Warranty + $25K Honor Guarantee)</li>
                  <li>✓ Full online scheduling &amp; transparent flat-rate calculator</li>
                </ul>
              </div>
              <div>
                <Link prefetch={false} href="/quote" className="btn btn-outline" style={{ width: '100%', textAlign: 'center', borderColor: '#64748B', color: '#FFFFFF', padding: '0.85rem' }}>
                  Calculate Instant Flat Rate →
                </Link>
              </div>
            </div>

            {/* TIER 2: ESTATE & LUXURY HOME INSPECTION */}
            <div style={{ background: 'linear-gradient(145deg, #1E293B, #0F172A)', borderRadius: 'var(--radius-lg)', padding: '2.5rem', border: '2px solid var(--color-gold)', position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 10px 30px rgba(212, 175, 55, 0.15)' }}>
              <div style={{ position: 'absolute', top: '-14px', right: '24px', background: 'var(--color-gold)', color: '#0F172A', fontSize: '0.75rem', fontWeight: 800, padding: '0.25rem 0.85rem', borderRadius: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                MOST POPULAR FOR $750K+ HOMES
              </div>
              <div>
                <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.2)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', marginBottom: '1rem' }}>
                  Estate &amp; Luxury Tier
                </span>
                <h3 style={{ color: '#FFFFFF', fontSize: '1.75rem', marginBottom: '0.75rem' }}>
                  Estate &amp; Luxury Home Inspection
                </h3>
                <p style={{ color: '#94A3B8', marginBottom: '1.5rem', fontSize: '1rem', lineHeight: 1.6 }}>
                  Built for larger estates, custom homes, and properties with big lots in Buckhead, Alpharetta, and Milton.
                </p>
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', color: '#F1F5F9', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <li>✓ Lead <strong>Certified Master Inspector® (CMI)</strong> + Senior Inspector</li>
                  <li>✓ Extended 4+ hour inspection time for large properties</li>
                  <li>✓ Full 4K aerial roof photos + infrared thermal wall and ceiling scans</li>
                  <li>✓ Dedicated 1-on-1 post-inspection strategy call with lead CMI</li>
                  <li>✓ Priority report turnaround &amp; Up to $35,000 Warranty &amp; Guarantee Protection</li>
                </ul>
              </div>
              <div>
                <Link prefetch={false} href="/contact" className="btn btn-gold" style={{ width: '100%', textAlign: 'center', padding: '0.85rem' }}>
                  Request Estate Consultation →
                </Link>
              </div>
            </div>
          </div>

          {/* OPTIONAL ITEMIZED CONTRACTOR REPAIR ESTIMATES & Georgia repair amendment AMENDMENT EXHIBIT */}
          <div style={{
            marginTop: '2.5rem',
            background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.95) 100%)',
            border: '1px solid rgba(212, 175, 55, 0.4)',
            borderRadius: 'var(--radius-lg)',
            padding: '2rem 2.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.75rem',
            boxShadow: '0 8px 30px rgba(0,0,0,0.3)'
          }}>
            <div style={{ maxWidth: '720px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(212, 175, 55, 0.15)', border: '1px solid rgba(212, 175, 55, 0.35)', color: 'var(--color-gold)', padding: '0.3rem 0.85rem', borderRadius: '2rem', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                <span>Optional Due Diligence Service &bull; Call (678) 480-2110 for Quote</span>
              </div>
              <h3 style={{ color: '#FFFFFF', fontSize: '1.5rem', fontWeight: 800, margin: '0 0 0.5rem 0' }}>
                Itemized Contractor Repair Cost Estimates &amp; Amendment Exhibits (Call (678) 480-2110 for Quote)
              </h3>
              <p style={{ color: '#CBD5E1', fontSize: '0.98rem', lineHeight: 1.6, margin: '0 0 0.75rem 0' }}>
                Standard Georgia home inspections follow InterNACHI Standards of Practice, so inspectors report defects rather than repair prices by default. If you want real numbers for your Georgia Repair Amendment, we offer an optional <strong>Itemized Contractor Repair Cost Estimate (Call (678) 480-2110 for Quote)</strong>. It&apos;s calibrated with regional contractor cost data ($95–$165/hr local trade labor and materials).
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.88rem', color: '#94A3B8' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{ color: 'var(--color-gold)' }}>✓</span> Ready-to-paste Georgia repair amendment language
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{ color: 'var(--color-gold)' }}>✓</span> Optional add-on to any Foresight inspection (Call (678) 480-2110 for Quote)
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{ color: 'var(--color-gold)' }}>✓</span> Available as a standalone evaluation for outside reports (Call (678) 480-2110 for Quote)
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', minWidth: '220px' }}>
              <a href="tel:678-480-2110" className="btn btn-gold" style={{ textAlign: 'center', padding: '0.85rem 1.75rem', fontWeight: 700 }}>
                Call (678) 480-2110 for Quote →
              </a>
              <Link prefetch={false} href="/repair-credit-calculator" className="btn btn-outline" style={{ textAlign: 'center', borderColor: '#64748B', color: '#F1F5F9', padding: '0.75rem 1.5rem', fontSize: '0.9rem' }}>
                Try Repair Credit Tool →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: '#FFFFFF', padding: '5rem 0' }}>
        <div className="container">
          <div className="grid grid-2" style={{ alignItems: 'center' }}>
            <div>
              <Image src="/images/Christopher_Boykin.webp" alt="Christopher Boykin - Certified Master Inspector performing a home inspection in Atlanta GA" width={600} height={360} sizes="(max-width: 768px) 100vw, 600px" style={{ width: '100%', height: 'auto', aspectRatio: '1024 / 614', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)' }} />
            </div>
            <div style={{ padding: '0 1rem' }}>
              <span className="badge" style={{ background: 'rgba(15, 23, 42, 0.08)', color: '#0F172A', border: '1px solid #0F172A', marginBottom: '1rem', fontWeight: 600 }}>
                Master-Level Leadership
              </span>
              <h2 style={{ marginBottom: '1.25rem', color: '#0F172A', fontSize: '2.1rem' }}>Lead Certified Master Inspector® Christopher Boykin: Top 3% Standards in Georgia</h2>
              <p style={{ marginBottom: '1.25rem', fontSize: '1.1rem', fontWeight: 600, color: '#1E293B', lineHeight: 1.6 }}>
                Georgia doesn&apos;t require a state license to inspect homes, so training varies widely. Christopher Boykin earned the board-certified Certified Master Inspector® (CMI) designation, held by fewer than 3% of inspectors in North America.
              </p>
              <p style={{ marginBottom: '1.25rem', fontSize: '1rem', color: '#475569', lineHeight: 1.6 }}>
                He pairs with a second certified inspector on every home, following InterNACHI Standards of Practice. We bring calibrated infrared thermal cameras, 4K aerial scans, and moisture meters, and you&apos;ll have your interactive digital report within 24 hours.
              </p>
              <p style={{ marginBottom: '1.5rem', fontSize: '1rem', color: '#1E293B', lineHeight: 1.6, background: '#F8FAFC', padding: '1.25rem', borderLeft: '4px solid var(--color-gold)', borderRadius: 'var(--radius-sm)', boxShadow: '0 2px 8px rgba(0,0,0,0.03)' }}>
                Every full inspection includes calibrated infrared thermal scans and aerial roof checks at no extra charge. You&apos;re also backed by up to $35,000 in combined protection: our $10,000 Elite Master Inspection Warranty ($0 deductible) plus InterNACHI&rsquo;s $25,000 Honor Guarantee.
              </p>
              <ul className="cms-content" style={{ marginBottom: '2rem', listStyle: 'none' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#0F172A' }}>
                  <span style={{ color: 'var(--color-gold)' }}>✓</span> InterNACHI Certified Master Inspector
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#0F172A' }}>
                  <span style={{ color: 'var(--color-gold)' }}>✓</span> InterNACHI® Certified New Construction Inspector
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#0F172A' }}>
                  <span style={{ color: 'var(--color-gold)' }}>✓</span> InterNACHI® Certified Moisture Intrusion Inspector
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#0F172A' }}>
                  <span style={{ color: 'var(--color-gold)' }}>✓</span> Certified Mold &amp; Indoor Air Quality Testing
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#0F172A' }}>
                  <span style={{ color: 'var(--color-gold)' }}>✓</span> Certified Pool &amp; Spa Inspections
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#0F172A' }}>
                  <span style={{ color: 'var(--color-gold)' }}>✓</span> Termite &amp; Wood Destroying Organism (WDO) Evaluations
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600, color: '#0F172A' }}>
                  <span style={{ color: 'var(--color-gold)' }}>✓</span> Certified Aerial Roof Imaging Specialist
                </li>
              </ul>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-gold" style={{ padding: '0.9rem 2rem' }}>
                  Schedule Inspection Now
                </a>
                <Link prefetch={false} href="/quote" className="btn btn-outline" style={{ borderColor: '#0F172A', color: '#0F172A', padding: '0.9rem 2rem' }}>
                  Get Instant Quote
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <TrueValueComparison />

      {/* GEO / AI SEARCH ENGINE STATS MODULE */}
      <section className="section" style={{ padding: '4.5rem 0', background: '#F8FAFC', borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0' }}>
        <div className="container">
          <div className="section-title">
            <span className="badge" style={{ background: 'rgba(15, 23, 42, 0.08)', color: '#0F172A', border: '1px solid #0F172A', marginBottom: '0.75rem', fontWeight: 600 }}>Georgia Property Insights</span>
            <h2>Georgia Home Inspection Market Statistics &amp; Facts</h2>
            <p style={{ color: '#475569', maxWidth: '700px', margin: '0.5rem auto 0', fontSize: '1.05rem' }}>
              Key industry data, common structural defects, and risk factors across Metro Atlanta properties compiled by Foresight Home Inspections.
            </p>
          </div>

          <div className="grid grid-3" style={{ gap: '1.5rem', marginTop: '2.5rem' }}>
            <div className="card" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderTop: '4px solid var(--color-gold)', borderRadius: 'var(--radius-lg)' }}>
              <h3 style={{ fontSize: '1.85rem', color: '#0F172A', marginBottom: '0.25rem', fontWeight: 800 }}>82%</h3>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#1E293B' }}>Thermal Leak Detection Rate</h4>
              <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0, lineHeight: 1.6 }}>
                Over 80% of hidden leaks in Atlanta crawlspaces and under floors can&apos;t be seen with the naked eye. Thermal cameras find damp spots behind walls and floors before wood rots.
              </p>
            </div>

            <div className="card" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderTop: '4px solid var(--color-gold)', borderRadius: 'var(--radius-lg)' }}>
              <h3 style={{ fontSize: '1.85rem', color: '#0F172A', marginBottom: '0.25rem', fontWeight: 800 }}>$35,000</h3>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#1E293B' }}>Warranty &amp; Guarantee</h4>
              <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0, lineHeight: 1.6 }}>
                Every inspection includes up to $35,000 in combined protection: our $10,000 Elite Master Warranty ($0 deductible) plus InterNACHI&rsquo;s $25,000 Honor Guarantee.
              </p>
            </div>

            <div className="card" style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderTop: '4px solid var(--color-gold)', borderRadius: 'var(--radius-lg)' }}>
              <h3 style={{ fontSize: '1.85rem', color: '#0F172A', marginBottom: '0.25rem', fontWeight: 800 }}>87</h3>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#1E293B' }}>Georgia Cities Served</h4>
              <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0, lineHeight: 1.6 }}>
                Our two-inspector team covers 87 cities across Fulton, DeKalb, Gwinnett, Cobb, Forsyth, and 15 nearby counties.
              </p>
            </div>
          </div>

          <div style={{ marginTop: '2.25rem', background: '#FFFFFF', border: '1px solid #CBD5E1', borderLeft: '4px solid var(--color-gold)', borderRadius: 'var(--radius-lg)', padding: '1.75rem 2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0F172A', margin: 0 }}>
                Georgia Due-Diligence Standards &amp; Field Evidence
              </h3>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#475569', background: '#F1F5F9', padding: '0.25rem 0.7rem', borderRadius: '9999px' }}>
                Updated December 2026
              </span>
            </div>
            <p style={{ color: '#334155', fontSize: '0.96rem', lineHeight: 1.7, margin: 0 }}>
              Georgia doesn&apos;t require state licensing for residential home inspectors, so you need verified credentials before your 5-to-10 day due diligence window closes. Every Foresight evaluation follows InterNACHI Standards of Practice under Lead Certified Master Inspector Christopher Boykin (CMI #MICB-1082). That work is backed by 582 completed Metro Atlanta reports and a 4.8 rating across 53 verified Google reviews. Across 20 counties, our two-inspector teams screen for documented local risks like EPA Radon Zone 1 granite bedrock (4.0 pCi/L action level) across Fulton, DeKalb, Gwinnett, Cobb, Cherokee, Forsyth, Rockdale, and Hall counties. We also check for aging polybutylene supply pipes and 1965–1973 aluminum branch wiring flagged under U.S. CPSC Pub #516. With calibrated infrared thermal scans and same-day digital reports, you&apos;ll negotiate your Georgia Repair Amendment with clear proof.
            </p>
          </div>
        </div>
      </section>
      <LazyThermalSlider />

      <section className="section" style={{ background: 'var(--color-white)', borderTop: '1px solid var(--color-gray-mid)', borderBottom: '1px solid var(--color-gray-mid)' }}>
        <div className="container">
          <div className="section-title" style={{ marginBottom: '4rem' }}>
            <span className="badge" style={{ marginBottom: '1rem' }}>Included Equipment</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Tools We Bring to Every Inspection</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '1rem auto 0', fontSize: '1.1rem' }}>
              Every two-inspector team brings thermal cameras, aerial roof cameras, and moisture meters to find hidden leaks, fire risks, and roof damage before closing.
            </p>
          </div>

          <div className="grid grid-2" style={{ gap: '2.5rem' }}>
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0, overflow: 'hidden', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                <Image
                  src="/images/thermal-1.webp"
                  alt="Infrared Thermal Imaging camera inspecting home electrical heat profile"
                  fill
                  sizes="90px"
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                  <h3 style={{ margin: 0, fontWeight: 700 }}>Infrared Thermal Imaging</h3>
                  <Image src="/images/infrared-certified-logo.webp" alt="InterNACHI Infrared Certified" width={48} height={48} sizes="48px" style={{ height: '42px', width: 'auto', objectFit: 'contain' }} />
                </div>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  Our calibrated infrared thermal cameras scan walls, ceilings, and breaker panels to spot hidden plumbing leaks, hot wiring, and missing insulation without cutting drywall. They&apos;re included on every inspection at no extra charge.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0, overflow: 'hidden', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                <Image
                  src="/images/drone-remote.webp"
                  alt="Two certified Foresight inspectors operating a 4K aerial roof camera controller in Metro Atlanta, GA"
                  fill
                  sizes="90px"
                  style={{ objectFit: 'cover', objectPosition: '50% 20%' }}
                />
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>High-Resolution Aerial Imaging</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  We capture 4K aerial imaging of roofs, chimneys, eaves, and gutters that are too steep, high, or fragile to walk safely. You still get clear close-ups of every shingle and flashing line.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0, overflow: 'hidden', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                <Image
                  src="/images/sewer-scope.webp"
                  alt="HD fiber-optic sewer scope camera and continuous electronic radon monitoring equipment"
                  fill
                  sizes="90px"
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>HD Sewer Scope &amp; Continuous Radon Monitors</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  We run HD fiber-optic cameras through underground sewer pipes from the house cleanout to the street or septic tank. For North Georgia&apos;s granite soil, we also offer 48-hour continuous electronic radon monitors.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0, overflow: 'hidden', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                <Image
                  src="/images/moisture-meter.webp"
                  alt="Digital moisture detector being used to inspect home framing and walls"
                  fill
                  sizes="90px"
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>Digital Moisture &amp; Combustible Gas Detectors</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  We use digital moisture meters to trace hidden leaks under floors and behind walls, plus sensitive gas leak detectors around gas meters and appliances.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ width: '90px', height: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(211, 47, 47, 0.08)', border: '1px solid rgba(211, 47, 47, 0.2)', borderRadius: 'var(--radius-md)', flexShrink: 0, color: 'var(--color-red)' }}>
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2v7.31L4.69 17.6A2 2 0 0 0 6.36 21h11.28a2 2 0 0 0 1.67-3.4L14 9.31V2"/><line x1="8.5" y1="2" x2="15.5" y2="2"/><line x1="14" y1="14" x2="14.01" y2="14"/></svg>
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>Calibrated Mold Spore-Trap Air Pumps</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  We take indoor air samples and compare them against outside air at an accredited lab to see if hidden mold is raising spore counts in your home.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>


      <section className="section bg-gray-light">
        <div className="container">
          <div className="section-title">
            <h2>Why Choose Foresight?</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '600px', margin: '1rem auto 0' }}>We go beyond the basic checklist so you get the full picture before you buy.</p>
          </div>

          <figure style={{ margin: '0 auto 2.5rem', maxWidth: '920px', background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: 'var(--radius-lg)', padding: '0.85rem', boxShadow: 'var(--shadow-md)' }}>
            <Image
              src="/images/foresight-two-inspector-team-atlanta-ga.webp"
              alt="Lead Certified Master Inspector Christopher Boykin and Foresight Home Inspections diverse two-inspector team in Metro Atlanta, GA"
              width={1200}
              height={675}
              loading="lazy"
              sizes="(max-width: 768px) 100vw, 900px"
              style={{ width: '100%', height: 'auto', borderRadius: 'var(--radius-md)', display: 'block' }}
            />
            <figcaption style={{ marginTop: '0.75rem', fontSize: '0.94rem', color: '#334155', textAlign: 'center', lineHeight: 1.55 }}>
              <strong>Meet the Foresight Team:</strong> Led by Christopher Boykin (CMI #MICB-1082), we send two certified inspectors on 100% of Metro Atlanta home inspections.
            </figcaption>
          </figure>
          
          <div className="grid grid-3">
            <div className="card card-premium">
              <h3 style={{ marginBottom: '1rem', color: 'var(--color-red)' }}>Two-Inspector Team</h3>
              <p>In Atlanta&apos;s fast market, your 5-to-10 day due diligence window disappears quickly. Our two-inspector team splits structural and mechanical checks so neither inspector gets tired. You&apos;ll get your digital report within 24 hours with clear proof for repair talks.</p>
            </div>
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Thermal &amp; Aerial Included</h3>
              <p>We include thermal cameras, 4K aerial roof photos, and digital moisture meters on every full inspection to catch hidden issues.</p>
            </div>
            <div className="card">
              <h3 style={{ marginBottom: '1rem' }}>Clear, Easy-to-Read Reports</h3>
              <p>Get a clear digital report with photos and video within 24 hours of your inspection.</p>
            </div>
          </div>
        </div>
      </section>


      {/* ═══════════════════════════════════════════════════════════════
          EXCLUSIVE PERKS: SUPRA & UTILITIES CONCIERGE
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section bg-white" style={{ borderBottom: '1px solid var(--color-gray-mid)' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '3.5rem' }}>
            <span className="badge" style={{ marginBottom: '1rem' }}>Foresight Partnerships & Perks</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Exclusive Benefits for Buyers & Realtors</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '1rem auto 0', fontSize: '1.1rem' }}>
              Beyond the digital inspection report, we simplify lockbox coordination and move-in utility setup for you and your real estate agent.
            </p>
          </div>

          <div className="grid grid-2" style={{ gap: '2.5rem' }}>
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'flex-start', borderTop: '4px solid var(--color-red)', padding: '2.5rem' }}>
              <div style={{ width: '64px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(211, 47, 47, 0.08)', border: '1px solid rgba(211, 47, 47, 0.2)', borderRadius: '12px', flexShrink: 0, color: 'var(--color-red)' }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
              </div>
              <div>
                <h3 style={{ marginBottom: '0.75rem', fontWeight: 700 }}>Realtor Convenience: Active SUPRA Access</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1.025rem', lineHeight: 1.6 }}>
                  Realtors can skip the drive and stay focused on their clients. Foresight carries active <strong>SUPRA key access</strong> for secure lockbox entry. We handle the opening and locking procedures ourselves, eliminating coordination headaches and saving real estate agents valuable hours on site.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'flex-start', borderTop: '4px solid var(--color-red)', padding: '2.5rem' }}>
              <div style={{ width: '64px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(211, 47, 47, 0.08)', border: '1px solid rgba(211, 47, 47, 0.2)', borderRadius: '12px', flexShrink: 0, color: 'var(--color-red)' }}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              </div>
              <div>
                <h3 style={{ marginBottom: '0.75rem', fontWeight: 700 }}>Free Utility Setup: Utilities Plus Concierge</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1.025rem', lineHeight: 1.6 }}>
                  Moving across town or from out of state comes with enough phone calls. Every Foresight client gets free access to our local partner, <a href="https://utilities-plus.com/our-services/" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-red)', fontWeight: 600, textDecoration: 'underline' }}>Utilities Plus</a>. Their team compares local rates and sets up your power, gas, water, fiber internet, and security before move-in day.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: 'linear-gradient(135deg, var(--color-dark), #1f2937)', color: 'white' }}>
        <div className="container">
          <div className="section-title">
            <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.15)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', padding: '0.4rem 1.25rem', borderRadius: '2rem', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '1rem', display: 'inline-block' }}>
              INCLUDED CLIENT FINANCIAL PROTECTION
            </span>
            <h2 style={{ color: 'var(--color-white)', fontSize: '2.5rem', marginBottom: '1rem' }}>
              Up to <span style={{ color: 'var(--color-gold)' }}>$35,000</span> in Combined Warranty & Guarantee Protection
            </h2>
            <p style={{ color: 'var(--color-gray-mid)', maxWidth: '850px', margin: '0 auto', fontSize: '1.2rem', lineHeight: 1.6 }}>
              Christopher Boykin holds the Certified Master Inspector® (CMI) designation, the highest credential from the Master Inspector Certification Board. Because of that standing, every Foresight inspection includes two layers of backing: our <strong>$10,000 Elite Master Inspection Warranty</strong> and <strong>InterNACHI&rsquo;s $25,000 Honor Guarantee</strong>.
            </p>
          </div>
          
          {/* Pillar 1 Header */}
          <div style={{ background: 'rgba(212, 175, 55, 0.08)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: 'var(--radius-lg)', padding: '1.75rem 2rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ background: '#FFFFFF', padding: '0.6rem 1.25rem', borderRadius: '10px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(0,0,0,0.45)', border: '2px solid rgba(212, 175, 55, 0.4)' }}>
                <Image
                  src="/images/internachi_inspection_warranty.webp"
                  alt="InterNACHI Inspection Warranty"
                  width={200}
                  height={86}
                  sizes="200px"
                  style={{ height: '56px', width: 'auto', objectFit: 'contain' }}
                />
              </div>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--color-gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pillar 1 &bull; Mechanical, Structural &amp; Appliance Protection</span>
                <h3 style={{ color: '#FFFFFF', margin: '0.25rem 0 0', fontSize: '1.45rem', fontWeight: 700 }}>$10,000 Elite Master Inspection Warranty ($0 Deductible)</h3>
              </div>
            </div>
            <span style={{ background: 'var(--color-gold)', color: '#0F172A', fontWeight: 700, padding: '0.5rem 1.25rem', borderRadius: '2rem', fontSize: '0.9rem' }}>
              Included Free
            </span>
          </div>

          <div className="grid grid-3" style={{ gap: '1.5rem', marginBottom: '2.5rem' }}>
            <div className="card card-warranty-dark">
              <h3><span style={{ color: 'var(--color-gold)' }}>✓</span> 90-Day Coverage Window</h3>
              <p>90 Days from closing or 120 Days from inspection (whichever comes first).</p>
            </div>
            <div className="card card-warranty-dark">
              <h3><span style={{ color: 'var(--color-gold)' }}>✓</span> Total Coverage</h3>
              <p>$10,000 Aggregate Coverage Limit with exactly $0 Deductible.</p>
            </div>
            <div className="card card-warranty-dark">
              <h3><span style={{ color: 'var(--color-gold)' }}>✓</span> Appliances</h3>
              <p>Up to $2,250 for Major Kitchen Appliances (NO age limits). Washer/Dryer fully included.</p>
            </div>
            <div className="card card-warranty-dark">
              <h3><span style={{ color: 'var(--color-gold)' }}>✓</span> Structural</h3>
              <p>Up to $2,250 coverage for structural components of the home.</p>
            </div>
            <div className="card card-warranty-dark">
              <h3><span style={{ color: 'var(--color-gold)' }}>✓</span> Mechanicals</h3>
              <p>Up to $2,250 coverage for Major Mechanicals (HVAC, Electrical, Plumbing).</p>
            </div>
            <div className="card card-warranty-dark">
              <h3><span style={{ color: 'var(--color-gold)' }}>✓</span> Additional Protection</h3>
              <p>Up to $2,250 for Mold Remediation and $1,000 for Roof Leak Protection.</p>
            </div>
          </div>

          {/* Pillar 2: InterNACHI $25,000 Honor Guarantee */}
          <div style={{ background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.85), rgba(15, 23, 42, 0.95))', border: '1px solid rgba(212, 175, 55, 0.35)', borderRadius: 'var(--radius-lg)', padding: '2.5rem', backdropFilter: 'blur(8px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '2.5rem', alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <Image
                src="/images/internachi_honor_guarantee_badge.webp"
                alt="InterNACHI $25,000 Honor Guarantee"
                width={360}
                height={199}
                sizes="(max-width: 640px) 280px, 360px"
                style={{ width: '100%', maxWidth: '340px', height: 'auto', margin: '0 auto', filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.5))', borderRadius: '8px' }}
              />
              <div style={{ marginTop: '1.25rem' }}>
                <a
                  href="https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-gold"
                  style={{ fontSize: '0.9rem', padding: '0.65rem 1.5rem', display: 'inline-block' }}
                >
                  Find Certified Master Inspectors Near You
                </a>
              </div>
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.5rem' }}>
                Pillar 2 &bull; InterNACHI® Institutional Guarantee
              </span>
              <h3 style={{ color: '#FFFFFF', fontSize: '1.85rem', fontWeight: 800, marginBottom: '0.85rem', lineHeight: 1.25 }}>
                InterNACHI&rsquo;s $25,000 Client Property Protection &amp; Honor Guarantee
              </h3>
              <p style={{ color: '#E2E8F0', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '1rem' }}>
                InterNACHI® is so confident in the vetted background, character, and professional integrity of its certified inspectors that every inspection is backed by an exclusive <strong>$25,000 Honor Guarantee</strong>.
              </p>
              <p style={{ color: '#94A3B8', fontSize: '0.88rem', lineHeight: 1.65, borderLeft: '3px solid var(--color-gold)', paddingLeft: '1rem', margin: 0 }}>
                InterNACHI® provides up to $25,000 in coverage to replace personal property lost during an inspection. It&apos;s valid across the U.S. and Canada, giving homeowners and agents extra confidence when letting an inspection team inside.
              </p>
            </div>
          </div>
          
          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <p style={{ color: 'var(--color-gray-mid)', fontSize: '1.125rem', marginBottom: '1.5rem', maxWidth: '700px', margin: '0 auto 1.5rem' }}>
              A thorough inspection protects your closing budget and gives your agent clear proof to negotiate repairs or seller credits.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link prefetch={false} href="/quote" className="btn btn-outline" style={{ padding: '1rem 2.5rem', fontSize: '1.125rem', borderColor: 'var(--color-white)', color: 'var(--color-white)' }}>
                See Pricing First
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Testimonials />

      {/* LATEST BLOG POSTS */}
      <LatestPosts />

      {/* FAQ SECTION (AEO/GEO Optimized with Real-Time Search) */}
      <section className="section bg-gray-light" style={{ borderTop: '1px solid var(--color-gray-mid)' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '0.75rem', fontSize: '2.25rem', fontWeight: 800 }}>Frequently Asked Questions</h2>
          <p style={{ textAlign: 'center', color: 'var(--color-gray-dark)', marginBottom: '2.5rem' }}>
            Get direct, factual answers to common questions about home inspections in Atlanta.
          </p>

          <FaqSearch faqs={HOME_FAQS} />
        </div>
      </section>

      {/* NEWSLETTER SIGNUP / LEAD MAGNET */}
      <NewsletterSignup />
    </>
  );
}

