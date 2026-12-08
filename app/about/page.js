import Link from 'next/link';
import Image from 'next/image';
import TwoPossibilities from '../components/TwoPossibilities';

export const metadata = {
  title: 'Meet Christopher Boykin CMI | Certified Master Inspector Atlanta',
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
        "url": "https://www.fhinspectionsatl.com/about",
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
          "Drone Roof Inspections",
          "New Construction Phased Inspections",
          "Moisture Intrusion Diagnostics",
          "Mold and Indoor Air Quality Testing",
          "Radon Gas Testing",
          "Sewer Scope Inspections",
          "Pool and Spa Inspections",
          "Termite and WDO Inspections",
          "Moisture Diagnostics"
        ],
        "sameAs": [
          "https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873",
          "https://certifiedmasterinspector.org/",
          "https://www.fhinspectionsatl.com/videos",
          "https://www.instagram.com/fhinspectionsatl/",
          "https://www.tiktok.com/@fhinspectionsatl",
          "https://www.linkedin.com/company/foresight-home-inspections-llc/"
        ]
      },
      {
        "@type": "HomeAndConstructionBusiness",
        "@id": "https://www.fhinspectionsatl.com/#business",
        "name": "Foresight Home Inspections, LLC",
        "url": "https://www.fhinspectionsatl.com",
        "logo": "https://www.fhinspectionsatl.com/images/Logopng.png",
        "image": "https://www.fhinspectionsatl.com/images/Christopher_Boykin.jpg",
        "telephone": "+1-678-480-2110",
        "email": "inspect@foresightcmi.com",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "1816 South Deshon Road",
          "addressLocality": "Lithonia",
          "addressRegion": "GA",
          "postalCode": "30058",
          "addressCountry": "US"
        },
        "founder": {
          "@id": "https://www.fhinspectionsatl.com/#person-christopher-boykin"
        },
        "areaServed": {
          "@type": "State",
          "name": "Georgia"
        },
        "priceRange": "$295 - $985",
        "description": "Certified Master Inspector-led home inspection company in Metro Atlanta. Two certified inspectors on every job with infrared thermal imaging, drones, and a $10,000 Elite Master Inspection Warranty included.",
        "memberOf": {
          "@type": "Organization",
          "name": "InterNACHI (International Association of Certified Home Inspectors)"
        },
        "numberOfEmployees": {
          "@type": "QuantitativeValue",
          "minValue": 2
        }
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
        "about": { "@id": "https://www.fhinspectionsatl.com/#person-christopher-boykin" }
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
            &ldquo;Hindsight is expensive... <span className="slogan-accent">Choose Foresight!</span>&rdquo;
          </p>
          <h1 style={{ color: '#FFFFFF', marginBottom: '1rem', textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>
            About <span style={{ color: 'var(--color-gold)', textShadow: '0 2px 14px rgba(212, 175, 55, 0.4)' }}>Foresight Home Inspections</span>
          </h1>
          <p style={{ color: '#F1F5F9', maxWidth: '750px', margin: '0 auto', fontSize: '1.15rem', lineHeight: 1.7, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            Founded by Christopher Boykin, Certified Master Inspector (CMI), Foresight Home Inspections delivers Metro Atlanta&rsquo;s most thorough residential inspections &mdash; two certified inspectors on every job, advanced diagnostic technology, and a $10,000 Elite Master Inspection Warranty included at no extra cost.
          </p>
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
            <p id="aeo-direct-answer" style={{ margin: 0, fontSize: '0.98rem', lineHeight: 1.65, color: '#1E293B' }}>
              Foresight Home Inspections, LLC (fhinspectionsatl.com, independent of Full House Inspections) is led by Certified Master Inspector Christopher Boykin (CMI #MICB-1082, InterNACHI #NACHI18051119), backed by 582 completed Metro Atlanta reports and a 4.8-star rating across 53 verified Google reviews. Every residential appointment sends two certified inspectors across 87 Metro Atlanta cities from $345 ($295 condos, From $275 Pre-Drywall, From $400 Final New Construction) with infrared thermal scans, 4K roof drones, and $35,000 in zero-deductible combined protection.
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
                <strong>Did you know Georgia does not require a license to be a home inspector?</strong> Anyone can legally inspect your home. Christopher Boykin founded Foresight Home Inspections with a clear mission: to protect buyers in an unregulated market by delivering the most detailed, transparent, and technology-driven inspection in Metro Atlanta. With over a decade of hands-on experience, Christopher has personally inspected thousands of properties across the greater Atlanta area.
              </p>
              <p style={{ marginBottom: '1.5rem', fontSize: '1.05rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
                In <strong>September 2024</strong>, Christopher earned the prestigious <strong>Certified Master Inspector (CMI)</strong> designation &mdash; the highest professional credential awarded by the Master Inspector Certification Board (top 3% of the industry). This distinction is reserved for inspectors who have completed at least 1,000 paid inspections or equivalent hours of verified education, maintain an impeccable professional record, and adhere strictly to the InterNACHI Standards of Practice, meaning you never have to gamble on your biggest investment.
              </p>
              <p style={{ marginBottom: '1.5rem', fontSize: '1.05rem', color: 'var(--color-gray-dark)', lineHeight: 1.7 }}>
                Christopher also holds the <strong>Certified Professional Inspector (CPI)</strong> credential, along with specialized designations as an <strong>InterNACHI® Certified New Construction Inspector</strong>, <strong>InterNACHI® Certified Moisture Intrusion Inspector</strong>, <strong>InterNACHI® Infrared Certified® Inspector</strong>, and <strong>InterNACHI® Certified 11th Month Warranty Inspector</strong> through InterNACHI, the International Association of Certified Home Inspectors &mdash; the world&rsquo;s largest home inspection organization. These specialized credentials provide rigorous technical oversight across foundation framing, pre-drywall evaluations, builder warranties, crawlspace moisture science, certified mold/air quality diagnostics, and building envelope thermal imaging.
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
                  View Christopher Boykin&rsquo;s Full CMI® CV, Credentials &amp; Dual-Team Protocol &rarr;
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
          <div className="section-title" style={{ marginBottom: '4rem' }}>
            <span className="badge" style={{ marginBottom: '1rem' }}>The Foresight Difference</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Why Two Inspectors on Every Job?</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '1rem auto 0', fontSize: '1.1rem' }}>
              Most inspection companies send a single inspector to rush through your property. Foresight was built to be different from day one.
            </p>
          </div>

          <div className="grid grid-3">
            <div className="card card-premium" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '1rem' }}>01</div>
              <h3 style={{ marginBottom: '1rem', color: 'var(--color-red)' }}>Dual Coverage</h3>
              <p style={{ color: 'var(--color-gray-dark)' }}>
                One inspector evaluates the roof, structure, and exterior while the second simultaneously reviews interior plumbing, electrical, and HVAC. Two sets of expert eyes dramatically reduce the chance of missed defects.
              </p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '1rem' }}>02</div>
              <h3 style={{ marginBottom: '1rem' }}>Zero Solo-Inspector Fatigue</h3>
              <p style={{ color: 'var(--color-gray-dark)' }}>
                Because two certified inspectors divide structural and mechanical systems in parallel, every component receives unhurried, dedicated focus scaled to your home&rsquo;s size &mdash; keeping showing schedules smooth without rushing.
              </p>
            </div>
            <div className="card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, fontFamily: 'monospace', color: 'var(--color-gold)', marginBottom: '1rem' }}>03</div>
              <h3 style={{ marginBottom: '1rem' }}>CMI-Led Accuracy</h3>
              <p style={{ color: 'var(--color-gray-dark)' }}>
                A lead Certified Master Inspector is on site at every single appointment, paired with another fully certified professional inspector. This team structure exceeds every InterNACHI standard.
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
            <span className="badge" style={{ marginBottom: '1rem' }}>Advanced Diagnostics</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Technology That Sees the Invisible</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '1rem auto 0', fontSize: '1.1rem' }}>
              Every Foresight inspection integrates professional-grade diagnostic technology &mdash; all included at no extra charge.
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
                  Professional infrared cameras scan walls, ceilings, and electrical panels to locate hidden plumbing leaks, electrical fire hazards, and missing insulation &mdash; without damaging drywall.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ fontSize: '1rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-red)', width: '90px', height: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-red-light)', borderRadius: 'var(--radius-md)', flexShrink: 0 }}>
                UAV
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>High-Resolution Aerial Drones</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  Specialized camera drones capture detailed imagery of roofs, chimneys, eaves, and gutters that are too steep, tall, or fragile to walk on. Full exterior coverage from the safest angles.
                </p>
              </div>
            </div>

            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', display: 'flex', gap: '1.5rem', alignItems: 'center', borderTop: '4px solid var(--color-red)' }}>
              <div style={{ fontSize: '1rem', fontWeight: 800, fontFamily: 'monospace', color: 'var(--color-red)', width: '90px', height: '90px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-red-light)', borderRadius: 'var(--radius-md)', flexShrink: 0 }}>
                H2O
              </div>
              <div>
                <h3 style={{ marginBottom: '0.5rem', fontWeight: 700 }}>Moisture &amp; Gas Diagnostics</h3>
                <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '1rem', lineHeight: 1.6 }}>
                  Electronic moisture scanners trace active leaks through subflooring and walls. High-sensitivity combustible gas sniffers check appliance lines and gas meters for micro-leaks.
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
                  Receive a comprehensive, easy-to-read digital inspection report with high-resolution photos and video within 24 hours. Our 3-step format (Observation, Implication, Recommendation) is written in plain English.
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
              Because Christopher Boykin holds the Certified Master Inspector® designation &mdash; the highest credential awarded by the Master Inspector Certification Board &mdash; every Foresight client receives two independent layers of backing: the <strong>$10,000 Elite Master Inspection Warranty</strong> plus <strong>InterNACHI&rsquo;s $25,000 Honor Guarantee</strong> at zero extra charge.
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
                InterNACHI® will pay up to $25,000 (USD; maximum collective aggregate) for the cost of replacement of personal property lost (and not recovered, restituted or insured) during an inspection and stolen by an InterNACHI®-certified member who was convicted of or pleaded guilty (or no contest) to any criminal charge resulting from the member&rsquo;s taking of the client&rsquo;s personal property. Claimant agrees that the exclusive venue for any action against InterNACHI® arising out of this Honor Guarantee is the District Court in Boulder County, Colorado. InterNACHI&rsquo;s Honor Guarantee is valid throughout the U.S. and Canada.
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
            <span className="badge" style={{ marginBottom: '1rem' }}>Professional Journey</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Credentials &amp; Milestones</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '600px', margin: '1rem auto 0', fontSize: '1.1rem' }}>
              A timeline of the certifications, experience, and milestones that make Foresight a trusted local choice for Metro Atlanta home inspections.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {[
              {
                year: '2024',
                title: 'Certified Master Inspector (CMI) Designation',
                description: 'Christopher Boykin earns the Certified Master Inspector credential from the Master Inspector Certification Board — the highest professional designation in North America — in September 2024.',
                highlight: true,
              },
              {
                year: '2024',
                title: 'InterNACHI® Certified New Construction & Moisture Intrusion Inspector',
                description: 'Christopher Boykin achieves dual specialized certifications for phased new construction framing, IRC code compliance, pre-closing builder evaluations, and building envelope moisture intrusion diagnostics.',
                highlight: true,
              },
              {
                year: '2023',
                title: 'Two-Inspector Model Established',
                description: 'Foresight formally adopts its signature two-inspector team model, deploying two fully certified inspectors on every single appointment for maximum accuracy and efficiency.',
              },
              {
                year: '2022',
                title: 'Advanced Technology Integration',
                description: 'Foresight integrates professional infrared thermal imaging cameras, high-resolution aerial drones, and digital moisture diagnostic equipment into every standard inspection.',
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
            Schedule your two-inspector home inspection with Christopher Boykin, Certified Master Inspector. Your $10,000 Elite Master Inspection Warranty is included at no extra cost.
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
