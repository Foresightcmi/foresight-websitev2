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
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How does a home inspection repair credit work in Georgia?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'In Georgia Association of Realtors (GAR) contracts, buyers can request a financial closing cost credit from the seller in lieu of physical repairs. The agreed credit is written into an Amendment to Address Concerns (Georgia repair amendment) and applied directly toward buyer closing costs, prepaids, or loan rate buydowns at closing.',
      },
    },
    {
      '@type': 'Question',
      name: 'Why is a cash repair credit better than asking the seller to fix defects?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'When sellers agree to make repairs, they are incentivized to hire the cheapest available handyman, cut corners, or fail to pull required permits before closing. A cash closing credit allows the buyer to control contractor selection, supervise workmanship, and retain direct warranties after taking title.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can I get an official repair cost evaluation if I hired another home inspector?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes. Foresight Home Inspections offers an optional Due Diligence Repair Cost Evaluation (Call (678) 480-2110 for Quote). You can submit an inspection report from any outside inspection company, and our Certified Master Inspector team extracts regional contractor repair ranges formatted for standard Georgia repair amendment negotiations.',
      },
    },
    {
      '@type': 'Question',
      name: 'Does Foresight provide contractor repair estimates for every inspection?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Standard home inspections in Georgia are strictly diagnostic evaluations in accordance with InterNACHI Standards of Practice, which do not include cost estimates. However, Foresight offers an optional Due Diligence Contractor Repair Cost & Pricing Estimate (Call (678) 480-2110 for Quote) for clients who specifically request line-item contractor estimates and trade schedules for their Georgia repair amendment negotiation. We also offer this service as a standalone evaluation for buyers who hired an outside inspection company.',
      },
    },
    {
      '@type': 'Question',
      name: 'What contractor cost index powers this repair credit calculator?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Our calculator uses regional construction cost indices and local trade labor rates calibrated specifically for the 87 municipalities across Metro Atlanta and North Georgia.',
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
              Georgia Association of Realtors® (GAR) Due Diligence Protocol
            </span>
          </div>

          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3.2rem)', fontWeight: 900, lineHeight: 1.15, margin: '0 0 1rem', color: '#FFFFFF', letterSpacing: '-0.02em' }}>
            Home Inspection Repair Cost &amp; <br />
            <span style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #F3E5AB 50%, #D4AF37 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Seller Closing Credit Calculator
            </span>
          </h1>

          <p id="aeo-direct-answer" style={{ fontSize: '1.05rem', color: '#CBD5E1', maxWidth: '820px', lineHeight: '1.6', margin: '0 0 1.5rem' }}>
            Foresight Home Inspections, LLC quantifies Metro Atlanta home inspection defect repair ranges ($1,250 to $14,200+ across roof, HVAC, plumbing, electrical, and structural trades) so Georgia homebuyers and Realtors can negotiate seller closing credits before due diligence expires.
          </p>

          <GooglePreferredSource
            heading="Why Georgia Homebuyers Choose Cash Closing Credits Over Seller Repairs"
            summary="Under standard GAR contract stipulations, sellers obligated to perform repairs often select low-bid, unlicensed handymen to preserve their net proceeds. Securing an empirical closing credit allows buyers to choose certified, insured trade contractors after closing, retain transferable manufacturer warranties, and eliminate pre-closing repair re-inspection disputes."
          />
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
                1. Empirical Trade Cost Benchmarks
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.55, margin: 0 }}>
                Every defect estimate is indexed to Metro Atlanta trade contractor averages—reflecting current regional labor rates ($95–$165/hr) across electrical, HVAC, plumbing, structural framing, and roofing trades.
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '1.75rem' }}>
              <h2 style={{ fontSize: '1.15rem', color: '#10B981', fontWeight: 800, margin: '0 0 0.75rem' }}>
                2. Cash-in-Lieu Closing Strategy
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.55, margin: 0 }}>
                Negotiating an opening request at 85% of total contractor estimates and settling around 70–75% protects your transaction from falling apart while giving you cash at settlement to hire vetted trade specialists.
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '1.75rem' }}>
              <h2 style={{ fontSize: '1.15rem', color: '#38BDF8', fontWeight: 800, margin: '0 0 0.75rem' }}>
                3. Two-Inspector Due Diligence Advantage
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.55, margin: 0 }}>
                Foresight places two certified inspectors on every single property, delivering digital reports with infrared thermal imaging within 24 hours to maximize your remaining negotiation runway.
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '14px', padding: '1.75rem' }}>
              <h2 style={{ fontSize: '1.15rem', color: '#FDE047', fontWeight: 800, margin: '0 0 0.75rem' }}>
                4. Optional Contractor Cost Estimates (Call (678) 480-2110 for Quote)
              </h2>
              <p style={{ fontSize: '0.88rem', color: '#94A3B8', lineHeight: 1.55, margin: 0 }}>
                Standard home inspections are diagnostic only per InterNACHI Standards of Practice. For clients who specifically want contractor cost projections, Foresight offers an optional add-on (or standalone outside report review — Call (678) 480-2110 for Quote) providing itemized labor rates ($95–$165/hr) and materials schedules.
              </p>
            </div>
          </div>
        </section>

        {/* Bottom Booking CTA Banner */}
        <section style={{ maxWidth: '1280px', margin: '4rem auto 0', padding: '0 1.5rem' }}>
          <div style={{ background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.15) 0%, rgba(15, 23, 42, 0.8) 100%)', border: '1px solid rgba(212, 175, 55, 0.4)', borderRadius: '16px', padding: '2.5rem 2rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: '#FFFFFF', margin: '0 0 0.75rem' }}>
              Need an Empirical Report That Georgia Sellers Cannot Dispute?
            </h2>
            <p style={{ fontSize: '0.95rem', color: '#CBD5E1', maxWidth: '680px', margin: '0 auto 1.5rem', lineHeight: 1.6 }}>
              Online estimates give you a negotiation target, but contract enforcement requires verified evidence from a Certified Master Inspector. Book Foresight with 2 inspectors, infrared thermal imaging, and guaranteed 24-hour turnaround.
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
