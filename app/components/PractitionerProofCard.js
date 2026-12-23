import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';
import Link from 'next/link';

let cachedTelemetry = null;
function loadTelemetry() {
  if (cachedTelemetry) return cachedTelemetry;
  try {
    const file = path.join(process.cwd(), 'data', 'local-field-telemetry.json');
    cachedTelemetry = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    cachedTelemetry = null;
  }
  return cachedTelemetry;
}

export default function PractitionerProofCard({ cityName, citySlug, countyName }) {
  const telemetry = loadTelemetry();
  const bareCounty = (countyName || '').replace(/\s+County$/i, '').trim();
  const totalReports = telemetry?.totalCompletedInspections || 569;
  const countyCount = bareCounty ? telemetry?.countyCorridors?.[bareCounty]?.inspectedCount : null;
  const cityCount = citySlug ? telemetry?.cityCounts?.[citySlug] : null;

  let areaExperience = `${totalReports}+ completed Metro Atlanta inspections across 20 counties`;
  if (cityName && cityCount >= 3 && countyCount >= 3) {
    areaExperience = `${cityCount}+ completed inspections in ${cityName} (${countyCount}+ in ${bareCounty} County, ${totalReports}+ Metro Atlanta total)`;
  } else if (bareCounty && countyCount >= 3) {
    areaExperience = `${countyCount}+ completed inspections in ${bareCounty} County (${totalReports}+ Metro Atlanta total)`;
  }

  return (
    <section
      aria-label="Lead Inspector Credentials and Two-Inspector Team"
      style={{
        background: '#F8FAFC',
        padding: '2.5rem 0',
        borderTop: '1px solid #E2E8F0',
        borderBottom: '1px solid #E2E8F0',
      }}
    >
      <div className="container" style={{ maxWidth: '900px' }}>
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderLeft: '5px solid #0F172A',
            borderRadius: 'var(--radius-md)',
            padding: '1.75rem',
            boxShadow: '0 4px 12px rgba(15, 23, 42, 0.05)',
          }}
        >
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ flex: '0 0 auto' }}>
              <Image
                src="/images/Christopher_Boykin.webp"
                alt="Christopher Boykin, Certified Master Inspector leading Foresight Home Inspections"
                width={160}
                height={96}
                loading="lazy"
                sizes="160px"
                style={{
                  width: '160px',
                  height: '96px',
                  objectFit: 'cover',
                  objectPosition: 'center 20%',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  display: 'block',
                }}
              />
            </div>
            <div style={{ flex: '1 1 300px' }}>
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: '#991B1B',
                  background: '#FEE2E2',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '4px',
                  marginBottom: '0.45rem',
                }}
              >
                Verified Lead Inspector &bull; Georgia Has No State License
              </span>
              <h2 style={{ fontSize: '1.3rem', color: '#0F172A', margin: '0 0 0.45rem', fontWeight: 800 }}>
                Christopher Boykin, Certified Master Inspector&reg; (CMI #MICB-1082)
              </h2>
              <p style={{ margin: '0 0 0.75rem', fontSize: '0.94rem', color: '#334155', lineHeight: 1.6 }}>
                Because Georgia doesn&apos;t license home inspectors, independent verification matters. Every inspection follows InterNACHI rules overseen by Christopher Boykin, backed by <strong>{areaExperience}</strong>.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem 1.15rem', fontSize: '0.86rem' }}>
                <a
                  href="https://certifiedmasterinspector.org/verify/christopher-boykin-5981"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#0F172A', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '3px' }}
                >
                  Verify CMI #MICB-1082 &rarr;
                </a>
                <a
                  href="https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#0F172A', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '3px' }}
                >
                  Verify InterNACHI #NACHI18051119 &rarr;
                </a>
                <Link
                  href="/about/christopher-boykin"
                  prefetch={false}
                  style={{ color: '#B91C1C', fontWeight: 700, textDecoration: 'underline', textUnderlineOffset: '3px' }}
                >
                  Full Inspector Bio &amp; CV &rarr;
                </Link>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: '1.25rem',
              paddingTop: '1rem',
              borderTop: '1px solid #E2E8F0',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '0.85rem',
            }}
          >
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.85rem 1rem' }}>
              <strong style={{ display: 'block', fontSize: '0.84rem', color: '#0F172A', marginBottom: '0.2rem' }}>
                Inspector 1: Structure, Roof &amp; Exterior
              </strong>
              <span style={{ fontSize: '0.86rem', color: '#334155', lineHeight: 1.5 }}>
                Roof coverings, 4K aerial roof scans, siding, flashing, drainage grading, foundation walls, crawlspace framing, and attic decking.
              </span>
            </div>
            <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '6px', padding: '0.85rem 1rem' }}>
              <strong style={{ display: 'block', fontSize: '0.84rem', color: '#0F172A', marginBottom: '0.2rem' }}>
                Inspector 2: Mechanical, Electrical &amp; Thermal
              </strong>
              <span style={{ fontSize: '0.86rem', color: '#334155', lineHeight: 1.5 }}>
                Breaker panels, GFCI/AFCI safety checks, HVAC heating/cooling load tests, water heaters, supply and drain lines, plus calibrated infrared thermal scans.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
