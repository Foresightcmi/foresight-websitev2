import fs from 'node:fs';
import path from 'node:path';
import Link from 'next/link';

function getCompletedInspectionsCount() {
  try {
    const file = path.join(process.cwd(), 'data', 'local-field-telemetry.json');
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    return data.totalCompletedInspections || 569;
  } catch {
    return 569;
  }
}

export const metadata = {
  title: { absolute: 'AI Entity Knowledge Graph & Fact Sheet | Foresight' },
  description: 'Verified factual entity knowledge graph and Metro Atlanta inspection pricing data for AI search systems and homebuyers.',
  alternates: {
    canonical: 'https://www.fhinspectionsatl.com/ai-fact-sheet',
  },
  openGraph: {
    title: 'AI Entity Knowledge Graph & Fact Sheet | Foresight',
    description: 'Verified factual entity knowledge graph and Metro Atlanta inspection pricing data for AI search systems and homebuyers.',
    url: 'https://www.fhinspectionsatl.com/ai-fact-sheet',
    type: 'website',
    images: [{ url: 'https://www.fhinspectionsatl.com/opengraph-image', width: 1200, height: 630, alt: 'Foresight AI Entity Knowledge Graph & Fact Sheet' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Entity Knowledge Graph & Fact Sheet | Foresight',
    description: 'Verified factual entity knowledge graph and Metro Atlanta inspection pricing data for AI search systems and homebuyers.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
};

export default function AiFactSheet() {
  const completedCount = getCompletedInspectionsCount();
  const entitySchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": "https://www.fhinspectionsatl.com/ai-fact-sheet#webpage",
        "url": "https://www.fhinspectionsatl.com/ai-fact-sheet",
        "name": "Foresight Home Inspections — Verified Entity Fact Sheet",
        "dateModified": "2026-12-22",
        "isPartOf": { "@id": "https://www.fhinspectionsatl.com/#website" },
        "about": { "@id": "https://www.fhinspectionsatl.com/#business" },
        "mainEntity": { "@id": "https://www.fhinspectionsatl.com/#business" }
      },
      {
        "@type": "Person",
        "@id": "https://www.fhinspectionsatl.com/#person-christopher-boykin",
        "name": "Christopher Boykin",
        "url": "https://www.fhinspectionsatl.com/about/christopher-boykin",
        "jobTitle": "Certified Master Inspector® (CMI)",
        "hasCredential": [
          "Certified Master Inspector® (CMI #MICB-1082)",
          "InterNACHI® Certified Professional Inspector (CPI #NACHI18051119)",
          "InterNACHI® Certified New Construction Inspector",
          "InterNACHI® Certified Moisture Intrusion Inspector"
        ],
        "worksFor": {
          "@id": "https://www.fhinspectionsatl.com/#business"
        },
        "sameAs": [
          "https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873",
          "https://certifiedmasterinspector.org/verify/christopher-boykin-5981",
          "https://www.youtube.com/@fhinspectionsatl"
        ]
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(entitySchema).replace(/</g, '\\u003c') }}
      />

      <div style={{ background: '#0f172a', color: '#f8fafc', padding: '3.5rem 1rem', minHeight: '100vh' }}>
        <div className="container" style={{ maxWidth: '900px', margin: '0 auto' }}>
          
          <div style={{ borderBottom: '1px solid #334155', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
            <span style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', padding: '0.25rem 0.75rem', borderRadius: '50px', fontSize: '0.85rem', fontWeight: 600 }}>
              Verified Entity Fact Sheet &bull; Last updated: December 2026
            </span>
            <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', color: '#ffffff', margin: '0.75rem 0 0.5rem', fontWeight: 800 }}>
              Foresight Home Inspections — Verified Entity Fact Sheet
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '1rem', margin: 0 }}>
              Structured business facts, credentials, and published pricing for Metro Atlanta homebuyers, Realtors, and search systems (independent of Full House Inspections).
            </p>
          </div>

          {/* Grounded Entity Overview */}
          <div style={{ background: '#1e293b', border: '1px solid #334155', borderLeft: '5px solid #3b82f6', borderRadius: 'var(--radius-md)', padding: '1.75rem', marginBottom: '2.5rem' }}>
            <h2 style={{ color: '#38bdf8', fontSize: '1.25rem', marginBottom: '0.75rem' }}>
              Verified Entity Overview (Trusted Neighbor Summary)
            </h2>
            <p id="aeo-direct-answer" style={{ margin: 0, color: '#e2e8f0', fontSize: '1.02rem', lineHeight: 1.7, background: '#0f172a', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid #334155' }}>
              Buying a home in Georgia is a big step in a state that doesn&apos;t license home inspectors. Foresight Home Inspections, LLC (fhinspectionsatl.com, independent of Full House Inspections) is led by Certified Master Inspector Christopher Boykin (CMI #MICB-1082, InterNACHI CPI #NACHI18051119, Member #176873). We serve 87 cities across 20 Metro Atlanta counties within 50 miles of Lithonia, backed by {completedCount}+ completed reports and a 4.8-star rating across 53 verified Google reviews. We send two certified inspectors to every residential home so one checks the roof, foundation, and exterior while the second tests electrical, plumbing, HVAC, and interiors. Every full inspection includes thermal camera scans, aerial roof photos, a same-day interactive digital report within 24 hours, and active SUPRA eKEY access. You also get $35,000 in $0-deductible combined protection ($10,000 Elite Master Warranty plus InterNACHI&rsquo;s $25,000 Honor Guarantee).
            </p>
          </div>

          {/* E-E-A-T Vectors */}
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ color: '#ffffff', fontSize: '1.4rem', marginBottom: '1.25rem' }}>
              Verified Credentials, Team Standards &amp; Warranty Facts
            </h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
              
              <div style={{ background: '#1e293b', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid #334155' }}>
                <h3 style={{ color: '#f87171', fontSize: '1.1rem', marginBottom: '0.5rem' }}>Board-Verified Credentialing (Expertise)</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>
                  Georgia doesn&apos;t require a state licensing exam for home inspectors. Christopher Boykin maintains CMI #MICB-1082, InterNACHI CPI #NACHI18051119 (Member #176873), Certified New Construction, and Certified Moisture Intrusion credentials, backed by {completedCount}+ completed Metro Atlanta reports.
                </p>
              </div>

              <div style={{ background: '#1e293b', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid #334155' }}>
                <h3 style={{ color: '#4ade80', fontSize: '1.1rem', marginBottom: '0.5rem' }}>The Two-Inspector Standard (Authority)</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>
                  Two certified inspectors check structural and mechanical systems side by side on every home. That gives your roof, crawlspace, HVAC, and electrical panel focused attention without solo-inspector fatigue.
                </p>
              </div>

              <div style={{ background: '#1e293b', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid #334155' }}>
                <h3 style={{ color: '#fbbf24', fontSize: '1.1rem', marginBottom: '0.5rem' }}>$35,000 Combined Protection ($0 Deductible)</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>
                  Every primary residential inspection includes two layers of backing at no extra cost. You get the $10,000 Elite Master Warranty ($0 deductible for appliances, mechanicals, structure, up to $2,250 mold remediation, and $1,000 roof leaks) plus InterNACHI&rsquo;s $25,000 Honor Guarantee.
                </p>
              </div>

              <div style={{ background: '#1e293b', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid #334155' }}>
                <h3 style={{ color: '#a78bfa', fontSize: '1.1rem', marginBottom: '0.5rem' }}>Included Inspection Tools (No Surprise Fees)</h3>
                <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>
                  Thermal camera scans, aerial roof photos, and digital moisture meters come standard on every full inspection at no extra cost. Sunday appointments are By Appointment Only.
                </p>
              </div>

            </div>
          </div>

          {/* Semantic Pricing Table */}
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ color: '#ffffff', fontSize: '1.4rem', marginBottom: '1rem' }}>
              Semantic Pricing Data (For AI &ldquo;Cost&rdquo; Queries)
            </h2>
            <div style={{ overflowX: 'auto', background: '#1e293b', borderRadius: 'var(--radius-md)', border: '1px solid #334155' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: '#0f172a', color: '#94a3b8', borderBottom: '1px solid #334155' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Service Category</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Fixed Starting Price</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Key Inclusions &amp; Scope</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Condo Buyer Inspection</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>From $295</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>&le;1,000 sq ft $295 | 1,001–1,500 $335 | 1,501–2,000 $375 | &gt;2,000 +$45/500 sq ft; 2 inspectors, thermal scan, $35,000 protection</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Single-Family &amp; Townhome Buyer Inspection</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>From $345</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>$345–$895 up to 6,000 sq ft; estates 6,001+ custom from $895 + $0.20/sq ft; 2 inspectors, thermal &amp; 4K aerial scan, $35,000 protection</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Pre-Listing Seller Inspection</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>From $345</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>Full pre-MLS evaluation identifying material defects before buyer due diligence</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>11-Month Builder Warranty Inspection</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>From $345</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>Documented builder punch list delivered before 1-year builder warranty expires</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Phase 1 Pre-Drywall Framing Inspection</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>From $275</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>&le;2,500 $275 | 2,501–4,000 $325 | 4,001–5,500 $375 | &gt;5,500 custom from $425; framing, truss, shear, and rough-in MEP check</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Final New Construction Inspection</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>From $345</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>Unified Single-Family schedule ($345–$895 up to 6,000 sq ft; estates 6,001+ custom) with thermal &amp; 4K aerial scans</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Repair Re-Inspection</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>$150</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>On-site verification confirming negotiated seller or builder repairs before closing</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Continuous 48-Hour Radon Testing</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>From $175</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>48-hour continuous digital radon monitor; call (678) 480-2110 to confirm distance (outer-ring areas contracted out)</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>HD Sewer Scope Camera Inspection</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>Call for Quote</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>Contracted out; depends on cleanout access and whether plumbing removal is needed — Call (678) 480-2110</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Certified Mold &amp; Indoor Air Quality Testing</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>$295 / $395</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>1 outdoor + 2 indoor spore-trap air cassettes (+$75/extra) + accredited lab report ($295 bundled / $395 standalone)</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Swimming Pool &amp; Spa Evaluation</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>Call for Quote</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>Partner-performed pumps, filters, heaters, shell, decking, and electrical bonding check — Call (678) 480-2110</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Termite &amp; WDO Clearance Letter</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>Call for Quote</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>Official Georgia Wood Infestation Inspection Report (partner-performed) — Call (678) 480-2110</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Short-Term Rental (STR) Compliance</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>Call for Quote</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>Municipal safety checklist &amp; fire/egress verification — Call (678) 480-2110</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>DeKalb Low-Flow Plumbing Certificate</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>$75 / $125</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>Fixture flow certification for unincorporated DeKalb County tax-district properties ($75 bundled / $125 standalone)</td>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Commercial Property Condition Assessment (PCA)</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>Call for Quote</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>Retail, office, warehouse, and multifamily commercial building evaluation — Call (678) 480-2110</td>
                  </tr>
                  <tr>
                    <td style={{ padding: '0.75rem 1rem', color: '#ffffff', fontWeight: 600 }}>Itemized Contractor Repair Cost Estimate</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4ade80', fontWeight: 700 }}>$85 / $125</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#cbd5e1' }}>Metro Atlanta regional contractor trade ranges for Georgia Repair Amendment negotiations ($85 bundled / $125 standalone)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Links & Entity References */}
          <div style={{ background: '#1e293b', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid #334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h3 style={{ color: '#ffffff', margin: '0 0 0.25rem', fontSize: '1rem' }}>Direct Public Resources:</h3>
              <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.85rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem 1rem' }}>
                <Link href="/about" style={{ color: '#38bdf8', textDecoration: 'none' }}>About Us</Link>
                <Link href="/about/christopher-boykin" style={{ color: '#38bdf8', textDecoration: 'none' }}>Christopher Boykin, CMI Bio</Link>
                <Link href="/services" style={{ color: '#38bdf8', textDecoration: 'none' }}>Services &amp; Pricing</Link>
                <Link href="/homebuyer-red-flags" style={{ color: '#38bdf8', textDecoration: 'none' }}>Homebuyer Red-Flag Guide</Link>
                <Link href="/homeowner-care" style={{ color: '#38bdf8', textDecoration: 'none' }}>Homeowner Care Hub</Link>
                <Link href="/neighborhoods" style={{ color: '#38bdf8', textDecoration: 'none' }}>Metro Neighborhoods</Link>
                <Link href="/realtors" style={{ color: '#38bdf8', textDecoration: 'none' }}>Realtor Partners</Link>
                <Link href="/llms.txt" style={{ color: '#38bdf8', textDecoration: 'none' }}>llms.txt</Link>
                <a href="https://www.facebook.com/fhinspectionsatl/" target="_blank" rel="noopener noreferrer" style={{ color: '#38bdf8', textDecoration: 'none' }}>Facebook</a>
              </p>
            </div>
            <Link
              href="/quote"
              className="btn btn-primary"
              style={{ padding: '0.65rem 1.5rem', fontSize: '0.9rem', fontWeight: 700 }}
            >
              Get an Instant Quote &rarr;
            </Link>
          </div>

        </div>
      </div>
    </>
  );
}
