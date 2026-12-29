import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SERVICE_VIDEOS } from '../../../lib/serviceVideos';

export { SERVICE_VIDEOS };

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  return SERVICE_VIDEOS.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const video = SERVICE_VIDEOS.find((v) => v.slug === resolvedParams.slug);
  if (!video) return { title: 'Video Not Found' };

  const pageUrl = `${SITE_URL}/videos/${video.slug}`;
  const posterFull = `${SITE_URL}${video.posterUrl}`;

  return {
    title: { absolute: video.metaTitle },
    description: video.metaDescription,
    alternates: { canonical: pageUrl },
    openGraph: {
      title: video.metaTitle,
      description: video.metaDescription,
      url: pageUrl,
      type: 'video.other',
      videos: [
        {
          url: `${SITE_URL}${video.videoUrl}`,
          width: 1280,
          height: 720,
          type: 'video/mp4',
        },
      ],
      images: [
        {
          url: posterFull,
          width: 1280,
          height: 720,
          alt: video.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: video.metaTitle,
      description: video.metaDescription,
      images: [posterFull],
    },
  };
}

export default async function ServiceVideoWatchPage({ params }) {
  const resolvedParams = await params;
  const video = SERVICE_VIDEOS.find((v) => v.slug === resolvedParams.slug);
  if (!video) notFound();

  const pageUrl = `${SITE_URL}/videos/${video.slug}`;

  const watchPageSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'VideoObject',
        '@id': `${pageUrl}#video`,
        name: video.title,
        description: video.description,
        thumbnailUrl: [`${SITE_URL}${video.posterUrl}`],
        uploadDate: video.uploadDate,
        duration: video.durationIso,
        contentUrl: `${SITE_URL}${video.videoUrl}`,
        inLanguage: 'en-US',
        author: {
          '@id': `${SITE_URL}/#person-christopher-boykin`,
        },
        publisher: {
          '@id': `${SITE_URL}/#business`,
        },
      },
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: video.metaTitle,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': `${pageUrl}#video` },
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['h1', '#aeo-direct-answer'],
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Atlanta Home Inspection Videos', item: `${SITE_URL}/videos` },
          { '@type': 'ListItem', position: 3, name: video.shortTitle, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <div style={{ background: '#090D16', color: '#F8FAFC', minHeight: '100vh', padding: '3.5rem 0 5rem' }}>
      <script
        id={`video-watch-schema-${video.slug}`}
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(watchPageSchema).replace(/</g, '\\u003c') }}
      />

      <div className="container" style={{ maxWidth: '960px', margin: '0 auto', padding: '0 1.25rem' }}>
        <nav aria-label="Breadcrumb" style={{ marginBottom: '1.5rem', fontSize: '0.85rem', color: '#94A3B8' }}>
          <Link href="/" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Home</Link>
          <span style={{ margin: '0 0.5rem', color: '#64748B' }}>/</span>
          <Link href="/videos" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Inspection Videos</Link>
          <span style={{ margin: '0 0.5rem', color: '#64748B' }}>/</span>
          <span style={{ color: 'var(--color-gold)', fontWeight: 600 }}>{video.shortTitle}</span>
        </nav>

        <header style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(212,175,55,0.15)', border: '1px solid var(--color-gold)', color: 'var(--color-gold)', borderRadius: '9999px', padding: '0.35rem 0.95rem', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            CMI® Field Video • {video.durationDisplay} • {video.startingPrice}
          </div>
          <h1 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 800, lineHeight: 1.2, color: '#FFFFFF', margin: '0 0 0.85rem 0' }}>
            {video.title}
          </h1>
          <p id="aeo-direct-answer" style={{ fontSize: '1.05rem', color: '#94A3B8', lineHeight: 1.65, margin: '0 0 1rem 0' }}>
            {video.description}
          </p>
          {video.serviceHref && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              <Link
                href={video.serviceHref}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--color-gold)', color: '#0F172A', padding: '0.55rem 1.1rem', borderRadius: '8px', fontWeight: 700, fontSize: '0.9rem', textDecoration: 'none' }}
              >
                Full {video.shortTitle} Service Hub &rarr;
              </Link>
              <Link
                href="/quote"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', border: '1px solid rgba(255,255,255,0.3)', color: '#F8FAFC', padding: '0.55rem 1.05rem', borderRadius: '8px', fontWeight: 600, fontSize: '0.9rem', textDecoration: 'none' }}
              >
                Free Home Inspection Quote
              </Link>
              {video.slug === '11-month-warranty-inspection' && (
                <Link
                  href="/services/11-month-warranty-inspection/marietta"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', border: '1px solid var(--color-gold)', color: 'var(--color-gold)', padding: '0.55rem 1.05rem', borderRadius: '8px', fontWeight: 600, fontSize: '0.9rem', textDecoration: 'none' }}
                >
                  Marietta, GA 11-Month Warranty
                </Link>
              )}
            </div>
          )}
        </header>

        {/* Primary Dedicated Watch Page Video Player */}
        <section aria-label="Video Player" style={{ marginBottom: '2.5rem' }}>
          <div
            style={{
              position: 'relative',
              width: '100%',
              borderRadius: '16px',
              overflow: 'hidden',
              background: '#000000',
              boxShadow: '0 25px 60px -15px rgba(0,0,0,0.85)',
              border: '1px solid rgba(212, 175, 55, 0.4)',
              aspectRatio: '16/9',
            }}
          >
            <video
              controls
              playsInline
              preload="metadata"
              poster={video.posterUrl}
              style={{
                width: '100%',
                height: '100%',
                display: 'block',
                objectFit: 'contain',
                background: '#000000',
              }}
            >
              <source src={video.videoUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </section>

        {/* Key Diagnostic Takeaways */}
        <section
          id="aeo-direct-answer"
          aria-label="Direct Answer & Key Field Takeaways"
          style={{
            background: 'rgba(15, 23, 42, 0.75)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '14px',
            padding: '1.75rem',
            marginBottom: '2rem',
          }}
        >
          <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#FFFFFF', marginTop: 0, marginBottom: '0.75rem' }}>
            Key Inspection Highlights &amp; Standards
          </h2>
          <p style={{ color: '#CBD5E1', marginTop: 0, marginBottom: '0.9rem', lineHeight: 1.65 }}>
            {video.description} Pricing: {video.startingPrice} across 87 Metro Atlanta cities.
          </p>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#E2E8F0', lineHeight: 1.7, display: 'grid', gap: '0.75rem' }}>
            {video.takeaways.map((point, idx) => (
              <li key={idx}>{point}</li>
            ))}
          </ul>
        </section>

        {/* Detailed Georgia Due Diligence & Two-Inspector Field Context */}
        <section
          style={{
            background: 'rgba(15, 23, 42, 0.65)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '14px',
            padding: '1.75rem',
            marginBottom: '2rem',
            lineHeight: 1.75,
            color: '#CBD5E1',
          }}
        >
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#FFFFFF', marginTop: 0, marginBottom: '0.85rem' }}>
            How Foresight Executes {video.shortTitle} Across Metro Atlanta
          </h2>
          <p style={{ marginTop: 0, marginBottom: '1rem' }}>
            Georgia doesn&apos;t license home inspectors at the state level. That&apos;s why verified credentials and a clear process matter before your Georgia Purchase Agreement due diligence period ends. Every Foresight visit is led under Certified Master Inspector Christopher Boykin (CMI #MICB-1082, InterNACHI #NACHI18051119), following InterNACHI Standards of Practice across 87 Metro Atlanta cities and 20 counties.
          </p>
          <p style={{ marginTop: 0, marginBottom: '1rem' }}>
            Single-family and townhome inspections start From $345, condos start From $295, Phase 1 Pre-Drywall starts From $275, and Final New Construction starts From $345. Call (678) 480-2110 for Quote on specialty and auxiliary services. We send two certified inspectors to every home so nothing gets rushed or missed from solo fatigue. Every full residential visit includes calibrated infrared thermal camera scans, 4K aerial roof photos where airspace and weather allow, and a same-day interactive digital report with our Digital Repair Request Builder. You also get $35,000 in combined protection ($10,000 Elite Master Warranty with $0 deductible plus InterNACHI&apos;s $25,000 Honor Guarantee).
          </p>
          <p style={{ margin: 0 }}>
            Catching roof, framing, electrical, plumbing, or environmental issues early saves real money. You get regional contractor cost data ($1,250 to $14,200+ in typical major-system repair costs) to back up your Georgia Repair Amendment before closing.
            {video.slug === 'termite-and-wdo-inspections' && (
              <> See our main <Link href="/services/termite-inspection" style={{ color: 'var(--color-gold)', fontWeight: 700 }}>Georgia Wood Destroying Organism (WDO) &amp; Termite Inspection</Link> page for Official Georgia Wood Infestation Report details.</>
            )}{' '}
            Try our <Link href="/repair-credit-calculator" style={{ color: 'var(--color-gold)', fontWeight: 700 }}>Repair Credit Calculator</Link>, <Link href="/homebuyer-red-flags" style={{ color: 'var(--color-gold)', fontWeight: 700 }}>Homebuyer Red-Flag &amp; Warning Signs Guide</Link>, or <Link href="/service-areas" style={{ color: 'var(--color-gold)', fontWeight: 700 }}>87 Metro Atlanta City Guides</Link>.
          </p>
        </section>

        {/* Related Field Videos Mesh */}
        <section
          style={{
            background: 'rgba(15, 23, 42, 0.55)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
            padding: '1.5rem 1.75rem',
            marginBottom: '2.5rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
              More CMI Field Inspection Briefings
            </h2>
            <Link href="/videos" style={{ color: 'var(--color-gold)', fontSize: '0.88rem', fontWeight: 700, textDecoration: 'none' }}>
              All Field Videos &rarr;
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.85rem' }}>
            {SERVICE_VIDEOS.filter((v) => v.slug !== video.slug).slice(0, 4).map((rv) => (
              <Link
                key={rv.slug}
                href={`/videos/${rv.slug}`}
                style={{
                  display: 'block',
                  padding: '0.9rem 1rem',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#F8FAFC',
                  textDecoration: 'none',
                }}
              >
                <strong style={{ display: 'block', fontSize: '0.92rem', marginBottom: '0.25rem' }}>{rv.shortTitle}</strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-gold)', fontWeight: 600 }}>Watch {rv.durationDisplay} Briefing &rarr;</span>
              </Link>
            ))}
          </div>
        </section>

        {/* CTA Bar */}
        <section
          style={{
            background: 'linear-gradient(135deg, rgba(212,175,55,0.15) 0%, rgba(15,23,42,0.9) 100%)',
            border: '1px solid rgba(212,175,55,0.4)',
            borderRadius: '14px',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF', marginTop: 0, marginBottom: '0.65rem' }}>
            Book Your Two-Inspector Home Check
          </h2>
          <p style={{ color: '#CBD5E1', marginBottom: '1.5rem', fontSize: '0.98rem' }}>
            Every standard inspection includes two certified inspectors, infrared thermal imaging, 4K aerial roof scans, and up to $35,000 in combined warranty protection.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/quote" className="btn btn-gold" style={{ padding: '0.85rem 1.85rem', fontWeight: 700 }}>
              Calculate Instant Quote &rarr;
            </Link>
            <Link href={video.serviceHref} className="btn btn-outline-light" style={{ padding: '0.85rem 1.85rem', fontWeight: 700 }}>
              View Full {video.shortTitle} Guide &rarr;
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
