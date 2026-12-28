import Link from 'next/link';
import Image from 'next/image';

export function TriLogoBar({ subtitle = 'Original Metro Atlanta Field Research' }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '12px',
        padding: '0.65rem 1rem',
        marginBottom: '1.15rem',
        maxWidth: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
        <Link href="/" aria-label="Foresight Home Inspections home">
          <Image
            src="/images/Logopng-small.webp"
            alt="Foresight Home Inspections logo"
            width={134}
            height={40}
            sizes="134px"
            style={{ height: '40px', width: 'auto', display: 'block', filter: 'none' }}
          />
        </Link>
        <span style={{ color: '#CBD5E1', fontSize: '1.1rem' }} aria-hidden="true">|</span>
        <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0F172A' }}>{subtitle}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        <Image
          src="/images/cmi_logo.png"
          alt="Certified Master Inspector seal (CMI #MICB-1082)"
          width={52}
          height={52}
          sizes="52px"
          style={{ width: '52px', height: '52px', objectFit: 'contain', display: 'block' }}
        />
        <Image
          src="/images/cpi_logo.png"
          alt="InterNACHI Certified Professional Inspector seal (#NACHI18051119)"
          width={52}
          height={52}
          sizes="52px"
          style={{ width: '52px', height: '52px', objectFit: 'contain', display: 'block' }}
        />
      </div>
    </div>
  );
}

export function HorizontalBarList({ items, barColor = '#B91C1C', suffix = '%', maxValue = 100 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {items.map((item) => {
        const widthPct = Math.max(2, Math.min(100, (Number(item.value) / maxValue) * 100));
        return (
          <div key={item.label}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: '0.75rem',
                marginBottom: '0.28rem',
                fontSize: '0.94rem',
              }}
            >
              <span style={{ fontWeight: 600, color: '#0F172A' }}>{item.label}</span>
              <span style={{ fontWeight: 700, color: '#1E293B', whiteSpace: 'nowrap' }}>
                {item.value}
                {suffix}
                {item.note ? (
                  <span style={{ fontWeight: 400, color: '#64748B', fontSize: '0.84rem' }}>
                    {' '}({item.note})
                  </span>
                ) : null}
              </span>
            </div>
            <div style={{ width: '100%', height: '14px', background: '#E2E8F0', borderRadius: '999px', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${widthPct}%`,
                  height: '100%',
                  background: item.color || barColor,
                  borderRadius: '999px',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AuthorCredentialBox() {
  return (
    <section
      style={{
        background: '#F8FAFC',
        border: '1px solid #CBD5E1',
        borderRadius: '14px',
        padding: '1.75rem',
        marginTop: '2.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1.5rem',
        alignItems: 'center',
      }}
    >
      <Image
        src="/images/Christopher_Boykin_thumb.webp"
        alt="Christopher Boykin, Certified Master Inspector"
        width={124}
        height={124}
        sizes="124px"
        loading="lazy"
        style={{
          width: '124px',
          height: '124px',
          objectFit: 'cover',
          objectPosition: 'center top',
          borderRadius: '12px',
          border: '2px solid #0F172A',
          flexShrink: 0,
        }}
      />
      <div style={{ flex: '1 1 260px' }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#B91C1C', marginBottom: '0.25rem' }}>
          Lead Author &amp; Field Inspector
        </div>
        <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>
          Christopher Boykin, CMI
        </h3>
        <p style={{ margin: '0 0 0.75rem', color: '#334155', lineHeight: 1.6, fontSize: '0.96rem' }}>
          Founder of Foresight Home Inspections, LLC. Certified Master Inspector (CMI #MICB-1082) and InterNACHI Certified Professional Inspector (#NACHI18051119), serving 87 cities across 20 Metro Atlanta counties with two certified inspectors on every full residential home.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Link href="/about/christopher-boykin" style={{ fontWeight: 700, color: '#0F172A', textDecoration: 'underline' }}>
            Full Credentials &amp; Bio
          </Link>
          <span style={{ color: '#94A3B8' }}>|</span>
          <a href="https://certifiedmasterinspector.org/verify/christopher-boykin-5981" target="_blank" rel="noopener noreferrer" style={{ color: '#334155', textDecoration: 'underline', fontSize: '0.9rem' }}>
            Verify CMI #MICB-1082
          </a>
          <span style={{ color: '#94A3B8' }}>|</span>
          <a href="https://www.nachi.org/certified-inspectors/christopher-boykin-cmi-176873" target="_blank" rel="noopener noreferrer" style={{ color: '#334155', textDecoration: 'underline', fontSize: '0.9rem' }}>
            Verify InterNACHI
          </a>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
        <Image src="/images/cmi_logo.png" alt="CMI seal" width={78} height={78} sizes="78px" loading="lazy" style={{ width: '78px', height: '78px', objectFit: 'contain' }} />
        <Image src="/images/cpi_logo.png" alt="CPI seal" width={78} height={78} sizes="78px" loading="lazy" style={{ width: '78px', height: '78px', objectFit: 'contain' }} />
      </div>
    </section>
  );
}

export function ResearchSeriesNav({ active }) {
  const pages = [
    { slug: 'flagship', href: '/research/atlanta-home-inspection-findings-2026', label: 'Metro Atlanta Study (n=567)' },
    { slug: 'dekalb', href: '/research/dekalb-county-home-inspection-findings', label: 'DeKalb County Findings (n=113)' },
    { slug: 'new-build', href: '/research/atlanta-new-construction-pre-drywall-findings', label: 'New Construction Report (n=104)' },
    { slug: 'repair-credit', href: '/research/metro-atlanta-home-repair-credit-guide', label: 'Repair Credit Guide' },
  ];
  return (
    <nav aria-label="Research reports" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1rem' }}>
      {pages.map((p) => {
        const isCurrent = p.slug === active;
        return (
          <Link
            key={p.slug}
            href={p.href}
            style={{
              padding: '0.38rem 0.78rem',
              borderRadius: '999px',
              fontSize: '0.83rem',
              fontWeight: 700,
              textDecoration: 'none',
              background: isCurrent ? '#0F172A' : '#FFFFFF',
              color: isCurrent ? '#FFFFFF' : '#0F172A',
              border: '1px solid #CBD5E1',
            }}
          >
            {p.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function ResearchCtaBand() {
  return (
    <section
      style={{
        marginTop: '2.5rem',
        background: '#0F172A',
        color: '#FFFFFF',
        borderRadius: '16px',
        padding: '2rem',
        textAlign: 'center',
      }}
    >
      <h2 style={{ color: '#FFFFFF', fontSize: '1.55rem', fontWeight: 800, margin: '0 0 0.65rem' }}>
        Need a Two-Inspector Evaluation Before Your Due Diligence Ends?
      </h2>
      <p style={{ color: '#E2E8F0', maxWidth: '680px', margin: '0 auto 1.35rem', lineHeight: 1.6 }}>
        Single-family homes, pre-listing checks, 11-month builder warranty, and final new construction start From $345 (condos From $295, Phase 1 Pre-Drywall From $275). Every full inspection includes infrared thermal scans, 4K aerial roof photos where safe, and up to $35,000 in combined protection.
      </p>
      <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link href="/quote" className="btn btn-gold" style={{ padding: '0.85rem 1.5rem', fontWeight: 800 }}>
          Get Instant Quote
        </Link>
        <Link href="/repair-credit-calculator" className="btn btn-outline-light" style={{ padding: '0.85rem 1.5rem' }}>
          Repair Credit Calculator
        </Link>
        <a href="tel:6784802110" className="btn btn-outline-light" style={{ padding: '0.85rem 1.5rem' }}>
          Call (678) 480-2110
        </a>
      </div>
    </section>
  );
}
