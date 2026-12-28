import Link from 'next/link';
import GooglePreferredSource from '../components/GooglePreferredSource';
import DueDiligenceCalculator from '../components/DueDiligenceCalculator';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const metadata = {
  title: {
    absolute: 'Atlanta Home Inspection Repair Credit Calculator',
  },
  description: 'Calculate home inspection repair costs with Atlanta contractor trade benchmarks, model seller closing credits, and draft repair amendment wording.',
  keywords: [
    'home inspection repair credit calculator',
    'inspection repair cost calculator atlanta',
    'seller credit negotiator due diligence',
    'GAR amendment repair list inspection',
    'closing cost credit calculator home inspection',
    'georgia due diligence repair credit',
    'how much credit to ask for home inspection'
  ],
  alternates: { canonical: `${SITE_URL}/repair-credit-calculator` },
  openGraph: {
    title: 'Atlanta Home Inspection Repair Credit Calculator',
    description: 'Price inspection defect outlays with regional contractor data, formulate seller closing credit demands, and generate sample repair amendment wording.',
    url: `${SITE_URL}/repair-credit-calculator`,
    type: 'website',
    images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'Atlanta Home Inspection Repair Credit Calculator' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Atlanta Home Inspection Repair Credit Calculator',
    description: 'Calculate home inspection repair costs with Atlanta contractor trade benchmarks, model seller closing credits, and draft repair amendment wording.',
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const calculatorFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  url: `${SITE_URL}/repair-credit-calculator`,
  speakable: {
    '@type': 'SpeakableSpecification',
    cssSelector: ['#aeo-direct-answer'],
  },
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How does a home inspection repair credit work in Georgia?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'In Georgia Association of Realtors (GAR) contracts, you can ask the seller for a closing cost credit instead of physical repairs. That credit goes on a Georgia Repair Amendment and lowers your closing costs, prepaids, or rate buydown at closing.',
      },
    },
    {
      '@type': 'Question',
      name: 'Why is a cash repair credit better than asking the seller to fix defects?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Sellers who handle repairs before closing often pick the cheapest handyman and skip permits. Taking a closing credit lets you choose licensed local contractors, control quality, and keep the workmanship warranty in your name.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I get an official repair cost evaluation if I hired another home inspector?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. We offer a standalone Due Diligence Repair Cost Evaluation (Contractor Repair Cost Estimate, $125 standalone). Send us any outside inspection report, and our Certified Master Inspector team will price defects using regional contractor cost data for your Georgia Repair Amendment.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does Foresight provide contractor repair estimates for every inspection?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Standard Georgia home inspections are diagnostic under InterNACHI standards and don\'t include repair pricing. When you want line-item contractor cost ranges for your Georgia Repair Amendment, you can add our Contractor Repair Cost Estimate ($85 bundled with a home inspection, $125 standalone) or book a standalone review.',
      },
    },
    {
      '@type': 'Question',
      name: 'What contractor cost index powers this repair credit calculator?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'This calculator uses regional contractor cost data and licensed trade rates calibrated for the 87 cities we serve across Metro Atlanta and North Georgia.',
      },
    },
  ],
};

const softwareSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Foresight Due Diligence & Repair Credit Negotiator',
  image: `${SITE_URL}/images/Logopng.png`,
  operatingSystem: 'All Web Browsers',
  applicationCategory: 'BusinessApplication',
  offers: {
    '@type': 'Offer',
    price: '0.00',
    priceCurrency: 'USD',
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: '0.00',
      priceCurrency: 'USD',
    },
    priceValidUntil: '2027-12-31',
    validThrough: '2027-12-31',
    validFrom: '2026-01-01',
  },
  author: {
    '@type': 'HomeAndConstructionBusiness',
    '@id': `${SITE_URL}/#business`,
    name: 'Foresight Home Inspections, LLC',
    url: SITE_URL,
  },
};

export default function RepairCreditCalculatorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(calculatorFaqSchema).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema).replace(/</g, '\\u003c') }}
      />

      <main style={{ backgroundColor: '#0B1120', color: '#F8FAFC', minHeight: '100vh', paddingBottom: '4rem' }}>
        {/* Breadcrumb Navigation */}
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.25rem 1.5rem 0' }}>
          <nav aria-label="Breadcrumb" style={{ fontSize: '0.8rem', color: '#94A3B8', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <Link href="/" style={{ color: '#94A3B8', textDecoration: 'none' }}>Home</Link>
            <span>/</span>
            <Link href="/due-diligence" style={{ color: '#94A3B8', textDecoration: 'none' }}>Due Diligence</Link>
            <span>/</span>
            <span style={{ color: '#D4AF37', fontWeight: 600 }}>Repair Credit Calculator</span>
          </nav>
        </div>

        {/* Hero Header */}
        <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem 1.5rem 2.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(212, 175, 55, 0.12)', border: '1px solid rgba(212, 175, 55, 0.35)', borderRadius: '9999px', padding: '6px 14px', marginBottom: '1.25rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10B981', display: 'inline-block' }}></span>
            <span style={{ fontSize: '0.78rem', color: '#FDE047', fontWeight: 700, letterSpacing: '0.04em', fontFamily: 'monospace' }}>
              Georgia Association of Realtors® (GAR) Due Diligence Guide
            </span>
          </div>

          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', fontWeight: 900, lineHeight: 1.15, margin: '0 0 1rem', color: '#FFFFFF', letterSpacing: '-0.02em' }}>
            Home Inspection Repair Cost &amp; <br />
            <span style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #F3E5AB 50%, #D4AF37 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Seller Closing Credit Calculator
            </span>
          </h1>

          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#FFFFFF', margin: '0 0 0.75rem' }}>How much of a repair credit can I ask the seller for in Metro Atlanta?</h2>
          <p id="aeo-direct-answer" style={{ fontSize: '1.05rem', color: '#CBD5E1', maxWidth: '820px', lineHeight: '1.6', margin: '0 0 1.5rem' }}>
            Trying to price inspection defects before your Georgia due diligence clock runs out? Typical Metro Atlanta repair credits run from $1,250 to $14,200+, depending on whether the problem is roof, HVAC, plumbing, electrical, or structure. This calculator gives you contractor-style ranges, a seller closing credit target, and sample Georgia Repair Amendment wording, so you and your Realtor can negotiate with numbers. Foresight sends two certified inspectors on every home, led by Certified Master Inspector Christopher Boykin (CMI #MICB-1082), starting From $345 for a house or townhome and From $295 for a condo. Our Contractor Repair Cost Estimate adds itemized line costs for $85 bundled with an inspection or $125 standalone. Cash-in-lieu credits usually open near 85% of the contractor total and settle near 70 to 75%. Start with the benchmark table below, then plug your own findings into the calculator. Call (678) 480-2110 with questions.
          </p>

          <GooglePreferredSource />
        </section>

        {/* The Core Interactive Calculator Engine */}
        <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#FFFFFF', margin: '0 0 1rem' }}>
            Interactive Metro Atlanta Repair Credit &amp; Georgia Amendment Calculator
          </h2>
          <DueDiligenceCalculator />
        </section>

        {/* Strategic Authority & Educational Grid */}
        <section style={{ maxWidth: '1280px', margin: '4rem auto 0', padding: '0 1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '1.75rem' }}>
              <h2 style={{ fontSize: '1.15rem', color: '#D4AF37', fontWeight: 800, margin: '0 0 0.75rem' }}>
                1. Local Atlanta Trade Benchmarks
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.55, margin: 0 }}>
                Every repair estimate uses regional contractor cost data and current Metro Atlanta trade rates ($95–$165/hr) across electrical, HVAC, plumbing, framing, and roofing.
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '1.75rem' }}>
              <h2 style={{ fontSize: '1.15rem', color: '#10B981', fontWeight: 800, margin: '0 0 0.75rem' }}>
                2. Cash-in-Lieu Closing Strategy
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.55, margin: 0 }}>
                Opening around 85% of total contractor estimates and settling near 70–75% keeps deals together while putting cash in your pocket to hire your own licensed pros.
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '1.75rem' }}>
              <h2 style={{ fontSize: '1.15rem', color: '#38BDF8', fontWeight: 800, margin: '0 0 0.75rem' }}>
                3. Two-Inspector Due Diligence Advantage
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.55, margin: 0 }}>
                We send two certified inspectors to every home and deliver your interactive digital report with thermal photos within 24 hours so you don&apos;t lose negotiation days.
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '1.75rem' }}>
              <h2 style={{ fontSize: '1.15rem', color: '#FDE047', fontWeight: 800, margin: '0 0 0.75rem' }}>
                4. Optional Contractor Cost Estimates ($85 bundled / $125 standalone)
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.55, margin: 0 }}>
                Standard home inspections find and explain what&apos;s broken without quoting repairs. When you want itemized labor ($95–$165/hr) and material numbers, add our estimate service or send an outside report for review ($85 bundled with an inspection, $125 standalone).
              </p>
            </div>
          </div>
        </section>

        <section style={{ maxWidth: '1280px', margin: '3rem auto 0', padding: '0 1.5rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.92rem', textAlign: 'left', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <caption style={{ textAlign: 'left', fontWeight: 800, color: '#D4AF37', padding: '0 0 0.75rem', fontSize: '1.05rem' }}>Metro Atlanta defect repair credit benchmarks ($1,250–$14,200+)</caption>
            <thead>
              <tr style={{ color: '#FFFFFF' }}>
                <th scope="col" style={{ padding: '0.7rem 0.9rem', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}>Defect category</th>
                <th scope="col" style={{ padding: '0.7rem 0.9rem', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}>Typical credit range</th>
                <th scope="col" style={{ padding: '0.7rem 0.9rem', borderBottom: '1px solid rgba(255, 255, 255, 0.2)' }}>What drives the cost</th>
              </tr>
            </thead>
            <tbody style={{ color: '#CBD5E1' }}>
              <tr><td style={{ padding: '0.7rem 0.9rem' }}>Moisture and subfloor rot</td><td style={{ padding: '0.7rem 0.9rem' }}>$3,500–$12,000+</td><td style={{ padding: '0.7rem 0.9rem' }}>Encapsulation, dehumidifiers, French drains, joist sistering</td></tr>
              <tr><td style={{ padding: '0.7rem 0.9rem' }}>Foundation and siding movement</td><td style={{ padding: '0.7rem 0.9rem' }}>$4,200–$14,200+</td><td style={{ padding: '0.7rem 0.9rem' }}>Helical piers, rim-joist sistering, siding and flashing repairs</td></tr>
              <tr><td style={{ padding: '0.7rem 0.9rem' }}>Active leaks and HVAC drains</td><td style={{ padding: '0.7rem 0.9rem' }}>$1,250–$9,800+</td><td style={{ padding: '0.7rem 0.9rem' }}>Roof age, ceiling repairs, condensate drain work</td></tr>
              <tr><td style={{ padding: '0.7rem 0.9rem' }}>Aging electrical panel or grey plumbing</td><td style={{ padding: '0.7rem 0.9rem' }}>$1,800–$12,000+</td><td style={{ padding: '0.7rem 0.9rem' }}>1970s to 1990s panels and grey plumbing pipes</td></tr>
              <tr><td style={{ padding: '0.7rem 0.9rem' }}>New construction oversights</td><td style={{ padding: '0.7rem 0.9rem' }}>$1,500–$8,500+</td><td style={{ padding: '0.7rem 0.9rem' }}>Builder punch-list items the county sign-off missed</td></tr>
            </tbody>
          </table>
        </section>

        {/* Bottom Booking CTA Banner */}
        <section style={{ maxWidth: '1280px', margin: '4rem auto 0', padding: '0 1.5rem' }}>
          <div style={{ background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '16px', padding: '2.5rem 2rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#FFFFFF', margin: '0 0 0.75rem' }}>
              Need Clear Inspection Proof Sellers Take Seriously?
            </h2>
            <p style={{ fontSize: '0.95rem', color: '#CBD5E1', maxWidth: '680px', margin: '0 auto 1.5rem', lineHeight: 1.6 }}>
              Online ranges help you plan, but sellers respond to photo-backed findings from a Certified Master Inspector. Book our two-inspector team with calibrated infrared thermal scans and 24-hour report delivery.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link
                href="/quote"
                style={{
                  padding: '12px 28px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #D4AF37 0%, #B89628 100%)',
                  color: '#0F172A',
                  fontWeight: 900,
                  fontSize: '0.95rem',
                  textDecoration: 'none',
                  boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)'
                }}
              >
                Schedule Your Inspection (From $345) →
              </Link>
              <Link
                href="/due-diligence"
                style={{
                  padding: '12px 24px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  textDecoration: 'none'
                }}
              >
                View Due Diligence Timeline Guide
              </Link>
            </div>
          </div>
        </section>

        {/* Statutory Legal Disclaimer */}
        <section style={{ maxWidth: '1280px', margin: '3rem auto 0', padding: '0 1.5rem', textAlign: 'center' }}>
          <div style={{ padding: '1.25rem', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '12px', fontSize: '0.75rem', color: '#64748B', lineHeight: 1.5 }}>
            <strong>Legal, Due Diligence &amp; Trademark Notice:</strong> Foresight Home Inspections, LLC is an independent diagnostic property inspection firm and not a licensed general contractor, law firm, or real estate brokerage. Repair cost calculations reflect regional Metro Atlanta construction benchmarks and trade labor averages for preliminary negotiation planning only. Sample repair amendment text is diagnostic summary language provided strictly for review, modification, and preparation by the consumer&apos;s licensed Georgia Real Estate Broker or closing attorney on official standard contract forms. Foresight does not draft binding legal contracts and disclaims all liability for contract disputes, seller negotiations, or contractor pricing variances. Georgia Association of REALTORS&reg; and GAR&reg; are registered trademarks of the Georgia Association of REALTORS&reg;. Foresight Home Inspections, LLC is not affiliated with, sponsored by, or endorsed by the Georgia Association of REALTORS&reg;.
          </div>
        </section>
      </main>
    </>
  );
}
