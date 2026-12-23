'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ServiceVideoEmbed({
  title,
  description,
  videoUrl,
  posterUrl,
  durationDisplay,
  videoPageHref,
  takeaways = [],
}) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <section
      aria-label="Field Inspection Video Walkthrough"
      style={{
        background: '#0F172A',
        color: '#F8FAFC',
        padding: '3rem 0',
        borderTop: '1px solid rgba(212, 175, 55, 0.3)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.3)',
      }}
    >
      <div className="container" style={{ maxWidth: '900px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '1.75rem',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 9',
              borderRadius: '12px',
              overflow: 'hidden',
              background: '#000000',
              border: '1px solid rgba(212, 175, 55, 0.45)',
              boxShadow: '0 14px 32px rgba(0, 0, 0, 0.45)',
            }}
          >
            {isPlaying ? (
              <video
                controls
                autoPlay
                playsInline
                preload="metadata"
                poster={posterUrl}
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', background: '#000000' }}
              >
                <source src={videoUrl} type="video/mp4" />
                Your browser does not support HTML5 video playback.
              </video>
            ) : (
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                aria-label={`Play field video: ${title} (${durationDisplay})`}
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  padding: 0,
                  margin: 0,
                  border: 0,
                  background: '#000000',
                  cursor: 'pointer',
                  display: 'block',
                }}
              >
                <img
                  src={posterUrl}
                  alt={title}
                  loading="lazy"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', opacity: 0.85 }}
                />
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, rgba(15,23,42,0.15) 0%, rgba(15,23,42,0.65) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span
                    style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: '9999px',
                      background: 'rgba(212, 175, 55, 0.95)',
                      color: '#0F172A',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.6rem',
                      paddingLeft: '4px',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
                    }}
                  >
                    &#9654;
                  </span>
                </span>
                <span
                  style={{
                    position: 'absolute',
                    bottom: '10px',
                    right: '10px',
                    background: 'rgba(15, 23, 42, 0.9)',
                    color: '#FFFFFF',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    padding: '0.25rem 0.55rem',
                    borderRadius: '4px',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                >
                  {durationDisplay}
                </span>
              </button>
            )}
          </div>

          <div>
            <span
              style={{
                display: 'inline-block',
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: 'var(--color-gold)',
                marginBottom: '0.45rem',
              }}
            >
              On-Site CMI Walkthrough &bull; {durationDisplay}
            </span>
            <h2 style={{ fontSize: '1.35rem', color: '#FFFFFF', margin: '0 0 0.65rem', lineHeight: 1.25 }}>
              {title}
            </h2>
            <p style={{ margin: '0 0 0.85rem', fontSize: '0.94rem', color: '#E2E8F0', lineHeight: 1.6 }}>
              {description}
            </p>
            {takeaways.length > 0 && (
              <ul style={{ margin: '0 0 1rem', paddingLeft: '1.15rem', color: '#CBD5E1', fontSize: '0.88rem', lineHeight: 1.55, display: 'grid', gap: '0.35rem' }}>
                {takeaways.slice(0, 2).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem 1.25rem', fontSize: '0.88rem' }}>
              {videoPageHref && (
                <Link
                  href={videoPageHref}
                  prefetch={false}
                  style={{ color: 'var(--color-gold)', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '3px' }}
                >
                  Watch full video page &rarr;
                </Link>
              )}
              <a
                href="https://www.youtube.com/@fhinspectionsatl"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#F8FAFC', fontWeight: 600, textDecoration: 'underline', textUnderlineOffset: '3px' }}
              >
                More on YouTube @fhinspectionsatl &rarr;
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
