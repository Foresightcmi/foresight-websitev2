import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import GooglePreferredSource from '../../components/GooglePreferredSource';
import ThermalSlider from '../../components/ThermalSlider';
import { clampTitle, clampDescription, buildSocialMeta } from '../../../lib/pseoMetadata';
import { buildComparisonSynthesis } from '../../../lib/pseoLocalSynthesis';
import { shouldIndexComparison } from '../../../lib/pseoIndexPolicy';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const dynamic = 'force-static';
export const dynamicParams = false;

function loadComparisons() {
  const filePath = path.join(process.cwd(), 'data', 'comparisons-pseo.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContents);
}

export async function generateStaticParams() {
  const comparisons = loadComparisons();
  return comparisons.map(c => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const comparisons = loadComparisons();
  const item = comparisons.find(c => c.slug === resolvedParams.slug);

  if (!item) {
    return { title: 'Comparison Not Found' };
  }

  const canonicalUrl = `${SITE_URL}/compare/${resolvedParams.slug}`;
  const compSynthesis = buildComparisonSynthesis(item);
  const cui = compSynthesis.uiCopy;
  const fv = compSynthesis.fieldVerificationCard;
  const dg = compSynthesis.decisionGuide;
  const sb = compSynthesis.scenarioBreakdown;
  const bc = compSynthesis.buyerChecklist;
  const dcb = compSynthesis.deepComparisonBrief;
  const title = clampTitle(item.metaTitle, 60);
  const description = clampDescription(item.metaDescription, 158);

  return {
    title: { absolute: title },
    description,
    keywords: [
      item.title.toLowerCase(),
      `home inspection comparison Atlanta`,
      `foresight home inspections difference`,
      `certified home inspector Georgia`
    ],
    ...buildSocialMeta({
      title,
      description,
      url: canonicalUrl,
      image: item.image,
      imageAlt: item.imageAlt || item.title,
      type: 'article',
    }),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: shouldIndexComparison(resolvedParams.slug)
      ? { index: true, follow: true }
      : { index: false, follow: true },
  };
}

export default async function ComparisonPage({ params }) {
  const resolvedParams = await params;
  const comparisons = loadComparisons();
  const item = comparisons.find(c => c.slug === resolvedParams.slug);

  if (!item) {
    notFound();
  }

  const canonicalUrl = `${SITE_URL}/compare/${resolvedParams.slug}`;
  const compSynthesis = buildComparisonSynthesis(item);
  const cui = compSynthesis.uiCopy;
  const fv = compSynthesis.fieldVerificationCard;
  const dg = compSynthesis.decisionGuide;
  const sb = compSynthesis.scenarioBreakdown;
  const bc = compSynthesis.buyerChecklist;
  const dcb = compSynthesis.deepComparisonBrief;
  const isCurrentIndexable = shouldIndexComparison(item.slug);
  const pool = isCurrentIndexable
    ? comparisons.filter(c => shouldIndexComparison(c.slug))
    : comparisons;
  const curIdx = Math.max(0, pool.findIndex(c => c.slug === item.slug));
  const relatedComparisons = [];
  for (let i = 1; i < pool.length && relatedComparisons.length < 4; i++) {
    const nextComp = pool[(curIdx + i) % pool.length];
    if (nextComp && nextComp.slug !== item.slug) {
      relatedComparisons.push(nextComp);
    }
  }

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "headline": item.title,
    "description": item.metaDescription,
    "url": canonicalUrl,
    "dateModified": "2026-12-22",
    "image": item.image ? `${SITE_URL}${item.image}` : `${SITE_URL}/images/two-inspectors-electrical-panel-inspection.jpg`,
    "author": {
      "@type": "Person",
      "@id": `${SITE_URL}/#person-christopher-boykin`,
      "name": "Christopher Boykin",
      "jobTitle": "Certified Master Inspector",
      "honorificSuffix": "CMI"
    },
    "publisher": {
      "@type": "Organization",
      "@id": `${SITE_URL}/#business`,
      "name": "Foresight Home Inspections, LLC",
      "url": SITE_URL
    },
    "speakable": {
      "@type": "SpeakableSpecification",
      "cssSelector": ["#aeo-direct-answer", "h1"]
    }
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": item.faqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.a
      }
    }))
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE_URL },
      { "@type": "ListItem", "position": 2, "name": "Comparisons", "item": `${SITE_URL}/compare` },
      { "@type": "ListItem", "position": 3, "name": item.title, "item": canonicalUrl }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
      />

      <nav aria-label="Breadcrumb" style={{ background: '#f8fafc', padding: '0.75rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container">
          <ol style={{ listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', margin: 0, padding: 0, fontSize: '0.85rem' }}>
            <li><Link href="/" style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>Home</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li><Link href="/compare" style={{ color: 'var(--color-gray-dark)', textDecoration: 'none' }}>Comparisons</Link></li>
            <li style={{ color: 'var(--color-gray-mid)' }}>/</li>
            <li style={{ color: 'var(--color-red)', fontWeight: 600 }}>{item.title}</li>
          </ol>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero" style={{ padding: '4rem 0 4.5rem' }}>
        <div className="container" style={{ position: 'relative', zIndex: 2, textAlign: 'center', maxWidth: '850px' }}>
          <span className="badge" style={{ marginBottom: '1rem', display: 'inline-block' }}>
            {item.icon} {item.badge}
          </span>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', lineHeight: 1.2, color: '#FFFFFF', textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>
            {item.title}
          </h1>
          <h2 style={{ fontSize: '1.35rem', color: 'var(--color-gold)', textShadow: '0 2px 14px rgba(212, 175, 55, 0.35)', marginBottom: '1.5rem', fontWeight: 600 }}>
            {item.headline}
          </h2>
          <p style={{ fontSize: '1.15rem', lineHeight: 1.7, color: '#F1F5F9', textShadow: '0 1px 4px rgba(0,0,0,0.6)', marginBottom: '2rem' }}>
            {item.summary}
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a
              href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}
            >
              Experience the Foresight Advantage
            </a>
            <Link href="/quote" className="btn btn-outline" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderColor: 'var(--color-white)', color: 'var(--color-white)' }}>
              See Pricing & Packages
            </Link>
          </div>
        </div>
      </section>

      {/* Answer Factory 40-Word Direct Answer Box (AEO / GEO Passage Extraction) */}
      <section style={{ background: '#f8fafc', padding: '1.75rem 0', borderBottom: '1px solid #e2e8f0' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div style={{ background: '#ffffff', border: '1px solid #cbd5e1', borderLeft: '5px solid var(--color-red)', borderRadius: '8px', padding: '1.35rem 1.5rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem', fontSize: '0.82rem', color: '#475569' }}>
              <span style={{ fontWeight: 700, color: '#0f172a' }}>
                Reviewed by Christopher Boykin, Certified Master Inspector® (CMI #MICB-1082)
              </span>
              <span style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '0.18rem 0.6rem', borderRadius: '4px', fontWeight: 600, color: '#334155' }}>
                Last updated: December 2026
              </span>
            </div>
            <h2 style={{ fontSize: '1.15rem', color: '#0f172a', margin: '0 0 0.5rem 0' }}>
              {item.questionHeading || `Why choose Foresight Home Inspections for ${item.title.split('|')[0].trim()}?`}
            </h2>
            <p id="aeo-direct-answer" style={{ fontSize: '1rem', lineHeight: 1.6, color: '#1e293b', margin: 0, fontWeight: 500 }}>
              {compSynthesis.aioCitableBlock}
            </p>
            <p style={{ fontSize: '0.82rem', lineHeight: 1.5, color: '#475569', margin: '0.75rem 0 0 0', paddingTop: '0.6rem', borderTop: '1px solid #e2e8f0' }}>
              {cui.disclosure}
            </p>
          </div>
        </div>
      </section>

      {/* Featured Visual Inspection In Action Showcase */}
      {item.image && (
        <section className="section bg-light" style={{ padding: '4rem 0 3rem', borderBottom: '1px solid var(--color-gray-mid)' }}>
          <div className="container" style={{ maxWidth: '950px' }}>
            <div className="grid grid-2" style={{ gap: '3rem', alignItems: 'center' }}>
              <div style={{ position: 'relative', overflow: 'hidden', borderRadius: '12px', boxShadow: '0 12px 30px rgba(0,0,0,0.12)', border: '1px solid #E2E8F0' }}>
                <Image
                  src={item.image}
                  alt={item.imageAlt || item.title}
                  width={700}
                  height={850}
                  style={{ width: '100%', height: 'auto', display: 'block', objectFit: 'cover' }}
                  priority
                />
              </div>
              <div>
                <span className="badge" style={{ background: 'rgba(211,47,47,0.1)', color: 'var(--color-red)', marginBottom: '0.75rem', fontSize: '0.85rem' }}>
                  {fv.badge}
                </span>
                <h2 style={{ fontSize: '1.85rem', fontWeight: 800, marginBottom: '1rem', lineHeight: 1.25 }}>
                  {fv.heading}
                </h2>
                <p style={{ color: 'var(--color-gray-dark)', fontSize: '1.025rem', lineHeight: 1.65, marginBottom: '1.25rem' }}>
                  {fv.body}
                </p>
                <div style={{ padding: '1rem 1.25rem', background: '#FFFFFF', borderRadius: '8px', borderLeft: '4px solid var(--color-gold)', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <strong style={{ color: '#0F172A', display: 'block', marginBottom: '0.25rem' }}>
                    ✓ {fv.calloutTitle}
                  </strong>
                  <p style={{ margin: 0, fontSize: '0.92rem', color: '#475569', lineHeight: 1.5 }}>
                    {fv.calloutBody}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Interactive infrared thermal Split-Screen Diagnostic Viewer */}
      {item.slug === 'thermal-imaging-vs-standard-visual-inspection' && (
        <section className="section" style={{ background: '#0B1120', padding: '4rem 0 3.5rem', borderBottom: '1px solid #1E293B' }}>
          <div className="container" style={{ maxWidth: '960px' }}>
            <ThermalSlider />
          </div>
        </section>
      )}

      {/* 11-Month Warranty Certification Showcase */}
      {item.slug === '11-month-warranty-vs-builder-walkthrough' && (
        <section className="section" style={{ background: '#0F172A', padding: '3.5rem 0', borderBottom: '1px solid rgba(212,175,55,0.3)', color: '#FFFFFF' }}>
          <div className="container" style={{ maxWidth: '850px', display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
            <Image
              src="/images/11-month-warranty-logo.webp"
              alt="InterNACHI Certified 11th Month Warranty Inspector"
              width={140}
              height={140}
              sizes="140px"
              style={{ height: '120px', width: 'auto', objectFit: 'contain' }}
            />
            <div style={{ flex: 1, minWidth: '260px' }}>
              <span className="badge" style={{ background: 'rgba(212,175,55,0.2)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', fontSize: '0.8rem', padding: '0.25rem 0.75rem', marginBottom: '0.5rem', display: 'inline-block' }}>
                National Credential Verification
              </span>
              <h3 style={{ color: '#FFFFFF', fontSize: '1.4rem', fontWeight: 800, margin: '0 0 0.5rem 0' }}>
                InterNACHI® Certified 11th Month Warranty Inspector
              </h3>
              <p style={{ color: '#CBD5E1', fontSize: '1rem', lineHeight: 1.6, margin: 0 }}>
                We&apos;re certified by InterNACHI® specifically for 11th-month builder warranty inspections. We look closely at a full year of foundation movement, attic truss uplift, and weather-related shifting, then hand you a clear punch list for your builder&apos;s warranty portal.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Comparison Table */}
      <section className="section bg-white">
        <div className="container" style={{ maxWidth: '900px' }}>
          <div className="section-title text-center" style={{ marginBottom: '2.5rem' }}>
            <h2>{cui.matrixHeading}</h2>
            <p style={{ color: 'var(--color-gray-dark)', fontSize: '1.1rem' }}>
              {cui.matrixSub}
            </p>
          </div>

          <div style={{ overflowX: 'auto', marginBottom: '3.5rem' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
              <thead>
                <tr style={{ background: 'var(--color-dark)', color: 'white' }}>
                  <th style={{ padding: '1.25rem', fontSize: '1.05rem' }}>{cui.col1}</th>
                  <th style={{ padding: '1.25rem', fontSize: '1.05rem', background: 'var(--color-red)', color: 'white' }}>{cui.col2}</th>
                  <th style={{ padding: '1.25rem', fontSize: '1.05rem' }}>{cui.col3}</th>
                </tr>
              </thead>
              <tbody>
                {item.comparisonTable.map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--color-gray-mid)', background: i % 2 === 0 ? 'var(--color-gray-light)' : 'white' }}>
                    <td style={{ padding: '1.1rem', fontWeight: 600, color: 'var(--color-dark)' }}>{row.feature}</td>
                    <td style={{ padding: '1.1rem', color: 'var(--color-red-dark)', fontWeight: 700, background: 'rgba(211,47,47,0.05)' }}>
                      ✓ {row.foresight}
                    </td>
                    <td style={{ padding: '1.1rem', color: 'var(--color-gray-dark)' }}>{row.competitors}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Objective Decision Guide, Scenarios & Verification Checklist */}
          <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderLeft: '4px solid #0f172a', borderRadius: '10px', padding: '1.6rem 1.75rem', marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.4rem', color: '#0f172a', margin: '0 0 0.75rem' }}>{dg.heading}</h2>
            {dg.paragraphs.map((p, idx) => (
              <p key={idx} style={{ fontSize: '0.96rem', lineHeight: 1.65, color: '#334155', margin: '0 0 0.8rem' }}>{p}</p>
            ))}
            <h3 style={{ fontSize: '1.18rem', color: '#0f172a', margin: '1rem 0 0.55rem' }}>{sb.heading}</h3>
            <ul style={{ margin: '0 0 0.85rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.35rem', fontSize: '0.92rem', lineHeight: 1.55, color: '#334155' }}>
              {sb.points.map((pt, idx) => <li key={idx}>{pt}</li>)}
            </ul>
            <p style={{ fontSize: '0.93rem', lineHeight: 1.6, color: '#334155', margin: '0 0 1rem' }}>{sb.summary}</p>
            <h3 style={{ fontSize: '1.15rem', color: '#0f172a', margin: '0 0 0.5rem' }}>{bc.heading}</h3>
            <ul style={{ margin: '0 0 1rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.35rem', fontSize: '0.91rem', lineHeight: 1.55, color: '#334155' }}>
              {bc.items.map((pt, idx) => <li key={idx}>{pt}</li>)}
            </ul>
            <h3 style={{ fontSize: '1.12rem', color: '#0f172a', margin: '0 0 0.45rem' }}>{dcb.heading}</h3>
            <ul style={{ margin: '0 0 0.75rem', paddingLeft: '1.2rem', display: 'grid', gap: '0.3rem', fontSize: '0.89rem', lineHeight: 1.5, color: '#475569' }}>
              {dcb.rowTakeaways.map((line, idx) => <li key={idx}>{line}</li>)}
            </ul>
            <ul style={{ margin: 0, paddingLeft: '1.2rem', display: 'grid', gap: '0.3rem', fontSize: '0.88rem', lineHeight: 1.5, color: '#475569' }}>
              {dcb.peerCompLines.map((line, idx) => <li key={idx}>{line}</li>)}
            </ul>
          </div>

          {/* Key Benefits */}
          <div className="section-title text-center" style={{ marginBottom: '2rem' }}>
            <h2>{cui.benefitsHeading}</h2>
          </div>
          <div className="grid grid-3" style={{ gap: '1.5rem', marginBottom: '3.5rem' }}>
            {item.benefits.map((benefit, i) => {
              const [title, desc] = benefit.split(': ');
              return (
                <div key={i} className="card card-premium" style={{ background: 'var(--color-gray-light)', padding: '1.75rem', borderTop: '4px solid var(--color-dark)' }}>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem', color: 'var(--color-dark)' }}>{title}</h3>
                  <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '0.95rem', lineHeight: 1.6 }}>{desc}</p>
                </div>
              );
            })}
          </div>

          {/* FAQs */}
          <div className="section-title text-center" style={{ marginBottom: '2rem' }}>
            <h2>{cui.faqHeading}</h2>
          </div>
          <div style={{ marginBottom: '3.5rem' }}>
            {item.faqs.map((faq, i) => (
              <details
                key={i}
                style={{
                  border: '1px solid var(--color-gray-mid)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1rem',
                  padding: '1.25rem 1.5rem',
                  background: 'var(--color-gray-light)',
                }}
              >
                <summary style={{ fontWeight: 700, cursor: 'pointer', fontSize: '1.05rem', color: 'var(--color-dark)' }}>
                  {faq.q}
                </summary>
                <p style={{ marginTop: '0.85rem', marginBottom: 0, lineHeight: 1.7, color: 'var(--color-gray-dark)', fontSize: '0.975rem' }}>
                  {faq.a}
                </p>
              </details>
            ))}
          </div>

          {/* Related Comparisons Mesh */}
          {relatedComparisons.length > 0 && (
            <div style={{ marginTop: '3rem', marginBottom: '2.5rem', padding: '2rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1.25rem' }}>
                <h2 style={{ fontSize: '1.35rem', margin: 0, color: 'var(--color-dark)' }}>
                  {cui.relatedHeading}
                </h2>
                <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap', fontSize: '0.88rem' }}>
                  <Link href="/compare" style={{ color: 'var(--color-red)', fontWeight: 700, textDecoration: 'none' }}>All Comparisons &rarr;</Link>
                  <Link href="/defects" style={{ color: '#0f172a', fontWeight: 600, textDecoration: 'underline' }}>Defect Guides</Link>
                  <Link href="/home-system-lifespan-calculator" style={{ color: '#0f172a', fontWeight: 600, textDecoration: 'underline' }}>System Lifespan Calculator</Link>
                </div>
              </div>
              <div className="grid grid-2" style={{ gap: '1rem' }}>
                {relatedComparisons.map((rc) => (
                  <Link
                    key={rc.slug}
                    href={`/compare/${rc.slug}`}
                    style={{
                      display: 'block',
                      padding: '1rem 1.25rem',
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: 'var(--radius-md)',
                      textDecoration: 'none',
                      color: 'var(--color-dark)'
                    }}
                  >
                    <strong style={{ display: 'block', fontSize: '0.98rem', marginBottom: '0.3rem', color: 'var(--color-dark)' }}>
                      {rc.title}
                    </strong>
                    <span style={{ fontSize: '0.85rem', color: 'var(--color-red)', fontWeight: 700 }}>
                      Compare Side-by-Side &rarr;
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Google Preferred Source 1-Click Trust Signal */}
          <div style={{ marginTop: '2.5rem', marginBottom: '2rem' }}>
            <GooglePreferredSource />
          </div>

          {/* Call to Action */}
          <div className="card card-premium" style={{ textAlign: 'center', background: 'var(--color-dark)', color: 'white', padding: '2.5rem', borderRadius: 'var(--radius-lg)' }}>
            <h2 style={{ color: 'white', fontSize: '1.85rem', marginBottom: '0.75rem' }}>
              {cui.ctaHeading}
            </h2>
            <p style={{ color: 'var(--color-gray-mid)', fontSize: '1.1rem', marginBottom: '1.5rem', maxWidth: '650px', margin: '0 auto 1.5rem' }}>
              {cui.ctaBody}
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ padding: '1rem 2.5rem' }}>
                Schedule Now
              </a>
              <a href="tel:6784802110" className="btn btn-outline" style={{ borderColor: 'white', color: 'white', padding: '1rem 2.5rem' }}>
                Call 678-480-2110
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
