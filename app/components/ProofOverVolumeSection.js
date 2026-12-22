import Link from 'next/link';

export default function ProofOverVolumeSection({ compact = false }) {
  return (
    <div
      id="boutique-vs-franchise"
      style={{
        marginTop: compact ? '2.25rem' : '2.75rem',
        background: '#0F172A',
        color: '#F8FAFC',
        borderRadius: '14px',
        padding: compact ? '1.75rem 1.5rem' : '2.25rem 2rem',
        border: '1px solid rgba(212, 175, 55, 0.35)',
        boxShadow: '0 16px 32px -12px rgba(15, 23, 42, 0.35)',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          fontSize: '0.75rem',
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#D4AF37',
          marginBottom: '0.6rem',
        }}
      >
        Why Review Count Doesn&apos;t Tell the Whole Story
      </div>

      <h3
        style={{
          fontSize: compact ? '1.35rem' : '1.65rem',
          fontWeight: 800,
          color: '#FFFFFF',
          lineHeight: 1.25,
          margin: '0 0 0.75rem 0',
        }}
      >
        Boutique CMI Two-Inspector Team vs. 1,000-Review Franchise Roulette
      </h3>

      <p
        style={{
          color: '#CBD5E1',
          fontSize: '0.96rem',
          lineHeight: 1.65,
          margin: '0 0 1.4rem 0',
          maxWidth: '780px',
        }}
      >
        When a large Atlanta inspection franchise shows 1,000+ reviews, those ratings come from dozens of rotating inspectors over many years. You can&apos;t pick who walks through your door, and you often get whoever has an open calendar slot. Foresight works differently: you get a focused, founder-led two-inspector team with verified field volume and board credentials on every house.
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          marginBottom: '1.4rem',
        }}
      >
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(148, 163, 184, 0.22)',
            borderRadius: '10px',
            padding: '1rem 1.1rem',
          }}
        >
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#D4AF37', marginBottom: '0.35rem' }}>
            Zero Inspector Roulette
          </div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#E2E8F0', lineHeight: 1.55 }}>
            Led by Christopher Boykin (CMI #MICB-1082, requiring 1,000+ fee-paid inspections or equivalent hours). Two certified inspectors walk your property together.
          </p>
        </div>

        <div
          style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(148, 163, 184, 0.22)',
            borderRadius: '10px',
            padding: '1rem 1.1rem',
          }}
        >
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#D4AF37', marginBottom: '0.35rem' }}>
            582+ Verified Local Reports
          </div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#E2E8F0', lineHeight: 1.55 }}>
            582 completed Metro Atlanta inspection reports across 94 cities and 20 counties, tracked from real local field records (not pooled multi-state franchise totals).
          </p>
        </div>

        <div
          style={{
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(148, 163, 184, 0.22)',
            borderRadius: '10px',
            padding: '1rem 1.1rem',
          }}
        >
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#D4AF37', marginBottom: '0.35rem' }}>
            Included Proof &amp; Protection
          </div>
          <p style={{ margin: 0, fontSize: '0.88rem', color: '#E2E8F0', lineHeight: 1.55 }}>
            Calibrated infrared thermal scans, 4K aerial roof photos, same-day interactive digital report, and $35,000 combined protection From $345.
          </p>
        </div>
      </div>

      <div
        id="aeo-franchise-comparison"
        style={{
          background: 'rgba(15, 23, 42, 0.6)',
          borderLeft: '3px solid #D4AF37',
          padding: '0.9rem 1.1rem',
          borderRadius: '0 8px 8px 0',
          marginBottom: '1.2rem',
        }}
      >
        <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.3rem' }}>
          How do you choose between a large 1,000-review franchise and a boutique Certified Master Inspector team in Atlanta?
        </div>
        <p style={{ margin: 0, fontSize: '0.87rem', color: '#CBD5E1', lineHeight: 1.55 }}>
          Ask three quick questions before you book: who will actually walk the house, how many inspectors check the roof and mechanical systems, and whether thermal imaging and a post-closing warranty cost extra. A boutique two-inspector CMI team keeps quality consistent from start to finish without extra upcharges.
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
        <Link
          href="/quote"
          prefetch={false}
          className="btn btn-gold"
          style={{ padding: '0.7rem 1.35rem', fontSize: '0.9rem', fontWeight: 700 }}
        >
          Get an Instant Quote (From $345)
        </Link>
        <Link
          href="/samples"
          prefetch={false}
          className="btn btn-outline-light"
          style={{ padding: '0.7rem 1.25rem', fontSize: '0.9rem', fontWeight: 600 }}
        >
          Inspect a Real Sample Report
        </Link>
        <span style={{ fontSize: '0.82rem', color: '#94A3B8' }}>
          Questions? Call <a href="tel:6784802110" style={{ color: '#FDE68A', fontWeight: 700, textDecoration: 'none' }}>(678) 480-2110</a>
        </span>
      </div>
    </div>
  );
}
