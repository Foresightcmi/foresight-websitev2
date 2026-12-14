import Link from 'next/link';

const SITE_URL = 'https://www.fhinspectionsatl.com';
const BOOKING_URL = 'https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule';

export const metadata = {
  title: { absolute: 'New GA Realtor Inspection Survival Kit | Free Field Guide' },
  description: 'A plain-English Georgia Due Diligence field kit for brand-new agents: buyer prep script, 267-home defect ranges, and same-day CMI reports.',
  keywords: [
    'new Georgia Realtor home inspection guide',
    'first home inspection checklist Atlanta agent',
    'Georgia due diligence inspection survival kit',
    'two inspector team Metro Atlanta',
    'SUPRA eKEY home inspector Atlanta',
  ],
  alternates: { canonical: `${SITE_URL}/first-deal` },
  openGraph: {
    title: 'New GA Realtor Inspection Survival Kit | Free Field Guide',
    description: 'Walk into your first Georgia Due Diligence walkthrough calm and ready with two certified inspectors, thermal scans, and same-day reports.',
    url: `${SITE_URL}/first-deal`,
    type: 'website',
    images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'New Georgia Realtor First-Inspection Survival Kit' }],
  },
};

const firstDealFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  url: `${SITE_URL}/first-deal`,
  mainEntity: [
    {
      '@type': 'Question',
      name: 'How do brand-new Georgia agents keep buyers calm when a long inspection report arrives?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Prepare your buyer before inspection day with a two-minute talk: every house has routine upkeep items, and the inspection focuses on safety, structure, roof, water intrusion, and major mechanical systems.',
      },
    },
    {
      '@type': 'Question',
      name: 'Do I have to sit at the house for four hours if I still work another job?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. We carry active SUPRA eKEY access across Metro Atlanta, send two certified inspectors in parallel, and can meet you for the last 20 minutes or walk through findings on a calm phone summary.',
      },
    },
    {
      '@type': 'Question',
      name: 'What does a regular inspection include and cost?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Single-Family homes start From $345, Condos and Townhomes From $295, Phase 1 Pre-Drywall From $275, and Final New Construction From $400. Every full inspection includes two certified inspectors, calibrated infrared thermal camera scans, 4K aerial roof scans, and $35,000 in combined zero-deductible protection.',
      },
    },
    {
      '@type': 'Question',
      name: 'Can Foresight draft contract wording for my Georgia Repair Amendment?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Under O.C.G.A. § 15-19-51, physical inspection notes and contractor trade scopes are educational summaries only. Always review final repair or credit wording with your Managing Broker or a Georgia closing attorney before the Due Diligence deadline.',
      },
    },
  ],
};

const BIG_FIVE_SYSTEMS = [
  { system: 'Roof & Flashing Assemblies', range: '$1,500–$14,200', cosmetic: 'Moss on gutter edges or aged caulk around a trim board', note: 'Missing shingles, lifted flashing, or chimney chase leaks need a licensed roofer to evaluate.' },
  { system: 'Crawlspace & Moisture Intrusion', range: '$1,800–$6,400', cosmetic: 'Light storage debris or minor surface dust on joists', note: 'Standing water, high wood moisture, or missing vapor barriers need drainage and structural evaluation.' },
  { system: 'Main Electrical Panel & Safety', range: '$650–$3,200', cosmetic: 'Missing directory labels on modern breaker switches', note: 'Double-tapped breakers, scorched bus bars, or recalled panels need a licensed electrician to evaluate.' },
  { system: 'HVAC & Condensate Systems', range: '$950–$7,800', cosmetic: 'Dusty return grilles or an overdue disposable air filter', note: 'Low cooling splits, rusted drain pans, or failed heat strips need a licensed HVAC tech to evaluate.' },
  { system: 'Plumbing Supply, Drain & Pressure', range: '$850–$9,500', cosmetic: 'Slow bathroom sink pop-up stopper or loose toilet seat', note: 'Active leaks, high water pressure, or aging supply piping need a licensed plumber to evaluate.' },
];

const TOOLKIT_LINKS = [
  { href: '/samples', title: 'Sample Inspection Reports', desc: 'Show your buyer a real interactive digital report before inspection day.' },
  { href: '/due-diligence', title: 'Due Diligence Timeline Tool', desc: 'Track your 5-to-10 calendar-day Georgia contract cutoff without guesswork.' },
  { href: '/repair-credit-calculator', title: 'Repair Cost Range Calculator', desc: 'Check regional contractor cost data for common Metro Atlanta system findings.' },
  { href: '/list-of-3', title: '60-Second Inspector Comparison', desc: 'Give buyers an honest side-by-side comparison sheet for your List of 3.' },
  { href: '/free-utility-setup', title: 'Free Utilities Plus Setup', desc: 'One short call helps your buyer set up power, gas, water, and internet.' },
  { href: '/dossiers/first-deal-survival-handout.html', title: '1-Page Printable Field Sheet', desc: 'Print or save our pocket checklist with the buyer prep script and QR link.' },
  { href: '/dossiers/first-deal-clinic-deck.html', title: '35-Minute Clinic Slide Deck', desc: 'Preview the zero-pitch educational slides built for Metro Atlanta coaches and schools.' },
  { href: '/quote', title: 'Instant Quote & 24/7 Booking', desc: 'Book in 60 seconds with active SUPRA eKEY coordination across 87 cities.' },
];

export default function FirstDealPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(firstDealFaqSchema).replace(/</g, '\\u003c') }}
      />
      <section className="section bg-dark text-white text-center" style={{ padding: '5.5rem 0 4.5rem' }}>
        <div className="container">
          <span className="badge" style={{ marginBottom: '1.25rem', background: 'rgba(212,175,55,0.15)', color: 'var(--color-gold)', border: '1px solid rgba(212,175,55,0.45)', fontSize: '0.9rem' }}>
            Metro Atlanta New-Agent Field Guide &bull; 0&ndash;12 Months Licensed
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(2rem, 4.4vw, 3.4rem)', fontWeight: 800, marginBottom: '1.25rem', lineHeight: 1.15 }}>
            Your First Georgia Due Diligence<br />
            <span style={{ color: 'var(--color-gold)' }}>Without the Inspection Panic</span>
          </h1>
          <p style={{ color: '#F1F5F9', maxWidth: '780px', margin: '0 auto 2rem', fontSize: '1.15rem', lineHeight: 1.65 }}>
            Your first contract moves fast, and a nervous buyer can freeze when a long photo report lands in their inbox. We send two certified inspectors on every home with active SUPRA eKEY access, calibrated infrared thermal camera and 4K aerial roof scans included, and a calm same-day interactive digital report backed by $35,000 in zero-deductible protection.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/quote" className="btn btn-primary" style={{ padding: '0.95rem 2rem', fontSize: '1.05rem', fontWeight: 700 }}>
              Book Online 24/7 (/quote)
            </Link>
            <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ padding: '0.95rem 2rem', fontSize: '1.05rem', borderColor: 'var(--color-gold)', color: 'var(--color-gold)', fontWeight: 700 }}>
              Priority Schedule Now
            </a>
            <a href="tel:6784802110" className="btn" style={{ padding: '0.95rem 2rem', fontSize: '1.05rem', background: 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.25)', fontWeight: 600 }}>
              Call or Text (678) 480-2110
            </a>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '0.92rem', marginTop: '1.5rem' }}>
            Single-Family From $345 &bull; Condos &amp; Townhomes From $295 &bull; Phase 1 Pre-Drywall From $275 &bull; Final New Construction From $400 &bull; Auxiliary Tests: Call (678) 480-2110 for Quote &bull; Sunday By Appointment Only
          </p>
        </div>
      </section>

      <section id="aeo-direct-answer" aria-label="Quick Summary" style={{ background: '#F8FAFC', padding: '1.75rem 0', borderBottom: '1px solid #E2E8F0' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderLeft: '4px solid var(--color-gold)', borderRadius: '10px', padding: '1.25rem 1.5rem' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0F172A', margin: '0 0 0.45rem 0' }}>
              Quick Summary: First-Deal Georgia Inspection Essentials
            </h2>
            <p style={{ margin: 0, color: '#334155', fontSize: '0.96rem', lineHeight: 1.65 }}>
              Every full inspection sends two certified inspectors with active SUPRA eKEY access, thermal and 4K aerial roof scans, and up to $35,000 in zero-deductible combined protection: Single-Family From $345, Condos and Townhomes From $295, Phase 1 Pre-Drywall From $275, Final New Construction From $400, and auxiliary tests Call (678) 480-2110 for Quote. Per O.C.G.A. &sect; 15-19-51, field findings and cost ranges remain educational only, with final Repair Amendment language drafted by your Managing Broker or closing attorney.
            </p>
          </div>
        </div>
      </section>

      <section className="section bg-white" style={{ padding: '4rem 0' }}>
        <div className="container">
          <div className="grid grid-2" style={{ gap: '2.5rem', alignItems: 'start' }}>
            <div className="card card-premium" style={{ background: '#F8FAFC', padding: '2rem', borderRadius: '12px', borderTop: '4px solid var(--color-gold)' }}>
              <span className="badge" style={{ marginBottom: '0.75rem' }}>Step 1 &bull; Evening Before</span>
              <h2 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.75rem' }}>
                The 5-Minute Pre-Inspection Buyer Script
              </h2>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '0.98rem', lineHeight: 1.65, marginBottom: '1rem' }}>
                Send or say these three plain-English sentences to your buyer before the inspector arrives. Setting expectations early stops cosmetic items from feeling like deal-breakers.
              </p>
              <blockquote style={{ margin: 0, padding: '1.25rem', background: '#FFFFFF', borderLeft: '4px solid var(--color-red)', borderRadius: '6px', color: '#0F172A', fontSize: '0.98rem', lineHeight: 1.65 }}>
                &ldquo;Tomorrow&apos;s report is going to list plenty of small upkeep items, even on a great house. Our inspectors are there to detect and document every visible issue so nothing surprises you after closing. Once we get the same-day report, we will focus together on safety, structure, roof, water intrusion, and major mechanical systems.&rdquo;
              </blockquote>
            </div>
            <div className="card card-premium" style={{ background: '#0F172A', color: '#FFFFFF', padding: '2rem', borderRadius: '12px', borderTop: '4px solid var(--color-red)' }}>
              <span className="badge" style={{ marginBottom: '0.75rem', background: 'rgba(212,175,55,0.2)', color: 'var(--color-gold)' }}>
                Built for Busy First-Year Agents
              </span>
              <h2 style={{ color: '#FFFFFF', fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.75rem' }}>
                Active SUPRA eKEY &amp; Two-Inspector Calm
              </h2>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#E2E8F0', lineHeight: 1.75, fontSize: '0.98rem' }}>
                <li>Active SUPRA eKEY access means you never lose hours driving just to unlock a door.</li>
                <li>Two certified inspectors split structure and mechanicals in parallel for deeper focus with zero solo fatigue.</li>
                <li>Calibrated infrared thermal camera and 4K aerial roof scans come included at $0 upcharge.</li>
                <li>Same-day interactive digital report plus our Digital Repair Request Builder protect your 5-to-10 day clock.</li>
                <li>Backed by our $10,000 Elite Master Warranty ($0 deductible) plus InterNACHI&apos;s $25,000 Honor Guarantee ($35,000 combined).</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-light" style={{ padding: '4rem 0' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '2.5rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>267 Anonymized Metro Atlanta Reports</span>
            <h2 style={{ fontSize: '2.15rem', fontWeight: 800 }}>Big 5 System Findings vs. Routine Upkeep</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '780px', margin: '0.75rem auto 0', fontSize: '1.05rem' }}>
              Across 267 Metro Atlanta inspection reports we analyzed, typical repair or seller credit findings ranged from $2,632 to $8,399 per report (and up to $14,200 on major roof assemblies). Knowing what matters keeps deals together.
            </p>
          </div>
          <div style={{ overflowX: 'auto', background: '#FFFFFF', borderRadius: '12px', border: '1px solid #CBD5E1' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#0F172A', color: '#FFFFFF' }}>
                  <th style={{ padding: '1rem' }}>System</th>
                  <th style={{ padding: '1rem' }}>Typical Metro Atlanta Range</th>
                  <th style={{ padding: '1rem' }}>Cosmetic Noise (Don&apos;t Panic)</th>
                  <th style={{ padding: '1rem' }}>Next Step for Your Buyer</th>
                </tr>
              </thead>
              <tbody>
                {BIG_FIVE_SYSTEMS.map((row) => (
                  <tr key={row.system} style={{ borderTop: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '1rem', fontWeight: 700, color: '#0F172A' }}>{row.system}</td>
                    <td style={{ padding: '1rem', fontWeight: 700, color: 'var(--color-red)' }}>{row.range}</td>
                    <td style={{ padding: '1rem', color: '#475569' }}>{row.cosmetic}</td>
                    <td style={{ padding: '1rem', color: '#1E293B' }}>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: '1.5rem', padding: '1.25rem 1.5rem', background: '#FFFFFF', borderLeft: '4px solid var(--color-gold)', borderRadius: '8px', border: '1px solid #CBD5E1' }}>
            <p style={{ margin: 0, fontSize: '0.92rem', color: '#334155', lineHeight: 1.6 }}>
              <strong>Georgia Legal, Scope &amp; RESPA Notice (O.C.G.A. &sect; 15-19-51 &amp; 12 U.S.C. &sect; 2607):</strong> Physical inspection notes and regional contractor cost data are diagnostic and educational tools only, not legal advice or contract drafting. Always review any Georgia Repair Amendment or Purchase Agreement wording with your Managing Broker or a Georgia closing attorney before your Due Diligence deadline. Foresight Home Inspections does not perform EIFS, synthetic stucco, or hard-coat stucco inspections. Zero referral fees or kickbacks apply, and buyers are free to choose any qualified inspector.
            </p>
          </div>
        </div>
      </section>

      <section className="section bg-white" style={{ padding: '4rem 0' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '2.5rem' }}>
            <span className="badge" style={{ marginBottom: '0.75rem' }}>Bookmark On Your Phone</span>
            <h2 style={{ fontSize: '2.15rem', fontWeight: 800 }}>One-Tap New-Agent Toolkit</h2>
          </div>
          <div className="grid grid-4" style={{ gap: '1.25rem' }}>
            {TOOLKIT_LINKS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="card card-premium"
                style={{ background: '#F8FAFC', padding: '1.5rem', borderRadius: '10px', border: '1px solid #E2E8F0', textDecoration: 'none', color: '#0F172A', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
              >
                <span style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0F172A' }}>{tool.title} &rarr;</span>
                <span style={{ fontSize: '0.92rem', color: '#475569', lineHeight: 1.55 }}>{tool.desc}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-dark text-white" style={{ padding: '4rem 0' }}>
        <div className="container text-center">
          <span className="badge" style={{ marginBottom: '1rem', background: 'rgba(212,175,55,0.18)', color: 'var(--color-gold)', border: '1px solid rgba(212,175,55,0.45)' }}>
            For Productivity Coaches, Mentors &amp; Post-License Schools
          </span>
          <h2 style={{ color: '#FFFFFF', fontSize: '2.1rem', fontWeight: 800, marginBottom: '1rem' }}>
            Book Our Free 35-Minute Georgia Due Diligence Clinic
          </h2>
          <p style={{ color: '#E2E8F0', maxWidth: '760px', margin: '0 auto 1.75rem', fontSize: '1.05rem', lineHeight: 1.65 }}>
            Christopher Boykin (CMI #MICB-1082) teaches a zero-pitch 35-minute workshop for new Metro Atlanta cohorts covering live infrared thermal findings, 267-home defect ranges, and calm buyer coaching. Fully compliant with 12 CFR &sect; 1024.14(g)(1)(vi) and GREC Rule 520-2-.03 under your instructor or training calendar.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/realtors#partner-form" className="btn btn-gold" style={{ padding: '0.95rem 2rem', fontWeight: 700 }}>
              Request a Cohort Clinic Slot
            </Link>
            <a href="tel:6784802110" className="btn btn-outline" style={{ padding: '0.95rem 2rem', borderColor: '#FFFFFF', color: '#FFFFFF', fontWeight: 600 }}>
              Call (678) 480-2110
            </a>
          </div>
          <p style={{ color: '#94A3B8', fontSize: '0.85rem', marginTop: '1.5rem' }}>
            Metro Atlanta New-Agent Survival Kit &bull; Last updated: December 2026
          </p>
        </div>
      </section>
    </>
  );
}
