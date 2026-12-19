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
    a: "A home inspection with Foresight starts From $345 for a house, townhome, or final new construction (up to $895 at 6,000 sq ft; estates 6,001+ sq ft are custom quoted starting at $895 + $0.20/sq ft) and From $295 for a condo. Phase 1 Pre-Drywall starts From $275, and Repair Re-Inspections are $150. Homes 50 or more years old, unfinished crawlspaces, and unfinished basements add $75 each. Mold/IAQ ($295), DeKalb Low-Flow ($75), and Repair Cost Estimates ($85) are fixed in-house add-ons; call (678) 480-2110 for Radon distance quotes (From $175), Sewer Scope access quotes, Termite/WDO, and Pool & Spa partner pricing."
  },
  {
    q: "Does Foresight Home Inspections provide mold testing and air quality sampling?",
    a: "Yes. We offer certified mold testing and indoor air quality sampling across Metro Atlanta ($295 bundled with a home inspection or $395 standalone; +$75 per extra sample). Baseline testing pairs two indoor living-zone air samples against an outdoor control baseline, with optional surface swabs if you see staining. An independent, accredited microbiology lab analyzes every cassette and returns spore counts in 24 to 48 hours. Your included $10,000 Elite Master Inspection Warranty also adds up to $2,250 in mold remediation coverage."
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
    a: "For a new build, we recommend three independent checkpoints: pre-pour foundation, Phase 1 Pre-Drywall framing (From $275), and Final New Construction before closing (From $345, matching our Single-Family schedule). Our two-inspector team gives you a clear, code-referenced punch list so your builder fixes issues before you get the keys."
  },
  {
    q: "How do I schedule a certified home inspection near me in Metro Atlanta?",
    a: "You can book online 24/7 or call (678) 480-2110, Monday through Saturday, with Sunday inspections available By Appointment Only. Every full inspection includes two certified inspectors, calibrated infrared thermal scans, 4K aerial roof photos, and 24-hour digital reports."
  },
  {
    q: "Can I get an itemized repair cost estimate for contractor repairs?",
    a: "Yes. Standard Georgia inspections follow InterNACHI Standards of Practice, so inspectors report defects rather than repair prices by default. If you'd like hard numbers for seller negotiations, we offer an optional Itemized Contractor Repair Cost Estimate ($85 bundled with an inspection or $125 standalone). It uses regional contractor cost data and includes plain sample wording for your Georgia Repair Amendment, even if another company did your inspection."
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
      <section className="hp-aeo-sec">
        <div className="container hp-aeo-wrap">
          <div className="hp-aeo-top">
            <h2 className="hp-aeo-h2">
              What does a certified two-inspector home inspection cost in Atlanta, GA?
            </h2>
            <p id="aeo-direct-answer" className="hp-aeo-p">
              A home inspection with Foresight starts From $345 for a house or townhome and From $295 for a condo, scaling with square footage. Phase 1 Pre-Drywall starts From $275, and Final New Construction starts From $345. Homes 50 or more years old, unfinished crawlspaces, and unfinished basements add $75 each. Mold testing is $295, DeKalb low-flow verification is $75, repair estimates are $85, radon starts From $175 by distance, and sewer scope, termite, or pool inspections are quoted at (678) 480-2110.
            </p>
            <p className="hp-aeo-sub">
              Led by Christopher Boykin, Certified Master Inspector (CMI #MICB-1082) &bull; Two inspectors give every roof, crawlspace, and electrical panel focused attention before your Georgia due diligence deadline closes.
            </p>
          </div>
          <div className="hp-aeo-grid">
            <div className="hp-aeo-item">
              <div className="hp-aeo-num">10+ Years</div>
              <div className="hp-aeo-lbl">Board-Certified CMI Leadership</div>
            </div>
            <div className="hp-aeo-item">
              <div className="hp-aeo-num hp-aeo-num-sky">2 Inspectors</div>
              <div className="hp-aeo-lbl">On Every Inspection</div>
            </div>
            <div className="hp-aeo-item">
              <div className="hp-aeo-num hp-aeo-num-grn">2x Depth</div>
              <div className="hp-aeo-lbl">Zero Solo-Inspector Fatigue</div>
            </div>
            <div className="hp-aeo-item">
              <div className="hp-aeo-num hp-aeo-num-yel">&lt;24 Hours</div>
              <div className="hp-aeo-lbl">Digital Report &amp; Georgia Repair Lists</div>
            </div>
            <div className="hp-aeo-item">
              <div className="hp-aeo-num hp-aeo-num-vio">$35,000</div>
              <div className="hp-aeo-lbl">Warranty Protection ($0 Deductible)</div>
            </div>
            <div className="hp-aeo-item">
              <div className="hp-aeo-num hp-aeo-num-red">87 Cities</div>
              <div className="hp-aeo-lbl">Across 20 Metro Atlanta Counties</div>
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO SHOWCASE SECTION (Home Systems Commercial & Field Proof) */}
      <section id="field-video" className="section bg-dark text-white hp-vid-sec">
        <div className="container">
          <div className="section-title text-center hp-vid-hdr">
            <span className="badge hp-vid-badge">
              Atlanta Home Inspection Videos
            </span>
            <h2 className="hp-vid-h2">
              Atlanta Home Inspection Videos: Watch Our Two-Inspector Team
            </h2>
            <p className="hp-vid-lead">
              Wondering what really happens during a two-inspector visit? Watch Lead Certified Master Inspector® Christopher Boykin walk through a home&apos;s roof, panel, plumbing, and HVAC in the field.
            </p>
          </div>

          <div className="hp-vid-grid">
            {/* 9:16 Video Player Container */}
            <HomeVideoPlayer />

            {/* Video Feature & Direct-Response Summary */}
            <div className="hp-vid-col">
              <div className="hp-vid-box">
                <span className="hp-vid-kicker">
                  What You Will See In This Field Inspection
                </span>
                <ul className="hp-vid-list">
                  <li className="hp-vid-li">
                    <span className="hp-vid-chk">✓</span>
                    <div><strong>Complete Home Systems Evaluation:</strong> Roof, framing, electrical panel, plumbing, and HVAC checked in depth.</div>
                  </li>
                  <li className="hp-vid-li">
                    <span className="hp-vid-chk">✓</span>
                    <div><strong>Two Certified Inspectors:</strong> Lead CMI® on site with senior inspector for dedicated structural + mechanical coverage and zero solo fatigue.</div>
                  </li>
                  <li className="hp-vid-li">
                    <span className="hp-vid-chk">✓</span>
                    <div><strong>Included Thermal &amp; Roof Tools:</strong> Free infrared thermal imaging and 4K aerial roof photos.</div>
                  </li>
                  <li className="hp-vid-li">
                    <span className="hp-vid-chk">✓</span>
                    <div><strong>Up to $35,000 Protection:</strong> $10,000 Master Warranty ($0 deductible) + InterNACHI® $25,000 Honor Guarantee.</div>
                  </li>
                </ul>
              </div>

              <div className="hp-vid-btns">
                <a
                  href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-gold hp-vid-btn"
                >
                  Schedule Your Inspection
                </a>
                <Link prefetch={false} href="/quote" className="btn btn-outline-light hp-vid-btn">
                  Instant Quote
                </Link>
              </div>

              <div className="hp-vid-links">
                <Link prefetch={false} href="/videos" className="hp-vid-link-gold">
                  Browse All 9 Atlanta Home Inspection Videos &rarr;
                </Link>
                <Link prefetch={false} href="/videos/complete-home-systems-diagnostic" className="hp-vid-link-sub">
                  Watch Full Systems Walkthrough &amp; Transcript &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── QUICK NAVIGATION FOR BUYERS & AGENTS ── */}
      <section className="section bg-white hp-intent-sec">
        <div className="container">
          <div className="hp-intent-header">
            <span className="badge hp-intent-badge">Start Here</span>
            <h2 className="hp-intent-h2">What Brings You Here Today?</h2>
            <p className="hp-intent-lead">
              Pick where you&apos;d like to start. Whether you spotted a red flag at a showing, want to check Christopher Boykin&apos;s credentials, or need to estimate repair costs, you&apos;ll find plain answers here.
            </p>
          </div>

          <div className="hp-intent-grid-4">
            <Link prefetch={false} href="/homebuyer-red-flags" className="card hp-intent-card hp-intent-card-red">
              <div>
                <span className="hp-intent-kicker hp-intent-kicker-red">Spotted a Warning Sign?</span>
                <h3 className="hp-intent-h3">Homebuyer Red Flags &amp; Warning Signs</h3>
                <p className="hp-intent-p">
                  Smell musty air in a crawlspace, or spot brick cracks or an old breaker box? See what they mean in plain English.
                </p>
              </div>
              <span className="hp-intent-cta hp-intent-cta-red">Check Common Red Flags →</span>
            </Link>

            <Link prefetch={false} href="/about/christopher-boykin" className="card hp-intent-card">
              <div>
                <span className="hp-intent-kicker hp-intent-kicker-amber">Meet Your Lead Inspector</span>
                <h3 className="hp-intent-h3">Meet Christopher Boykin, CMI &amp; Our Two-Inspector Team</h3>
                <p className="hp-intent-p">
                  Check CMI #MICB-1082 &amp; InterNACHI #NACHI18051119 credentials and see how two certified inspectors cover every home.
                </p>
              </div>
              <span className="hp-intent-cta">View CMI Profile &amp; CV →</span>
            </Link>

            <Link prefetch={false} href="/repair-credit-calculator" className="card hp-intent-card">
              <div>
                <span className="hp-intent-kicker hp-intent-kicker-amber">Due Diligence ROI</span>
                <h3 className="hp-intent-h3">Estimate Seller Repair Credits</h3>
                <p className="hp-intent-p">
                  Compare $1,250–$14,200+ in typical Metro Atlanta repair costs on a Georgia Repair Amendment against a From $345 inspection.
                </p>
              </div>
              <span className="hp-intent-cta">Open Credit Calculator →</span>
            </Link>

            <Link prefetch={false} href="/services/buyer-inspection" className="card bg-dark hp-intent-card hp-intent-card-dark">
              <div>
                <span className="hp-intent-kicker hp-intent-kicker-gold">Book Your Team</span>
                <h3 className="hp-intent-h3 hp-intent-h3-white">Buyer Inspections From $345</h3>
                <p className="hp-intent-p hp-intent-p-dark">
                  Condos from $295, Pre-Drywall from $275, New Construction from $345. Free thermal, 4K aerial scans &amp; $35,000 protection.
                </p>
              </div>
              <span className="hp-intent-cta hp-intent-cta-gold">Explore Buyer Inspections →</span>
            </Link>
          </div>

          <div className="hp-intent-grid-3">
            <Link prefetch={false} href="/homeowner-care" className="card hp-intent-card-sm">
              <div>
                <span className="hp-intent-kicker hp-intent-kicker-red">Already Closed?</span>
                <h3 className="hp-intent-h3-sm">Post-Closing Homeowner Care &amp; 11-Month Warranty Hub</h3>
                <p className="hp-intent-p-sm">
                  4-season Atlanta maintenance checklists, $35,000 protection guide, free utility concierge &amp; 11-Month checks (From $345).
                </p>
              </div>
              <span className="hp-intent-cta hp-intent-cta-sm hp-intent-cta-red">Open Homeowner Care Hub →</span>
            </Link>

            <Link prefetch={false} href="/service-areas" className="card hp-intent-card-sm">
              <div>
                <span className="hp-intent-kicker">Regional Coverage</span>
                <h3 className="hp-intent-h3-sm">87 Metro Atlanta Cities</h3>
                <p className="hp-intent-p-sm">
                  Local soil, EPA Zone 1 granite radon, and municipal compliance guides across 20 Metro Atlanta counties.
                </p>
              </div>
              <span className="hp-intent-cta hp-intent-cta-sm">Browse All 87 Cities →</span>
            </Link>

            <Link prefetch={false} href="/neighborhoods" className="card hp-intent-card-sm">
              <div>
                <span className="hp-intent-kicker">Hyper-Local Subdivisions</span>
                <h3 className="hp-intent-h3-sm">22 Neighborhood Clusters</h3>
                <p className="hp-intent-p-sm">
                  Construction-era guides from Intown Victorians and Arabia Mountain to Snellville, Sandy Springs &amp; Johns Creek.
                </p>
              </div>
              <span className="hp-intent-cta hp-intent-cta-sm">Explore 22 Neighborhoods →</span>
            </Link>
          </div>

          <div className="hp-spot-grid">
            <div className="hp-spot-dark">
              <div>
                <span className="badge hp-spot-badge-dark">
                  $0 Extra Charge &bull; Included on Every Full Inspection
                </span>
                <h3 className="hp-spot-h3 hp-spot-h3-white">6 Free Included Inspection Benefits</h3>
                <p className="hp-spot-p-dark">
                  Single-family &amp; townhome inspections start From $345 (Condos From $295, Pre-Drywall From $275, Final New Construction From $345). You won&apos;t see surprise upcharges for core tools:
                </p>
                <ul className="hp-spot-list">
                  <li className="hp-spot-li">
                    <span className="hp-spot-check">✓</span>
                    <div><strong>2nd Certified Inspector ($0 Extra):</strong> Parallel structural and mechanical coverage on every home with zero solo-inspector fatigue.</div>
                  </li>
                  <li className="hp-spot-li">
                    <span className="hp-spot-check">✓</span>
                    <div><strong>Free Calibrated Infrared Thermal Scan:</strong> Non-invasive moisture, insulation void, and electrical breaker hot-spot detection.</div>
                  </li>
                  <li className="hp-spot-li">
                    <span className="hp-spot-check">✓</span>
                    <div><strong>Free 4K Aerial Roof Scan:</strong> High-definition shingle, chimney, flashing, and valley inspection on steep or high roofs.</div>
                  </li>
                  <li className="hp-spot-li">
                    <span className="hp-spot-check">✓</span>
                    <div><strong>Free $35,000 Combined Protection ($0 Deductible):</strong> $10,000 Elite Master Warranty plus InterNACHI&apos;s $25,000 Honor Guarantee.</div>
                  </li>
                  <li className="hp-spot-li">
                    <span className="hp-spot-check">✓</span>
                    <div>
                      <strong>Free $150-Value Utilities Plus Concierge:</strong> Fast power, gas, water, fiber internet &amp; security setup via{' '}
                      <Link prefetch={false} href="/free-utility-setup" className="hp-spot-link-gold">
                        Utilities Plus Setup →
                      </Link>
                    </div>
                  </li>
                  <li className="hp-spot-li">
                    <span className="hp-spot-check">✓</span>
                    <div><strong>Free Digital Repair Request List Builder:</strong> Same-day interactive digital report with 1-click Georgia Repair List exporting.</div>
                  </li>
                </ul>
              </div>
              <div className="hp-spot-actions">
                <Link prefetch={false} href="/quote" className="btn btn-gold hp-spot-btn">
                  Calculate Instant Price →
                </Link>
                <Link prefetch={false} href="/free-utility-setup" className="btn btn-outline-light hp-spot-btn">
                  Free Utility Setup →
                </Link>
              </div>
            </div>

            <div className="hp-spot-light">
              <div>
                <span className="badge hp-intent-badge">
                  100% Free Self-Serve Buyer &amp; Realtor Tools
                </span>
                <h3 className="hp-spot-h3">5 Free Metro Atlanta Self-Serve Tools</h3>
                <p className="hp-spot-p-light">
                  Use our Metro Atlanta calculators and comparison guides anytime, with no signup or fee required:
                </p>
                <div className="hp-tools-stack">
                  <Link prefetch={false} href="/homebuyer-red-flags" className="hp-tool-row">
                    <div>
                      <strong className="hp-tool-title">1. Homebuyer Red Flags &amp; Warning Signs</strong>
                      <span className="hp-tool-sub">See what musty odors, cracks, and old panels actually mean</span>
                    </div>
                    <span className="hp-tool-open">Open →</span>
                  </Link>
                  <Link prefetch={false} href="/repair-credit-calculator" className="hp-tool-row">
                    <div>
                      <strong className="hp-tool-title">2. Seller Repair Credit Calculator</strong>
                      <span className="hp-tool-sub">Estimate $1,250–$14,200+ in Georgia Repair Amendment credits</span>
                    </div>
                    <span className="hp-tool-open">Open →</span>
                  </Link>
                  <Link prefetch={false} href="/risk-scanner" className="hp-tool-row">
                    <div>
                      <strong className="hp-tool-title">3. Georgia Property Risk &amp; Age Scanner</strong>
                      <span className="hp-tool-sub">Check polybutylene, aluminum wiring, EPA Zone 1 radon &amp; clay risk</span>
                    </div>
                    <span className="hp-tool-open">Open →</span>
                  </Link>
                  <Link prefetch={false} href="/list-of-3" className="hp-tool-row">
                    <div>
                      <strong className="hp-tool-title">4. Realtor List-of-3 Inspector Comparator</strong>
                      <span className="hp-tool-sub">Compare 3 Atlanta inspectors in 60 seconds side by side</span>
                    </div>
                    <span className="hp-tool-open">Open →</span>
                  </Link>
                  <Link prefetch={false} href="/homeowner-care" className="hp-tool-row">
                    <div>
                      <strong className="hp-tool-title">5. Post-Closing Homeowner Care &amp; Warranty Hub</strong>
                      <span className="hp-tool-sub">4-season checklists, warranty activation &amp; 11-Month checks (From $345)</span>
                    </div>
                    <span className="hp-tool-open">Open →</span>
                  </Link>
                </div>
              </div>
              <div className="hp-tools-foot">
                In-house add-ons: Mold ($295), DeKalb Low-Flow ($75), Repair Estimates ($85). Radon starts From $175 by distance; Sewer Scope, Pool, and Termite/WDO are quoted at (678) 480-2110. Verified Licensed Georgia Realtors receive a -$25 courtesy discount with an active GREC License #.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — 4-Step Process Flow */}
      <ProcessSteps />

      {/* TIERED SERVICE ARCHITECTURE */}
      <section className="section hp-tier-sec">
        <div className="container">
          <div className="hp-tier-hdr">
            <span className="badge hp-tier-badge">Inspection Options</span>
            <h2 className="hp-tier-h2">
              Choose the Home Inspection Tier Right for Your Property
            </h2>
            <p className="hp-tier-lead">
              Whether you&apos;re buying your first home or looking at a larger estate, you shouldn&apos;t have to guess what&apos;s hiding behind the walls. Our two-inspector team scales its focus to fit your property.
            </p>
          </div>

          <div className="grid grid-2 hp-tier-grid">
            <div className="hp-tier-card">
              <div>
                <span className="badge hp-tier-pill-core">Core Home Inspection Tier</span>
                <h3 className="hp-tier-h3">Standard Buyer &amp; Seller Home Inspection</h3>
                <p className="hp-tier-p">
                  Ideal for single-family homes, townhomes, condos, and pre-listing seller inspections across Metro Atlanta.
                </p>
                <ul className="hp-tier-ul">
                  <li>✓ <strong>Two Certified Inspectors</strong> on every job</li>
                  <li>✓ Standard infrared thermal imaging &amp; Moisture Detection</li>
                  <li>✓ Same-day digital photo report within 24 hours</li>
                  <li>✓ Compliments of Foresight: <strong>Up to $35,000 Protection</strong> ($10K Warranty + $25K Honor Guarantee)</li>
                  <li>✓ Full online scheduling &amp; transparent flat-rate calculator</li>
                </ul>
              </div>
              <div>
                <Link prefetch={false} href="/quote" className="btn btn-outline-light hp-tier-btn-core">
                  Calculate Instant Flat Rate →
                </Link>
              </div>
            </div>

            <div className="hp-tier-card hp-tier-card-pro">
              <div className="hp-tier-pop">MOST POPULAR FOR $750K+ HOMES</div>
              <div>
                <span className="badge hp-tier-pill-pro">Estate &amp; Luxury Tier</span>
                <h3 className="hp-tier-h3">Estate &amp; Luxury Home Inspection</h3>
                <p className="hp-tier-p">
                  Built for larger estates, custom homes, and properties with big lots in Buckhead, Alpharetta, and Milton.
                </p>
                <ul className="hp-tier-ul hp-tier-ul-pro">
                  <li>✓ Lead <strong>Certified Master Inspector® (CMI)</strong> + Senior Inspector</li>
                  <li>✓ Extended 4+ hour inspection time for large properties</li>
                  <li>✓ Full 4K aerial roof photos + infrared thermal wall and ceiling scans</li>
                  <li>✓ Dedicated 1-on-1 post-inspection strategy call with lead CMI</li>
                  <li>✓ Priority report turnaround &amp; Up to $35,000 Warranty &amp; Guarantee Protection</li>
                </ul>
              </div>
              <div>
                <Link prefetch={false} href="/contact" className="btn btn-gold hp-tier-btn-pro">
                  Request Estate Consultation →
                </Link>
              </div>
            </div>
          </div>

          <div className="hp-tier-est">
            <div className="hp-tier-est-body">
              <div className="hp-tier-est-pill">
                <span>Optional Due Diligence Service &bull; Call (678) 480-2110 for Quote</span>
              </div>
              <h3 className="hp-tier-est-h3">
                Itemized Contractor Repair Cost Estimates &amp; Amendment Exhibits (Call (678) 480-2110 for Quote)
              </h3>
              <p className="hp-tier-est-p">
                Standard Georgia home inspections follow InterNACHI Standards of Practice, so inspectors report defects rather than repair prices by default. If you want real numbers for your Georgia Repair Amendment, we offer an optional <strong>Itemized Contractor Repair Cost Estimate (Call (678) 480-2110 for Quote)</strong>. It&apos;s calibrated with regional contractor cost data ($95–$165/hr local trade labor and materials).
              </p>
              <div className="hp-tier-est-meta">
                <span className="hp-tier-est-item"><span className="tvc-gold">✓</span> Ready-to-paste Georgia repair amendment language</span>
                <span className="hp-tier-est-item"><span className="tvc-gold">✓</span> Optional add-on to any Foresight inspection (Call (678) 480-2110 for Quote)</span>
                <span className="hp-tier-est-item"><span className="tvc-gold">✓</span> Available as a standalone evaluation for outside reports (Call (678) 480-2110 for Quote)</span>
              </div>
            </div>

            <div className="hp-tier-est-cta">
              <a href="tel:678-480-2110" className="btn btn-gold hp-tier-est-tel">
                Call (678) 480-2110 for Quote →
              </a>
              <Link prefetch={false} href="/repair-credit-calculator" className="btn btn-outline-light hp-tier-est-calc">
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
              <Image src="/images/Christopher_Boykin.webp" alt="Christopher Boykin - Certified Master Inspector performing a home inspection in Atlanta GA" width={600} height={360} sizes="(max-width: 768px) 100vw, 600px" loading="lazy" style={{ width: '100%', height: 'auto', aspectRatio: '1024 / 614', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)' }} />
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

      <section className="section hp-equip-sec">
        <div className="container">
          <div className="section-title hp-equip-hdr">
            <span className="badge hp-equip-badge">Included Equipment</span>
            <h2 className="hp-equip-h2">Tools We Bring to Every Inspection</h2>
            <p className="hp-equip-lead">
              Every two-inspector team brings thermal cameras, aerial roof cameras, and moisture meters to find hidden leaks, fire risks, and roof damage before closing.
            </p>
          </div>

          <div className="grid grid-2 hp-equip-grid">
            <div className="card card-premium hp-equip-card">
              <div className="hp-equip-thumb">
                <Image src="/images/thermal-1.webp" alt="Infrared Thermal Imaging camera inspecting home electrical heat profile" fill sizes="90px" loading="lazy" className="hp-equip-img" />
              </div>
              <div>
                <div className="hp-equip-row">
                  <h3 className="hp-equip-h3-inline">Infrared Thermal Imaging</h3>
                  <Image src="/images/infrared-certified-logo.webp" alt="InterNACHI Infrared Certified" width={48} height={48} sizes="48px" loading="lazy" className="hp-equip-cert" />
                </div>
                <p className="hp-equip-p">
                  Our calibrated infrared thermal cameras scan walls, ceilings, and breaker panels to spot hidden plumbing leaks, hot wiring, and missing insulation without cutting drywall. They&apos;re included on every inspection at no extra charge.
                </p>
              </div>
            </div>

            <div className="card card-premium hp-equip-card">
              <div className="hp-equip-thumb">
                <Image src="/images/drone-remote.webp" alt="Two certified Foresight inspectors operating a 4K aerial roof camera controller in Metro Atlanta, GA" fill sizes="90px" loading="lazy" className="hp-equip-img-top" />
              </div>
              <div>
                <h3 className="hp-equip-h3">High-Resolution Aerial Imaging</h3>
                <p className="hp-equip-p">
                  We capture 4K aerial imaging of roofs, chimneys, eaves, and gutters that are too steep, high, or fragile to walk safely. You still get clear close-ups of every shingle and flashing line.
                </p>
              </div>
            </div>

            <div className="card card-premium hp-equip-card">
              <div className="hp-equip-thumb">
                <Image src="/images/sewer-scope.webp" alt="HD fiber-optic sewer scope camera and continuous electronic radon monitoring equipment" fill sizes="90px" loading="lazy" className="hp-equip-img" />
              </div>
              <div>
                <h3 className="hp-equip-h3">HD Sewer Scope &amp; Continuous Radon Monitors</h3>
                <p className="hp-equip-p">
                  We run HD fiber-optic cameras through underground sewer pipes from the house cleanout to the street or septic tank. For North Georgia&apos;s granite soil, we also offer 48-hour continuous electronic radon monitors.
                </p>
              </div>
            </div>

            <div className="card card-premium hp-equip-card">
              <div className="hp-equip-thumb">
                <Image src="/images/moisture-meter.webp" alt="Digital moisture detector being used to inspect home framing and walls" fill sizes="90px" loading="lazy" className="hp-equip-img" />
              </div>
              <div>
                <h3 className="hp-equip-h3">Digital Moisture &amp; Combustible Gas Detectors</h3>
                <p className="hp-equip-p">
                  We use digital moisture meters to trace hidden leaks under floors and behind walls, plus sensitive gas leak detectors around gas meters and appliances.
                </p>
              </div>
            </div>

            <div className="card card-premium hp-equip-card">
              <div className="hp-equip-icon">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2v7.31L4.69 17.6A2 2 0 0 0 6.36 21h11.28a2 2 0 0 0 1.67-3.4L14 9.31V2"/><line x1="8.5" y1="2" x2="15.5" y2="2"/><line x1="14" y1="14" x2="14.01" y2="14"/></svg>
              </div>
              <div>
                <h3 className="hp-equip-h3">Calibrated Mold Spore-Trap Air Pumps</h3>
                <p className="hp-equip-p">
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

      <section className="section hp-war-sec">
        <div className="container">
          <div className="section-title">
            <span className="badge hp-war-badge">INCLUDED CLIENT FINANCIAL PROTECTION</span>
            <h2 className="hp-war-h2">
              Up to <span className="tvc-gold">$35,000</span> in Combined Warranty & Guarantee Protection
            </h2>
            <p className="hp-war-lead">
              Christopher Boykin holds the Certified Master Inspector® (CMI) designation, the highest credential from the Master Inspector Certification Board. Because of that standing, every Foresight inspection includes two layers of backing: our <strong>$10,000 Elite Master Inspection Warranty</strong> and <strong>InterNACHI&rsquo;s $25,000 Honor Guarantee</strong>.
            </p>
          </div>

          <div className="hp-war-p1">
            <div className="hp-war-p1-l">
              <div className="hp-war-logo-box">
                <Image src="/images/internachi_inspection_warranty.webp" alt="InterNACHI Inspection Warranty" width={200} height={86} sizes="200px" loading="lazy" className="hp-war-logo" />
              </div>
              <div>
                <span className="hp-war-kicker">Pillar 1 &bull; Mechanical, Structural &amp; Appliance Protection</span>
                <h3 className="hp-war-h3">$10,000 Elite Master Inspection Warranty ($0 Deductible)</h3>
              </div>
            </div>
            <span className="hp-war-free">Included Free</span>
          </div>

          <div className="grid grid-3 hp-war-grid">
            <div className="card card-warranty-dark">
              <h3><span className="tvc-gold">✓</span> 90-Day Coverage Window</h3>
              <p>90 Days from closing or 120 Days from inspection (whichever comes first).</p>
            </div>
            <div className="card card-warranty-dark">
              <h3><span className="tvc-gold">✓</span> Total Coverage</h3>
              <p>$10,000 Aggregate Coverage Limit with exactly $0 Deductible.</p>
            </div>
            <div className="card card-warranty-dark">
              <h3><span className="tvc-gold">✓</span> Appliances</h3>
              <p>Up to $2,250 for Major Kitchen Appliances (NO age limits). Washer/Dryer fully included.</p>
            </div>
            <div className="card card-warranty-dark">
              <h3><span className="tvc-gold">✓</span> Structural</h3>
              <p>Up to $2,250 coverage for structural components of the home.</p>
            </div>
            <div className="card card-warranty-dark">
              <h3><span className="tvc-gold">✓</span> Mechanicals</h3>
              <p>Up to $2,250 coverage for Major Mechanicals (HVAC, Electrical, Plumbing).</p>
            </div>
            <div className="card card-warranty-dark">
              <h3><span className="tvc-gold">✓</span> Additional Protection</h3>
              <p>Up to $2,250 for Mold Remediation and $1,000 for Roof Leak Protection.</p>
            </div>
          </div>

          <div className="hp-war-p2">
            <div className="hp-war-p2-c">
              <Image src="/images/internachi_honor_guarantee_badge.webp" alt="InterNACHI $25,000 Honor Guarantee" width={360} height={199} sizes="(max-width: 640px) 280px, 360px" loading="lazy" className="hp-war-p2-img" />
              <div className="hp-war-p2-btn-wrap">
                <a href="https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873" target="_blank" rel="noopener noreferrer" className="btn btn-gold hp-war-p2-btn">
                  Find Certified Master Inspectors Near You
                </a>
              </div>
            </div>
            <div>
              <span className="hp-war-kicker hp-war-kicker-blk">Pillar 2 &bull; InterNACHI® Institutional Guarantee</span>
              <h3 className="hp-war-p2-h3">
                InterNACHI&rsquo;s $25,000 Client Property Protection &amp; Honor Guarantee
              </h3>
              <p className="hp-war-p2-p">
                InterNACHI® is so confident in the vetted background, character, and professional integrity of its certified inspectors that every inspection is backed by an exclusive <strong>$25,000 Honor Guarantee</strong>.
              </p>
              <p className="hp-war-p2-note">
                InterNACHI® provides up to $25,000 in coverage to replace personal property lost during an inspection. It&apos;s valid across the U.S. and Canada, giving homeowners and agents extra confidence when letting an inspection team inside.
              </p>
            </div>
          </div>

          <div className="hp-war-foot">
            <p className="hp-war-foot-p">
              A thorough inspection protects your closing budget and gives your agent clear proof to negotiate repairs or seller credits.
            </p>
            <div className="hp-war-foot-btns">
              <Link prefetch={false} href="/quote" className="btn btn-outline-light hp-war-foot-btn">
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
      <section className="section bg-gray-light hp-faq-sec">
        <div className="container hp-faq-wrap">
          <h2 className="hp-faq-h2">Frequently Asked Questions</h2>
          <p className="hp-faq-lead">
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

