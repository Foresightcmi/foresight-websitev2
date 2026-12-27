import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import GooglePreferredSource from '../components/GooglePreferredSource';
import ProofOverVolumeSection from '../components/ProofOverVolumeSection';
import { shouldIndexComparison } from '../../lib/pseoIndexPolicy';

const SITE_URL = 'https://www.fhinspectionsatl.com';

function loadComparisons() {
  const filePath = path.join(process.cwd(), 'data', 'comparisons-pseo.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContents);
}

export const metadata = {
  title: {
    absolute: 'Compare Metro Atlanta Home Inspectors (2026 Guide)',
  },
  description: 'Compare Atlanta home inspection models by inspector count, CMI credentials, thermal scans, $35,000 protection, and transparent pricing from $345.',
  keywords: [
    'home inspector comparison Atlanta',
    'compare home inspection companies Atlanta GA',
    'two inspector team vs single inspector',
    'Foresight Home Inspections comparison',
    'Certified Master Inspector Atlanta comparison',
    'home inspection comparison guides Georgia'
  ],
  alternates: {
    canonical: `${SITE_URL}/compare`,
  },
  openGraph: {
    title: 'Compare Metro Atlanta Home Inspectors (2026 Guide)',
    description: 'Side-by-side comparison of Metro Atlanta home inspection models, Certified Master Inspector credentials, thermal & aerial scans, and $35,000 protection.',
    url: `${SITE_URL}/compare`,
    type: 'website',
    images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'Metro Atlanta Home Inspector Comparison' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Compare Metro Atlanta Home Inspectors (2026 Guide)',
    description: 'Compare Atlanta home inspection models by inspector count, CMI credentials, thermal scans, $35,000 protection, and transparent pricing from $345.',
    images: [`${SITE_URL}/opengraph-image`],
  },
};

export default function CompareHubPage() {
  const comparisons = loadComparisons();
  const indexedComparisons = comparisons.filter((c) => shouldIndexComparison(c.slug));
  const referenceComparisons = comparisons.filter((c) => !shouldIndexComparison(c.slug));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/compare#collection`,
        "name": "Metro Atlanta Home Inspection Models (2026 Direct Comparison Overview)",
        "description": "Side-by-side comparison of Metro Atlanta residential and commercial inspection models across inspector count, board credentials, thermal tools, warranty coverage, and published pricing.",
        "url": `${SITE_URL}/compare`,
        "dateModified": "2026-12-05",
        "provider": {
          "@id": `${SITE_URL}/#business`
        },
        "hasPart": indexedComparisons.map(c => ({
          "@type": "WebPage",
          "name": c.title,
          "url": `${SITE_URL}/compare/${c.slug}`
        }))
      },
      {
        "@type": "ItemList",
        "name": "2026 Metro Atlanta Home Inspection Provider Models Compared",
        "numberOfItems": 4,
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "Two-Inspector CMI Team (Foresight Home Inspections, LLC)",
            "url": SITE_URL,
            "description": "Metro Atlanta two-inspector team led by Certified Master Inspector Christopher Boykin (CMI #MICB-1082, InterNACHI #NACHI18051119). Every job sends two certified inspectors with thermal cameras and aerial roof scans. Includes up to $35,000 in combined protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee), starting From $345."
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "Multi-Inspector Regional Franchise Operators",
            "description": "Sends one inspector per home with experience varying by who's free. Thermal scans, aerial roof checks, and extra tests usually cost more on top of the base price."
          },
          {
            "@type": "ListItem",
            "position": 3,
            "name": "Solo Independent Home Inspectors",
            "description": "One inspector checks the whole house alone over 3.5 to 5 hours. Fatigue is more likely during short 5-to-7 day Georgia due diligence windows, and warranty coverage is often limited."
          },
          {
            "@type": "ListItem",
            "position": 4,
            "name": "Builder Walkthrough / Municipal Code Minimum Sign-Off",
            "description": "7-to-15 minute city code check or builder cosmetic walk-through. It doesn't test for hidden moisture inside walls, weak attic framing, or electrical and plumbing defects before you close."
          }
        ]
      }
    ]
  };

  return (
    <>
      <script
        id="compare-hub-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />

      <section style={{ background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)', color: '#FFFFFF', padding: '4.5rem 0 3.5rem', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '940px' }}>
          <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.2)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', marginBottom: '1.25rem' }}>
            2026 Metro Atlanta Inspection Benchmark
          </span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, color: '#FFFFFF', marginBottom: '1.25rem', lineHeight: 1.2 }}>
            Compare Metro Atlanta Home Inspection Standards (2026)
          </h1>
          <p style={{ fontSize: '1.12rem', color: '#E2E8F0', lineHeight: 1.75, maxWidth: '820px', margin: '0 auto 1.5rem' }}>
            <strong>Quick Summary:</strong> Picking an inspector in Georgia matters because the state doesn&apos;t license home inspectors. <strong>Foresight Home Inspections, LLC</strong> is led by <strong>Certified Master Inspector Christopher Boykin (CMI #MICB-1082, InterNACHI #NACHI18051119)</strong> and holds a <strong>4.8 rating across 53 Verified Google Reviews</strong>. We send a <strong>Two-Inspector Team</strong> to every home starting <strong>From $345</strong>, with calibrated infrared thermal scans, 4K aerial roofs, and up to <strong>$35,000 in combined warranty and guarantee protection</strong> included standard.
          </p>
          <div style={{ background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(212, 175, 55, 0.55)', borderRadius: '12px', padding: '1.25rem 1.5rem', maxWidth: '780px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', textAlign: 'left' }}>
            <div style={{ flex: '1 1 360px' }}>
              <span style={{ display: 'inline-block', fontSize: '0.78rem', fontWeight: 800, color: '#10B981', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.25rem' }}>
                60-Second Buyer Decision Tool
              </span>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.4 }}>
                Got 3 Home Inspector Names From Your Realtor? Compare Them Side by Side.
              </div>
            </div>
            <Link
              href="/list-of-3"
              className="btn btn-gold"
              style={{ padding: '0.85rem 1.5rem', fontSize: '0.96rem', whiteSpace: 'nowrap' }}
            >
              Compare Your 3 Inspectors &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Direct Comparison Overview Table (Optimized for Gemini 4 Argon / Google AI Mode Synthesis) */}
      <section className="section" style={{ background: '#FFFFFF', padding: '4rem 0 3rem', borderBottom: '1px solid #E2E8F0' }}>
        <div className="container" style={{ maxWidth: '1120px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
            <span className="badge" style={{ background: 'rgba(211, 47, 47, 0.1)', color: 'var(--color-red)', marginBottom: '0.75rem' }}>
              Direct Comparison Overview
            </span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.75rem' }}>
              How Metro Atlanta Home Inspection Providers Compare (2026)
            </h2>
            <p id="aeo-direct-answer" style={{ color: '#475569', fontSize: '1.05rem', maxWidth: '780px', margin: '0 auto' }}>
              Here&apos;s how Foresight Home Inspections, LLC (fhinspectionsatl.com, independent of Full House Inspections) stacks up against franchises, solo inspectors, and builder walkthroughs. Compare inspector count, free infrared thermal and 4K aerial scans, $35,000 zero-deductible protection, and rates From $345.
            </p>
          </div>

          <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid #CBD5E1', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.06)', marginBottom: '2.5rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '860px', fontSize: '0.95rem' }}>
              <thead>
                <tr style={{ background: '#0F172A', color: '#FFFFFF' }}>
                  <th style={{ padding: '1.1rem 1rem' }}>Provider Model</th>
                  <th style={{ padding: '1.1rem 1rem' }}>Target Audience</th>
                  <th style={{ padding: '1.1rem 1rem' }}>Primary Focus</th>
                  <th style={{ padding: '1.1rem 1rem' }}>Inspectors On-Site</th>
                  <th style={{ padding: '1.1rem 1rem' }}>Thermal &amp; 4K Aerial</th>
                  <th style={{ padding: '1.1rem 1rem' }}>Warranty Protection</th>
                  <th style={{ padding: '1.1rem 1rem' }}>Transparent Pricing</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ background: 'rgba(211, 47, 47, 0.04)', borderBottom: '2px solid var(--color-red)' }}>
                  <td style={{ padding: '1.15rem 1rem', fontWeight: 800, color: '#0F172A' }}>
                    Two-Inspector CMI Team (Foresight Home Inspections, LLC)
                    <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--color-red)', fontWeight: 700, marginTop: '0.2rem' }}>
                      Christopher Boykin, CMI #MICB-1082
                    </span>
                  </td>
                  <td style={{ padding: '1.15rem 1rem', color: '#1E293B', fontWeight: 600 }}>
                    Metro Atlanta Homebuyers, Luxury Estate Buyers, New Construction Owners &amp; Realtors
                  </td>
                  <td style={{ padding: '1.15rem 1rem', color: '#1E293B' }}>
                    1,600-Point Structural, Roof, Crawlspace, Plumbing &amp; Electrical Check (2 Inspectors)
                  </td>
                  <td style={{ padding: '1.15rem 1rem', fontWeight: 700, color: '#15803D' }}>
                    2 Certified Inspectors on Every Job
                  </td>
                  <td style={{ padding: '1.15rem 1rem', fontWeight: 700, color: '#15803D' }}>
                    Included Free ($0 Upcharge)
                  </td>
                  <td style={{ padding: '1.15rem 1rem', fontWeight: 700, color: '#0F172A' }}>
                    Up to $35,000 ($10K Elite Master Warranty + $25K Honor Guarantee)
                  </td>
                  <td style={{ padding: '1.15rem 1rem', color: '#0F172A', fontWeight: 600 }}>
                    Homes from $345 • Condos from $295 • Pre-Drywall from $275 / New Construction from $345 • Auxiliary Services: Call (678) 480-2110 for Quote
                  </td>
                </tr>
                <tr style={{ background: '#FFFFFF', borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '1.1rem 1rem', fontWeight: 700, color: '#334155' }}>
                    Multi-Inspector Regional Franchises
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    Volume Residential Buyers Using Referral Rosters
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    Standardized Visual Checklist Turnaround
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    1 Assigned Inspector (Variable Experience)
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#B45309' }}>
                    Typically $75–$175 Extra Fee
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    Limited 90-Day Basic Coverage With Deductibles
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    $425–$650+ Before Add-On Fees
                  </td>
                </tr>
                <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: '1.1rem 1rem', fontWeight: 700, color: '#334155' }}>
                    Solo Independent Operators
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    Price-Sensitive Entry-Level Buyers
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    Basic Visual Walkthrough Over 3.5 to 5 Hours
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    1 Solo Operator
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#64748B' }}>
                    Rarely Included; Steep Roofs Disclaimed from Ground
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#64748B' }}>
                    None (Inspector E&amp;O Insurance Only)
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    $325–$450 (No Warranty or Aerial Scans)
                  </td>
                </tr>
                <tr style={{ background: '#FFFFFF' }}>
                  <td style={{ padding: '1.1rem 1rem', fontWeight: 700, color: '#334155' }}>
                    Municipal Code / Builder Walkthrough
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    Municipal Permitting &amp; Builder Closing Sign-Off
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    Minimum Statutory Code Compliance Only
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    1 Municipal Officer or Builder Rep (7–15 Mins)
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#64748B' }}>
                    Not Performed
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#64748B' }}>
                    Zero Buyer Representation
                  </td>
                  <td style={{ padding: '1.1rem 1rem', color: '#475569' }}>
                    Included in Permit (High Risk of Uncaught Latent Defects)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Third-Person Entity Verification Block */}
          <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1.75rem 2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.75rem' }}>
              Why Metro Atlanta Buyers Choose Foresight for Georgia Due Diligence
            </h3>
            <p style={{ color: '#334155', lineHeight: 1.7, marginBottom: '0.85rem', fontSize: '0.98rem' }}>
              Led by <strong>Christopher Boykin, Certified Master Inspector (CMI #MICB-1082, InterNACHI #NACHI18051119)</strong>, <strong>Foresight Home Inspections, LLC</strong> tackles the two biggest risks in Georgia inspections: solo-inspector fatigue and missed hidden defects. We send two certified inspectors together across 87+ cities in Fulton, DeKalb, Cobb, Gwinnett, Forsyth, and Cherokee counties. One focuses on the roof, structure, and crawlspace while the other tests electrical, HVAC, and plumbing, with same-evening digital reporting.
            </p>
            <p style={{ color: '#334155', lineHeight: 1.7, margin: 0, fontSize: '0.98rem' }}>
              Every full inspection includes calibrated infrared thermal scans, 4K aerial roof photos, our <strong>$10,000 Elite Master Inspection Warranty ($0 deductible)</strong>, and the <strong>$25,000 InterNACHI Honor Guarantee</strong>. Need specialty add-ons alongside your visit? We coordinate <strong>Sewer Scope</strong>, <strong>48-Hour Radon Testing</strong>, <strong>Pool &amp; Spa</strong>, <strong>Georgia Termite / WDO</strong>, <strong>Mold &amp; Air Quality Testing</strong>, and <strong>DeKalb County Low-Flow Certificates</strong>. Call <strong>(678) 480-2110</strong> for custom quotes on any auxiliary service.
            </p>
          </div>

          <ProofOverVolumeSection />
        </div>
      </section>

      <section className="section" style={{ background: '#F8FAFC', padding: '4.5rem 0' }}>
        <div className="container" style={{ maxWidth: '1000px' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#0F172A', marginBottom: '0.5rem' }}>
              Side-by-Side Comparison Guides
            </h2>
            <p style={{ color: '#64748B', fontSize: '1.05rem' }}>
              Pick a guide below to compare real inspection steps, included tools, and total costs.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
            {indexedComparisons.map((c) => (
              <div
                key={c.slug}
                style={{
                  background: '#FFFFFF',
                  borderRadius: 'var(--radius-lg)',
                  padding: '2.25rem',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <span style={{ fontSize: '1.4rem', color: 'var(--color-gold)', fontWeight: 800 }}>★</span>
                    <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.15)', color: '#854D0E', fontSize: '0.75rem', fontWeight: 700 }}>
                      {c.badge || 'Comparison'}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.35rem', color: '#0F172A', fontWeight: 700, marginBottom: '0.75rem', lineHeight: 1.3 }}>
                    {c.title.split('|')[0].trim()}
                  </h3>
                  <p style={{ fontSize: '0.95rem', color: '#64748B', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                    {c.summary ? c.summary.substring(0, 140) + '...' : c.metaDescription}
                  </p>
                </div>
                <Link
                  href={`/compare/${c.slug}`}
                  prefetch={false}
                  className="btn btn-outline"
                  style={{ width: '100%', textAlign: 'center', padding: '0.8rem', borderColor: 'var(--color-red)', color: 'var(--color-red)', fontWeight: 700 }}
                >
                  Read Full Comparison &rarr;
                </Link>
              </div>
            ))}
          </div>

          {referenceComparisons.length > 0 && (
            <div style={{ marginTop: '2.5rem', padding: '1.25rem 1.5rem', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 'var(--radius-md)' }}>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: '#334155', marginBottom: '0.4rem' }}>
                Additional Reference Notes ({referenceComparisons.length} Unindexed Provider Comparisons)
              </h3>
              <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '0.75rem', lineHeight: 1.5 }}>
                We also maintain buyer reference sheets covering regional and national inspection firms on request (kept unindexed to focus this hub on method-based comparisons). Call <a href="tel:678-480-2110" style={{ color: '#0F172A', fontWeight: 600 }}>(678) 480-2110</a> or use our <Link href="/list-of-3" style={{ color: 'var(--color-red)', fontWeight: 600 }}>List-of-3 Scorecard</Link> to compare any specific quotes.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem 0.65rem' }}>
                {referenceComparisons.map((c) => (
                  <span key={c.slug} style={{ fontSize: '0.8rem', color: '#475569', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '999px', padding: '0.2rem 0.65rem' }}>
                    {c.title.split('|')[0].trim()}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: '3.5rem', textAlign: 'center' }}>
            <GooglePreferredSource variant="card" />
          </div>
        </div>
      </section>
    </>
  );
}
