import fs from 'fs';
import path from 'path';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import AuthorBio from '../../components/AuthorBio';
import TableOfContents from '../../components/TableOfContents';
import GooglePreferredSource from '../../components/GooglePreferredSource';
import BlogRiskScannerWidget from '../../components/BlogRiskScannerWidget';

export const dynamic = 'force-static';
export const dynamicParams = false;

function loadPosts() {
  const filePath = path.join(process.cwd(), 'data', 'posts.json');
  const fileContents = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(fileContents);
}

export async function generateStaticParams() {
  const posts = loadPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const posts = loadPosts();
  const post = posts.find(p => p.slug === resolvedParams.slug);

  if (!post) {
    return { title: 'Post Not Found' };
  }

  const resolvedTitle = post.metaTitle ? post.metaTitle : post.title;

  return {
    title: post.metaTitle ? { absolute: post.metaTitle } : post.title,
    description: post.description,
    keywords: post.keywords,
    openGraph: {
      title: resolvedTitle,
      description: post.description,
      url: `https://www.fhinspectionsatl.com/blog/${post.slug}`,
      type: 'article',
      publishedTime: post.date,
      authors: [post.author],
    },
    twitter: {
      card: 'summary_large_image',
      title: resolvedTitle,
      description: post.description,
    },
    alternates: {
      canonical: `https://www.fhinspectionsatl.com/blog/${post.slug}`,
    },
  };
}

export default async function BlogPost({ params }) {
  const resolvedParams = await params;
  const posts = loadPosts();
  const post = posts.find(p => p.slug === resolvedParams.slug);

  if (!post) {
    notFound();
  }

  const wordCount = (post.content || '').replace(/<[^>]*>/g, '').split(/\s+/).length;
  const summaryText = post.excerpt || post.description || `${post.title} — Plain-spoken inspection guide from Certified Master Inspector Christopher Boykin.`;

  const schemaGraph = [
    {
      "@type": ["BlogPosting", "Article"],
      "headline": post.title,
      "description": summaryText,
      "datePublished": post.date,
      "dateModified": post.dateModified || post.date,
      "wordCount": wordCount,
      "articleSection": post.category || "Home Inspection",
      "inLanguage": "en-US",
      "author": {
        "@type": "Person",
        "@id": "https://www.fhinspectionsatl.com/#person-christopher-boykin",
        "name": "Christopher Boykin",
        "honorificSuffix": "CMI",
        "jobTitle": "Certified Master Inspector",
        "sameAs": [
          "https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873",
          "https://certifiedmasterinspector.org/verify/christopher-boykin-5981"
        ]
      },
      "publisher": {
        "@id": "https://www.fhinspectionsatl.com/#business"
      },
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": `https://www.fhinspectionsatl.com/blog/${post.slug}`,
        "isPartOf": {
          "@type": "WebSite",
          "@id": "https://www.fhinspectionsatl.com/#website"
        }
      },
      "image": {
        "@type": "ImageObject",
        "url": `https://www.fhinspectionsatl.com/blog/${post.slug}/opengraph-image`,
        "width": 1200,
        "height": 630
      },
      "speakable": {
        "@type": "SpeakableSpecification",
        "cssSelector": ["#aeo-direct-answer", ".article-title", ".article-excerpt"]
      },
      "keywords": post.keywords?.join(', ')
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://www.fhinspectionsatl.com"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Blog",
          "item": "https://www.fhinspectionsatl.com/blog"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": post.title,
          "item": `https://www.fhinspectionsatl.com/blog/${post.slug}`
        }
      ]
    }
  ];

  // Normalize FAQ list from either post.faq ([{question, answer}]) or post.faqs ([{q, a}])
  const rawFaqs = Array.isArray(post.faq) && post.faq.length > 0
    ? post.faq
    : (Array.isArray(post.faqs) && post.faqs.length > 0 ? post.faqs : []);
  const faqList = rawFaqs
    .map((item) => ({
      question: item?.question || item?.q || '',
      answer: item?.answer || item?.a || '',
    }))
    .filter((item) => item.question && item.answer);

  // Add FAQPage schema if the post has FAQ data
  if (faqList.length > 0) {
    schemaGraph.push({
      "@type": "FAQPage",
      "mainEntity": faqList.map(item => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }))
    });
  }

  // Add Schema.org Dataset markup if the post contains empirical study data
  if (post.dataset) {
    schemaGraph.push({
      "@type": "Dataset",
      "name": post.dataset.name || post.title,
      "description": post.dataset.description || post.description,
      "url": `https://www.fhinspectionsatl.com/blog/${post.slug}`,
      "keywords": post.keywords,
      "creator": {
        "@type": "Person",
        "name": "Christopher Boykin",
        "jobTitle": "Certified Master Inspector",
        "sameAs": [
          "https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873",
          "https://certifiedmasterinspector.org/verify/christopher-boykin-5981"
        ]
      },
      "publisher": {
        "@id": "https://www.fhinspectionsatl.com/#business"
      },
      "temporalCoverage": post.dataset.temporalCoverage || "2026",
      "spatialCoverage": {
        "@type": "Place",
        "geo": {
          "@type": "GeoShape",
          "addressCountry": "US",
          "addressRegion": "GA"
        }
      },
      "variableMeasured": post.dataset.variables || [
        "HVAC Thermal Delta-T Split Variance (°F)",
        "Crawlspace Wood Moisture Equivalent (% WME)",
        "Continuous Electronic Radon Concentration (pCi/L)",
        "Underground Lateral Sewer Line Root Intrusion Frequency (%)",
        "11-Month Builder Warranty Punch List Defect Rate (%)"
      ]
    });
  }

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@graph": schemaGraph
  };

  // Deterministic Circular Related Posts Engine (ensures all 44 posts receive >=4 contextual inbound links)
  const postIdx = Math.max(0, posts.findIndex(p => p.slug === post.slug));
  const sameCategoryPool = posts.filter(p => p.category === post.category);
  const sameCatIdx = Math.max(0, sameCategoryPool.findIndex(p => p.slug === post.slug));
  const relatedPosts = [];
  const usedSlugs = new Set([post.slug]);
  for (let i = 1; i < sameCategoryPool.length && relatedPosts.length < 3; i++) {
    const cand = sameCategoryPool[(sameCatIdx + i) % sameCategoryPool.length];
    if (cand && !usedSlugs.has(cand.slug)) {
      usedSlugs.add(cand.slug);
      relatedPosts.push(cand);
    }
  }
  for (let i = 1; i < posts.length && relatedPosts.length < 4; i++) {
    const cand = posts[(postIdx + i * 7) % posts.length];
    if (cand && !usedSlugs.has(cand.slug)) {
      usedSlugs.add(cand.slug);
      relatedPosts.push(cand);
    }
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      {/* Article Header */}
      <section className="section bg-dark text-white" style={{ padding: '5rem 0 3rem' }}>
        <div className="container" style={{ maxWidth: '850px' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <Link href="/blog" style={{ color: 'var(--color-gold)', fontWeight: 600, fontSize: '0.95rem' }}>
              ← Back to Blog
            </Link>
          </div>
          <span className="badge" style={{ marginBottom: '1rem', background: 'rgba(212,175,55,0.15)', color: 'var(--color-gold)', border: '1px solid rgba(212,175,55,0.45)' }}>{post.category}</span>
          <h1 className="article-title" style={{ color: '#FFFFFF', fontSize: '2.5rem', lineHeight: 1.2, marginBottom: '1.5rem', textShadow: '0 2px 14px rgba(0,0,0,0.6)' }}>
            {post.title}
          </h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#E2E8F0', fontSize: '0.95rem' }}>
            <span>By {post.author} (CMI®)</span>
            <span>•</span>
            <time dateTime={post.date}>
              {new Date(post.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </time>
          </div>
        </div>
      </section>

      {/* Article Body */}
      <section className="section" style={{ paddingTop: '3rem' }}>
        <div className="container" style={{ maxWidth: '850px' }}>

          {/* Reading Time + Share */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--color-gray-light)' }}>
            <span style={{ color: 'var(--color-gray)', fontSize: '0.9rem' }}>
              {Math.ceil(wordCount / 230)} min read • Verified by Certified Master Inspector®
            </span>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <span style={{ color: 'var(--color-gray)', fontSize: '0.85rem' }}>Share:</span>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=https://www.fhinspectionsatl.com/blog/${post.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on Facebook"
                style={{ color: 'var(--color-gray-dark)', fontSize: '1.1rem' }}
              >
                Share
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=https://www.fhinspectionsatl.com/blog/${post.slug}&text=${encodeURIComponent(post.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on X"
                style={{ color: 'var(--color-gray-dark)', fontSize: '1.1rem' }}
              >
                Tweet
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=https://www.fhinspectionsatl.com/blog/${post.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Share on LinkedIn"
                style={{ color: 'var(--color-gray-dark)', fontSize: '1.1rem' }}
              >
                Post
              </a>
            </div>
          </div>

          {/* Article excerpt for search engines & AI speakable grounding */}
          <p id="aeo-direct-answer" className="article-excerpt" style={{ fontSize: '1.15rem', color: 'var(--color-gray-dark)', fontStyle: 'italic', marginBottom: '1rem', lineHeight: 1.7, borderLeft: '4px solid var(--color-red)', paddingLeft: '1.25rem', background: '#f8fafc', padding: '1rem 1.25rem', borderRadius: 'var(--radius-sm)' }}>
            {summaryText}
          </p>
          <p style={{ marginBottom: '2rem', fontSize: '0.98rem', fontWeight: 700 }}>
            <Link href="/quote" style={{ color: 'var(--color-red)', textDecoration: 'underline' }}>
              Get an Instant Metro Atlanta Inspection Quote &rarr;
            </Link>
          </p>
          
          {post.tldr && post.tldr.length > 0 && (
            <div className="ai-summary-box" style={{ background: '#f1f5f9', padding: '1.5rem', borderRadius: 'var(--radius-md)', borderLeft: '4px solid #3b82f6', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.15rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#0f172a' }}>
                What to Know First
              </h2>
              <ul style={{ listStyle: 'disc', paddingLeft: '1.5rem', margin: 0, color: '#334155', fontSize: '1rem', lineHeight: 1.6 }}>
                {post.tldr.map((bullet, i) => (
                  <li key={i} style={{ marginBottom: '0.4rem' }}>{bullet}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Table of Contents for Jump Links (SEO) */}
          <TableOfContents />

          {(!post.tldr || post.tldr.length === 0) && !/<h2\b/i.test(post.content || '') && (
            <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem', color: 'var(--color-dark)' }}>
              Key Inspection Findings &amp; Next Steps
            </h2>
          )}

          <article
            className="blog-content"
            style={{
              fontSize: '1.1rem',
              lineHeight: 1.8,
              color: 'var(--color-gray-dark)',
            }}
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Visible FAQ Section matching FAQPage JSON-LD 1:1 */}
          {faqList.length > 0 && (
            <section style={{ marginTop: '2.5rem', padding: '1.75rem', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)' }}>
              <h2 style={{ fontSize: '1.45rem', color: '#0f172a', marginBottom: '1rem' }}>
                Frequently Asked Questions
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {faqList.map((item, idx) => (
                  <details key={idx} open={idx === 0} style={{ border: '1px solid #e2e8f0', borderRadius: 'var(--radius-sm)', padding: '1rem 1.25rem', background: '#f8fafc' }}>
                    <summary style={{ fontWeight: 700, cursor: 'pointer', color: '#0f172a', fontSize: '1.02rem' }}>
                      {item.question}
                    </summary>
                    <p style={{ marginTop: '0.65rem', marginBottom: 0, color: '#334155', fontSize: '0.98rem', lineHeight: 1.65 }}>
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Internal Linking: Service Callout */}
          <div style={{ marginTop: '2.5rem', padding: '1.5rem', background: 'var(--color-gray-light)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--color-red)' }}>
            <p style={{ margin: 0, color: 'var(--color-gray-dark)', fontSize: '1.05rem', lineHeight: 1.7 }}>
              Buying or selling in Metro Atlanta? We send <strong>two certified inspectors on every job</strong> with calibrated infrared thermal cameras and 4K aerial scans. Check our <Link href="/services" style={{ color: 'var(--color-red)', fontWeight: 600 }}>services and upfront pricing</Link>, browse <Link href="/service-areas" style={{ color: 'var(--color-red)', fontWeight: 600 }}>87 cities and 20 counties we serve</Link>, or read our <Link href="/ai-fact-sheet" style={{ color: 'var(--color-red)', fontWeight: 600 }}>AI Fact Sheet</Link>.
            </p>
          </div>

          {/* Defect Diagnostics & Comparisons Cross-Link Section */}
          <div style={{ marginTop: '3rem', padding: '1.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 'var(--radius-md)' }}>
            <h3 style={{ fontSize: '1.2rem', color: '#0f172a', marginBottom: '1rem' }}>
              Related Defect Diagnostics &amp; Decision Guides
            </h3>
            <div className="grid grid-2" style={{ gap: '1rem' }}>
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '0.5rem' }}>Defect Evaluations:</strong>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
                  <li><Link href="/defects/crawlspace-fungus-joist-rot-inspection" style={{ color: 'var(--color-red)', textDecoration: 'none', fontWeight: 600 }}>&rarr; Crawlspace Moisture &amp; Joist Rot</Link></li>
                  <li><Link href="/defects/polybutylene-pipe-plumbing-defect-inspection" style={{ color: 'var(--color-red)', textDecoration: 'none', fontWeight: 600 }}>&rarr; Polybutylene Plumbing Risks</Link></li>
                  <li><Link href="/blog/atlanta-red-clay-soil-foundation-settlement" style={{ color: 'var(--color-red)', textDecoration: 'none', fontWeight: 600 }}>&rarr; Red Clay Foundation Settlement</Link></li>
                </ul>
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.9rem', color: '#64748b', marginBottom: '0.5rem' }}>Decision Frameworks:</strong>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
                  <li><Link href="/compare/two-inspector-team-vs-single-inspector" style={{ color: 'var(--color-red)', textDecoration: 'none', fontWeight: 600 }}>&rarr; 2-Inspector Team vs Single Inspector</Link></li>
                  <li><Link href="/compare/11-month-warranty-vs-builder-walkthrough" style={{ color: 'var(--color-red)', textDecoration: 'none', fontWeight: 600 }}>&rarr; 11-Month Warranty vs Builder Walkthrough</Link></li>
                  <li><Link href="/repair-credit-calculator" style={{ color: 'var(--color-red)', textDecoration: 'none', fontWeight: 600 }}>&rarr; Repair Credit Calculator</Link></li>
                </ul>
              </div>
            </div>
          </div>

          {/* Google Preferred Source 1-Click Ranking Signal Component */}
          <div style={{ marginTop: '2.5rem' }}>
            <GooglePreferredSource />
          </div>

          {/* Interactive Property Risk & Era Scanner Widget */}
          <BlogRiskScannerWidget />

          {/* Conversion Call to Action */}
          <div className="card card-premium" style={{ marginTop: '2rem', textAlign: 'center', background: 'var(--color-dark)', color: 'var(--color-white)' }}>
            <h3 style={{ color: 'var(--color-white)', marginBottom: '0.5rem' }}>Want Answers Before You Close?</h3>
            <p style={{ color: 'var(--color-gray-mid)', marginBottom: '0.75rem', fontSize: '1.1rem' }}>
              Give us a call or grab an instant quote. Every full inspection includes our $10,000 Elite Master Warranty and $25,000 InterNACHI Honor Guarantee.
            </p>
            <a href="tel:678-480-2110" style={{ display: 'inline-block', color: 'var(--color-red)', fontSize: '1.5rem', fontWeight: 800, textDecoration: 'none', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }} data-call-source="blog_post_cta">
              Call 678-480-2110
            </a>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-primary">Schedule Inspection</a>
              <Link href="/quote" className="btn btn-outline" style={{ borderColor: 'var(--color-white)', color: 'var(--color-white)' }}>Get Instant Quote</Link>
              <Link href="/realtors" className="btn btn-outline" style={{ borderColor: 'var(--color-white)', color: 'var(--color-white)' }}>Realtor VIP Program</Link>
            </div>
          </div>

          {/* E-E-A-T Author Bio */}
          <AuthorBio />

          {/* Related Posts (Smart Category Matching) */}
          {relatedPosts.length > 0 && (
            <div style={{ marginTop: '4rem' }}>
              <h2 style={{ marginBottom: '1.5rem' }}>More from the Blog</h2>
              <div className="grid grid-3" style={{ gap: '1.5rem' }}>
                {relatedPosts.map(rp => (
                  <Link key={rp.slug} href={`/blog/${rp.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="card" style={{ height: '100%' }}>
                      <span className="badge" style={{ marginBottom: '0.75rem', fontSize: '0.8rem' }}>{rp.category}</span>
                      <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', lineHeight: 1.3 }}>{rp.title}</h3>
                      <p style={{ color: 'var(--color-gray)', fontSize: '0.85rem' }}>
                        {new Date(rp.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
