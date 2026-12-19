import Link from 'next/link';
import { notFound } from 'next/navigation';

const SITE_URL = 'https://www.fhinspectionsatl.com';

export const dynamic = 'force-static';
export const dynamicParams = false;

export const SERVICE_VIDEOS = [
  {
    slug: 'new-construction-inspections',
    title: 'New Construction Home Inspection Video in Atlanta (Pre-Drywall & Final)',
    cardTitle: 'New Construction Home Inspection Video (Pre-Drywall & Final)',
    shortTitle: 'New Construction Multi-Phase Inspections',
    metaTitle: 'New Construction Inspection Video Atlanta | From $275',
    metaDescription: 'Watch CMI Christopher Boykin explain Phase 1 Pre-Drywall (From $275) & Final New Construction (From $400) inspections across Metro Atlanta.',
    description: 'Certified Master Inspector® Christopher Boykin explains how Foresight Home Inspections conducts independent Phase 1 Pre-Drywall (from $275) and Phase 2 Final Walkthrough (from $400) inspections across Metro Atlanta using a two-inspector team.',
    videoUrl: '/videos/services/new-construction.mp4',
    posterUrl: '/images/services/new-construction-poster.webp',
    durationIso: 'PT30S',
    durationSeconds: 30,
    durationDisplay: '0:30',
    uploadDate: '2026-10-11T00:00:00Z',
    serviceHref: '/services/new-construction-inspection',
    startingPrice: 'From $275 (Pre-Drywall) / From $400 (Final)',
    takeaways: [
      'Phase 1 Pre-Drywall Rough-In Inspection (from $275) evaluates load-bearing framing, shear walls, PEX plumbing manifolds, HVAC ductwork, and rough electrical wiring before insulation and drywall conceal defects.',
      'Phase 2 Final Walkthrough Inspection (from $400) sends two certified inspectors with infrared thermal cameras and 4K roof scans to check HVAC, plumbing, electrical, roof, and structure before closing.',
      'Backed by our $10,000 Elite Master Inspection Warranty ($0 deductible) plus InterNACHI® $25,000 Honor Guarantee.'
    ]
  },
  {
    slug: '11-month-warranty-inspection',
    title: '11-Month Builder Warranty Inspection Video in Metro Atlanta',
    cardTitle: '11-Month Builder Warranty Inspection Video',
    shortTitle: '11-Month Builder Warranty Inspection',
    metaTitle: '11-Month Builder Warranty Video Atlanta | From $345',
    metaDescription: 'See how Foresight documents structural, roof, HVAC, and moisture items in Month 11 (From $345) before your 1-year Georgia builder warranty expires.',
    description: 'Watch how Foresight Home Inspections documents latent structural settlement, roof flashing separations, HVAC static pressure issues, and moisture intrusion during Month 10 or 11 so your builder repairs them before your 1-year warranty expires.',
    videoUrl: '/videos/services/11-month-warranty.mp4',
    posterUrl: '/images/services/11-month-warranty-poster.webp',
    durationIso: 'PT40S',
    durationSeconds: 40,
    durationDisplay: '0:40',
    uploadDate: '2026-10-12T00:00:00Z',
    serviceHref: '/services/11-month-warranty-inspection',
    startingPrice: 'From $345',
    takeaways: [
      'Performed during Month 10 or 11 of ownership (starting from $345) before the builder 1-year workmanship warranty expires.',
      'Includes two certified inspectors on site, calibrated infrared thermal imaging, and 4K roof checks at zero extra cost.',
      'Delivers a photo-annotated, builder-ready repair punch list within 24 hours so homeowners can submit documented warranty claims on time.'
    ]
  },
  {
    slug: 'pool-and-spa-inspections',
    title: 'Swimming Pool & Spa Inspection Video in Metro Atlanta',
    cardTitle: 'Swimming Pool & Spa Inspection Video',
    shortTitle: 'Swimming Pool & Spa Inspection',
    metaTitle: 'Pool & Spa Inspection Video Atlanta | CMI Walkthrough',
    metaDescription: 'Watch CMI Christopher Boykin explain residential swimming pool & spa pump, heater, NEC bonding, and safety barrier checks in Metro Atlanta.',
    description: 'Certified Master Inspector® Christopher Boykin outlines Foresight Home Inspections’ mechanical, hydraulic, electrical bonding, and barrier safety evaluation for residential swimming pools and heated spas across Metro Atlanta.',
    videoUrl: '/videos/services/pool-and-spa.mp4',
    posterUrl: '/images/services/pool-and-spa-poster.webp',
    durationIso: 'PT40S',
    durationSeconds: 40,
    durationDisplay: '0:40',
    uploadDate: '2026-10-11T00:00:00Z',
    serviceHref: '/services/pool-inspection',
    startingPrice: 'Call for Quote',
    takeaways: [
      'Evaluates multi-speed circulation pumps, sand/cartridge/DE filtration housings, gas and heat-pump heaters, salt chlorine generators, and automated valves (Call for Quote).',
      'Checks NEC Article 680 pool bonding (safety grounding around water), GFCI shock protection, underwater lights, and child safety gates.',
      'Inspects plaster/pebble interior surfaces, coping stones, skimmer throats, and deck drainage gradients.'
    ]
  },
  {
    slug: 'sewer-scope-inspections',
    title: 'Sewer Scope Camera Inspection Video in Metro Atlanta',
    cardTitle: 'Sewer Scope Camera Inspection Video',
    shortTitle: 'Sewer Scope Lateral Camera Inspection',
    metaTitle: 'Sewer Scope Camera Inspection Video | Atlanta CMI',
    metaDescription: 'See how Foresight runs HD fiber-optic lateral sewer camera scans from cleanout to street main across Metro Atlanta. Call (678) 480-2110 for quote.',
    description: 'See how Foresight Home Inspections conducts fiber-optic HD video camera inspections of underground main sewer laterals from the house cleanout to the municipal tap across Metro Atlanta (Call for Quote).',
    videoUrl: '/videos/services/sewer-scope.mp4',
    posterUrl: '/images/services/sewer-scope-poster.webp',
    durationIso: 'PT36S',
    durationSeconds: 36,
    durationDisplay: '0:36',
    uploadDate: '2026-10-11T00:00:00Z',
    serviceHref: '/services/sewer-scope-inspection',
    startingPrice: 'Call for Quote',
    takeaways: [
      'High-definition waterproof fiber-optic camera inspection from the main cleanout to the street tap or septic inlet (Call for Quote).',
      'Identifies tree root intrusion, crushed Orangeburg or terracotta clay pipe, cast-iron channel rot, offset joints, and standing-water bellies.',
      'Prevents $6,500 to $18,000+ post-closing trenchless or excavated sewer line replacement surprises.'
    ]
  },
  {
    slug: 'termite-and-wdo-inspections',
    title: 'Official Georgia Termite & WDO Inspection Video in Atlanta',
    cardTitle: 'Georgia Termite & WDO Inspection Video',
    shortTitle: 'Official Georgia Termite & WDO Inspection',
    metaTitle: 'Georgia Termite & WDO Inspection Video | Atlanta',
    metaDescription: 'Watch CMI Christopher Boykin cover Official Georgia Wood Infestation (WDO) Reports for subterranean termites, beetles, and lender closings.',
    description: 'Certified Master Inspector® Christopher Boykin details Official Georgia Wood Infestation Inspection Reports for subterranean termites, powderpost beetles, carpenter ants, and wood-decay fungi across Metro Atlanta.',
    videoUrl: '/videos/services/termite-inspection.mp4',
    posterUrl: '/images/services/termite-inspection-poster.webp',
    durationIso: 'PT35S',
    durationSeconds: 35,
    durationDisplay: '0:35',
    uploadDate: '2026-10-11T00:00:00Z',
    serviceHref: '/services/termite-inspection',
    startingPrice: 'Call for Quote',
    takeaways: [
      'Provides the Official Georgia Wood Infestation Inspection Report required by mortgage lenders for VA, FHA, and conventional real estate closings (Call for Quote).',
      'Evaluates foundation stem walls, sill plates, rim joists, subfloor framing, and exterior earth-to-wood contact zones for Eastern Subterranean Termite mud tubes.',
      'Identifies active infestations, conducive moisture conditions, and structural wood-decay fungus.'
    ]
  },
  {
    slug: 'radon-gas-testing',
    title: '48-Hour Continuous Radon Testing Video in Atlanta, GA',
    cardTitle: '48-Hour Radon Gas Testing Video (EPA Zone 1)',
    shortTitle: '48-Hour Continuous Electronic Radon Testing',
    metaTitle: '48-Hr Radon Gas Testing Video Atlanta | EPA Zone 1',
    metaDescription: 'Learn why North Georgia granite places metro counties in EPA Radon Zone 1 and how 48-hour continuous electronic monitoring works. Call for quote.',
    description: 'Learn why North Georgia’s granite bedrock places Fulton, DeKalb, Gwinnett, and Cobb counties in EPA Radon Zone 1, and how Foresight performs 48-hour continuous electronic radon monitoring (Call for Quote).',
    videoUrl: '/videos/services/radon-testing.mp4',
    posterUrl: '/images/services/radon-testing-poster.webp',
    durationIso: 'PT30S',
    durationSeconds: 30,
    durationDisplay: '0:30',
    uploadDate: '2026-10-11T00:00:00Z',
    serviceHref: '/services/radon-testing',
    startingPrice: 'Call for Quote',
    takeaways: [
      'Sets up calibrated continuous electronic radon monitors for a 48-hour closed-house test period (Call for Quote).',
      'Records hour-by-hour radon readings, air pressure, and tamper logs rather than mail-in charcoal kits.',
      'Identifies properties exceeding the 4.0 pCi/L EPA action threshold so buyers can negotiate sub-slab depressurization mitigation ($1,200–$1,800) prior to closing.'
    ]
  },
  {
    slug: 'mold-indoor-air-quality-testing',
    title: 'Mold & Indoor Air Quality Testing Video in Metro Atlanta',
    cardTitle: 'Mold & Indoor Air Quality Testing Video',
    shortTitle: 'Mold & Indoor Air Quality Testing',
    metaTitle: 'Mold & Air Quality Testing Video Atlanta | Lab Guide',
    metaDescription: 'Watch CMI Christopher Boykin explain calibrated spore trap air sampling, moisture mapping, and accredited lab analysis across Metro Atlanta.',
    description: 'Certified Master Inspector® Christopher Boykin explains calibrated Zefon Bio-Pump spore trap air sampling, surface swab collection, and accredited laboratory microbiology analysis across Metro Atlanta (Call for Quote).',
    videoUrl: '/videos/services/mold-testing.mp4',
    posterUrl: '/images/services/mold-testing-poster.webp',
    durationIso: 'PT39S',
    durationSeconds: 39,
    durationDisplay: '0:39',
    uploadDate: '2026-10-12T00:00:00Z',
    serviceHref: '/services/mold-testing',
    startingPrice: 'Call for Quote',
    takeaways: [
      'Combines calibrated volumetric air cassette sampling (15 liters/minute) with an outdoor baseline check and direct surface swab sampling (Call for Quote).',
      'Pairs lab samples with thermal cameras and moisture meters to track down the hidden water source feeding mold.',
      'Sends back accredited lab spore counts (including Stachybotrys, Aspergillus/Penicillium, and Chaetomium).'
    ]
  },
  {
    slug: 'short-term-rental-str-compliance-inspection',
    title: 'Atlanta Airbnb & Short-Term Rental (STR) Safety Inspection Video',
    cardTitle: 'Atlanta Airbnb & Short-Term Rental (STR) Inspection Video',
    shortTitle: 'Short-Term Rental (STR) Safety & Code Compliance',
    metaTitle: 'Atlanta Airbnb & STR Inspection Video | CMI Safety',
    metaDescription: 'See how Foresight conducts Atlanta & Metro municipal Short-Term Rental (STR) life-safety, egress, and electrical inspections. Call for quote.',
    description: 'See how Foresight Home Inspections checks municipal Short-Term Rental (STR) life-safety, fire escape windows, occupancy limits, and electrical wiring with a signed CMI® report (Call for Quote).',
    videoUrl: '/videos/services/short-term-rental.mp4',
    posterUrl: '/images/services/short-term-rental-poster.webp',
    durationIso: 'PT31S',
    durationSeconds: 31,
    durationDisplay: '0:31',
    uploadDate: '2026-10-12T00:00:00Z',
    serviceHref: '/services/str-short-term-rental-inspection',
    startingPrice: 'Call for Quote',
    takeaways: [
      'Covers city and county STR safety rules for Atlanta, Fulton, DeKalb, and Metro Atlanta hosts (Call for Quote).',
      'Checks linked smoke and carbon monoxide alarms, bedroom escape windows, fire extinguishers, GFCI/AFCI safety breakers, and deck framing.',
      'Includes a signed Certified Master Inspector® (CMI®) Compliance Affidavit delivered within 24 hours.'
    ]
  }
];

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
                Instant Quote Calculator
              </Link>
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
            Single-family inspections start From $345, condos and townhomes start From $295, Phase 1 Pre-Drywall starts From $275, and Final New Construction starts From $400. Call (678) 480-2110 for Quote on specialty and auxiliary services. We send two certified inspectors to every home so nothing gets rushed or missed from solo fatigue. Every full residential visit includes calibrated infrared thermal camera scans, 4K aerial roof photos where airspace and weather allow, and a same-day interactive digital report with our Digital Repair Request Builder. You also get $35,000 in combined protection ($10,000 Elite Master Warranty with $0 deductible plus InterNACHI&apos;s $25,000 Honor Guarantee).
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
