import fs from 'fs';
import path from 'path';
import Link from 'next/link';

export const metadata = {
  title: {
    absolute: 'Atlanta Home Inspection FAQs & Costs | From $345',
  },
  description: 'Direct answers on Atlanta home inspection costs from $345 ($295 condos), our two-inspector CMI process, $35,000 protection, and Sunday hours.',
  alternates: {
    canonical: 'https://www.fhinspectionsatl.com/faq',
  },
  openGraph: {
    title: 'Atlanta Home Inspection FAQs & Costs | From $345',
    description: 'Answers to common questions about our Atlanta home inspections, pricing, warranties, process, and more.',
    url: 'https://www.fhinspectionsatl.com/faq',
    siteName: 'Foresight Home Inspections',
    locale: 'en_US',
    type: 'website',
    images: [{ url: 'https://www.fhinspectionsatl.com/opengraph-image', width: 1200, height: 630, alt: 'Atlanta Home Inspection FAQs & Costs' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Atlanta Home Inspection FAQs & Costs | From $345',
    description: 'Direct answers on Atlanta home inspection costs from $345 ($295 condos), our two-inspector CMI process, $35,000 protection, and Sunday hours.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
};

export default function FAQPage() {
  let colonyData = null;
  try {
    const colonyPath = path.join(process.cwd(), 'data', 'seo-colony-matrix.json');
    if (fs.existsSync(colonyPath)) {
      colonyData = JSON.parse(fs.readFileSync(colonyPath, 'utf8'));
    }
  } catch (e) {
    console.error('Error loading colony matrix:', e);
  }

  const faqs = [
    {
      category: 'Pricing & Booking',
      questions: [
        { q: 'How much does a home inspection cost in Atlanta?', a: 'A home inspection with Foresight starts From $345 for a house or townhome and From $295 for a condo. Price scales with square footage. Pre-Drywall starts From $275 and Final New Construction starts From $345. Homes 50 or more years old, unfinished crawlspaces, and unfinished basements add $75 each. Call (678) 480-2110 for radon, sewer scope, mold, or termite quotes.' },
        { q: 'How do I book an inspection?', a: 'You can get an instant quote and book online 24/7 at https://www.fhinspectionsatl.com/quote, or call us at (678) 480-2110.' },
        { q: 'Do you offer flat-rate pricing?', a: 'Yes. We publish clear flat-rate base pricing by square footage and home age, so you know your cost upfront in our /quote calculator.' },
        { q: 'Can I get an itemized contractor repair cost estimate for my inspection report?', a: 'Standard Georgia inspections follow InterNACHI Standards of Practice, so inspectors report defects rather than repair prices by default. If you want hard numbers for your Georgia Repair Amendment, we offer an optional Itemized Contractor Repair Cost Estimate built from regional contractor cost data. It costs $85 bundled with a home inspection or $125 standalone. Call (678) 480-2110 to add it.' },
        { q: 'What are your business hours?', a: 'We\'re open Monday, Tuesday, Thursday, Friday, and Saturday from 8 AM to 8 PM, and Wednesday from 8 AM to 7 PM. Sunday is By Appointment Only, and online booking is open 24/7.' },
      ],
    },
    {
      category: 'Inspection Process',
      questions: [
        { q: 'Why do you send two inspectors?', a: 'Two certified inspectors split the house from the start. One checks the roof, structure, foundation, and exterior while the second tests electrical, plumbing, HVAC, and interior systems. Splitting the work gives your home twice the focus with zero solo-inspector fatigue.' },
        { q: 'What does a home inspection include?', a: 'We inspect the roof, structure, foundation, HVAC, electrical, plumbing, appliances, water heater, insulation, ventilation, exterior, and drainage. Calibrated infrared thermal scans and 4K aerial roof photos come included free.' },
        { q: 'How long does the inspection take?', a: 'On-site time scales with your home\'s size, age, and foundation so nothing gets rushed. Having two certified inspectors working side by side keeps appointments thorough and on schedule.' },
        { q: 'Will I receive photos in the report?', a: 'Yes. Every interactive digital report includes high-resolution photos, calibrated infrared thermal images, and 4K aerial roof photos.' },
        { q: 'How quickly do I get my report?', a: 'Most days you\'ll have your interactive digital report the same evening, and always within 24 hours.' },
      ],
    },
    {
      category: 'Warranty & Protection',
      questions: [
        { q: 'What warranties and guarantees are included with an inspection?', a: 'Every standard buyer inspection includes up to $35,000 in combined protection at no extra charge. First is our $10,000 Elite Master Inspection Warranty ($0 deductible, 90 days) covering appliances ($2,250), structure ($2,250), HVAC/plumbing/electrical ($2,250), mold remediation ($2,250), and roof leaks ($1,000). Second is InterNACHI\'s $25,000 Honor Guarantee covering personal property replacement.' },
        { q: 'What is a Certified Master Inspector (CMI®) and why does it matter in Georgia?', a: 'Georgia doesn\'t license home inspectors, so anyone can legally inspect a house without passing an exam. A Certified Master Inspector® (CMI) is the highest designation in North America, awarded by the Master Inspector Certification Board. It requires 1,000+ fee-paid inspections or verified hours, background vetting, and strict InterNACHI standards. Christopher Boykin holds CMI #MICB-1082 (top 1% to 3% nationwide).' },
        { q: 'What are the two possibilities when hiring a home inspector in Georgia?', a: 'Because Georgia doesn\'t license home inspectors, buyers face two very different paths. Path A is an unvetted solo inspector working 4+ hours alone, skipping thermal scans, taking 48 to 72 hours on the report, and offering $0 warranty. Path B is Foresight\'s two-inspector CMI standard led by Christopher Boykin. You get calibrated thermal and 4K aerial scans, a same-day digital report with our Digital Repair Request Builder, and up to $35,000 in combined protection.' },
      ],
    },
    {
      category: 'Service Areas & Specialties',
      questions: [
        { q: 'What areas do you serve?', a: '87 cities across 20 Metro Atlanta counties including Fulton, DeKalb, Gwinnett, Cobb, Forsyth, Clayton, Henry, and Rockdale counties.' },
        { q: 'Do you inspect luxury and estate homes?', a: 'Yes, our Estate & Luxury Tier includes extended 4+ hour evaluation, CMI-led team, full aerial scanning, and a private strategy call.' },
        { q: 'What add-on services do you offer?', a: 'We coordinate HD sewer scope camera inspections, 48-hour continuous radon testing, pool and spa checks, Official Georgia Termite / WDO inspections, and certified mold air-quality lab tests. We also handle DeKalb Low-Flow certificates and itemized contractor repair cost estimates. Call (678) 480-2110 for a quote on any specialty service.' },
        { q: 'Do you offer free utility setup?', a: 'Yes, complimentary Utilities Plus concierge sets up all utilities (power, gas, water, internet, security) at competitive local market rates.' },
      ],
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['#aeo-direct-answer'],
    },
    mainEntity: faqs.flatMap(cat => cat.questions).map(faq => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };

  return (
    <div className="faq-page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      
      {/* Hero Section */}
      <section style={{ backgroundColor: 'var(--color-dark)', color: 'var(--color-white)', padding: '6rem 2rem', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '3rem', marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Frequently Asked Questions</h1>
          <h2 style={{ fontSize: '1.5rem', margin: '0 0 1rem', fontFamily: 'var(--font-heading)', color: 'var(--color-white)' }}>How much does a home inspection cost in Atlanta, and what do I get?</h2>
          <p id="aeo-direct-answer" style={{ fontSize: '1.15rem', color: 'var(--color-gray-light)', lineHeight: '1.6' }}>
            Buying a home in Georgia moves fast during due diligence, so you deserve plain answers upfront. A Foresight home inspection starts From $345 for a house or townhome and From $295 for a condo, scaling with square footage. Phase 1 Pre-Drywall starts From $275, and Final New Construction starts From $345. Homes 50 or more years old, unfinished crawlspaces, and unfinished basements add $75 each. Every job sends two certified inspectors, led by Certified Master Inspector Christopher Boykin (CMI #MICB-1082), with a digital report within 24 hours and $35,000 in zero-deductible protection. Add-ons cost less when bundled: mold testing is $295, DeKalb low-flow verification is $75, and Contractor Repair Cost Estimates are $85 bundled or $125 standalone. Radon starts From $175. Call (678) 480-2110 Monday through Saturday, or book online any time. The questions below cover scheduling, reports, warranties, and Georgia due diligence timing.
          </p>
        </div>
      </section>

      {/* Main FAQ Content */}
      <section style={{ backgroundColor: 'var(--color-white)', padding: '5rem 2rem' }}>
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '3rem', fontSize: '0.95rem', backgroundColor: '#fff', border: '1px solid #E2E8F0' }}>
            <caption style={{ textAlign: 'left', fontWeight: 700, padding: '0.75rem 0', color: 'var(--color-dark)' }}>Service fees and delivery at a glance</caption>
            <thead>
              <tr style={{ backgroundColor: '#F1F5F9', textAlign: 'left' }}>
                <th scope="col" style={{ padding: '0.65rem 0.85rem' }}>Service</th>
                <th scope="col" style={{ padding: '0.65rem 0.85rem' }}>Fee</th>
                <th scope="col" style={{ padding: '0.65rem 0.85rem' }}>What you get</th>
              </tr>
            </thead>
            <tbody>
              <tr><td style={{ padding: '0.65rem 0.85rem' }}>House or townhome inspection</td><td style={{ padding: '0.65rem 0.85rem' }}>From $345</td><td style={{ padding: '0.65rem 0.85rem' }}>Two inspectors, digital report within 24 hours</td></tr>
              <tr><td style={{ padding: '0.65rem 0.85rem' }}>Condo inspection</td><td style={{ padding: '0.65rem 0.85rem' }}>From $295</td><td style={{ padding: '0.65rem 0.85rem' }}>Two inspectors, digital report within 24 hours</td></tr>
              <tr><td style={{ padding: '0.65rem 0.85rem' }}>Phase 1 Pre-Drywall</td><td style={{ padding: '0.65rem 0.85rem' }}>From $275</td><td style={{ padding: '0.65rem 0.85rem' }}>Framing, rough plumbing, electrical, and HVAC review</td></tr>
              <tr><td style={{ padding: '0.65rem 0.85rem' }}>Mold and air quality testing</td><td style={{ padding: '0.65rem 0.85rem' }}>$295 bundled / $395 standalone</td><td style={{ padding: '0.65rem 0.85rem' }}>1 outdoor control and 2 indoor air samples</td></tr>
              <tr><td style={{ padding: '0.65rem 0.85rem' }}>DeKalb low-flow verification</td><td style={{ padding: '0.65rem 0.85rem' }}>$75 bundled / $125 standalone</td><td style={{ padding: '0.65rem 0.85rem' }}>Water-fixture check for the DeKalb County rule</td></tr>
              <tr><td style={{ padding: '0.65rem 0.85rem' }}>Contractor Repair Cost Estimate</td><td style={{ padding: '0.65rem 0.85rem' }}>$85 bundled / $125 standalone</td><td style={{ padding: '0.65rem 0.85rem' }}>Itemized costs for your Georgia Repair Amendment</td></tr>
              <tr><td style={{ padding: '0.65rem 0.85rem' }}>Radon testing</td><td style={{ padding: '0.65rem 0.85rem' }}>From $175</td><td style={{ padding: '0.65rem 0.85rem' }}>48-hour continuous monitor, final price confirmed by phone</td></tr>
            </tbody>
          </table>
          {faqs.map((cat, index) => (
            <div key={index} style={{ marginBottom: '3rem' }}>
              <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem', fontFamily: 'var(--font-heading)', color: 'var(--color-dark)' }}>{cat.category}</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {cat.questions.map((faq, qIndex) => (
                  <details key={qIndex} style={{ backgroundColor: '#fff', border: '1px solid #E2E8F0', borderRadius: 'var(--radius-md)' }}>
                    <summary style={{ 
                      fontWeight: '700', 
                      fontSize: '1.1rem', 
                      padding: '1.25rem', 
                      cursor: 'pointer', 
                      borderBottom: '1px solid #E2E8F0', 
                      color: 'var(--color-dark)',
                      listStyle: 'none',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      {faq.q}
                      <span style={{ color: 'var(--color-gold)' }}>+</span>
                    </summary>
                    <div style={{ padding: '1rem 1.25rem', color: '#475569', lineHeight: '1.7' }}>
                      <p>{faq.a}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TOPICAL AUTHORITY COLONY HUB (EDWARD STURM METHODOLOGY) */}
      {colonyData && colonyData.colonies && (
        <section style={{ backgroundColor: '#f8fafc', padding: '5rem 2rem', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
          <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
              <span style={{ backgroundColor: '#eff6ff', color: '#0284c7', border: '1px solid #bfdbfe', padding: '0.35rem 0.85rem', borderRadius: '50px', fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                InterNACHI CMI Topical Authority Directory
              </span>
              <h2 style={{ fontSize: '2.4rem', marginTop: '1rem', marginBottom: '0.75rem', fontFamily: 'var(--font-heading)', color: '#0f172a' }}>
                Georgia Inspection &amp; Contract Answers Hub
              </h2>
              <p style={{ fontSize: '1.1rem', color: '#64748b', maxWidth: '750px', margin: '0 auto', lineHeight: '1.6' }}>
                Straight answers to common Georgia contract, building science, and moisture questions. Each guide links directly to our due diligence calculators and checklists.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))', gap: '2rem' }}>
              {colonyData.colonies.map((colony) => {
                const colonyQuestions = colonyData.questions.filter(q => q.colonyId === colony.id);
                return (
                  <div key={colony.id} style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                        <span style={{ backgroundColor: '#f1f5f9', color: '#0369a1', fontSize: '0.75rem', fontWeight: 700, padding: '0.2rem 0.6rem', borderRadius: '4px', textTransform: 'uppercase' }}>
                          {colony.category}
                        </span>
                        <span style={{ color: '#22c55e', fontSize: '0.75rem', fontWeight: 700 }}>
                          {colonyQuestions.length} Guides
                        </span>
                      </div>
                      <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.5rem', fontFamily: 'var(--font-heading)' }}>
                        {colony.name}
                      </h3>
                      <p style={{ color: '#64748b', fontSize: '0.875rem', lineHeight: '1.5', margin: '0 0 1.25rem' }}>
                        {colony.description}
                      </p>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.5rem' }}>
                        {colonyQuestions.map((q) => (
                          <Link 
                            key={q.slug} 
                            href={`/faq/${q.slug}`}
                            style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', color: '#334155', textDecoration: 'none', fontSize: '0.9rem', lineHeight: '1.4', padding: '0.4rem 0.5rem', borderRadius: '6px', backgroundColor: '#f8fafc', transition: 'background-color 0.15s ease' }}
                          >
                            <span style={{ color: '#0284c7', fontWeight: 700 }}>•</span>
                            <span style={{ fontWeight: 600 }}>{q.question}</span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1rem' }}>
                      <Link 
                        href={colony.primaryMoneyPage.url}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#0284c7', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none' }}
                      >
                        <span>Target Solution: {colony.primaryMoneyPage.name}</span>
                        <span>→</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Bottom CTA */}
      <section style={{ backgroundColor: 'var(--color-dark)', color: 'var(--color-white)', padding: '5rem 2rem', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', fontFamily: 'var(--font-heading)' }}>Still have questions?</h2>
          <p style={{ fontSize: '1.25rem', color: 'var(--color-gray-light)', marginBottom: '2.5rem' }}>
            We&apos;re happy to talk through your property or timeline. Give us a call or pull up your exact quote online in a minute.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/contact" className="btn btn-gold" style={{ padding: '1rem 2rem', backgroundColor: 'var(--color-gold)', color: 'var(--color-dark)', textDecoration: 'none', fontWeight: 'bold', borderRadius: 'var(--radius-md)', display: 'inline-block' }}>
              Contact Us
            </Link>
            <Link href="/quote" className="btn btn-outline" style={{ padding: '1rem 2rem', border: '2px solid var(--color-white)', color: 'var(--color-white)', textDecoration: 'none', fontWeight: 'bold', borderRadius: 'var(--radius-md)', display: 'inline-block' }}>
              Instant Quote Calculator
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
