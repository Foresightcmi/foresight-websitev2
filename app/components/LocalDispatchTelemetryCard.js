import fs from 'node:fs';
import path from 'node:path';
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

export default function LocalDispatchTelemetryCard({ cityName, citySlug, countyName, zip }) {
  const telemetry = loadTelemetry();
  if (!telemetry) return null;

  const bareCounty = (countyName || 'Fulton').replace(/\s+County$/i, '').trim();
  const corridor = telemetry.countyCorridors?.[bareCounty] || {
    highwayCorridors: 'I-75 / I-85 / I-285 Metro Corridors',
    primaryHousingEras: 'Historic residences to new builds',
    topSystemFocus: 'structural, roof, HVAC, plumbing, electrical',
  };
  const cityCount = citySlug ? telemetry.cityCounts?.[citySlug] : null;
  const countyCount = corridor.inspectedCount;
  const areaLabel = cityName ? `${cityName}${zip ? ` (ZIP ${zip})` : ''}` : `${bareCounty} County`;

  let experienceLine = `${telemetry.totalCompletedInspections}+ Metro Atlanta properties inspected across 20 counties`;
  if (cityCount >= 3 && countyCount >= 3) {
    experienceLine = `${cityCount}+ completed inspections logged in ${cityName} (${countyCount}+ across ${bareCounty} County)`;
  } else if (countyCount >= 3) {
    experienceLine = `${countyCount}+ completed inspections logged across ${bareCounty} County (${telemetry.totalCompletedInspections}+ Metro Atlanta total)`;
  }

  return (
    <section style={{ background: '#0B1120', color: '#F8FAFC', padding: '1.75rem 0', borderBottom: '1px solid rgba(212, 175, 55, 0.25)' }}>
      <div className="container" style={{ maxWidth: '950px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', alignItems: 'center' }}>
          <div>
            <div style={{ color: 'var(--color-gold)', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
              Active Corridor Dispatch &bull; {areaLabel}
            </div>
            <p style={{ margin: 0, fontSize: '0.94rem', color: '#E2E8F0', lineHeight: 1.5 }}>
              Two-inspector deployment via <strong>{corridor.highwayCorridors}</strong> covering {corridor.primaryHousingEras}.
            </p>
          </div>
          <div>
            <div style={{ color: '#94A3B8', fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.35rem' }}>
              Verified Field Experience
            </div>
            <p style={{ margin: 0, fontSize: '0.94rem', color: '#FFFFFF', lineHeight: 1.5 }}>
              <strong>{experienceLine}</strong> — focusing on {corridor.topSystemFocus}.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{ fontSize: '0.84rem', color: '#CBD5E1', lineHeight: 1.45 }}>
              <strong style={{ color: 'var(--color-gold)' }}>$1,250–$14,200+</strong> typical Georgia Repair Amendment leverage (Homes From $345 &bull; Condos From $295)
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <Link href="/quote" className="btn btn-primary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}>Instant Quote</Link>
              <Link href="/repair-credit-calculator" className="btn btn-outline" style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem', borderColor: 'var(--color-gold)', color: 'var(--color-gold)' }}>Repair Calculator</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
