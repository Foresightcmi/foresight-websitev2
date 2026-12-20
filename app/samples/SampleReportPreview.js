'use client';

import { useState } from 'react';

const SAMPLE_REPORTS = [
  {
    id: 'renovated',
    label: 'Renovated 2-Story Home',
    tag: 'Single Family',
    meta: '220+ Photos • 5 Videos • Thermal Scans',
    summary: 'Full Metro Atlanta buyer inspection with infrared moisture checks, attic and crawlspace findings, and prioritized repair notes.',
    href: '/sample-report/index.html',
    viewerTitle: 'Renovated 2-Story Single Family — 220+ Photos & Thermal Scans',
  },
  {
    id: 'townhome',
    label: '3-Story Brick Townhome',
    tag: 'Under 10 Years',
    meta: '165 Photos • 3 Videos • Thermal + Specs',
    summary: 'Modern townhome report with equipment data-plate ages, infrared ceiling moisture checks, electrical breaker findings, and plain-English steps.',
    href: '/sample-report-townhome/index.html',
    viewerTitle: 'Modern 3-Story Brick Townhome — 165 Photos, 3 Videos & Data Plates',
  },
  {
    id: 'estate',
    label: 'Farmhouse + Detached Garage',
    tag: 'Over 10 Years',
    meta: '205+ Photos • 3 Videos • Outbuilding',
    summary: 'Larger 2-story farmhouse with a separate garage building, patio and driveway findings, third-floor plumbing checks, and exterior drainage notes.',
    href: '/sample-report-estate/index.html',
    viewerTitle: '2-Story Farmhouse + Detached Garage — 205+ Photos & 3 Videos',
  },
  {
    id: 'traditional',
    label: 'Traditional Brick & Siding',
    tag: 'Over 10 Years',
    meta: '180+ Photos • 3 Videos • Thermal Panel',
    summary: 'Classic 2-story home featuring aging roof patch notes, deck safety checks, thermal electrical panel scan, and HVAC cooling findings.',
    href: '/sample-report-traditional/index.html',
    viewerTitle: 'Traditional 2-Story Brick & Siding — 180+ Photos & Thermal Panel Scan',
  },
];

export default function SampleReportPreview() {
  const [selectedId, setSelectedId] = useState(SAMPLE_REPORTS[0].id);
  const [isLoaded, setIsLoaded] = useState(false);

  const activeReport = SAMPLE_REPORTS.find((r) => r.id === selectedId) || SAMPLE_REPORTS[0];

  const handleSelectReport = (id) => {
    setSelectedId(id);
  };

  return (
    <div>
      {/* 4-Home Style Switcher */}
      <div
        role="tablist"
        aria-label="Choose a sample inspection report by home style"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '0.85rem',
          marginBottom: '1.25rem',
        }}
      >
        {SAMPLE_REPORTS.map((report) => {
          const isActive = report.id === selectedId;
          return (
            <button
              key={report.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectReport(report.id)}
              style={{
                textAlign: 'left',
                padding: '1rem 1.1rem',
                borderRadius: '0.75rem',
                cursor: 'pointer',
                border: isActive ? '2px solid var(--color-gold)' : '1px solid #CBD5E1',
                background: isActive ? '#0F172A' : '#F8FAFC',
                color: isActive ? '#FFFFFF' : '#0F172A',
                boxShadow: isActive ? '0 8px 20px rgba(15, 23, 42, 0.2)' : 'none',
                transition: 'border-color 0.15s ease, background 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    padding: '0.18rem 0.5rem',
                    borderRadius: '999px',
                    background: isActive ? 'rgba(212, 175, 55, 0.22)' : '#E2E8F0',
                    color: isActive ? 'var(--color-gold)' : '#334155',
                  }}
                >
                  {report.tag}
                </span>
                {isActive && (
                  <span style={{ fontSize: '0.72rem', color: 'var(--color-gold)', fontWeight: 700 }}>
                    Selected
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.98rem', fontWeight: 800, marginBottom: '0.25rem', lineHeight: 1.3 }}>
                {report.label}
              </div>
              <div style={{ fontSize: '0.78rem', color: isActive ? '#CBD5E1' : '#475569', lineHeight: 1.4 }}>
                {report.meta}
              </div>
            </button>
          );
        })}
      </div>

      {/* Viewer Frame */}
      <div style={{ position: 'relative', borderRadius: '1rem', overflow: 'hidden', border: '1px solid #CBD5E1', boxShadow: '0 10px 30px rgba(0,0,0,0.15)', background: '#0F172A' }}>
        <div style={{ background: '#1E293B', padding: '0.75rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#EF4444', display: 'inline-block' }}></span>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#F59E0B', display: 'inline-block' }}></span>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }}></span>
            <span style={{ color: '#CBD5E1', fontSize: '0.85rem', marginLeft: '0.75rem', fontFamily: 'monospace' }}>
              {activeReport.viewerTitle}
            </span>
          </div>
          <a
            href={activeReport.href}
            target="_blank"
            rel="nofollow noopener noreferrer"
            style={{ color: 'var(--color-gold)', fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none' }}
          >
            Open Full Screen in New Window ↗
          </a>
        </div>

        {isLoaded ? (
          <iframe
            key={activeReport.href}
            src={activeReport.href}
            title={`Foresight Home Inspections Sample Report — ${activeReport.label}`}
            style={{
              width: '100%',
              height: '680px',
              border: 'none',
              display: 'block',
              backgroundColor: '#ffffff',
            }}
          />
        ) : (
          <div
            style={{
              minHeight: '420px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '3rem 1.5rem',
              textAlign: 'center',
              background: 'radial-gradient(circle at center, #1E293B 0%, #0F172A 100%)',
              color: '#FFFFFF',
            }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(212, 175, 55, 0.15)', border: '1px solid rgba(212, 175, 55, 0.45)', color: 'var(--color-gold)', padding: '0.35rem 1rem', borderRadius: '999px', fontSize: '0.82rem', fontWeight: 700, marginBottom: '1.25rem' }}>
              {activeReport.tag} &bull; {activeReport.meta}
            </div>
            <h3 style={{ color: '#FFFFFF', fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.75rem', maxWidth: '640px' }}>
              {activeReport.label}
            </h3>
            <p style={{ color: '#CBD5E1', fontSize: '1rem', maxWidth: '620px', lineHeight: 1.6, marginBottom: '1.75rem' }}>
              {activeReport.summary}
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setIsLoaded(true)}
                className="btn btn-primary"
                style={{ padding: '0.9rem 2rem', fontSize: '1rem', fontWeight: 700, cursor: 'pointer' }}
              >
                Launch Interactive Report Preview &rarr;
              </button>
              <a
                href={activeReport.href}
                target="_blank"
                rel="nofollow noopener noreferrer"
                className="btn btn-outline"
                style={{ padding: '0.9rem 1.75rem', fontSize: '1rem', fontWeight: 700, borderColor: 'var(--color-gold)', color: 'var(--color-gold)' }}
              >
                Open Full Screen Report ↗
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
