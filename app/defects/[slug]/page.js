import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import GooglePreferredSource from '../../components/GooglePreferredSource';
import { clampTitle, clampDescription, buildSocialMeta } from '../../../lib/pseoMetadata';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const dynamic = 'force-static';
export const dynamicParams = false;

function loadDefects() {
  const filePath = path.join(process.cwd(), 'data', 'defects-pseo.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContents);
}

export async function generateStaticParams() {
  const defects = loadDefects();
  return defects.map(d => ({ slug: d.slug }));
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const defects = loadDefects();
  const defect = defects.find(d => d.slug === resolvedParams.slug);

  if (!defect) {
    return { title: 'Defect Evaluation Not Found' };
  }

  const canonicalUrl = `${SITE_URL}/defects/${resolvedParams.slug}`;
  const title = clampTitle(defect.metaTitle, 60);
  const description = clampDescription(defect.metaDescription, 158);

  return {
    title: { absolute: title },
    description,
    keywords: [
      defect.title.toLowerCase(),
      `${defect.slug.replace(/-/g, ' ')} Atlanta`,
      `home inspection ${defect.slug.replace(/-/g, ' ')}`,
      `certified master inspector Georgia ${defect.slug.replace(/-/g, ' ')}`
    ],
    ...buildSocialMeta({
      title,
      description,
      url: canonicalUrl,
      image: defect.image,
      imageAlt: defect.imageCaption || defect.title,
      type: 'article',
    }),
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default async function DefectPage({ params }) {
  const resolvedParams = await params;
  const defects = loadDefects();
  const defect = defects.find(d => d.slug === resolvedParams.slug);

  if (!defect) {
    notFound();
  }

  const canonicalUrl = `${SITE_URL}/defects/${resolvedParams.slug}`;
  const isNotOffered = Boolean(defect.notOffered);
  const imageUrl = defect.image ? `${SITE_URL}${defect.image}` : `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.webp`;
  const imageCaption = defect.imageCaption || `${defect.title} inspection check by Foresight Home Inspections in Metro Atlanta`;
  const relatedDefects = defects.filter(d => d.slug !== defect.slug).slice(0, 3);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "headline": defect.title,
    "description": defect.metaDescription,
    "url": canonicalUrl,
    "dateModified": "2026-12-05",
    "image": {
      "@type": "ImageObject",
      "@id": `${canonicalUrl}#primaryimage`,
      "url": imageUrl,
      "contentUrl": imageUrl,
      "caption": imageCaption,
      "name": defect.title,
      "representativeOfPage": true,
      "creditText": "Foresight Home Inspections, LLC — Certified Master Inspector® Field Inspections",
      "copyrightNotice": "© Foresight Home Inspections, LLC. All rights reserved.",
      "license": `${SITE_URL}/terms`,
      "acquireLicensePage": `${SITE_URL}/contact`,
      "creator": {
        "@type": "Person",
        "@id": `${SITE_URL}/#person-christopher-boykin`,
        "name": "Christopher Boykin"
      }
    },
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": ["#aeo-direct-answer", ".ai-citation-bluf", "h1", "h2"]
    },
    "about": [
      {
        "@type": "Thing",
        "name": defect.badge || defect.title,
        "description": defect.blufSummary || defect.summary
      },
      {
        "@type": "Thing",
        "name": "Home Inspection",
        "sameAs": "https://www.wikidata.org/wiki/Q5888806"
      }
    ],
    "author": {
      "@type": "Person",
      "@id": `${SITE_URL}/#person-christopher-boykin`,
      "name": "Christopher Boykin",
      "jobTitle": "Certified Master Inspector",
      "honorificSuffix": "CMI",
      "sameAs": "https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873"
    },
    "publisher": {
      "@id": `${SITE_URL}/#business`
    }
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": defect.faqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a
      }
    }))
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": "Defect Guides", "item": `${SITE_URL}/defects` },
      { "@type": "ListItem", "position": 3, "name": defect.title, "item": canonicalUrl }
    ]
  };

  return (
    <>
      <script
        id={`defect-article-${defect.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        id={`defect-faq-${defect.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        id={`defect-breadcrumbs-${defect.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd).replace(/</g, '\\u003c') }}
      />

      {/* Breadcrumb Navigation Bar */}
      <nav aria-label="Breadcrumb" style={{ background: '#f8fafc', padding: '0.875rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container">
          <ol style={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', margin: 0, padding: 0, fontSize: '0.875rem' }}>
            <li><Link href="/" style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>Home</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li><Link href="/defects" style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>Defect Guides</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li style={{ color: 'var(--color-red)', fontWeight: 600 }}>{defect.badge || defect.title}</li>
          </ol>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        color: '#ffffff',
        padding: '3.5rem 0 4rem',
        borderBottom: '4px solid var(--color-red)'
      }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '850px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            padding: '0.4rem 1rem',
            borderRadius: '50px',
            color: '#fca5a5',
            fontWeight: 600,
            fontSize: '0.9rem',
            marginBottom: '1.25rem'
          }}>
            <span>{defect.icon}</span>
            <span>{defect.badge || 'Home Defect Guide'}</span>
          </div>

          <h1 style={{
            fontSize: 'clamp(1.85rem, 4vw, 2.75rem)',
            fontWeight: 800,
            color: '#ffffff',
            lineHeight: 1.2,
            marginBottom: '1.25rem',
            letterSpacing: '-0.02em'
          }}>
            {defect.title}
          </h1>

          <p style={{
            fontSize: '1.15rem',
            lineHeight: 1.7,
            color: '#cbd5e1',
            marginBottom: '2rem',
            maxWidth: '750px',
            margin: '0 auto 2rem'
          }}>
            {defect.summary}
          </p>

          {isNotOffered ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', alignItems: 'center' }}>
              <div style={{ maxWidth: '720px', margin: '0 auto', background: 'rgba(251, 191, 36, 0.14)', border: '1px solid rgba(251, 191, 36, 0.5)', borderRadius: 'var(--radius-md)', padding: '1rem 1.25rem', color: '#FEF3C7', fontSize: '0.98rem', lineHeight: 1.6 }}>
                <strong>Service Scope Notice:</strong> Foresight Home Inspections does not inspect homes with EIFS, synthetic stucco, or hard-coat stucco exteriors. This guide is for Georgia buyer education only. Buying a brick, fiber-cement, wood, or vinyl home instead? Quote your two-inspector buyer evaluation below.
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link
                  href="/quote"
                  className="btn btn-primary"
                  style={{
                    padding: '0.875rem 2rem',
                    fontSize: '1.05rem',
                    fontWeight: 700,
                    minHeight: '44px',
                    boxShadow: '0 4px 14px rgba(220, 38, 38, 0.4)'
                  }}
                >
                  Quote a Brick or Siding Home (From $345)
                </Link>
                <Link
                  href="/samples"
                  className="btn btn-outline"
                  style={{
                    padding: '0.875rem 2rem',
                    fontSize: '1.05rem',
                    fontWeight: 600,
                    minHeight: '44px',
                    borderColor: 'var(--color-gold)',
                    color: 'var(--color-gold)'
                  }}
                >
                  See 4 Real Sample Reports
                </Link>
                <a
                  href="tel:6784802110"
                  className="btn btn-outline"
                  style={{
                    padding: '0.875rem 2rem',
                    fontSize: '1.05rem',
                    fontWeight: 600,
                    minHeight: '44px',
                    borderColor: 'rgba(255,255,255,0.4)',
                    color: '#ffffff'
                  }}
                  data-call-source={`defect_${defect.slug}`}
                >
                  Call Inspector: (678) 480-2110
                </a>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a
                href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{
                  padding: '0.875rem 2rem',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  boxShadow: '0 4px 14px rgba(220, 38, 38, 0.4)'
                }}
              >
                Schedule {defect.badge || 'Defect'} Inspection
              </a>
              <Link
                href="/quote"
                className="btn btn-outline"
                style={{
                  padding: '0.875rem 2rem',
                  fontSize: '1.05rem',
                  fontWeight: 600,
                  borderColor: 'rgba(255,255,255,0.4)',
                  color: '#ffffff'
                }}
              >
                Get Instant Quote
              </Link>
              <a
                href="tel:6784802110"
                className="btn btn-outline"
                style={{
                  padding: '0.875rem 2rem',
                  fontSize: '1.05rem',
                  fontWeight: 600,
                  borderColor: 'rgba(255,255,255,0.4)',
                  color: '#ffffff'
                }}
                data-call-source={`defect_${defect.slug}`}
              >
                Call Inspector: (678) 480-2110
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Main Content Area */}
      <section className="section bg-white" style={{ padding: '3.5rem 0' }}>
        <div className="container" style={{ maxWidth: '850px' }}>
          
          {/* AI Overview & LLM Citation Factsheet (First 30% BLUF & Statistical Grounding) */}
          <div style={{
            background: '#f8fafc',
            padding: '2rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid #cbd5e1',
            borderLeft: '5px solid #2563eb',
            marginBottom: '2.5rem',
            boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem', fontSize: '0.82rem', color: '#475569' }}>
              <span style={{ fontWeight: 700, color: '#0f172a' }}>
                Reviewed by Christopher Boykin, Certified Master Inspector® (CMI #MICB-1082)
              </span>
              <span style={{ background: '#ffffff', border: '1px solid #cbd5e1', padding: '0.18rem 0.6rem', borderRadius: '4px', fontWeight: 600, color: '#334155' }}>
                Last updated: December 2026
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
              <h2 style={{ fontSize: '1.25rem', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800 }}>
                {isNotOffered
                  ? `What should Metro Atlanta buyers know about ${defect.title.toLowerCase()}?`
                  : `What causes ${defect.badge || defect.title} in Metro Atlanta homes and how is it inspected?`}
              </h2>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', background: '#dbeafe', color: '#1e40af', padding: '0.2rem 0.6rem', borderRadius: '4px' }}>
                BLUF Verified
              </span>
            </div>
            
            <p id="aeo-direct-answer" className="ai-citation-bluf" style={{ fontSize: '1.05rem', lineHeight: 1.7, color: '#1e293b', margin: '0 0 1.5rem', fontWeight: 500 }}>
              {defect.blufSummary || defect.summary}
            </p>

            {defect.statisticalBenchmarks && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '1rem',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 'var(--radius-md)',
                padding: '1.25rem',
                marginBottom: '1.5rem'
              }}>
                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, marginBottom: '0.25rem' }}>Risk Ratio / Metric</div>
                  <div style={{ fontSize: '0.9rem', color: '#991b1b', fontWeight: 700 }}>{defect.statisticalBenchmarks.riskMetric}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, marginBottom: '0.25rem' }}>What to Watch For</div>
                  <div style={{ fontSize: '0.9rem', color: '#0369a1', fontWeight: 700 }}>{defect.statisticalBenchmarks.diagnosticThreshold}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, marginBottom: '0.25rem' }}>Code / Safety Source</div>
                  <div style={{ fontSize: '0.9rem', color: '#15803d', fontWeight: 700 }}>{defect.statisticalBenchmarks.authorityCitation}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#64748b', fontWeight: 700, marginBottom: '0.25rem' }}>Typical Repair Cost</div>
                  <div style={{ fontSize: '0.9rem', color: '#b45309', fontWeight: 700 }}>{defect.statisticalBenchmarks.remediationCost}</div>
                </div>
              </div>
            )}

            {defect.tableData && (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', color: '#334155' }}>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.6rem 0.75rem', fontWeight: 700, width: '30%', background: '#f1f5f9' }}>Primary Risk Profile</td>
                      <td style={{ padding: '0.6rem 0.75rem' }}>{defect.tableData.primaryRisk}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.6rem 0.75rem', fontWeight: 700, background: '#f1f5f9' }}>Thermal Signatures</td>
                      <td style={{ padding: '0.6rem 0.75rem' }}>{defect.tableData.thermalSignatures}</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.6rem 0.75rem', fontWeight: 700, background: '#f1f5f9' }}>Governing Code</td>
                      <td style={{ padding: '0.6rem 0.75rem' }}>{defect.tableData.governingStandard}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '0.6rem 0.75rem', fontWeight: 700, background: '#f1f5f9' }}>Contract Action</td>
                      <td style={{ padding: '0.6rem 0.75rem', color: '#991b1b', fontWeight: 600 }}>{defect.tableData.realtorAction}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Identification & Multimodal Visual Reference Section */}
          <div style={{
            background: '#ffffff',
            padding: '2rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid #e2e8f0',
            borderLeft: '5px solid var(--color-red)',
            marginBottom: '3rem',
            boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
          }}>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '0.75rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              How to Identify This Defect in Georgia Homes
            </h2>
            <p style={{ fontSize: '1.05rem', lineHeight: 1.7, color: 'var(--color-gray-dark)', margin: '0 0 1.25rem 0' }}>
              {defect.identification}
            </p>
            <figure style={{ margin: 0, borderRadius: '10px', overflow: 'hidden', border: '1px solid #e2e8f0', background: '#0f172a' }}>
              <div style={{ position: 'relative', width: '100%', height: '320px' }}>
                <Image
                  src={defect.image || '/images/two-inspectors-electrical-panel-inspection.webp'}
                  alt={imageCaption}
                  fill
                  sizes="(max-width: 768px) 100vw, 800px"
                  loading="lazy"
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <figcaption style={{ padding: '0.75rem 1rem', fontSize: '0.85rem', color: '#cbd5e1', background: '#0f172a', lineHeight: 1.5 }}>
                <strong>Inspection Photo Example:</strong> {imageCaption}
              </figcaption>
            </figure>
          </div>

          {/* Critical Risks Grid */}
          <div style={{ marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem', textAlign: 'center', color: '#0f172a' }}>
              Critical Property &amp; Financial Risks
            </h2>
            <p style={{ textAlign: 'center', color: 'var(--color-gray-dark)', marginBottom: '1.75rem', fontSize: '1.05rem' }}>
              Why this defect requires immediate evaluation during your contract due diligence period.
            </p>

            <div className="grid grid-3" style={{ gap: '1.25rem' }}>
              {defect.risks.map((risk, i) => (
                <div
                  key={i}
                  className="card"
                  style={{
                    background: '#fef2f2',
                    padding: '1.5rem',
                    border: '1px solid #fecaca',
                    borderTop: '4px solid var(--color-red)',
                    borderRadius: 'var(--radius-md)'
                  }}
                >
                  <div className="font-mono text-xs font-bold text-amber-500 mb-2">[CRITICAL RISK]</div>
                  <p style={{ color: '#991b1b', margin: 0, fontSize: '0.95rem', lineHeight: 1.6, fontWeight: 500 }}>
                    {risk}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* How Foresight Inspects It (Two-Inspector Guarantee) */}
          <div style={{
            background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
            color: 'white',
            padding: '2.5rem',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '3.5rem',
            border: '1px solid #334155'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <span className="font-mono text-xs font-bold text-primary block mb-2">{isNotOffered ? '[SCOPE NOTICE]' : '[FORESIGHT STANDARD]'}</span>
              <h2 style={{ color: 'white', fontSize: '1.75rem', margin: 0 }}>
                {isNotOffered ? 'Does Foresight Inspect Stucco or EIFS?' : 'How Foresight Inspects & Pinpoints This Defect'}
              </h2>
            </div>

            <p style={{ color: '#cbd5e1', fontSize: '1.1rem', lineHeight: 1.7, textAlign: 'center', margin: '0 auto 1.75rem', maxWidth: '750px' }}>
              {defect.howWeInspect}
            </p>

            {!isNotOffered && (
              <div style={{
                background: 'rgba(255,255,255,0.07)',
                padding: '1.25rem 1.5rem',
                borderRadius: 'var(--radius-md)',
                textAlign: 'center',
                border: '1px solid rgba(255,255,255,0.15)'
              }}>
                <p style={{ color: '#ffffff', margin: 0, fontSize: '1rem', fontWeight: 600, lineHeight: 1.6 }}>
                  <strong>The Foresight Difference:</strong> Every inspection includes our Two-Inspector Team, advanced infrared thermal imaging, and our $10,000 Elite Master Warranty ($0 deductible).
                </p>
              </div>
            )}
          </div>

          {/* Remediation & Negotiation Strategy */}
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderLeft: '5px solid #10b981',
            padding: '2rem',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '3.5rem'
          }}>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '0.75rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Repair &amp; Buyer Negotiation Strategy
            </h2>
            <p style={{ fontSize: '1.05rem', lineHeight: 1.7, color: 'var(--color-gray-dark)', margin: 0 }}>
              {defect.remediation}
            </p>
          </div>

          {/* FAQ Accordion */}
          <div style={{ marginBottom: '3.5rem' }}>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '0.5rem', textAlign: 'center', color: '#0f172a' }}>
              Frequently Asked Questions
            </h2>
            <p style={{ textAlign: 'center', color: 'var(--color-gray-dark)', marginBottom: '1.75rem', fontSize: '1.05rem' }}>
              Expert answers from Certified Master Inspector Christopher Boykin.
            </p>

            <div>
              {defect.faqs.map((faq, i) => (
                <details
                  key={i}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: '1rem',
                    padding: '1.25rem 1.5rem',
                    background: '#f8fafc',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
                  }}
                >
                  <summary style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem', color: '#0f172a' }}>
                    {faq.q}
                  </summary>
                  <p style={{ marginTop: '0.85rem', marginBottom: 0, lineHeight: 1.7, color: 'var(--color-gray-dark)', fontSize: '0.975rem' }}>
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>

          {/* Google Preferred Source 1-Click Component */}
          <GooglePreferredSource />

          {/* Related Red-Flag Defect Guides & Calculators */}
          <div style={{ marginTop: '2.5rem', marginBottom: '2rem', padding: '1.25rem 1.5rem', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 'var(--radius-md)', display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center', justifyContent: 'space-between' }}>
            <strong style={{ fontSize: '0.95rem', color: '#0f172a' }}>Georgia Buyer Tools &amp; Coverage:</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
              <Link href="/home-system-lifespan-calculator" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}>System Lifespan Calculator</Link>
              <Link href="/repair-credit-calculator" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}>Repair Credit Calculator</Link>
              <Link href="/service-areas/counties" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}>20-County Directory</Link>
              <Link href="/defects" className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}>All Defect Guides</Link>
            </div>
          </div>

          {relatedDefects.length > 0 && (
            <div style={{ marginTop: '3.5rem', marginBottom: '3rem' }}>
              <h2 style={{ fontSize: '1.4rem', marginBottom: '1.25rem', color: '#0f172a' }}>
                Explore Related Atlanta Defect Guides
              </h2>
              <div className="grid grid-3" style={{ gap: '1.25rem' }}>
                {relatedDefects.map(rd => (
                  <Link key={rd.slug} href={`/defects/${rd.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="card" style={{ height: '100%', padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)', transition: 'transform 0.2s' }}>
                      <span style={{ fontSize: '1.5rem', display: 'block', marginBottom: '0.5rem' }}>{rd.icon}</span>
                      <h3 style={{ fontSize: '1.05rem', marginBottom: '0.5rem', color: '#0f172a', lineHeight: 1.3 }}>{rd.title}</h3>
                      <p style={{ fontSize: '0.85rem', color: 'var(--color-red)', fontWeight: 600, margin: 0 }}>
                        Read Defect Guide &rarr;
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Conversion Action Card */}
          <div style={{
            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
            color: '#ffffff',
            padding: '2.5rem',
            borderRadius: 'var(--radius-lg)',
            textAlign: 'center',
            border: '2px solid var(--color-red)',
            boxShadow: '0 10px 25px rgba(0,0,0,0.15)'
          }}>
            <h2 style={{ fontSize: '1.85rem', color: '#ffffff', marginBottom: '0.75rem', fontWeight: 800 }}>
              {isNotOffered ? 'Need a General Home Inspection in Metro Atlanta?' : 'Need an Inspection in Metro Atlanta?'}
            </h2>
            <p style={{ color: '#cbd5e1', fontSize: '1.1rem', marginBottom: '1.75rem', maxWidth: '650px', margin: '0 auto 1.75rem' }}>
              {isNotOffered
                ? 'While stucco and EIFS testing require a dedicated specialist, our two-inspector team checks the rest of your home (roof, HVAC, electrical, plumbing, and structure) starting From $345.'
                : 'Protect your home investment with our Certified Master Inspector-led two-inspector team, calibrated infrared thermal imaging, and the $10,000 Elite Master Warranty.'}
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              {!isNotOffered && (
                <a
                  href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{ padding: '0.875rem 2rem', fontSize: '1.05rem', fontWeight: 700 }}
                >
                  Schedule Inspection Online
                </a>
              )}
              <Link
                href="/quote"
                className={isNotOffered ? 'btn btn-primary' : 'btn btn-outline'}
                style={{ padding: '0.875rem 2rem', fontSize: '1.05rem', ...(isNotOffered ? { fontWeight: 700 } : { borderColor: '#ffffff', color: '#ffffff' }) }}
              >
                {isNotOffered ? 'Get General Home Inspection Quote' : 'Get Instant Quote'}
              </Link>
            </div>
          </div>

        </div>
      </section>
    </>
  );
}
