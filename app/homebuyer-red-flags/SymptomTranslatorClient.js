'use client';

import { useState } from 'react';
import Link from 'next/link';

const SYMPTOMS = [
  'All Symptoms',
  'Musty crawlspace or basement odor',
  'Stair-step brick cracks or sloping floors',
  'Fresh ceiling paint patch or roof age',
  '1970s-1990s electrical panel or grey plumbing pipes',
  'Brand-new builder house — county passed code',
  'Short 3-7 day Georgia due diligence window',
];

const AWARENESS_STAGES = [
  'All Stages',
  '1. New Build / Hidden Risk Check',
  '2. I Noticed a Red Flag',
  '3. Comparing Georgia Inspectors',
  '4. Negotiating Seller Credits',
];

const SYMPTOM_CARDS = [
  {
    id: 'crawlspace-odor',
    symptom: 'Musty crawlspace or basement odor',
    badge: 'Moisture & Subfloor Decay',
    stages: [
      '2. I Noticed a Red Flag',
      '3. Comparing Georgia Inspectors',
      '4. Negotiating Seller Credits',
    ],
    buildingScience:
      'In Georgia’s humid red-clay soil, vented crawlspaces and unsealed basements trap ground vapor and runoff. Once wood moisture (WME) passes 19%, decay fungus eats into floor joists. The stack effect (warm air rising) also pulls up to 50% of crawlspace air straight into bedrooms.',
    twoInspectorProtocol:
      'Inspector 01 crawls the full subfloor with digital moisture meters to check piers, vapor barriers, and fungal growth. Inspector 02 runs calibrated infrared thermal scans across interior floors and vents. Need lab spore testing? Call (678) 480-2110 for a Mold & Air Quality quote.',
    leverageRange: '$3,500 – $12,000+',
    leverageDetail:
      'Metro Atlanta contractors typically charge $3,500–$12,000+ for encapsulation, dehumidifiers, French drains, or joist sistering. Catching that before closing starts with a From $345 single-family inspection (+$75 unfinished crawlspace or basement).',
    defectLinks: [
      { label: 'Crawlspace Fungus & Joist Rot Guide', href: '/defects/crawlspace-fungus-joist-rot-inspection' },
      { label: 'Crawlspace Moisture Blog Study', href: '/blog/crawlspace-moisture-silent-threat-georgia-foundations' },
    ],
    serviceLinks: [
      { label: 'Buyer Home Inspection (From $345)', href: '/services/buyer-inspection' },
      { label: 'Mold & Air Quality (Call for Quote)', href: '/services/mold-testing' },
    ],
  },
  {
    id: 'brick-cracks-sloping',
    symptom: 'Stair-step brick cracks or sloping floors',
    badge: 'Foundation & Envelope Movement',
    stages: [
      '2. I Noticed a Red Flag',
      '3. Comparing Georgia Inspectors',
      '4. Negotiating Seller Credits',
    ],
    buildingScience:
      'Georgia Piedmont clay swells when downspouts dump water near the foundation and shrinks during dry summers. That cycle causes uneven footing movement and stair-step mortar cracks. Missing kick-out flashings also let rain rot load-bearing rim joists behind siding.',
    twoInspectorProtocol:
      'Inspector 01 checks yard grading, retaining walls, footing settlement patterns, and siding clearances. At the same time, Inspector 02 checks interior floor slopes, sticky doors and windows, and exterior walls with a calibrated infrared thermal camera.',
    leverageRange: '$4,200 – $14,200+',
    leverageDetail:
      'Helical piers, rim-joist sistering, or siding and flashing repairs often support $4,200–$14,200+ in Georgia Repair Amendment credits. That documentation starts with a From $345 home inspection (From $295 condos).',
    defectLinks: [
      { label: 'Crawlspace Moisture & Joist Rot Guide', href: '/defects/crawlspace-fungus-joist-rot-inspection' },
      { label: 'Georgia Red Clay Foundation Study', href: '/blog/atlanta-red-clay-soil-foundation-settlement' },
    ],
    serviceLinks: [
      { label: 'Buyer Home Inspection (From $345)', href: '/services/buyer-inspection' },
      { label: 'Pre-Listing Inspection (From $345)', href: '/services/pre-listing-inspection' },
    ],
  },
  {
    id: 'ceiling-patch-roof',
    symptom: 'Fresh ceiling paint patch or roof age',
    badge: 'Active Water Intrusion & HVAC',
    stages: [
      '2. I Noticed a Red Flag',
      '3. Comparing Georgia Inspectors',
      '4. Negotiating Seller Credits',
    ],
    buildingScience:
      'Over 80% of roof leaks start at cracked rubber plumbing boots, chimney flashings, and roof valleys rather than missing shingles. Ceiling spots also show up beneath overflowing attic HVAC drain pans or aging gas furnaces.',
    twoInspectorProtocol:
      'Inspector 01 walks safe roof slopes, captures 4K aerial views over steep pitches and chimneys, and checks attic wood beneath stains. Inspector 02 scans ceilings with a calibrated infrared thermal camera and checks HVAC temperature splits (delta-T).',
    leverageRange: '$1,250 – $9,800+',
    leverageDetail:
      'Flashing repairs, decking fixes, HVAC coil work, or roof replacement regularly back up $1,250–$9,800+ in Georgia Repair Amendment requests. Thermal and 4K aerial scans come free on every From $345 inspection.',
    defectLinks: [
      { label: 'Roof Flashing & Chimney Leak Guide', href: '/defects/unsealed-roof-flashing-water-leak-inspection' },
      { label: 'HVAC Heat Exchanger Safety Guide', href: '/defects/heat-exchanger-hvac-inspection' },
    ],
    serviceLinks: [
      { label: 'Buyer Home Inspection (From $345)', href: '/services/buyer-inspection' },
      { label: '11-Month Warranty (From $345)', href: '/services/11-month-warranty-inspection' },
    ],
  },
  {
    id: 'old-panel-grey-pipes',
    symptom: '1970s-1990s electrical panel or grey plumbing pipes',
    badge: 'Insurance & Fire / Flood Risk',
    stages: [
      '2. I Noticed a Red Flag',
      '3. Comparing Georgia Inspectors',
      '4. Negotiating Seller Credits',
    ],
    buildingScience:
      'Federal Pacific Stab-Lok and Zinsco breakers fail to trip 25%–60% of the time during overloads (IEEE/NJIT). Homes built from 1965–1973 can have aluminum wiring with higher outlet fire risk (CPSC #516). Grey 1978–1995 polybutylene (Quest PB2110) pipes also break down from treated water and can block Georgia home insurance.',
    twoInspectorProtocol:
      'Inspector 02 opens panel covers to check the panel brand, wire type, double-tapped breakers, and thermal hot spots while logging any grey PB2110 pipes. Inspector 01 checks water pressure, crawlspace supply runs, and grounding rods. Pair with a Sewer Scope camera check (Call (678) 480-2110 for Quote).',
    leverageRange: '$1,800 – $12,000+',
    leverageDetail:
      'A 200-Amp panel swap ($1,800–$3,800), AlumiConn pigtailing, or full PEX repipe ($4,500–$12,000+) backs up clear closing credits. Single-family inspections start From $345 (+$75 for 50+ yr vintage homes; -$25 strictly for Verified Licensed Georgia Realtors).',
    defectLinks: [
      { label: 'FPE & Zinsco Panel Hazard Guide', href: '/defects/federal-pacific-zinsco-panel-inspection' },
      { label: 'Polybutylene (Quest) Pipe Guide', href: '/defects/polybutylene-pipe-plumbing-defect-inspection' },
      { label: 'Aluminum Branch Wiring Guide', href: '/defects/aluminum-wiring-inspection' },
    ],
    serviceLinks: [
      { label: 'Sewer Scope Camera (Call for Quote)', href: '/services/sewer-scope-inspection' },
      { label: 'Buyer Home Inspection (From $345)', href: '/services/buyer-inspection' },
    ],
  },
  {
    id: 'new-build-code-myth',
    symptom: 'Brand-new builder house — county passed code',
    badge: 'New Construction Oversight',
    stages: [
      '1. New Build / Hidden Risk Check',
      '3. Comparing Georgia Inspectors',
    ],
    buildingScience:
      'County code inspectors only have a few minutes per stop to check bare-minimum life-safety code. They don\'t check builder quality, over-notched floor joists before drywall, missing hurricane ties, unsealed roof flashings, or crushed underground sewer lines.',
    twoInspectorProtocol:
      'Christopher Boykin is an InterNACHI Certified New Construction Inspector and 11th Month Warranty Inspector. Our two-inspector team covers Phase 1 Pre-Drywall (From $275), Final New Construction (From $400), and Month-11 Builder Warranty (From $345), with free thermal and 4K aerial roof scans.',
    leverageRange: '$1,500 – $8,500+',
    leverageDetail:
      'Catching framing mistakes before drywall (From $275) or documenting HVAC, roof, and grading issues before closing (From $400) can save $1,500–$8,500+ out of pocket. We also offer $200 Repair Re-Inspections to verify builder fixes.',
    defectLinks: [
      { label: 'Why New Construction Needs Inspections', href: '/blog/why-new-construction-needs-inspections' },
      { label: 'Pre-Drywall Framing Checklist', href: '/blog/pre-drywall-framing-inspection-georgia-new-construction' },
    ],
    serviceLinks: [
      { label: 'Pre-Drywall Inspection (From $275)', href: '/services/pre-drywall-inspection' },
      { label: 'Final New Construction (From $400)', href: '/services/new-construction-inspection' },
      { label: '11-Month Warranty (From $345)', href: '/services/11-month-warranty-inspection' },
    ],
  },
  {
    id: 'short-due-diligence',
    symptom: 'Short 3-7 day Georgia due diligence window',
    badge: 'Speed + Master-Level Clarity',
    stages: [
      '1. New Build / Hidden Risk Check',
      '3. Comparing Georgia Inspectors',
      '4. Negotiating Seller Credits',
    ],
    buildingScience:
      'Georgia doesn\'t license home inspectors. Waiting 48–72 hours for one tired inspector to finish a generic PDF leaves almost no time to get repair quotes or file a Georgia Repair Amendment before your earnest money locks in.',
    twoInspectorProtocol:
      'We send two certified inspectors together under CMI Christopher Boykin’s protocol for 2x diagnostic depth and active SUPRA eKEY access. You get free thermal and 4K aerial scans, a same-day interactive digital report with our Digital Repair Request Builder, and $35,000 combined protection ($10,000 Elite Master Warranty with $0 deductible + $25,000 InterNACHI Honor Guarantee).',
    leverageRange: '$1,250 – $14,200+',
    leverageDetail:
      'Same-day reports keep your due-diligence clock intact for $1,250–$14,200+ in seller closing credits (Single-Family From $345; Condos/Townhomes From $295 [<=1,000 sq ft = $295, >1,000 sq ft = $325]). For Radon, Termite/WDO, Sewer Scope, Pool & Spa, or Repair Cost Estimates, Call (678) 480-2110 for Quote.',
    defectLinks: [
      { label: 'Georgia Repair Negotiation Guide', href: '/blog/how-to-negotiate-home-inspection-repairs-georgia-gar-contract' },
      { label: '3-Day Due Diligence Dual-Team Study', href: '/blog/atlanta-housing-market-due-diligence-contract-trends' },
    ],
    serviceLinks: [
      { label: 'Buyer Home Inspection (From $345)', href: '/services/buyer-inspection' },
      { label: 'Radon Testing (Call for Quote)', href: '/services/radon-testing' },
      { label: 'Termite & WDO (Call for Quote)', href: '/services/termite-inspection' },
    ],
  },
];

export default function SymptomTranslatorClient() {
  const [selectedSymptom, setSelectedSymptom] = useState('All Symptoms');
  const [selectedStage, setSelectedStage] = useState('All Stages');

  const filteredCards = SYMPTOM_CARDS.filter((card) => {
    const matchesSymptom =
      selectedSymptom === 'All Symptoms' || card.symptom === selectedSymptom;
    const matchesStage =
      selectedStage === 'All Stages' || card.stages.includes(selectedStage);
    return matchesSymptom && matchesStage;
  });

  const resetFilters = () => {
    setSelectedSymptom('All Symptoms');
    setSelectedStage('All Stages');
  };

  return (
    <div>
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #CBD5E1',
          borderRadius: 'var(--radius-lg)',
          padding: '2rem',
          boxShadow: 'var(--shadow-md)',
          marginBottom: '2.5rem',
        }}
      >
        <div style={{ marginBottom: '1.5rem' }}>
          <div
            style={{
              fontSize: '0.82rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--color-red)',
              marginBottom: '0.75rem',
            }}
          >
            Step 1: What You See, Smell, or Worry About at 3:00 AM
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            {SYMPTOMS.map((symptom) => {
              const isActive = selectedSymptom === symptom;
              return (
                <button
                  key={symptom}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedSymptom(symptom)}
                  style={{
                    padding: '0.6rem 1rem',
                    borderRadius: '9999px',
                    border: isActive ? '2px solid var(--color-red)' : '1px solid #CBD5E1',
                    background: isActive ? 'var(--color-red)' : '#F8FAFC',
                    color: isActive ? '#FFFFFF' : '#0F172A',
                    fontWeight: isActive ? 700 : 600,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {symptom}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ paddingTop: '1.25rem', borderTop: '1px solid #E2E8F0' }}>
          <div
            style={{
              fontSize: '0.82rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: '#92400E',
              marginBottom: '0.75rem',
            }}
          >
            Step 2: Filter by Your Current Homebuying Stage
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            {AWARENESS_STAGES.map((stage) => {
              const isActive = selectedStage === stage;
              return (
                <button
                  key={stage}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedStage(stage)}
                  style={{
                    padding: '0.6rem 1rem',
                    borderRadius: '9999px',
                    border: isActive ? '2px solid #0F172A' : '1px solid #CBD5E1',
                    background: isActive ? '#0F172A' : '#FFFBEB',
                    color: isActive ? '#FDE047' : '#0F172A',
                    fontWeight: isActive ? 700 : 600,
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {stage}
                </button>
              );
            })}
          </div>
        </div>

        <div
          style={{
            marginTop: '1.25rem',
            paddingTop: '1rem',
            borderTop: '1px solid #E2E8F0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <span style={{ fontSize: '0.92rem', fontWeight: 700, color: '#334155' }}>
            Showing {filteredCards.length} of {SYMPTOM_CARDS.length} Diagnostic Translations
          </span>
          {(selectedSymptom !== 'All Symptoms' || selectedStage !== 'All Stages') && (
            <button
              type="button"
              onClick={resetFilters}
              style={{
                background: 'transparent',
                border: '1px solid var(--color-red)',
                color: 'var(--color-red)',
                padding: '0.45rem 0.9rem',
                borderRadius: '6px',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Reset All Filters
            </button>
          )}
        </div>
      </div>

      {filteredCards.length === 0 ? (
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: 'var(--radius-lg)',
            padding: '2.5rem',
            textAlign: 'center',
          }}
        >
          <h3 style={{ color: '#0F172A', marginBottom: '0.75rem' }}>
            No single symptom combines both selected filters
          </h3>
          <p style={{ color: '#475569', marginBottom: '1.25rem' }}>
            Try selecting &ldquo;All Stages&rdquo; for your chosen symptom, or reset both filters to compare all 6 Metro Atlanta red flags.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setSelectedStage('All Stages')} className="btn btn-gold">
              Show Selected Symptom Across All Stages
            </button>
            <button type="button" onClick={resetFilters} className="btn btn-outline">
              Show All 6 Red Flags
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          {filteredCards.map((item) => (
            <article
              key={item.id}
              data-symptom-card={item.id}
              style={{
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderTop: '5px solid var(--color-red)',
                borderRadius: 'var(--radius-lg)',
                padding: '2rem',
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '1.25rem',
                  paddingBottom: '1rem',
                  borderBottom: '1px solid #E2E8F0',
                }}
              >
                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      background: 'var(--color-red-light)',
                      color: 'var(--color-red-dark)',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '9999px',
                      marginBottom: '0.5rem',
                    }}
                  >
                    {item.badge}
                  </span>
                  <h3 style={{ fontSize: '1.45rem', color: '#0F172A', margin: 0, fontWeight: 800 }}>
                    {item.symptom}
                  </h3>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {item.stages.map((st) => (
                    <span
                      key={st}
                      style={{
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        background: '#F1F5F9',
                        color: '#334155',
                        border: '1px solid #CBD5E1',
                        padding: '0.2rem 0.6rem',
                        borderRadius: '6px',
                      }}
                    >
                      {st}
                    </span>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: '1.25rem',
                  marginBottom: '1.5rem',
                }}
              >
                <div
                  style={{
                    background: '#F8FAFC',
                    border: '1px solid #E2E8F0',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.25rem',
                  }}
                >
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0369A1', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                    (A) Technical Building Science Meaning
                  </div>
                  <p style={{ fontSize: '0.94rem', color: '#334155', lineHeight: 1.6, margin: 0 }}>
                    {item.buildingScience}
                  </p>
                </div>

                <div
                  style={{
                    background: '#0F172A',
                    color: '#FFFFFF',
                    border: '1px solid #334155',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.25rem',
                  }}
                >
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--color-gold)', textTransform: 'uppercase', marginBottom: '0.45rem' }}>
                    (B) Foresight Two-Inspector CMI Diagnosis
                  </div>
                  <p style={{ fontSize: '0.94rem', color: '#E2E8F0', lineHeight: 1.6, margin: 0 }}>
                    {item.twoInspectorProtocol}
                  </p>
                </div>

                <div
                  style={{
                    background: '#FFFBEB',
                    border: '1px solid #FDE68A',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.25rem',
                  }}
                >
                  <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#92400E', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                    (C) Metro Atlanta Repair Credit Range
                  </div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--color-red)', marginBottom: '0.4rem' }}>
                    {item.leverageRange}
                  </div>
                  <p style={{ fontSize: '0.92rem', color: '#334155', lineHeight: 1.55, margin: 0 }}>
                    {item.leverageDetail}
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid #E2E8F0',
                }}
              >
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569' }}>
                    Verified Guides &amp; Services:
                  </span>
                  {item.defectLinks.map((lnk) => (
                    <Link
                      key={lnk.href}
                      href={lnk.href}
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        color: 'var(--color-red)',
                        background: 'var(--color-red-light)',
                        padding: '0.35rem 0.7rem',
                        borderRadius: '6px',
                      }}
                    >
                      {lnk.label} &rarr;
                    </Link>
                  ))}
                  {item.serviceLinks.map((svc) => (
                    <Link
                      key={svc.href}
                      href={svc.href}
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        color: '#0F172A',
                        background: '#F1F5F9',
                        border: '1px solid #CBD5E1',
                        padding: '0.35rem 0.7rem',
                        borderRadius: '6px',
                      }}
                    >
                      {svc.label} &rarr;
                    </Link>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <Link href="/repair-credit-calculator" className="btn btn-gold" style={{ padding: '0.6rem 1.1rem', fontSize: '0.88rem' }}>
                    Repair Credit Calculator &rarr;
                  </Link>
                  <Link href="/quote" className="btn btn-outline" style={{ padding: '0.6rem 1.1rem', fontSize: '0.88rem' }}>
                    Get Instant Quote
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
