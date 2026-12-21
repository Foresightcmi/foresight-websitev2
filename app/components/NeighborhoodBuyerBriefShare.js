'use client';

import { useState } from 'react';

export default function NeighborhoodBuyerBriefShare({ hoodName, city, county, era, slug, topDefects = [] }) {
  const [copied, setCopied] = useState(false);

  const checks = topDefects.slice(0, 3);
  const numbered = checks.map((t, i) => `${i + 1}) ${t}`).join(', ');
  const briefText = `${hoodName} (${city}, ${county} County • ${era}) — Top 3 Georgia due-diligence checks: ${numbered}. Two certified inspectors From $345 (condos From $295; -$25 Verified GA Realtor courtesy discount with active GREC #; brick/siding/frame homes only, no stucco/EIFS): https://www.fhinspectionsatl.com/neighborhoods/${slug} | (678) 480-2110`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(briefText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      style={{
        marginTop: '1rem',
        background: '#F8FAFC',
        border: '1px solid #CBD5E1',
        borderLeft: '4px solid var(--color-gold)',
        borderRadius: '10px',
        padding: '1rem 1.25rem',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.85rem',
      }}
    >
      <div style={{ flex: '1 1 280px' }}>
        <strong style={{ display: 'block', color: '#0F172A', fontSize: '0.94rem', marginBottom: '0.15rem' }}>
          Realtor &amp; Buyer Share Tool — {hoodName}
        </strong>
        <span style={{ color: '#475569', fontSize: '0.84rem', lineHeight: 1.45 }}>
          Send a 4-line {hoodName} due-diligence checklist straight to your buyer or co-buyer.
        </span>
      </div>
      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={handleCopy}
          className="btn btn-outline"
          style={{
            minHeight: '44px',
            display: 'inline-flex',
            alignItems: 'center',
            padding: '0.5rem 1rem',
            fontSize: '0.86rem',
            fontWeight: 700,
            borderColor: '#0F172A',
            color: '#0F172A',
            background: '#FFFFFF',
            cursor: 'pointer',
          }}
        >
          {copied ? 'Copied Buyer Brief' : 'Copy Buyer Due-Diligence Brief'}
        </button>
        <a
          href={`sms:?&body=${encodeURIComponent(briefText)}`}
          className="btn btn-primary"
          style={{
            minHeight: '44px',
            display: 'inline-flex',
            alignItems: 'center',
            padding: '0.5rem 1rem',
            fontSize: '0.86rem',
            fontWeight: 700,
            textDecoration: 'none',
          }}
        >
          Text Brief to My Buyer
        </a>
      </div>
    </div>
  );
}
