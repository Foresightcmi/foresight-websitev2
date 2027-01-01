import Link from 'next/link';
import Image from 'next/image';
import SymptomTranslatorClient from './SymptomTranslatorClient';
import ChecklistMagnetClient from './ChecklistMagnetClient';

const SITE_URL = 'https://www.fhinspectionsatl.com';
const PAGE_URL = `${SITE_URL}/homebuyer-red-flags`;

export const metadata = {
  title: { absolute: 'Atlanta Homebuyer Red Flags & Warning Signs | Foresight' },
  description:
    'Worried about musty crawlspace smells, brick cracks, or new-build shortcuts? Turn Atlanta homebuyer red flags into clear repair credit numbers.',
  keywords: [
    'homebuying red flags Atlanta',
    'musty crawlspace smell house Georgia',
    'stair step brick cracks Atlanta clay soil',
    'does new construction need home inspection Georgia',
    'Georgia due diligence repair credit calculator',
    'Foresight Home Inspections two inspector team',
  ],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Atlanta Homebuyer Red Flags & Warning Signs | Foresight',
    description:
      'Pick a warning sign and buying stage to see how our two-inspector team spots $1,250–$14,200+ in repair credits, starting From $345.',
    url: PAGE_URL,
    type: 'website',
    images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'Atlanta Homebuyer Red Flags & Warning Signs' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Atlanta Homebuyer Red Flags & Warning Signs | Foresight',
    description:
      'Worried about musty crawlspace smells, brick cracks, or new-build shortcuts? Turn Atlanta homebuyer red flags into clear repair credit numbers.',
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const BUYER_FAQS = [
  {
    q: 'Why does an Atlanta house smell musty near the crawlspace or basement?',
    a: 'More than 60% of vented Georgia crawlspaces go above 19% wood moisture because of Piedmont red-clay vapor and poor drainage. Wood-decay fungus weakens floor joists while the stack effect (warm air rising through the house) pulls crawlspace air upstairs. Fixing it often costs $3,500–$12,000+.',
  },
  {
    q: 'Are stair-step brick cracks or sloping floors normal in Georgia homes?',
    a: 'Georgia Piedmont clay swells in wet winters and shrinks in dry summers. Hairline mortar cracks are common, but widening stair-step cracks or sagging floors can signal uneven settling or rotted rim joists behind bad siding flashing. Two certified inspectors help you spot when repairs could run $4,200–$14,200+.',
  },
  {
    q: 'Should I worry about one freshly painted patch on a ceiling or near a chimney?',
    a: 'Yes, it\'s worth checking. Over 80% of Georgia roof leaks start at chimney flashings, rubber plumbing boots, roof valleys, or attic HVAC drain pans. Fresh paint often hides active moisture that our calibrated infrared thermal cameras and 4K aerial scans find without cutting drywall.',
  },
  {
    q: 'Does a brand-new house still need an independent inspection if the county passed code?',
    a: 'Yes. County inspectors only do quick minimum-code spot checks. Builders still miss unsealed roof flashings, over-notched joists behind drywall, missing attic baffles, and reversed wiring. We offer Phase 1 Pre-Drywall From $275, Final New Construction From $345, and 11-Month Warranty From $345.',
  },
  {
    q: 'What if an older Atlanta home has a Federal Pacific panel or grey polybutylene pipes?',
    a: 'Federal Pacific Stab-Lok and Zinsco breakers fail to trip 25%–60% of the time during overloads. Homes built from 1965–1973 can also have aluminum wiring with higher fire risk, while 1978–1995 grey polybutylene pipes break down from treated water. Georgia insurers often require replacement ($1,800–$12,000+).',
  },
  {
    q: 'How can I negotiate $1,250–$14,200+ in seller credits during a 3–7 day Georgia due diligence window?',
    a: 'Waiting 48–72 hours for a solo inspector burns through your contract clock. We send two certified inspectors together, deliver your interactive digital report within 24 hours, and include our Digital Repair Request Builder. You can price documented defects with our Repair Credit Calculator right away.',
  },
];

export default function HomebuyerRedFlagsPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${PAGE_URL}#webpage`,
        url: PAGE_URL,
        name: 'Atlanta Homebuyer Red Flags & Warning Signs Guide | Foresight Home Inspections',
        description:
          'Interactive guide turning Metro Atlanta homebuyer red flags into plain-English answers and Georgia Repair Amendment credit ranges.',
        dateCreated: '2026-11-16T08:00:00-05:00',
        dateModified: '2026-12-05T08:00:00-05:00',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#business` },
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['#aeo-direct-answer', 'h1'],
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: BUYER_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <section
        className="bg-dark text-white"
        style={{
          background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
          padding: '4.5rem 0 4rem',
          borderBottom: '3px solid var(--color-red)',
        }}
      >
        <div className="container" style={{ maxWidth: '1080px' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.25rem',
              marginBottom: '2rem',
              paddingBottom: '1.25rem',
              borderBottom: '1px solid rgba(255,255,255,0.12)',
            }}
          >
            <div
              style={{
                background: '#FFFFFF',
                padding: '0.5rem 1.15rem',
                borderRadius: '12px',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              <Image
                src="/images/Logopng.png"
                alt="Foresight Home Inspections official logo"
                width={140}
                height={62}
                priority
                style={{ height: '54px', width: 'auto', objectFit: 'contain', filter: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.15rem' }}>
              <Image
                src="/images/cmi_logo.png"
                alt="Certified Master Inspector MICB-1082"
                width={110}
                height={110}
                priority
                style={{ height: '110px', width: '110px', objectFit: 'contain' }}
              />
              <Image
                src="/images/cpi_logo.png"
                alt="InterNACHI Certified Professional Inspector NACHI18051119"
                width={110}
                height={110}
                priority
                style={{ height: '110px', width: '110px', objectFit: 'contain' }}
              />
            </div>
          </div>

          <div style={{ textAlign: 'center', maxWidth: '880px', margin: '0 auto' }}>
            <span
              className="badge"
              style={{
                background: 'rgba(212, 175, 55, 0.15)',
                color: 'var(--color-gold)',
                border: '1px solid rgba(212, 175, 55, 0.45)',
                marginBottom: '1rem',
              }}
            >
              Common Homebuyer Red Flags &amp; Repair Cost Guide
            </span>

            <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(2rem, 4.3vw, 3.15rem)', marginBottom: '1rem' }}>
              Atlanta Homebuyer <span style={{ color: 'var(--color-gold)' }}>Red Flags</span> &amp; Warning Signs
            </h1>

            <p style={{ color: '#E2E8F0', fontSize: '1.12rem', lineHeight: 1.7, marginBottom: '1.75rem' }}>
              Spotted a musty basement, stair-step brick crack, fresh ceiling paint, or a tight Georgia due-diligence window? Pick what you saw below to see what it means and what repairs typically cost ($1,250–$14,200+), reviewed by CMI Christopher Boykin (#MICB-1082, #NACHI18051119).
            </p>

            <div style={{ display: 'flex', gap: '0.9rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/repair-credit-calculator" className="btn btn-gold" style={{ padding: '0.9rem 1.75rem' }}>
                Estimate Seller Repair Credits &rarr;
              </Link>
              <Link href="/quote" className="btn btn-outline-light" style={{ padding: '0.9rem 1.75rem' }}>
                Get Instant Quote (From $345)
              </Link>
              <a href="#free-checklist" className="btn btn-outline-light" style={{ padding: '0.9rem 1.35rem', color: '#FDE047', borderColor: 'rgba(212, 175, 55, 0.45)' }}>
                Free Red-Flag Checklist
              </a>
              <Link href="/" className="btn btn-outline-light" style={{ padding: '0.9rem 1.35rem', color: '#FDE047', borderColor: 'rgba(212, 175, 55, 0.45)' }}>
                &larr; Home Hub
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section" style={{ background: '#F8FAFC', padding: '4rem 0' }}>
        <div className="container" style={{ maxWidth: '1100px' }}>
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderLeft: '5px solid #2563EB',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem 2rem',
              marginBottom: '2.5rem',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.6rem' }}>
              <h2 style={{ fontSize: '1.3rem', color: '#0F172A', margin: 0, fontWeight: 800 }}>
                What is the biggest red flag in a home inspection?
              </h2>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', background: '#DBEAFE', color: '#1E40AF', padding: '0.2rem 0.6rem', borderRadius: '4px' }}>
                Reviewed by CMI #MICB-1082
              </span>
            </div>
            <p
              id="aeo-direct-answer"
              className="ai-citation-bluf"
              style={{ fontSize: '1.05rem', lineHeight: 1.65, color: '#1E293B', margin: 0, fontWeight: 500 }}
            >
              The biggest red flags are active water leaks, foundation movement, and unsafe electrical, such as old Federal Pacific or Zinsco panels. These cost the most to repair and can affect insurance. Most other findings are common and fixable. Your Foresight report separates safety items from routine maintenance, so you know what to ask the seller for.
            </p>
          </div>

          <SymptomTranslatorClient />

          <section id="free-checklist" className="fhi-magnet-section" aria-labelledby="free-checklist-heading">
            <ChecklistMagnetClient />
          </section>

          <div
            style={{
              marginTop: '3.5rem',
              background: '#0F172A',
              color: '#FFFFFF',
              borderRadius: 'var(--radius-lg)',
              padding: '2.25rem',
              border: '1px solid rgba(212, 175, 55, 0.35)',
            }}
          >
            <h2 style={{ color: '#FFFFFF', fontSize: '1.65rem', marginBottom: '1rem' }}>
              Pricing Transparency &amp; Two-Inspector CMI Protection
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ color: 'var(--color-gold)', fontWeight: 800, fontSize: '1.15rem' }}>Single-Family Homes: From $345</div>
                <p style={{ color: '#CBD5E1', fontSize: '0.9rem', margin: '0.4rem 0 0' }}>
                  Buyer, Pre-Listing, and 11-Month Builder Warranty. +$75 each for unfinished crawlspace, unfinished basement, or 50+ yr vintage. -$25 strictly for Verified Licensed Georgia Realtors only (active GREC License # required).
                </p>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ color: 'var(--color-gold)', fontWeight: 800, fontSize: '1.15rem' }}>Condos &amp; New Construction</div>
                <p style={{ color: '#CBD5E1', fontSize: '0.9rem', margin: '0.4rem 0 0' }}>
                  Townhomes share Single-Family tiers From $345; Condos From $295 (&le;1,000 = $295, 1,001-1,500 = $335, 1,501-2,000 = $375, &gt;2,000 = +$45/500 sq ft). Phase 1 Pre-Drywall From $275; Final New Construction From $345 ($150 Repair Re-Inspection).
                </p>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ color: 'var(--color-gold)', fontWeight: 800, fontSize: '1.15rem' }}>Specialty &amp; Commercial Services</div>
                <p style={{ color: '#CBD5E1', fontSize: '0.9rem', margin: '0.4rem 0 0' }}>
                  In-house add-ons: Mold &amp; Air Quality $295 bundled / $395 standalone, DeKalb Low-Flow $75 bundled / $125 standalone (unincorporated DeKalb only), Repair Cost Estimates $85 bundled / $125 standalone. Partner &amp; distance-dependent (Radon From $175, Sewer Scope, Pool &amp; Spa, Termite/WDO, STR Compliance, Commercial PCA): Call (678) 480-2110 for Quote.
                </p>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ color: 'var(--color-gold)', fontWeight: 800, fontSize: '1.15rem' }}>4.8★ Reviews • $35,000 Backing</div>
                <p style={{ color: '#CBD5E1', fontSize: '0.9rem', margin: '0.4rem 0 0' }}>
                  54 Verified Google Reviews, active SUPRA eKEY, Sunday hours By Appointment Only, $10,000 Elite Master Warranty ($0 deductible) + $25,000 InterNACHI Honor Guarantee.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <a
                href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-gold"
              >
                Book Two-Inspector CMI Team &rarr;
              </a>
              <Link href="/repair-credit-calculator" className="btn btn-outline-light">
                Open Repair Credit Calculator &rarr;
              </Link>
              <Link href="/quote" className="btn btn-outline-light">
                Instant Pricing Calculator &rarr;
              </Link>
              <Link href="/about/christopher-boykin" className="btn btn-outline-light">
                Meet Christopher Boykin, CMI &rarr;
              </Link>
              <Link href="/" className="btn btn-outline-light">
                &larr; Atlanta Home Inspections Home
              </Link>
            </div>
          </div>

          <div style={{ maxWidth: '880px', margin: '3.5rem auto 0' }}>
            <h2 style={{ fontSize: '1.85rem', textAlign: 'center', marginBottom: '1.5rem', color: '#0F172A' }}>
              Common Homebuyer Questions Answered by CMI Christopher Boykin
            </h2>
            {BUYER_FAQS.map((faq) => (
              <details key={faq.q} className="faq-item" style={{ background: '#FFFFFF' }}>
                <summary>{faq.q}</summary>
                <div className="faq-answer">{faq.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
