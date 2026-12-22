import QuoteClient from './QuoteClient';

export const metadata = {
  title: {
    absolute: 'Atlanta Home Inspection Cost & Quote Calculator | From $345',
  },
  description: 'See your exact Atlanta home inspection cost in 30 seconds. Flat rates from $345 ($295 condos), with 2 certified inspectors, thermal imaging, and aerial scans.',
  keywords: ['home inspection cost calculator', 'home inspection cost calculator Atlanta', 'home inspection price quote Georgia', 'Atlanta home inspector cost', 'instant home inspection quote'],
  alternates: { canonical: 'https://www.fhinspectionsatl.com/quote' },
  openGraph: {
    title: 'Atlanta Home Inspection Cost & Quote Calculator | From $345',
    description: 'See your exact home inspection cost in 30 seconds. Two certified inspectors on every home from $345.',
    url: 'https://www.fhinspectionsatl.com/quote',
    type: 'website',
    images: [{ url: 'https://www.fhinspectionsatl.com/opengraph-image', width: 1200, height: 630, alt: 'Atlanta Home Inspection Quote Calculator' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Atlanta Home Inspection Cost & Quote Calculator | From $345',
    description: 'See your exact Atlanta home inspection cost in 30 seconds. Flat rates from $345 ($295 condos), with 2 certified inspectors, thermal imaging, and aerial scans.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
};

const webAppSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://www.fhinspectionsatl.com/quote#webpage",
      "url": "https://www.fhinspectionsatl.com/quote",
      "name": "Atlanta Home Inspection Cost & Quote Calculator | From $345",
      "description": "Official Metro Atlanta home inspection square-footage fee schedule and instant pricing calculator.",
      "dateModified": "2026-12-22",
      "isPartOf": { "@id": "https://www.fhinspectionsatl.com/#website" },
      "about": { "@id": "https://www.fhinspectionsatl.com/#business" }
    },
    {
      "@type": "WebApplication",
      "name": "Foresight Home Inspection Fee & Repair Credit Calculator",
      "url": "https://www.fhinspectionsatl.com/quote",
      "image": "https://www.fhinspectionsatl.com/images/Logopng.png",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "All",
      "description": "Interactive fee estimator and buyer repair credit calculator for Metro Atlanta home inspections.",
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD",
        "priceSpecification": {
          "@type": "UnitPriceSpecification",
          "price": "0.00",
          "priceCurrency": "USD"
        },
        "priceValidUntil": "2027-12-31",
        "validThrough": "2027-12-31",
        "validFrom": "2026-01-01"
      },
      "author": { "@id": "https://www.fhinspectionsatl.com/#business" }
    },
    {
      "@type": "Service",
      "name": "Metro Atlanta Residential Home Inspection",
      "provider": { "@id": "https://www.fhinspectionsatl.com/#business" },
      "offers": {
        "@type": "Offer",
        "price": "345.00",
        "priceCurrency": "USD",
        "priceSpecification": {
          "@type": "UnitPriceSpecification",
          "price": "345.00",
          "priceCurrency": "USD",
          "unitText": "starting"
        },
        "priceValidUntil": "2027-12-31",
        "validThrough": "2027-12-31",
        "validFrom": "2026-01-01"
      }
    }
  ]
};

const SF_FEE_TIERS = [
  ['<= 1,000 sq ft', '$345', 'Condo <= 1,000 sq ft', '$295'],
  ['1,001 – 1,500 sq ft', '$385', 'Condo 1,001 – 1,500 sq ft', '$335'],
  ['1,501 – 2,000 sq ft', '$425', 'Condo 1,501 – 2,000 sq ft', '$375'],
  ['2,001 – 2,500 sq ft', '$465', 'Condo > 2,000 sq ft', '+$45 / 500 sq ft'],
  ['2,501 – 3,000 sq ft', '$505', 'Townhomes (individual roofs/attics)', 'Same as Single-Family'],
  ['3,001 – 3,500 sq ft', '$550', 'Final New Construction', 'Same as Single-Family, From $345'],
  ['3,501 – 4,000 sq ft', '$595', 'Phase 1 Pre-Drywall (<= 2,500 sq ft)', '$275'],
  ['4,001 – 4,500 sq ft', '$650', 'Phase 1 Pre-Drywall (2,501 – 4,000 sq ft)', '$325'],
  ['4,501 – 5,000 sq ft', '$725', 'Phase 1 Pre-Drywall (4,001 – 5,500 sq ft)', '$375'],
  ['5,001 – 5,500 sq ft', '$810', 'Phase 1 Pre-Drywall (> 5,500 sq ft)', 'Custom from $425'],
  ['5,501 – 6,000 sq ft', '$895', 'Repair Re-Inspection', '$150'],
  ['6,001+ sq ft (Estates)', 'Custom (Est. from $895 + $0.20/sq ft)', 'STR Compliance', 'Call for Quote'],
];

export default function QuotePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema).replace(/</g, '\\u003c') }}
      />
      <QuoteClient />
      <section style={{ background: '#0B1120', borderTop: '1px solid rgba(212, 175, 55, 0.25)', borderBottom: '1px solid rgba(212, 175, 55, 0.18)', padding: '1.5rem 1.5rem' }}>
        <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
          <p id="aeo-direct-answer" style={{ margin: 0, fontSize: '0.95rem', lineHeight: 1.55, color: '#E2E8F0' }}>
            Buying in Metro Atlanta shouldn&apos;t come with surprise inspection fees. Foresight Home Inspections, LLC (fhinspectionsatl.com, independent of Full House Inspections) prices single-family homes, townhomes, and final new construction From $345 (up to $895 at 6,000 sq ft; estates 6,001+ sq ft start at $895 + $0.20/sq ft custom quote), condos From $295, and Phase 1 Pre-Drywall From $275 across 87 cities. You get two certified inspectors led by Christopher Boykin, CMI (#MICB-1082), with calibrated infrared thermal scans and $35,000 combined protection. Call (678) 480-2110 for partner or distance-dependent add-on quotes.
          </p>
        </div>
      </section>
      <details className="quote-details-accordion">
        <summary>View Full Square-Footage Fee Schedule &amp; Add-On Table</summary>
      <section style={{ background: '#0F172A', color: '#F8FAFC', padding: '3rem 1.5rem 3.5rem' }}>
        <div style={{ maxWidth: '1080px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#FFFFFF', margin: '0 0 0.35rem' }}>
                Official Metro Atlanta Square-Footage Fee Schedule
              </h2>
              <p style={{ margin: 0, color: '#CBD5E1', fontSize: '0.94rem' }}>
                Every primary inspection sends two certified inspectors led by CMI Christopher Boykin (#MICB-1082). Calibrated infrared thermal scans, 4K aerial roof photos, and $35,000 combined protection are included at no extra cost.
              </p>
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#D4AF37' }}>Last updated: December 2026</span>
          </div>
          <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid #334155', background: '#1E293B', marginBottom: '1.5rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem', minWidth: '640px' }}>
              <thead>
                <tr style={{ background: '#0B1120', color: '#D4AF37', borderBottom: '1px solid #334155' }}>
                  <th style={{ padding: '0.8rem 1rem' }}>Single-Family, Townhome &amp; Final New Construction</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Base Fee</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Condo / Pre-Drywall / Other Tiers</th>
                  <th style={{ padding: '0.8rem 1rem' }}>Base Fee</th>
                </tr>
              </thead>
              <tbody>
                {SF_FEE_TIERS.map(([sfSize, sfPrice, ncSize, ncPrice]) => (
                  <tr key={sfSize} style={{ borderBottom: '1px solid #334155' }}>
                    <td style={{ padding: '0.68rem 1rem', color: '#F8FAFC', fontWeight: 600 }}>{sfSize}</td>
                    <td style={{ padding: '0.68rem 1rem', color: '#4ADE80', fontWeight: 700 }}>{sfPrice}</td>
                    <td style={{ padding: '0.68rem 1rem', color: '#E2E8F0' }}>{ncSize}</td>
                    <td style={{ padding: '0.68rem 1rem', color: '#FDE047', fontWeight: 700 }}>{ncPrice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', fontSize: '0.88rem', color: '#CBD5E1' }}>
            <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: '10px', padding: '1rem 1.25rem' }}>
              <strong style={{ color: '#FFFFFF', display: 'block', marginBottom: '0.3rem' }}>Complexity Adjustments &amp; Re-Inspections</strong>
              Unfinished crawlspace: +$75. Unfinished/partial basement: +$75. Vintage home (50+ years old): +$75. Repair Re-Inspection: $150. Verified GA Realtor courtesy discount: -$25 (active GREC License # required).
            </div>
            <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: '10px', padding: '1rem 1.25rem' }}>
              <strong style={{ color: '#D4AF37', display: 'block', marginBottom: '0.3rem' }}>In-House Fixed Add-Ons (Bundled / Standalone)</strong>
              Mold &amp; IAQ Lab Testing (1 outdoor + 2 indoor; +$75/extra): $295 / $395. DeKalb Low-Flow Plumbing Certificate: $75 / $125. Itemized Contractor Repair Cost Estimate: $85 / $125.
            </div>
            <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: '10px', padding: '1rem 1.25rem' }}>
              <strong style={{ color: '#4ADE80', display: 'block', marginBottom: '0.3rem' }}>Partner &amp; Distance-Dependent Add-Ons</strong>
              48-Hr Radon: From $175 (call to confirm distance; contracted out on outer rings). Sewer Scope: Call for Quote (depends on cleanout access / plumbing removal). Termite/WDO, Pool &amp; Spa, STR Compliance, Detached Buildings (from $150), and Commercial PCA: Call (678) 480-2110.
            </div>
          </div>
        </div>
      </section>
      </details>
    </>
  );
}
