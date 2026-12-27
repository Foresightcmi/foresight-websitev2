'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';

const HOME_VIDEOS = [
  {
    slug: 'complete-home-systems-diagnostic',
    shortTitle: 'Full Home Systems Walkthrough',
    title: 'Complete Home Systems Inspection Walkthrough',
    duration: '1:19',
    price: 'From $345',
    videoUrl: '/videos/foresight-home-systems.mp4',
    posterUrl: '/images/home-systems-poster.webp',
    portrait: true,
    summary:
      'Watch Lead Certified Master Inspector Christopher Boykin and our two-inspector team walk a real Metro Atlanta home from roof to panel to HVAC.',
    takeaways: [
      'Two certified inspectors split structure and mechanical checks',
      'Calibrated infrared thermal scan and 4K aerial roof photos included',
      'Same-day digital report with up to $35,000 combined protection',
    ],
    serviceHref: '/services/buyer-inspection',
    videoPageHref: '/videos/complete-home-systems-diagnostic',
  },
  {
    slug: 'new-construction-inspections',
    shortTitle: 'New Construction (Pre-Drywall & Final)',
    title: 'New Construction Multi-Phase Inspections',
    duration: '0:30',
    price: 'From $275 / $345',
    videoUrl: '/videos/services/new-construction.mp4',
    posterUrl: '/images/services/new-construction-poster.webp',
    portrait: false,
    summary:
      'See how independent Phase 1 Pre-Drywall and final walkthrough checks catch builder misses before walls close or closing day arrives.',
    takeaways: [
      'Pre-Drywall framing and rough-in review starts From $275',
      'Final New Construction walkthrough starts From $345',
      'Clear photo punch list for your builder superintendent',
    ],
    serviceHref: '/services/new-construction-inspection',
    videoPageHref: '/videos/new-construction-inspections',
  },
  {
    slug: '11-month-warranty-inspection',
    shortTitle: '11-Month Builder Warranty',
    title: '11-Month Builder Warranty Inspection',
    duration: '0:40',
    price: 'From $345',
    videoUrl: '/videos/services/11-month-warranty.mp4',
    posterUrl: '/images/services/11-month-warranty-poster.webp',
    portrait: false,
    summary:
      'Document hidden settlement, flashing gaps, HVAC balance, and moisture issues in Month 10 or 11 while your builder still pays to fix them.',
    takeaways: [
      'Timed right before your one-year builder warranty expires',
      'Thermal moisture scan and 4K aerial roof review included',
      'Photo-backed punch list delivered within 24 hours',
    ],
    serviceHref: '/services/11-month-warranty-inspection',
    videoPageHref: '/videos/11-month-warranty-inspection',
  },
  {
    slug: 'sewer-scope-inspections',
    shortTitle: 'Sewer Scope Camera Scan',
    title: 'Sewer Scope Lateral Camera Inspection',
    duration: '0:36',
    price: 'Call for Quote',
    videoUrl: '/videos/services/sewer-scope.mp4',
    posterUrl: '/images/services/sewer-scope-poster.webp',
    portrait: false,
    summary:
      'Look inside the underground main sewer line from the house cleanout to the street tap before you inherit a $6,500 to $18,000 dig.',
    takeaways: [
      'HD fiber-optic video run to the city main or septic inlet',
      'Spots tree roots, crushed clay, cast-iron rot, and low sags',
      'Shareable footage markers for closing credit talks',
    ],
    serviceHref: '/services/sewer-scope-inspection',
    videoPageHref: '/videos/sewer-scope-inspections',
  },
  {
    slug: 'radon-gas-testing',
    shortTitle: '48-Hour Radon Testing',
    title: '48-Hour Continuous Electronic Radon Testing',
    duration: '0:30',
    price: 'From $175',
    videoUrl: '/videos/services/radon-testing.mp4',
    posterUrl: '/images/services/radon-testing-poster.webp',
    portrait: false,
    summary:
      'North Georgia granite bedrock puts metro counties in EPA Radon Zone 1. See how 48-hour continuous electronic monitoring works.',
    takeaways: [
      'Hourly digital pCi/L logs instead of mail-in charcoal kits',
      'Tamper-monitored 48-hour closed-house testing',
      'Clear EPA 4.0 pCi/L action-level readout for negotiations',
    ],
    serviceHref: '/services/radon-testing',
    videoPageHref: '/videos/radon-gas-testing',
  },
  {
    slug: 'mold-indoor-air-quality-testing',
    shortTitle: 'Mold & Air Quality Lab Testing',
    title: 'Mold & Indoor Air Quality Testing',
    duration: '0:39',
    price: '$295 bundled',
    videoUrl: '/videos/services/mold-testing.mp4',
    posterUrl: '/images/services/mold-testing-poster.webp',
    portrait: false,
    summary:
      'Pair calibrated indoor air cassette sampling and surface swabs with an independent lab report when a home smells musty.',
    takeaways: [
      'Two indoor living-zone samples paired with an outdoor baseline',
      'Thermal cameras and moisture meters trace the water source',
      'Accredited lab spore counts back within 24 to 48 hours',
    ],
    serviceHref: '/services/mold-testing',
    videoPageHref: '/videos/mold-indoor-air-quality-testing',
  },
  {
    slug: 'termite-and-wdo-inspections',
    shortTitle: 'Georgia Termite & WDO Check',
    title: 'Official Georgia Termite & WDO Inspection',
    duration: '0:35',
    price: 'Call for Quote',
    videoUrl: '/videos/services/termite-inspection.mp4',
    posterUrl: '/images/services/termite-inspection-poster.webp',
    portrait: false,
    summary:
      'See what goes into the Official Georgia Wood Infestation Report lenders require for VA, FHA, and conventional closings.',
    takeaways: [
      'Checks stem walls, sill plates, and subfloors for mud tubes',
      'Flags active pests, moisture rot, and conducive soil contact',
      'Lender-ready Georgia clearance report via licensed partner',
    ],
    serviceHref: '/services/termite-inspection',
    videoPageHref: '/videos/termite-and-wdo-inspections',
  },
  {
    slug: 'pool-and-spa-inspections',
    shortTitle: 'Pool & Spa Inspection',
    title: 'Swimming Pool & Spa Inspection',
    duration: '0:40',
    price: 'Call for Quote',
    videoUrl: '/videos/services/pool-and-spa.mp4',
    posterUrl: '/images/services/pool-and-spa-poster.webp',
    portrait: false,
    summary:
      'Walk through pool pumps, filters, heaters, electrical bonding, interior surfaces, and child-safety gates before buying a pool home.',
    takeaways: [
      'Tests pumps, filters, heaters, valves, and salt systems',
      'Checks safety bonding, GFCI shock protection, and barriers',
      'Inspects plaster, coping, skimmers, and deck drainage',
    ],
    serviceHref: '/services/pool-inspection',
    videoPageHref: '/videos/pool-and-spa-inspections',
  },
  {
    slug: 'short-term-rental-str-compliance-inspection',
    shortTitle: 'Airbnb & STR Safety Check',
    title: 'Short-Term Rental (STR) Safety Inspection',
    duration: '0:31',
    price: 'Call for Quote',
    videoUrl: '/videos/services/short-term-rental.mp4',
    posterUrl: '/images/services/short-term-rental-poster.webp',
    portrait: false,
    summary:
      'Review life-safety alarms, bedroom escape windows, electrical protection, and deck framing for Atlanta and metro STR permits.',
    takeaways: [
      'Built for Atlanta, Fulton, and DeKalb short-term rental rules',
      'Checks smoke/CO alarms, egress windows, and GFCI/AFCI safety',
      'Signed CMI compliance report delivered within 24 hours',
    ],
    serviceHref: '/services/str-short-term-rental-inspection',
    videoPageHref: '/videos/short-term-rental-str-compliance-inspection',
  },
];

export default function HomeVideoPlayer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const activeVideo = HOME_VIDEOS[activeIndex] || HOME_VIDEOS[0];

  const handleSelectVideo = (idx) => {
    setActiveIndex(idx);
    setIsPlaying(true);
  };

  return (
    <div className="vid-theater">
      {/* Main Stage Column */}
      <div className="vid-stage-col">
        <div className={activeVideo.portrait ? 'vid-stage-frame is-portrait' : 'vid-stage-frame'}>
          {isPlaying ? (
            <>
              {activeVideo.portrait && (
                <Image
                  src={activeVideo.posterUrl}
                  alt=""
                  aria-hidden="true"
                  fill
                  sizes="(max-width: 920px) 100vw, 720px"
                  className="vid-stage-blur-bg"
                />
              )}
              <video
                key={activeVideo.videoUrl}
                autoPlay
                controls
                playsInline
                preload="metadata"
                className={activeVideo.portrait ? 'vid-stage-video vid-stage-video-portrait' : 'vid-stage-video'}
              >
                <source src={activeVideo.videoUrl} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setIsPlaying(true)}
              className="vid-facade-btn"
              aria-label={`Play ${activeVideo.title} (${activeVideo.duration})`}
            >
              {activeVideo.portrait ? (
                <>
                  <Image
                    src={activeVideo.posterUrl}
                    alt=""
                    aria-hidden="true"
                    fill
                    sizes="(max-width: 920px) 100vw, 720px"
                    loading="lazy"
                    className="vid-stage-blur-bg"
                  />
                  <div className="vid-portrait-poster-wrap">
                    <Image
                      src={activeVideo.posterUrl}
                      alt={activeVideo.title}
                      fill
                      sizes="(max-width: 920px) 55vw, 240px"
                      loading="lazy"
                      className="vid-portrait-poster-img"
                    />
                  </div>
                </>
              ) : (
                <Image
                  src={activeVideo.posterUrl}
                  alt={activeVideo.title}
                  fill
                  sizes="(max-width: 920px) 100vw, 720px"
                  loading="lazy"
                  style={{ objectFit: 'cover' }}
                />
              )}

              <div className="vid-stage-scrim" aria-hidden="true" />

              <div className="vid-stage-top-meta">
                <span className="vid-stage-pill-gold">
                  {activeIndex === 0 ? 'Featured Field Video' : `Clip ${activeIndex + 1} of ${HOME_VIDEOS.length}`}
                </span>
                <span className="vid-stage-pill-dark">{activeVideo.duration}</span>
              </div>

              <div className="vid-play-center">
                <span className="vid-play-btn" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                <span className="vid-play-label">
                  Play Video ({activeVideo.duration})
                </span>
              </div>
            </button>
          )}
        </div>

        {/* Active Video Info Card */}
        <div className="vid-info-card">
          <div className="vid-info-head">
            <h3 className="vid-info-title">{activeVideo.title}</h3>
            <div className="vid-info-badges">
              <span className="vid-meta-price">{activeVideo.price}</span>
              <span className="vid-meta-dur">{activeVideo.duration}</span>
            </div>
          </div>

          <p className="vid-info-summary">{activeVideo.summary}</p>

          <ul className="vid-info-takeaways">
            {activeVideo.takeaways.map((point) => (
              <li key={point}>
                <span className="vid-check" aria-hidden="true">✓</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="vid-info-actions">
            <Link prefetch={false} href="/quote" className="btn btn-gold vid-action-btn">
              Get Instant Quote
            </Link>
            <a href="tel:678-480-2110" className="btn btn-outline-light vid-action-btn">
              Call (678) 480-2110
            </a>
            <Link prefetch={false} href={activeVideo.videoPageHref} className="vid-transcript-link">
              Read Transcript &amp; Guide &rarr;
            </Link>
            <a
              href="https://www.youtube.com/@fhinspectionsatl"
              target="_blank"
              rel="noopener noreferrer"
              className="vid-transcript-link"
            >
              Watch More on YouTube (@fhinspectionsatl) &rarr;
            </a>
          </div>
        </div>
      </div>

      {/* Playlist Rail Column */}
      <aside className="vid-playlist-col" aria-label="Inspection video playlist">
        <div className="vid-playlist-hdr">
          <span className="vid-playlist-title">Choose a Video ({HOME_VIDEOS.length} Short Clips)</span>
          <Link prefetch={false} href="/videos" className="vid-playlist-all">
            All {HOME_VIDEOS.length} Videos &rarr;
          </Link>
        </div>

        <div className="vid-playlist-list">
          {HOME_VIDEOS.map((vid, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={vid.slug}
                type="button"
                aria-pressed={isActive}
                onClick={() => handleSelectVideo(idx)}
                className={isActive ? 'vid-playlist-item is-active' : 'vid-playlist-item'}
              >
                <span className="vid-thumb">
                  <Image
                    src={vid.posterUrl}
                    alt={vid.shortTitle}
                    fill
                    sizes="(max-width: 920px) 220px, 118px"
                    loading="lazy"
                    style={{ objectFit: 'cover', objectPosition: vid.portrait ? '50% 12%' : 'center' }}
                  />
                  <span className="vid-thumb-dur">{vid.duration}</span>
                </span>
                <span className="vid-item-body">
                  <span className="vid-item-title">{vid.shortTitle}</span>
                  <span className="vid-item-meta">
                    <span className="vid-item-price">{vid.price}</span>
                    {isActive && (
                      <span className="vid-item-status">
                        {isPlaying ? 'Playing' : 'Selected'}
                      </span>
                    )}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
