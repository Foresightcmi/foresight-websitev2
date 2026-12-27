import Link from 'next/link';
import Image from 'next/image';
import { SERVICE_VIDEOS } from './[slug]/page';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const metadata = {
  title: { absolute: 'Atlanta Home Inspection Videos & Guides | Foresight' },
  description: 'Watch 9 Atlanta home inspection videos by CMI Christopher Boykin: full systems, thermal scans, sewer scope, radon, mold, pool, and new builds.',
  keywords: [
    'Atlanta home inspection videos',
    'home inspection videos Atlanta',
    'certified master inspector videos Georgia',
    'thermal imaging inspection video Atlanta',
    'sewer scope inspection video Atlanta',
    'radon testing video Atlanta',
    'new construction inspection video Atlanta'
  ],
  alternates: { canonical: `${SITE_URL}/videos` },
  openGraph: {
    title: 'Atlanta Home Inspection Videos & Guides | Foresight',
    description: 'Watch 9 Atlanta home inspection videos by CMI Christopher Boykin: full systems, thermal scans, sewer scope, radon, mold, pool, and new builds.',
    url: `${SITE_URL}/videos`,
    type: 'website',
    images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'Atlanta Home Inspection Videos & Field Walkthroughs | Foresight' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Atlanta Home Inspection Videos & Guides | Foresight',
    description: 'Watch 9 Atlanta home inspection videos by CMI Christopher Boykin: full systems, thermal scans, sewer scope, radon, mold, pool, and new builds.',
    images: [`${SITE_URL}/opengraph-image`],
  },
};

const VIDEO_HUB_FAQS = [
  {
    q: 'What happens during a two-inspector home inspection in Atlanta?',
    a: 'Two certified inspectors walk the home at the same time, led by Certified Master Inspector Christopher Boykin (CMI #MICB-1082). One inspects the roof, exterior, framing, and crawlspace while the other tests HVAC, electrical panels, plumbing, and appliances. Every full inspection includes calibrated infrared thermal scans, 4K aerial roof photos, a same-day interactive digital report, and up to $35,000 in combined warranty and guarantee protection.',
  },
  {
    q: 'How much does a home inspection cost in Metro Atlanta?',
    a: 'Single-family home, pre-listing, and 11-month builder warranty inspections start From $345, and condos or townhomes start From $295, scaling by square footage. Phase 1 Pre-Drywall framing inspections start From $275, and Final New Construction inspections start From $345. Call (678) 480-2110 for custom quotes on sewer scope, 48-hour radon testing, mold and air quality, pool and spa, termite/WDO, or short-term rental safety inspections.',
  },
  {
    q: 'Which specialty inspection videos should Atlanta buyers watch before closing?',
    a: 'Start with the Complete Home Systems Walkthrough to see how our two-inspector team checks HVAC, breaker panels, crawlspaces, and thermal scans. If you are buying a new build, watch our Pre-Drywall and 11-Month Builder Warranty videos. For older Metro Atlanta homes or North Georgia granite-soil areas, watch our Sewer Scope Camera, 48-Hour Radon Testing, Mold & Air Quality, and Georgia Termite & WDO videos before your due diligence period ends.',
  },
];

export default function VideosHub() {
  const videoHubSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/videos#collection`,
        name: 'Atlanta Home Inspection Videos & Field Walkthroughs',
        description: 'Watch 9 on-site Atlanta home inspection videos by Certified Master Inspector Christopher Boykin covering full home systems, thermal scans, sewer scope, radon, mold, pool, termite/WDO, and new builds.',
        url: `${SITE_URL}/videos`,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#business` },
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['h1', '#aeo-direct-answer', 'h2'],
        },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Atlanta Complete Home Systems Inspection Video Walkthrough',
              url: `${SITE_URL}/videos/complete-home-systems-diagnostic`,
            },
            ...SERVICE_VIDEOS.map((v, idx) => ({
              '@type': 'ListItem',
              position: idx + 2,
              name: v.title,
              url: `${SITE_URL}/videos/${v.slug}`,
            })),
          ],
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Atlanta Home Inspection Videos', item: `${SITE_URL}/videos` },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: VIDEO_HUB_FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };

  return (
    <div style={{ background: '#090D16', color: '#F8FAFC', minHeight: '100vh', padding: '3.5rem 0 5rem' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoHubSchema).replace(/</g, '\\u003c') }}
      />
      <div className="container" style={{ maxWidth: '1080px', margin: '0 auto', padding: '0 1.25rem' }}>
        
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" style={{ marginBottom: '1.5rem', fontSize: '0.85rem', color: '#94A3B8' }}>
          <Link href="/" style={{ color: '#CBD5E1', textDecoration: 'none' }}>Home</Link>
          <span style={{ margin: '0 0.5rem', color: '#64748B' }}>/</span>
          <span style={{ color: 'var(--color-gold)', fontWeight: 600 }}>Atlanta Home Inspection Videos</span>
        </nav>

        {/* Header */}
        <header style={{ marginBottom: '2.25rem', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(212,175,55,0.15)', border: '1px solid var(--color-gold)', color: 'var(--color-gold)', borderRadius: '9999px', padding: '0.35rem 0.95rem', fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.75rem' }}>
            Atlanta Home Inspection Video Library
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4.5vw, 3rem)', fontWeight: 800, color: '#FFFFFF', margin: '0 0 1rem 0' }}>
            Atlanta Home Inspection Videos &amp; Field Walkthroughs
          </h1>
          <p style={{ fontSize: '1.15rem', color: '#94A3B8', maxWidth: '780px', margin: '0 auto', lineHeight: 1.6 }}>
            Want to see what happens during a real inspection before you book? Watch Certified Master Inspector® Christopher Boykin walk through Metro Atlanta homes on site.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
            <Link href="/quote" className="btn btn-primary" style={{ minHeight: '44px' }}>Get Instant Quote (From $345)</Link>
            <a href="tel:678-480-2110" data-call-source="videos_hero" className="btn btn-outline" style={{ borderColor: 'var(--color-gold)', color: 'var(--color-gold)', fontWeight: 700, minHeight: '44px' }}>Call (678) 480-2110</a>
            <a href="https://www.youtube.com/@fhinspectionsatl" target="_blank" rel="noopener noreferrer" className="btn btn-outline-light" style={{ minHeight: '44px', fontWeight: 700 }}>Watch More on YouTube (@fhinspectionsatl) &rarr;</a>
          </div>
        </header>

        {/* AEO Direct Answer BLUF Card */}
        <section
          aria-label="Quick answer about Foresight inspection videos"
          style={{
            background: 'rgba(15, 23, 42, 0.9)',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            borderLeft: '4px solid var(--color-gold)',
            borderRadius: '14px',
            padding: '1.5rem 1.75rem',
            marginBottom: '3rem',
          }}
        >
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-gold)', margin: '0 0 0.5rem 0' }}>
            What do Foresight&apos;s Atlanta home inspection videos show?
          </h2>
          <p id="aeo-direct-answer" style={{ fontSize: '0.96rem', color: '#E2E8F0', lineHeight: 1.65, margin: 0 }}>
            These 9 on-site Atlanta home inspection videos walk you through how Certified Master Inspector Christopher Boykin (CMI #MICB-1082) and our two-inspector team evaluate real Metro Atlanta homes. Watch full-system checks (roof, HVAC, 200A panels, crawlspaces, and infrared thermal scans) plus specialty inspections including Pre-Drywall (From $275), Final New Construction (From $345), 11-Month Builder Warranty (From $345), sewer scope cameras, 48-hour radon testing, mold lab sampling, pool and spa, termite/WDO, and short-term rental safety checks.
          </p>
        </section>

        {/* Featured Video Card */}
        <div style={{ marginBottom: '3.5rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '1.25rem' }}>
            Featured Atlanta Home Inspection Video Walkthrough
          </h2>

          <div 
            style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
              gap: '2rem',
              background: 'rgba(15, 23, 42, 0.8)',
              border: '1px solid rgba(212, 175, 55, 0.35)',
              borderRadius: '16px',
              padding: '1.75rem',
              alignItems: 'center'
            }}
          >
            {/* Poster / Play preview linking to watch page */}
            <Link 
              href="/videos/complete-home-systems-diagnostic" 
              style={{ 
                position: 'relative', 
                borderRadius: '12px', 
                overflow: 'hidden', 
                aspectRatio: '16/9', 
                maxHeight: '320px',
                display: 'block',
                background: '#000000',
                textDecoration: 'none'
              }}
            >
              <Image
                src="/images/home-systems-poster.webp"
                alt="Complete Home Systems Inspection Walkthrough"
                fill
                sizes="(max-width: 768px) 100vw, 500px"
                style={{ objectFit: 'cover' }}
              />
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'var(--color-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0F172A', boxShadow: '0 8px 24px rgba(212,175,55,0.6)' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#0F172A" aria-hidden="true" style={{ marginLeft: '3px' }}>
                    <polygon points="5 3 19 12 5 21 5 3"></polygon>
                  </svg>
                </div>
              </div>
              <span style={{ position: 'absolute', bottom: '12px', right: '12px', background: 'rgba(0,0,0,0.8)', color: '#FFFFFF', padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 600 }}>
                1:19
              </span>
            </Link>

            {/* Description & CTAs */}
            <div>
              <span style={{ color: 'var(--color-gold)', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Field Inspection Walkthrough
              </span>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF', margin: '0.5rem 0 0.85rem 0' }}>
                <Link href="/videos/complete-home-systems-diagnostic" style={{ color: '#FFFFFF', textDecoration: 'none' }}>
                  Atlanta Full Home Systems Inspection Video Walkthrough
                </Link>
              </h3>
              <p style={{ color: '#94A3B8', fontSize: '0.95rem', lineHeight: 1.6, margin: '0 0 1.25rem 0' }}>
                Lead Certified Master Inspector® Christopher Boykin checks HVAC airflow, 200A breaker panels, crawlspace foundations, and thermal camera scans inside a real Metro Atlanta home.
              </p>
              
              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
                <Link
                  href="/videos/complete-home-systems-diagnostic"
                  className="btn btn-gold"
                  style={{ padding: '0.75rem 1.5rem', fontSize: '0.9rem', fontWeight: 700 }}
                >
                  Watch Video &amp; Transcript &rarr;
                </Link>
                <Link
                  href="/quote"
                  className="btn btn-outline-light"
                  style={{ padding: '0.75rem 1.5rem', fontSize: '0.9rem', fontWeight: 700 }}
                >
                  Instant Quote
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Service Video Watch Pages Grid */}
        <section>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '1.25rem' }}>
            Metro Atlanta Specialty Home Inspection Videos
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {SERVICE_VIDEOS.map((video) => (
              <div
                key={video.slug}
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Link
                  href={`/videos/${video.slug}`}
                  style={{ position: 'relative', aspectRatio: '16/9', display: 'block', background: '#000' }}
                >
                  <Image
                    src={video.posterUrl}
                    alt={video.cardTitle}
                    fill
                    sizes="(max-width: 768px) 100vw, 350px"
                    loading="lazy"
                    style={{ objectFit: 'cover' }}
                  />
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--color-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0F172A' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="#0F172A" aria-hidden="true" style={{ marginLeft: '2px' }}>
                        <polygon points="5 3 19 12 5 21 5 3"></polygon>
                      </svg>
                    </div>
                  </div>
                  <span style={{ position: 'absolute', bottom: '8px', right: '8px', background: 'rgba(0,0,0,0.8)', color: '#FFFFFF', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                    {video.durationDisplay}
                  </span>
                </Link>
                <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--color-gold)', fontFamily: 'monospace' }}>
                      {video.startingPrice}
                    </span>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#FFFFFF', margin: '0.35rem 0 0.5rem 0' }}>
                      <Link href={`/videos/${video.slug}`} style={{ color: '#FFFFFF', textDecoration: 'none' }}>
                        {video.cardTitle}
                      </Link>
                    </h3>
                    <p style={{ fontSize: '0.86rem', color: '#94A3B8', lineHeight: 1.55, margin: '0 0 1rem 0' }}>
                      {video.description}
                    </p>
                  </div>
                  <Link href={`/videos/${video.slug}`} style={{ color: 'var(--color-gold)', fontSize: '0.85rem', fontWeight: 700, textDecoration: 'none' }}>
                    Watch {video.shortTitle} Video &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Frequently Asked Questions */}
        <section aria-label="Home Inspection Video FAQs" style={{ marginTop: '3.5rem' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '1.25rem' }}>
            Frequently Asked Questions About Our Inspection Videos
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {VIDEO_HUB_FAQS.map((item) => (
              <div
                key={item.q}
                style={{
                  background: 'rgba(15, 23, 42, 0.85)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderTop: '3px solid var(--color-gold)',
                  borderRadius: '12px',
                  padding: '1.35rem 1.5rem',
                }}
              >
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#FFFFFF', margin: '0 0 0.5rem 0' }}>
                  {item.q}
                </h3>
                <p style={{ fontSize: '0.94rem', color: '#CBD5E1', lineHeight: 1.6, margin: 0 }}>
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
