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
    'EIFS synthetic stucco inspection Atlanta',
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
        text: 'Metro Atlanta subdivisions built between 1978 and 1995 are at extreme risk for polybutylene (Quest PB2110) supply pipes, which micro-fracture from municipal water chlorine and cause catastrophic ceiling and drywall flooding. Homes of this era also frequently contain Federal Pacific Electric (FPE) Stab-Lok or Zinsco electrical breaker panels, which fail to trip under overcurrent in up to 60% of independent tests, presenting a serious fire hazard.'
      },
    },
    {
      '@type': 'Question',
      name: 'Why do North Metro Atlanta homes require continuous electronic radon testing?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'The EPA designates Fulton, DeKalb, Gwinnett, Cobb, Cherokee, and Forsyth counties as Radon Zone 1, meaning the average indoor screening level exceeds 4.0 pCi/L. North Georgia sits directly atop the Piedmont granite belt, which naturally emits radioactive radon gas into crawlspaces and basements. Foresight deploys 48-hour continuous electronic monitors to measure hourly fluctuations accurately.'
      },
    },
    {
      '@type': 'Question',
      name: 'Why is Georgia red clay soil hazardous to home foundations and crawlspaces?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Georgia red clay has a very high plasticity index, expanding significantly when saturated and contracting during drought cycles. This exerts massive lateral hydrostatic pressure on foundation block walls, resulting in stair-step shear cracks. In unconditioned crawlspaces, red clay continuously evaporates ground moisture, elevating relative humidity above 70% and triggering wood-decay fungal rot on subfloors and floor joists.'
      },
    },
    {
      '@type': 'Question',
      name: 'What are the risks of buying a home with Synthetic Stucco (EIFS) in Georgia?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Exterior Insulation and Finish Systems (EIFS) installed in Georgia between 1985 and 2000 are barrier systems that lack internal drainage planes. Over 85% of unsealed EIFS homes allow rainwater behind window headers, pipe penetrations, and roof kickouts. Because EIFS does not breathe, trapped moisture rots structural OSB sheathing and studs invisibly. Foresight uses infrared thermal imaging to locate thermal evaporative delta-T anomalies and moisture meters to pinpoint hidden decay.'
      },
    },
    {
      '@type': 'Question',
      name: 'How does Foresight evaluate newly constructed homes built in 2024 to 2026?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Field data indicates that over 82% of structural framing alterations, improperly notched load-bearing headers, detached attic HVAC ducts, and unglued plumbing lines occur during new construction. Because county code officials spend only 10 to 15 minutes per site, Foresight dispatches two certified inspectors led by a Certified Master Inspector to conduct comprehensive pre-drywall framing evaluations and pre-closing final inspections.'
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
  ['1985 – 2000 Synthetic Stucco (EIFS)', 'Barrier EIFS lacking secondary drainage plane; concealed sheathing & stud rot', 'ASTM E2110 / Infrared Thermal Diagnostics', '$15,000 – $55,000+'],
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
          <strong style={{ color: '#D4AF37' }}>Direct Answer for Metro Atlanta Homebuyers:</strong> Paste any Zillow or Redfin listing link or street address below to check build-era hazards ($1,250 to $14,200+ in typical Georgia Repair Amendment seller-credit findings), EPA Radon Zone 1 counties, and unincorporated DeKalb Low-Flow requirements before due diligence closes. Foresight Home Inspections dispatches Two Certified Inspectors to every property (Residential Homes From $345, Condos From $295, Phase 1 Pre-Drywall From $275, Final New Construction From $400; Specialty Diagnostics Call 678-480-2110 for Quote) with same-day interactive digital reports and $35,000 in combined protection.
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
