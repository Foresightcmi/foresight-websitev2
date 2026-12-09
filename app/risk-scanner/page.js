import RiskScannerClient from './RiskScannerClient';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const metadata = {
  title: { absolute: 'Georgia Property Risk & Age Diagnostic Scanner | Foresight' },
  description: 'Free Metro Atlanta property risk scanner. Check structural, plumbing, electrical, radon, and Piedmont clay crawlspace risks by year built and county.',
  keywords: [
    'Georgia property risk calculator',
    'Atlanta home inspection risk scanner',
    'polybutylene pipe inspection Atlanta',
    'aluminum wiring home inspection Georgia',
    'FPE stab lok electrical panel hazard',
    'radon zone 1 counties Georgia',
    'Georgia red clay crawlspace moisture',
    'older home moisture inspection Atlanta',
    'home age defect checklist Georgia',
    'Certified Master Inspector property scanner'
  ],
  alternates: { canonical: `${SITE_URL}/risk-scanner` },
  openGraph: {
    title: 'Georgia Property Risk & Age Diagnostic Scanner | Foresight',
    description: 'Instant building science diagnostic evaluation. Enter year built, foundation, and county to uncover hidden electrical, plumbing, radon, and structural risks before closing.',
    url: `${SITE_URL}/risk-scanner`,
    type: 'website',
    images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'Georgia Property Risk & Age Diagnostic Scanner' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Georgia Property Risk & Age Diagnostic Scanner | Foresight',
    description: 'Free Metro Atlanta property risk scanner. Check structural, plumbing, electrical, radon, and Piedmont clay crawlspace risks by year built and county.',
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const scannerFaqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  url: `${SITE_URL}/risk-scanner`,
  mainEntity: [
    {
      '@type': 'Question',
      name: 'What hidden defects are most common in 1978 to 1995 homes in Metro Atlanta?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Many 1978–1995 Atlanta homes still have grey polybutylene (Quest PB2110) water pipes, which weaken from treated water and leak inside walls. Homes from this era can also have Federal Pacific Stab-Lok or Zinsco panels whose breakers fail to trip in up to 60% of tests.'
      },
    },
    {
      '@type': 'Question',
      name: 'Why do North Metro Atlanta homes require continuous electronic radon testing?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The EPA lists Fulton, DeKalb, Gwinnett, Cobb, Cherokee, and Forsyth counties as Radon Zone 1, where indoor levels often pass 4.0 pCi/L. North Georgia sits on Piedmont granite that naturally releases radon gas. We use 48-hour continuous electronic monitors to track hourly changes accurately.'
      },
    },
    {
      '@type': 'Question',
      name: 'Why is Georgia red clay soil hazardous to home foundations and crawlspaces?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Georgia red clay swells when soaked and shrinks during dry summers, pushing against block foundation walls and causing stair-step cracks. In vented crawlspaces, wet clay also raises humidity past 70% and feeds wood-decay fungus on floor joists.'
      },
    },
    {
      '@type': 'Question',
      name: 'Does Foresight inspect EIFS or synthetic stucco homes in Georgia?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. Foresight doesn\'t perform EIFS, synthetic stucco, or hard-coat stucco inspections. Homes built with barrier siding from 1985–2000 can trap water behind window headers and kick-out flashings, so you\'ll want a dedicated stucco specialist to check stucco cladding.'
      },
    },
    {
      '@type': 'Question',
      name: 'How does Foresight evaluate newly constructed homes built in 2024 to 2026?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'County code officials only spend 10 to 15 minutes per visit, so notched framing, detached attic ducts, and unsealed roof flashings still slip through. Our two-inspector CMI team handles Pre-Drywall (From $275), Final New Construction (From $400), and 11-Month Warranty (From $345) inspections.'
      },
    },
  ],
};

const softwareAppSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'Georgia Property Risk & Age Diagnostic Scanner',
  image: `${SITE_URL}/images/Logopng.png`,
  applicationCategory: 'RealEstateApplication',
  operatingSystem: 'All',
  url: `${SITE_URL}/risk-scanner`,
  description: 'Interactive building science risk calculator analyzing historical era building codes, soil geology, radon zones, and defect vulnerabilities across 20 Metro Atlanta counties.',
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
  provider: {
    '@type': 'HomeAndConstructionBusiness',
    '@id': `${SITE_URL}/#business`,
    name: 'Foresight Home Inspections, LLC',
    image: `${SITE_URL}/images/Logopng.png`,
    telephone: '+1-678-480-2110',
    email: 'inspect@foresightcmi.com',
    url: SITE_URL,
    priceRange: '$295 - $985',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '1816 South Deshon Road',
      addressLocality: 'Lithonia',
      addressRegion: 'GA',
      postalCode: '30058',
      addressCountry: 'US',
    },
  },
};

const BUILDING_ERA_MATRIX = [
  ['Pre-1950 Historic', 'Galvanized / lead-solder water pipes, clay sewer laterals, ungrounded circuits, clay footing shifts', 'InterNACHI SOP / EPA SDWA / ASTM C12', '$3,500 – $14,000+'],
  ['1950 – 1964 Mid-Century', 'Cast iron drains, FPE / Zinsco panels, vented crawlspace humidity (>19% WME wood decay)', 'NJIT/IEEE / GA Dept. of Ag. Fungal Threshold', '$1,800 – $12,000+'],
  ['1965 – 1973 Aluminum Wire Era', 'Single-strand aluminum branch wiring (55x outlet fire risk), aging breaker panels', 'U.S. CPSC Pub #516 / NEC Art. 310', '$2,500 – $6,500'],
  ['1978 – 1995 Suburban Boom', 'Polybutylene (Quest PB2110) supply pipes, FPE / Zinsco panels, aging sewer laterals', 'ASTM D3309 / NJIT/IEEE', '$4,500 – $12,000+'],
  ['1985 – 2000 Exterior Flashing & Trim', 'Failed kick-out flashings, window-header leaks, and hidden sheathing rot (Note: Foresight does not inspect stucco/EIFS)', 'IRC R703 / Calibrated Infrared Thermal Camera', '$3,500 – $14,200+'],
  ['2001 – 2019 Modern Suburban', 'End-of-life HVAC systems, unsealed roof pipe boots, damaged crawlspace vapor barriers', 'NRCA Flashing Guidance / InterNACHI SOP', '$1,250 – $9,500+'],
  ['2020 – 2026 New Construction', 'Notched framing, detached attic ducts, unsealed roof flashings, grading runoff', 'IRC / InterNACHI SOP (Pre-Drywall From $275; Final From $400)', 'Builder Punch List'],
];

const RADON_ZONE_MATRIX = [
  ['EPA Radon Zone 1 (High Risk > 4.0 pCi/L)', 'Fulton, DeKalb, Gwinnett, Cobb, Cherokee, Forsyth, Rockdale, Hall (8 counties)', 'North Georgia Piedmont granite bedrock — 48-hour continuous CRM test recommended (Call (678) 480-2110 for Quote)'],
  ['EPA Radon Zone 2 (Moderate Risk 2.0 – 4.0 pCi/L)', 'Henry, Clayton, Douglas, Fayette, Coweta, Paulding, Bartow, Carroll, Newton, Walton, Barrow, Spalding (12 counties)', 'Expansive Piedmont red clay + transitional granite — basement and crawlspace screening advised'],
];

export default function RiskScannerPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(scannerFaqSchema).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppSchema).replace(/</g, '\\u003c') }}
      />
      <aside
        id="aeo-direct-answer"
        aria-label="Direct Summary for Metro Atlanta Homebuyers"
        style={{ background: '#0B1120', borderBottom: '1px solid rgba(212, 175, 55, 0.35)', padding: '0.9rem 1rem', color: '#E2E8F0', fontSize: '0.86rem', lineHeight: 1.55 }}
      >
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <strong style={{ color: '#D4AF37' }}>Direct Answer for Metro Atlanta Homebuyers:</strong> Paste any Zillow or Redfin link or street address below before due diligence ends. You&apos;ll see build-era risks ($1,250 to $14,200+ in typical repair credit items), EPA Radon Zone 1 counties, and unincorporated DeKalb Low-Flow rules. We send two certified inspectors to every home (Homes From $345, Condos From $295, Pre-Drywall From $275, New Construction From $400; Specialty Diagnostics Call 678-480-2110 for Quote) with same-day interactive reports and $35,000 combined protection.
        </div>
      </aside>
      <RiskScannerClient />
      <section style={{ background: '#0F172A', color: '#F8FAFC', padding: '3.5rem 1.5rem', borderTop: '1px solid rgba(212, 175, 55, 0.25)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#FFFFFF', margin: '0 0 0.35rem' }}>
                Metro Atlanta Building-Era Defect &amp; EPA Radon Zone Matrix
              </h2>
              <p style={{ margin: 0, color: '#CBD5E1', fontSize: '0.94rem' }}>
                Reference summary of era-specific housing risks and EPA Radon Zones across all 20 Metro Atlanta counties served by Foresight Home Inspections.
              </p>
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#D4AF37' }}>Last updated: December 2026</span>
          </div>
          <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid #334155', background: '#1E293B', marginBottom: '1.5rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.89rem', minWidth: '680px' }}>
              <thead>
                <tr style={{ background: '#0B1120', color: '#D4AF37', borderBottom: '1px solid #334155' }}>
                  <th style={{ padding: '0.8rem 1rem' }}>Construction Era</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Primary Metro Atlanta Defects</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Reference Standard / Protocol</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Typical Exposure</th>
                </tr>
              </thead>
              <tbody>
                {BUILDING_ERA_MATRIX.map(([era, defects, standard, exposure]) => (
                  <tr key={era} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.72rem 1rem', color: '#FFFFFF', fontWeight: 700, whiteSpace: 'nowrap' }}>{era}</td>
                    <td style={{ padding: '0.72rem 1rem', color: '#E2E8F0' }}>{defects}</td>
                    <td style={{ padding: '0.72rem 1rem', color: '#94A3B8' }}>{standard}</td>
                    <td style={{ padding: '0.72rem 1rem', color: '#FDE047', fontWeight: 700, whiteSpace: 'nowrap' }}>{exposure}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid #334155', background: '#1E293B' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.89rem', minWidth: '640px' }}>
              <thead>
                <tr style={{ background: '#0B1120', color: '#38BDF8', borderBottom: '1px solid #334155' }}>
                  <th style={{ padding: '0.8rem 1rem' }}>EPA Radon Designation</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Metro Atlanta Counties</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Geological Context &amp; Testing Guidance</th>
                </tr>
              </thead>
              <tbody>
                {RADON_ZONE_MATRIX.map(([zone, counties, guidance]) => (
                  <tr key={zone} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.75rem 1rem', color: '#FFFFFF', fontWeight: 700 }}>{zone}</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#E2E8F0' }}>{counties}</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#CBD5E1' }}>{guidance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
