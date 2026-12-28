import Link from 'next/link';
import Image from 'next/image';
import TwoPossibilities from '../components/TwoPossibilities';

export const metadata = {
  title: 'Christopher Boykin, CMI | Master Inspector',
  description: 'Meet Christopher Boykin, Certified Master Inspector® and founder of Foresight Home Inspections. Two-inspector team and $35,000 combined protection.',
  keywords: ['certified master inspector Atlanta', 'about Foresight Home Inspections', 'Christopher Boykin CMI', 'home inspector Lithonia GA', 'InterNACHI certified inspector Atlanta'],
  alternates: {
    canonical: 'https://www.fhinspectionsatl.com/about',
  },
  openGraph: {
    title: 'About Foresight Home Inspections | Certified Master Inspector Atlanta',
    description: 'Christopher Boykin, CMI, leads Foresight Home Inspections with a two-inspector team, infrared thermal scans, and $35,000 combined protection.',
    url: 'https://www.fhinspectionsatl.com/about',
    type: 'website',
    images: [
      {
        url: 'https://www.fhinspectionsatl.com/images/Christopher_Boykin.jpg',
        width: 1024,
        height: 614,
        alt: 'Christopher Boykin, Certified Master Inspector in Metro Atlanta',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Meet Christopher Boykin CMI | Certified Master Inspector Atlanta',
    description: 'Meet Christopher Boykin, Certified Master Inspector® and founder of Foresight Home Inspections. Two-inspector team and $35,000 combined protection.',
    images: ['https://www.fhinspectionsatl.com/images/Christopher_Boykin.jpg'],
  },
};

export default function About() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": "https://www.fhinspectionsatl.com/#person-christopher-boykin",
        "name": "Christopher Boykin",
        "jobTitle": "Certified Master Inspector",
        "honorificSuffix": "CMI",
        "description": "Founder and lead Certified Master Inspector (CMI) of Foresight Home Inspections, LLC. Over a decade of hands-on residential inspection experience across Metro Atlanta, Georgia.",
        "image": "https://www.fhinspectionsatl.com/images/Christopher_Boykin.jpg",
        "url": "https://www.fhinspectionsatl.com/about/christopher-boykin",
        "telephone": "+1-678-480-2110",
        "email": "inspect@foresightcmi.com",
        "worksFor": {
          "@id": "https://www.fhinspectionsatl.com/#business"
        },
        "hasCredential": [
          {
            "@type": "EducationalOccupationalCredential",
            "credentialCategory": "Professional Certification",
            "name": "Certified Master Inspector (CMI)",
            "recognizedBy": {
              "@type": "Organization",
              "name": "Master Inspector Certification Board"
            },
            "dateCreated": "2024-09"
          },
          {
            "@type": "EducationalOccupationalCredential",
            "credentialCategory": "Professional Certification",
            "name": "InterNACHI Certified New Construction Inspector",
            "recognizedBy": {
              "@type": "Organization",
              "name": "InterNACHI"
            }
          },
          {
            "@type": "EducationalOccupationalCredential",
            "credentialCategory": "Professional Certification",
            "name": "InterNACHI Certified Moisture Intrusion Inspector",
            "recognizedBy": {
              "@type": "Organization",
              "name": "InterNACHI"
            }
          },
          {
            "@type": "EducationalOccupationalCredential",
            "credentialCategory": "Professional Certification",
            "name": "Certified Professional Inspector (CPI)",
            "recognizedBy": {
              "@type": "Organization",
              "name": "InterNACHI"
            }
          }
        ],
        "knowsAbout": [
          "Residential Home Inspections",
          "Thermal Imaging Inspections",
          "Aerial Roof Inspections",
          "New Construction Phased Inspections",
          "Hidden Moisture Thermal Checks",
          "Mold and Indoor Air Quality Testing",
          "Radon Gas Testing",
          "Sewer Scope Inspections",
          "Pool and Spa Inspections",
          "Termite and WDO Inspections",
          "Crawlspace Moisture Checks"
        ],
        "sameAs": [
          "https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873",
          "https://certifiedmasterinspector.org/verify/christopher-boykin-5981",
          "https://www.youtube.com/@fhinspectionsatl"
        ]
      },
      {
        "@type": "ProfilePage",
        "@id": "https://www.fhinspectionsatl.com/about#webpage",
        "url": "https://www.fhinspectionsatl.com/about",
        "name": "About Foresight Home Inspections | Certified Master Inspector Atlanta",
        "description": "Meet the Certified Master Inspector leading Metro Atlanta's two-inspector home inspection company.",
        "dateCreated": "2024-09-01T08:00:00-04:00",
        "dateModified": "2026-12-05T00:00:00-05:00",
        "isPartOf": { "@id": "https://www.fhinspectionsatl.com/#website" },
        "mainEntity": { "@id": "https://www.fhinspectionsatl.com/#person-christopher-boykin" },
        "about": { "@id": "https://www.fhinspectionsatl.com/#person-christopher-boykin" },
        "speakable": {
          "@type": "SpeakableSpecification",
          "cssSelector": ["#aeo-direct-answer", "h1"]
        }
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      {/* ═══════════════════════════════════════════════════════════════
          HERO SECTION
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section bg-dark text-white text-center" style={{ padding: '6rem 0' }}>
        <div className="container">
          <p className="slogan-heading">
            &ldquo;Hindsight is expensive... <span className="slogan-accent">call Foresight!</span>&rdquo;
          </p>
          <h1 style={{ color: '#FFFFFF', marginBottom: '1rem', textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>
            About <span style={{ color: 'var(--color-gold)', textShadow: '0 2px 14px rgba(212, 175, 55, 0.4)' }}>Foresight Home Inspections</span>
          </h1>
          <p style={{ color: '#F1F5F9', maxWidth: '750px', margin: '0 auto', fontSize: '1.15rem', lineHeight: 1.7, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            Buying a home in Georgia is a big step, especially when the state doesn&apos;t license home inspectors. Founded by Certified Master Inspector Christopher Boykin (CMI), we send two certified inspectors to every home with calibrated thermal cameras, 4K aerial scans, and up to $35,000 in warranty protection included free.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.75rem' }}>
            <Link href="/quote" className="btn btn-primary" style={{ minHeight: '44px' }}>Get Instant Quote (From $345)</Link>
            <a href="tel:678-480-2110" data-call-source="about_hero" className="btn btn-outline" style={{ borderColor: 'var(--color-gold)', color: 'var(--color-gold)', fontWeight: 700, minHeight: '44px' }}>Call (678) 480-2110</a>
          </div>
        </div>
      </section>

      <section style={{ background: '#F8FAFC', borderBottom: '1px solid #CBD5E1', padding: '1.75rem 0' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          <div style={{ background: '#FFFFFF', border: '1px solid #CBD5E1', borderLeft: '4px solid var(--color-gold)', borderRadius: 'var(--radius-md)', padding: '1.25rem 1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.45rem' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#92400E' }}>
                Direct Summary &bull; About Foresight Home Inspections
              </span>
              <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>Last updated: December 2026</span>
            </div>
            <h2 style={{ fontSize: '1.3rem', color: '#0F172A', margin: '0 0 0.6rem', fontWeight: 800 }}>
              Who is Foresight Home Inspections, and why does Christopher Boykin&apos;s credential matter in Georgia?
            </h2>
            <p id="aeo-direct-answer" style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.65, color: '#1E293B' }}>
              Foresight Home Inspections, LLC (independent of Full House Inspections) is a Metro Atlanta home inspection company led by Certified Master Inspector Christopher Boykin (CMI #MICB-1082, InterNACHI #NACHI18051119). Georgia doesn&apos;t license home inspectors, so a verified credential matters. We&apos;ve finished 582 Metro Atlanta reports and hold a 4.8-star rating across 53 Google reviews. Two certified inspectors come to every job in 87 cities. One checks the roof, structure, and outside while the other checks the systems inside. Pricing starts From $345, with condos From $295 and Pre-Drywall From $275. Every inspection includes calibrated infrared thermal scans, 4K aerial roof photos, and $35,000 in combined protection with a $0 deductible. That&apos;s our $10,000 Elite Master Inspection Warranty plus InterNACHI&apos;s $25,000 Honor Guarantee. Your report arrives within 24 hours with photos and plain-English notes. You can check Christopher&apos;s credentials with the Master Inspector Certification Board and InterNACHI before you book.
            </p>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          MEET CHRISTOPHER BOYKIN
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section">
        <div className="container">
          <div className="grid grid-2" style={{ alignItems: 'center' }}>
            <div>
              <Image
                src="/images/Christopher_Boykin.webp"
                alt="Christopher Boykin, Certified Master Inspector (CMI) — Founder of Foresight Home Inspections in Atlanta GA"
                width={600}
                height={360}
                sizes="(max-width: 768px) 100vw, 600px"
                style={{ width: '100%', height: 'auto', aspectRatio: '1024 / 614', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)' }}
                priority
              />
              <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <Image src="/images/cmi_logo.png" alt="Certified Master Inspector designation logo" width={110} height={110} style={{ height: '110px', width: '110px', objectFit: 'contain' }} />
                <Image src="/images/cpi_logo.png" alt="Certified Professional Inspector designation logo" width={110} height={110} style={{ height: '110px', width: '110px', objectFit: 'contain' }} />
                <Image src="/images/internachi_new_construction_inspector.webp" alt="InterNACHI Certified New Construction Inspector designation logo" width={140} height={100} style={{ height: '100px', width: 'auto', objectFit: 'contain' }} />
                <Image src="/images/internachi_moisture_intrusion_inspector.webp" alt="InterNACHI Certified Moisture Intrusion Inspector designation logo" width={100} height={100} style={{ height: '100px', width: 'auto', objectFit: 'contain' }} />
                <Image src="/images/infrared-certified-logo.webp" alt="InterNACHI Infrared Certified designation logo" width={100} height={100} style={{ height: '100px', width: 'auto', objectFit: 'contain' }} />
                <Image src="/images/11-month-warranty-logo.webp" alt="InterNACHI Certified 11th Month Warranty Inspector designation logo" width={100} height={100} style={{ height: '100px', width: 'auto', objectFit: 'contain' }} />
                
                {/* 10+ Years Experience Badge */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--color-dark)', border: '1px solid rgba(212,175,55,0.4)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1.25rem', height: '100px', minWidth: '120px' }}>
                  <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-gold)', lineHeight: 1 }}>10+</span>
                  <span style={{ fontSize: '0.7rem', fontWeight: 600, color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'center', marginTop: '0.4rem', lineHeight: 1.2 }}>Years Trusted<br/>Experience</span>
                </div>
              </div>
            </div>
            <div style={{ padding: '0 2rem' }}>
              <span className="badge" style={{ marginBottom: '1rem' }}>Meet The Inspector</span>
              <h2 style={{ marginBottom: '1.5rem' }}>Christopher Boykin, CMI</h2>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-red)', marginBottom: '0.5rem' }}>
                Certified Master Inspector &amp; Founder
              </p>
              <p style={{ marginBottom: '1.5rem', fontSize: '1.05rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
                <strong>Did you know Georgia doesn&apos;t require a license to be a home inspector?</strong> Anyone can legally inspect a house without passing a state exam. Christopher Boykin started Foresight Home Inspections to give local buyers straight answers and real proof in an unregulated market. Over the past decade, he&apos;s walked thousands of homes across Metro Atlanta.
              </p>
              <p style={{ marginBottom: '1.5rem', fontSize: '1.05rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
                In <strong>September 2024</strong>, Christopher earned the <strong>Certified Master Inspector (CMI)</strong> designation from the Master Inspector Certification Board, held by fewer than 3% of inspectors. Earning it requires at least 1,000 fee-paid inspections or verified hours, a clean background check, and strict InterNACHI Standards of Practice. You don&apos;t have to gamble on your biggest purchase.
              </p>
              <p style={{ marginBottom: '1.5rem', fontSize: '1.05rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
                Christopher also holds the <strong>Certified Professional Inspector (CPI)</strong> credential through InterNACHI, the world&rsquo;s largest home inspector association. He&apos;s earned specialty credentials as an <strong>InterNACHI® Certified New Construction Inspector</strong>, <strong>Moisture Intrusion Inspector</strong>, <strong>Infrared Certified® Inspector</strong>, and <strong>11th Month Warranty Inspector</strong>. Those skills guide every framing check, crawlspace moisture scan, and thermal roof inspection we run.
              </p>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  Schedule With Christopher &rarr;
                </a>
                <Link href="/quote" className="btn btn-outline" style={{ borderWidth: '2px' }}>
                  Get Instant Quote
                </Link>
                <Link
                  href="/about/christopher-boykin"
                  className="btn btn-outline"
                  style={{ borderWidth: '2px', borderColor: 'var(--color-red)', color: 'var(--color-red)', fontWeight: 700 }}
                >
                  View Christopher Boykin&rsquo;s Full CMI® Bio &amp; Two-Inspector Guide &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          THE FORESIGHT DIFFERENCE: TWO-INSPECTOR MODEL
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section bg-gray-light" style={{ borderTop: '1px solid var(--color-gray-mid)' }}>
        <div className="container">
          <div className="section-title" style={{ marginBottom: '2.5rem' }}>
            <span className="badge" style={{ marginBottom: '1rem' }}>The Foresight Difference</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Why Two Inspectors on Every Job?</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '1rem auto 0', fontSize: '1.1rem' }}>
              Most inspection companies send a single inspector to rush through your property. Foresight was built to be different from day one.
            </p>
          </div>

          <figure style={{ margin: '0 auto 3rem', maxWidth: '920px', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: 'var(--radius-lg)', padding: '0.9rem', boxShadow: 'var(--shadow-md)' }}>
            <Image
              src="/images/foresight-two-inspector-team-atlanta-ga.webp"
              alt="Christopher Boykin, CMI and Foresight Home Inspections diverse team of certified male and female inspectors in Metro Atlanta, GA"
              width={1200}
              height={675}
              loading="lazy"
              sizes="(max-width: 768px) 100vw, 900px"
              style={{ width: '100%', height: 'auto', borderRadius: 'var(--radius-md)', display: 'block' }}
            />
            <figcaption style={{ marginTop: '0.75rem', fontSize: '0.94rem', color: '#334155', textAlign: 'center', lineHeight: 1.55 }}>
              Our certified inspection team serves 87 Metro Atlanta cities in coordinated two-inspector pairs so every home receives structural and mechanical focus.
            </figcaption>
          </figure>

          <div className="grid grid-3">
            <div className="card card-premium" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '1rem' }}>01</div>
              <h3 style={{ marginBottom: '1rem', color: 'var(--color-red)' }}>Two Pairs of Eyes</h3>
              <p style={{ color: 'var(--color-gray-dark)' }}>
                One inspector checks the roof, structure, and outside while the other checks plumbing, electrical, and HVAC inside. Having two trained eyes cuts the chance of missing a costly issue.
              </p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '1rem' }}>02</div>
              <h3 style={{ marginBottom: '1rem' }}>No Tired Solo Shortcuts</h3>
              <p style={{ color: 'var(--color-gray-dark)' }}>
                Because two certified inspectors split the work, neither one gets worn out near the end of a long walkthrough. We take the time your home needs without rushing.
              </p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '1rem' }}>03</div>
              <h3 style={{ marginBottom: '1rem' }}>Master-Level Oversight</h3>
              <p style={{ color: 'var(--color-gray-dark)' }}>
                A Certified Master Inspector leads every visit alongside a second certified inspector. That team setup goes well beyond Georgia&rsquo;s unlicensed market.
              </p>
            </div>
          </div>
        </div>
      </section>

      <TwoPossibilities />

      {/* ═══════════════════════════════════════════════════════════════
          ADVANCED TECHNOLOGY
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section" style={{ background: 'var(--color-white)', borderTop: '1px solid var(--color-gray-mid)', borderBottom: '1px solid var(--color-gray-mid)' }}>
        <div className="container">
          <div className="section-title" style={{ marginBottom: '4rem' }}>
            <span className="badge" style={{ marginBottom: '1rem' }}>Included Inspection Tools</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Technology That Sees the Invisible</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '1rem auto 0', fontSize: '1.1rem' }}>
              Every full inspection includes thermal cameras, aerial roof cameras, and moisture meters at no extra charge.
            </p>
          </div>

          <div className="grid grid-2" style={{ gap: '2.5rem' }}>
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ fontSize: '1rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-red)', width: '90px', height: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-red-light)', borderRadius: 'var(--radius-md)', flexShrink: 0 }}>
                IR
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>Infrared Thermal Imaging</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  Infrared cameras scan walls, ceilings, and breaker panels to spot hidden water leaks, hot wires, and missing insulation without cutting drywall.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ fontSize: '1rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-red)', width: '90px', height: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-red-light)', borderRadius: 'var(--radius-md)', flexShrink: 0 }}>
                UAV
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>High-Resolution Aerial Imaging</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  Specialized aerial cameras capture detailed imagery of roofs, chimneys, eaves, and gutters that are too steep, tall, or fragile to walk on. Full exterior coverage from the safest angles.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ fontSize: '1rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-red)', width: '90px', height: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-red-light)', borderRadius: 'var(--radius-md)', flexShrink: 0 }}>
                H2O
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>Moisture &amp; Gas Leak Checks</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  Digital moisture meters trace damp spots under floors and behind walls. Sensitive gas detectors also check gas lines and meters for small leaks.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ fontSize: '1rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-red)', width: '90px', height: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-red-light)', borderRadius: 'var(--radius-md)', flexShrink: 0 }}>
                24H
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>24-Hour Digital Reports</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  You&rsquo;ll get a clear, easy-to-read digital report with photos and video within 24 hours. Each note explains what we saw, why it matters, and what to do next in plain English.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          UP TO $35,000 COMBINED WARRANTY & GUARANTEE SECTION
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section" style={{ background: 'linear-gradient(135deg, var(--color-dark), #1f2937)', color: 'white' }}>
        <div className="container">
          <div className="section-title">
            <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.15)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', padding: '0.4rem 1.25rem', borderRadius: '2rem', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.05em', marginBottom: '1rem', display: 'inline-block' }}>
              INCLUDED CLIENT FINANCIAL PROTECTION
            </span>
            <h2 style={{ color: 'var(--color-white)', fontSize: '2.5rem', marginBottom: '1rem' }}>
              Up to <span style={{ color: 'var(--color-gold)' }}>$35,000</span> in Combined Warranty &amp; Guarantee Protection
            </h2>
            <p style={{ color: 'var(--color-gray-mid)', maxWidth: '850px', margin: '0 auto', fontSize: '1.25rem', lineHeight: 1.6 }}>
              Christopher Boykin holds the Certified Master Inspector® designation from the Master Inspector Certification Board. Because of that standing, every Foresight client gets two layers of backing free: our <strong>$10,000 Elite Master Inspection Warranty</strong> and <strong>InterNACHI&rsquo;s $25,000 Honor Guarantee</strong>.
            </p>
          </div>

          {/* Pillar 1: $10,000 Elite Master Inspection Warranty */}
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
            <div className="card" style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: 'white' }}>
              <h3 style={{ color: 'var(--color-white)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--color-gold)' }}>✓</span> $10,000 Aggregate
              </h3>
              <p style={{ color: 'var(--color-gray-mid)' }}>Total coverage limit with exactly $0 deductible. Active for 90 days from closing or 120 days from inspection.</p>
            </div>

            <div className="card" style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: 'white' }}>
              <h3 style={{ color: 'var(--color-white)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--color-gold)' }}>✓</span> Major Systems &amp; Appliances
              </h3>
              <p style={{ color: 'var(--color-gray-mid)' }}>Up to $2,250 each for major kitchen appliances (no age limits, washer/dryer included), structural components, and mechanicals (HVAC, electrical, plumbing).</p>
            </div>

            <div className="card" style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: 'white' }}>
              <h3 style={{ color: 'var(--color-white)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ color: 'var(--color-gold)' }}>✓</span> Mold &amp; Roof Leak Coverage
              </h3>
              <p style={{ color: 'var(--color-gray-mid)' }}>Up to $2,250 for mold remediation and $1,000 for roof leak protection. Backed directly by the Master Inspector Certification Board.</p>
            </div>
          </div>

          {/* Pillar 2: InterNACHI $25,000 Honor Guarantee */}
          <div style={{ background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.85), rgba(15, 23, 42, 0.95))', border: '1px solid rgba(212, 175, 55, 0.35)', borderRadius: 'var(--radius-lg)', padding: '2.5rem', backdropFilter: 'blur(8px)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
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
                  Verify InterNACHI Certified Inspectors &rarr;
                </a>
              </div>
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.5rem' }}>
                Pillar 2 &bull; InterNACHI® Member Guarantee
              </span>
              <h3 style={{ color: '#FFFFFF', fontSize: '1.85rem', fontWeight: 800, marginBottom: '1rem', lineHeight: 1.25 }}>
                InterNACHI&rsquo;s $25,000 Honor Guarantee
              </h3>
              <p style={{ color: '#E2E8F0', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '1rem' }}>
                InterNACHI® is so certain of the integrity of our members that we back them up with our $25,000 Honor Guarantee.
              </p>
              <p style={{ color: '#94A3B8', fontSize: '0.92rem', lineHeight: 1.65, borderLeft: '3px solid var(--color-gold)', paddingLeft: '1rem', margin: 0 }}>
                InterNACHI® pays up to $25,000 (USD collective aggregate) to replace personal property lost and not recovered, restituted, or insured during an inspection. Coverage applies if an InterNACHI®-certified member is convicted of, or pleads guilty or no contest to, a criminal charge for taking the client&rsquo;s property. Any claim against InterNACHI® under this Honor Guarantee is heard in the District Court in Boulder County, Colorado, and the guarantee applies across the U.S. and Canada.
              </p>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.125rem' }}>
                Schedule &amp; Get Your $35,000 Protection &rarr;
              </a>
              <Link href="/quote" className="btn btn-outline-light" style={{ padding: '1rem 2.5rem', fontSize: '1.125rem' }}>
                See Pricing First
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          CREDENTIALS TIMELINE
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section bg-gray-light">
        <div className="container" style={{ maxWidth: '800px' }}>
          <div className="section-title" style={{ marginBottom: '3.5rem' }}>
            <span className="badge" style={{ marginBottom: '1rem' }}>Verified Milestones</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Credentials &amp; Milestones</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '600px', margin: '1rem auto 0', fontSize: '1.1rem' }}>
              Here&apos;s the track record of certifications and standards behind every Metro Atlanta inspection we run.
            </p>
          </div>

          <div style={{ overflowX: 'auto', marginBottom: '2.5rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: '#FFFFFF', border: '1px solid #CBD5E1', fontSize: '0.95rem', lineHeight: 1.55 }}>
              <caption style={{ captionSide: 'top', textAlign: 'left', fontWeight: 700, padding: '0.75rem 1rem', color: '#0F172A' }}>
                Christopher Boykin&apos;s verified credentials
              </caption>
              <thead>
                <tr style={{ background: '#0F172A', color: '#FFFFFF', textAlign: 'left' }}>
                  <th scope="col" style={{ padding: '0.75rem 1rem' }}>Credential</th>
                  <th scope="col" style={{ padding: '0.75rem 1rem' }}>ID / number</th>
                  <th scope="col" style={{ padding: '0.75rem 1rem' }}>Issuer and what it means</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderTop: '1px solid #CBD5E1' }}>
                  <th scope="row" style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Certified Master Inspector (CMI)</th>
                  <td style={{ padding: '0.75rem 1rem' }}>CMI #MICB-1082</td>
                  <td style={{ padding: '0.75rem 1rem' }}>Master Inspector Certification Board, September 2024. Needs 1,000+ fee-paid inspections or verified hours and a clean background check.</td>
                </tr>
                <tr style={{ borderTop: '1px solid #CBD5E1' }}>
                  <th scope="row" style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Certified Professional Inspector (CPI)</th>
                  <td style={{ padding: '0.75rem 1rem' }}>InterNACHI #NACHI18051119</td>
                  <td style={{ padding: '0.75rem 1rem' }}>InterNACHI, 2021. Backs every client with the $25,000 Honor Guarantee.</td>
                </tr>
                <tr style={{ borderTop: '1px solid #CBD5E1' }}>
                  <th scope="row" style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Certified New Construction Inspector</th>
                  <td style={{ padding: '0.75rem 1rem' }}>InterNACHI Member #176873</td>
                  <td style={{ padding: '0.75rem 1rem' }}>InterNACHI, 2024. Covers new-build framing, code checks, and final walkthroughs.</td>
                </tr>
                <tr style={{ borderTop: '1px solid #CBD5E1' }}>
                  <th scope="row" style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Certified Moisture Intrusion Inspector</th>
                  <td style={{ padding: '0.75rem 1rem' }}>InterNACHI Member #176873</td>
                  <td style={{ padding: '0.75rem 1rem' }}>InterNACHI, 2024. Finds hidden moisture behind walls and in crawlspaces.</td>
                </tr>
                <tr style={{ borderTop: '1px solid #CBD5E1' }}>
                  <th scope="row" style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Infrared Certified Inspector</th>
                  <td style={{ padding: '0.75rem 1rem' }}>InterNACHI Member #176873</td>
                  <td style={{ padding: '0.75rem 1rem' }}>InterNACHI. Guides the thermal scans included on every inspection.</td>
                </tr>
                <tr style={{ borderTop: '1px solid #CBD5E1' }}>
                  <th scope="row" style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Certified 11th Month Warranty Inspector</th>
                  <td style={{ padding: '0.75rem 1rem' }}>InterNACHI Member #176873</td>
                  <td style={{ padding: '0.75rem 1rem' }}>InterNACHI. Covers builder warranty checks before the first year ends.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {[
              {
                year: '2024',
                title: 'Certified Master Inspector (CMI) Designation',
                description: 'Christopher Boykin earned the Certified Master Inspector credential from the Master Inspector Certification Board in September 2024, the highest designation in North America.',
                highlight: true,
              },
              {
                year: '2024',
                title: 'InterNACHI® Certified New Construction & Moisture Intrusion Inspector',
                description: 'Christopher earned specialty certifications for new-build framing, building code checks, final walkthroughs, and finding hidden moisture behind walls and crawlspaces.',
                highlight: true,
              },
              {
                year: '2023',
                title: 'Two-Inspector Model Established',
                description: 'Foresight moved to a two-inspector team on every appointment so two certified inspectors check your home without rushing.',
              },
              {
                year: '2022',
                title: 'Thermal & Aerial Tools Included',
                description: 'We added infrared thermal cameras, 4K aerial roof cameras, and digital moisture meters to every standard home inspection.',
              },
              {
                year: '2021',
                title: 'Certified Professional Inspector (CPI)',
                description: 'Christopher Boykin earns the Certified Professional Inspector (CPI) designation through InterNACHI, the International Association of Certified Home Inspectors.',
              },
              {
                year: 'Founded',
                title: 'Foresight Home Inspections, LLC',
                description: 'Christopher Boykin founds Foresight Home Inspections with a mission to deliver the most detailed and transparent residential inspections in the Metro Atlanta area.',
              },
            ].map((item, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '1.5rem', position: 'relative' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, width: '80px' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: item.highlight ? 'var(--color-red)' : 'var(--color-dark)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: item.year === 'Founded' ? '0.6rem' : '0.75rem',
                    boxShadow: item.highlight ? '0 0 0 4px var(--color-red-light)' : 'none',
                    zIndex: 2,
                  }}>
                    {item.year}
                  </div>
                  {idx < 4 && (
                    <div style={{ width: '2px', flex: 1, background: 'var(--color-gray-mid)', minHeight: '2rem' }} />
                  )}
                </div>
                <div className={`card ${item.highlight ? 'card-premium' : ''}`} style={{
                  flex: 1,
                  marginBottom: '1.5rem',
                  borderLeft: item.highlight ? '4px solid var(--color-red)' : undefined,
                }}>
                  <h3 style={{ marginBottom: '0.5rem', fontSize: '1.15rem' }}>{item.title}</h3>
                  <p style={{ color: 'var(--color-gray-dark)', margin: 0, lineHeight: 1.6 }}>{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          UTILITIES PLUS PARTNERSHIP
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section" style={{ background: 'var(--color-white)', borderTop: '1px solid var(--color-gray-mid)' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div className="card card-premium" style={{ borderTop: '6px solid var(--color-gold)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '4rem 2rem' }}>
            <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.15)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', marginBottom: '1rem' }}>Exclusive VIP Partnership</span>
            <h2 style={{ fontSize: '2.25rem', marginBottom: '1.5rem' }}>Free Utilities Plus Concierge Setup</h2>
            <p style={{ color: 'var(--color-gray-dark)', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '2rem', maxWidth: '700px' }}>
              We believe our job doesn't end when the inspection report is delivered. To make your move as smooth as possible, every Foresight client receives a complimentary VIP introduction to the <strong>Utilities Plus Concierge</strong> team. With one quick phone call, they'll compare competitive local rates and connect your power, water, gas, and high-speed internet. 
            </p>
            <Link href="/free-utility-setup" className="btn btn-gold" style={{ padding: '1rem 2rem', fontSize: '1.1rem', borderRadius: 'var(--radius-md)' }}>
              Learn About This Free Perk ($150 Value)
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          COMPANY DETAILS
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section bg-white" style={{ borderTop: '1px solid var(--color-gray-mid)', borderBottom: '1px solid var(--color-gray-mid)' }}>
        <div className="container">
          <div className="section-title" style={{ marginBottom: '3.5rem' }}>
            <h2>Company Details</h2>
          </div>
          <div className="grid grid-3" style={{ gap: '2rem' }}>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-red)', marginBottom: '1rem' }}>HQ</div>
              <h3 style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>Headquarters</h3>
              <p style={{ color: 'var(--color-gray-dark)', margin: 0, lineHeight: 1.6 }}>
                Serving Metro Atlanta, GA<br />
                and surrounding areas
              </p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-red)', marginBottom: '1rem' }}>TEL</div>
              <h3 style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>Contact</h3>
              <p style={{ color: 'var(--color-gray-dark)', margin: 0, lineHeight: 1.6 }}>
                <a href="tel:+16784802110" style={{ color: 'var(--color-red)', fontWeight: 600 }}>678-480-2110</a><br />
                <a href="mailto:inspect@foresightcmi.com" style={{ color: 'var(--color-red)', fontWeight: 600 }}>inspect@foresightcmi.com</a>
              </p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-red)', marginBottom: '1rem' }}>GEO</div>
              <h3 style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>Service Area</h3>
              <p style={{ color: 'var(--color-gray-dark)', margin: 0, lineHeight: 1.6 }}>
                Serving 87 cities across<br />
                <Link href="/service-areas" style={{ color: 'var(--color-red)', fontWeight: 600 }}>Metro Atlanta, Georgia</Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          FINAL CTA
      ═══════════════════════════════════════════════════════════════ */}
      <section className="section" style={{ background: 'var(--color-red)', color: 'white', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <h2 style={{ color: 'var(--color-white)', fontSize: '2.5rem', marginBottom: '1rem' }}>
            Ready to Experience the Foresight Difference?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1.2rem', marginBottom: '2.5rem', maxWidth: '650px', margin: '0 auto 2.5rem' }}>
            Book your two-inspector home inspection with Certified Master Inspector Christopher Boykin. Up to $35,000 in combined warranty and guarantee protection comes included at no extra cost.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn" style={{ padding: '1rem 2.5rem', fontSize: '1.125rem', background: 'var(--color-white)', color: 'var(--color-red)', fontWeight: 700, borderRadius: 'var(--radius-md)' }}>
              Schedule Your Inspection &rarr;
            </a>
            <Link href="/quote" className="btn btn-outline" style={{ padding: '1rem 2.5rem', fontSize: '1.125rem', borderColor: 'var(--color-white)', color: 'var(--color-white)' }}>
              Get Instant Quote
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
