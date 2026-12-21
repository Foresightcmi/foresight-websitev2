import Link from 'next/link';
import Image from 'next/image';

const SITE_URL = 'https://www.fhinspectionsatl.com';

const FIELD_PHOTOS = [
  {
    src: '/images/field-evidence/aerial-roof-check-atlanta.webp',
    alt: 'Aerial shingle roof and gutter review during a Metro Atlanta home inspection',
    label: '4K Aerial Roof & Gutters',
    caption: 'Documenting shingle planes, vent flashing, valleys, and gutter debris from above without walking steep pitches.',
  },
  {
    src: '/images/field-evidence/attic-framing-duct-check-atlanta.webp',
    alt: 'Attic roof trusses and radiant barrier decking check during a Metro Atlanta home inspection',
    label: 'Attic Framing & Moisture',
    caption: 'Inspecting roof trusses, radiant-barrier decking, ventilation bays, and timber moisture staining inside attics.',
  },
  {
    src: '/images/field-evidence/electrical-panel-wiring-check-atlanta.webp',
    alt: 'Open main electrical breaker panel wiring check during a Metro Atlanta home inspection',
    label: 'Open Breaker Panel',
    caption: 'Removing accessible dead-front covers to inspect breakers, AFCI/GFCI protection, and wire terminations.',
  },
  {
    src: '/images/field-evidence/crawlspace-hvac-framing-check-atlanta.webp',
    alt: 'Crawlspace floor joists, vapor barrier, and HVAC ductwork review during a Metro Atlanta home inspection',
    label: 'Crawlspace & Ducting',
    caption: 'Checking block piers, subfloor joists, poly vapor barriers, and horizontal HVAC ducting below Georgia homes.',
  },
];

export default function FieldVisualProofStrip({ locationLabel, countyName, canonicalUrl }) {
  const displayLocation = locationLabel || (countyName ? `${countyName} County` : 'Metro Atlanta');
  const pageUrl = canonicalUrl || `${SITE_URL}/samples`;

  const imageListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Real Metro Atlanta Field Inspection Photos — ${displayLocation}`,
    itemListElement: FIELD_PHOTOS.map((photo, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'ImageObject',
        url: `${SITE_URL}${photo.src}`,
        contentUrl: `${SITE_URL}${photo.src}`,
        name: `${photo.label} — ${displayLocation} Inspection`,
        caption: photo.caption,
        creditText: 'Foresight Home Inspections, LLC — CMI #MICB-1082',
        copyrightNotice: '© Foresight Home Inspections, LLC. All rights reserved.',
        license: `${SITE_URL}/terms`,
        acquireLicensePage: `${SITE_URL}/contact`,
        creator: {
          '@type': 'Person',
          '@id': `${SITE_URL}/#person-christopher-boykin`,
          name: 'Christopher Boykin',
        },
        representativeOfPage: false,
        associatedArticle: {
          '@type': 'WebPage',
          url: pageUrl,
        },
      },
    })),
  };

  return (
    <section
      aria-label={`Field inspection photos for ${displayLocation}`}
      style={{
        background: '#0F172A',
        color: '#F8FAFC',
        padding: '3rem 0',
        borderTop: '1px solid rgba(212, 175, 55, 0.25)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.25)',
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(imageListJsonLd).replace(/</g, '\\u003c') }}
      />
      <div className="container" style={{ maxWidth: '1040px' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <span
            style={{
              display: 'inline-block',
              color: 'var(--color-gold)',
              fontSize: '0.78rem',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: '0.4rem',
            }}
          >
            Real Metro Atlanta Field Photos
          </span>
          <h2 style={{ color: '#FFFFFF', fontSize: 'clamp(1.45rem, 3vw, 2rem)', fontWeight: 800, margin: '0 0 0.5rem' }}>
            Inside a Foresight Two-Inspector Walkthrough near {displayLocation}
          </h2>
          <p style={{ color: '#CBD5E1', fontSize: '0.95rem', maxWidth: '720px', margin: '0 auto', lineHeight: 1.6 }}>
            Metadata-scrubbed component photos from our completed Georgia inspection archive. We inspect brick, fiber-cement, wood, vinyl, and stone-veneer properties — no stucco or EIFS.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '1rem',
            marginBottom: '1.75rem',
          }}
        >
          {FIELD_PHOTOS.map((photo) => (
            <figure
              key={photo.src}
              style={{
                margin: 0,
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                borderRadius: '10px',
                overflow: 'hidden',
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '4 / 3', width: '100%', background: '#1E293B' }}>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  width={640}
                  height={480}
                  loading="lazy"
                  sizes="(max-width: 768px) 50vw, 25vw"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
              <figcaption style={{ padding: '0.75rem 0.9rem' }}>
                <strong style={{ display: 'block', color: 'var(--color-gold)', fontSize: '0.88rem', marginBottom: '0.2rem' }}>
                  {photo.label}
                </strong>
                <span style={{ color: '#CBD5E1', fontSize: '0.82rem', lineHeight: 1.45, display: 'block' }}>
                  {photo.caption}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            href="/samples"
            className="btn btn-outline"
            style={{
              minHeight: '44px',
              display: 'inline-flex',
              alignItems: 'center',
              borderColor: 'var(--color-gold)',
              color: 'var(--color-gold)',
              fontWeight: 700,
              fontSize: '0.94rem',
              padding: '0.65rem 1.35rem',
            }}
          >
            Browse 4 Real Digital Sample Reports →
          </Link>
          <Link
            href="/quote"
            className="btn btn-primary"
            style={{
              minHeight: '44px',
              display: 'inline-flex',
              alignItems: 'center',
              fontWeight: 700,
              fontSize: '0.94rem',
              padding: '0.65rem 1.35rem',
            }}
          >
            Get Instant Quote (From $345)
          </Link>
        </div>
      </div>
    </section>
  );
}
