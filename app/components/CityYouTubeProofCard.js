import fs from 'node:fs';
import path from 'node:path';
import { findMatchingCityVideo, buildVideoObjectSchema } from '../../lib/youtubeCityMatch';

function loadYouTubeEmbeds() {
  try {
    const filePath = path.join(process.cwd(), 'data', 'youtube-city-embeds.json');
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

export default function CityYouTubeProofCard({ citySlug, serviceSlug, cityName }) {
  const embedsData = loadYouTubeEmbeds();
  const video = findMatchingCityVideo({ embedsData, citySlug, serviceSlug });
  if (!video) return null;

  const videoSchema = buildVideoObjectSchema(video, cityName);
  const embedSrc = `https://www.youtube-nocookie.com/embed/${video.videoId}?rel=0`;
  const watchUrl = `https://www.youtube.com/watch?v=${video.videoId}`;

  return (
    <section
      aria-label={`Foresight Home Inspections Video Walkthrough for ${cityName || 'Metro Atlanta'}`}
      style={{
        background: '#FFFFFF',
        padding: '2.5rem 0',
        borderTop: '1px solid #E2E8F0',
      }}
    >
      {videoSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema).replace(/</g, '\\u003c') }}
        />
      )}
      <div className="container" style={{ maxWidth: '900px' }}>
        <div
          style={{
            background: '#F8FAFC',
            border: '1px solid #CBD5E1',
            borderLeft: '5px solid var(--color-red)',
            borderRadius: 'var(--radius-md)',
            padding: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.85rem' }}>
            <div>
              <span style={{ display: 'inline-block', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#991B1B', background: '#FEE2E2', padding: '0.18rem 0.55rem', borderRadius: '4px', marginBottom: '0.35rem' }}>
                Field Video Proof &bull; @fhinspectionsatl
              </span>
              <h2 style={{ fontSize: '1.25rem', color: '#0F172A', margin: 0, fontWeight: 800 }}>
                {video.title}
              </h2>
            </div>
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: '0.86rem', color: '#0F172A', fontWeight: 700, textDecoration: 'underline' }}
            >
              Watch on YouTube &rarr;
            </a>
          </div>
          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '16 / 9',
              background: '#0F172A',
              borderRadius: '8px',
              overflow: 'hidden',
              border: '1px solid #CBD5E1',
            }}
          >
            <iframe
              title={video.title}
              src={embedSrc}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                border: 0,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
