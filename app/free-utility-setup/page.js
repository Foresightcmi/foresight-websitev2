import Link from 'next/link';
import Image from 'next/image';

export const metadata = {
  title: { absolute: 'Free Utility Concierge Setup Atlanta | Foresight' },
  description: 'Every Foresight home inspection in Metro Atlanta includes free Utilities Plus Concierge access to set up power, water, gas, and internet in one call.',
  alternates: {
    canonical: 'https://www.fhinspectionsatl.com/free-utility-setup',
  },
  openGraph: {
    title: 'Free Utility Concierge Setup Atlanta | Foresight',
    description: 'Every inspection includes a free concierge service to help you set up utilities with one phone call.',
    url: 'https://www.fhinspectionsatl.com/free-utility-setup',
    type: 'website',
    images: [{ url: 'https://www.fhinspectionsatl.com/opengraph-image', width: 1200, height: 630, alt: 'Free Utility Concierge Setup Atlanta' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Utility Concierge Setup Atlanta | Foresight',
    description: 'Every Foresight home inspection in Metro Atlanta includes free Utilities Plus Concierge access to set up power, water, gas, and internet in one call.',
    images: ['https://www.fhinspectionsatl.com/opengraph-image'],
  },
};

export default function FreeUtilitySetupPage() {
  return (
    <>
      <section className="hero" style={{ position: 'relative', minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', padding: '6rem 0 5rem' }}>
        <Image
          src="/images/luxury-home.jpg"
          alt="Atlanta Home Buying Utility Setup"
          fill
          priority
          style={{ objectFit: 'cover', objectPosition: 'center' }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(15,23,42,0.85) 0%, rgba(15,23,42,0.7) 100%)', zIndex: 1 }} />
        
        <div className="container" style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.15)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', marginBottom: '1.5rem', display: 'inline-block' }}>
            INCLUDED BUYER PERK
          </span>
          <h1 style={{ color: '#FFF', fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 800, marginBottom: '1rem', lineHeight: 1.1 }}>
            Moving Just Got <span style={{ color: 'var(--color-gold)' }}>Easier.</span>
          </h1>
          <p style={{ color: '#E2E8F0', fontSize: '1.25rem', maxWidth: '700px', margin: '0 auto 2.5rem', lineHeight: 1.6 }}>
            Closing week is busy enough without sitting on hold with five utility companies. Every Foresight home inspection includes free Utilities Plus Concierge access so one call handles your setup.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-gold" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
              Book Your Inspection &rarr;
            </a>
            <Link href="/services" className="btn btn-outline-light" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>
              View All Included Perks
            </Link>
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <div className="grid grid-2" style={{ gap: '4rem', alignItems: 'center' }}>
            <div>
              <span className="badge">Save Time & Stress</span>
              <h2 style={{ fontSize: '2.25rem', marginBottom: '1.5rem', marginTop: '1rem', lineHeight: 1.2 }}>
                Skip the Hold Music. <br /> Let a Concierge Handle It.
              </h2>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                The last two weeks before closing pile up fast. Between packing boxes, signing lender paperwork, and lining up movers, calling five utility companies is the last chore you need.
              </p>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '2rem' }}>
                That&apos;s why we teamed up with <strong>Utilities Plus</strong>. Once your inspection is paid, you&apos;ll get an email intro to their concierge team. They&apos;ll compare local providers at your new address and get everything turned on for you.
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 2rem 0', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.1rem', fontWeight: 500 }}><span style={{ color: '#10B981', fontWeight: 800 }}>✓</span> Electricity & Gas</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.1rem', fontWeight: 500 }}><span style={{ color: '#10B981', fontWeight: 800 }}>✓</span> Water & Trash Services</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.1rem', fontWeight: 500 }}><span style={{ color: '#10B981', fontWeight: 800 }}>✓</span> High-Speed Internet & Cable</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.1rem', fontWeight: 500 }}><span style={{ color: '#10B981', fontWeight: 800 }}>✓</span> Home Security Systems</li>
              </ul>
            </div>
            <div style={{ background: 'var(--color-gray-light)', padding: '3rem', borderRadius: 'var(--radius-lg)', borderTop: '6px solid var(--color-gold)', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>How It Works (100% Free)</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ background: 'var(--color-red)', color: 'white', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', flexShrink: 0 }}>1</div>
                  <div>
                    <h4 style={{ marginBottom: '0.25rem' }}>Book Your Inspection</h4>
                    <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '0.95rem' }}>Schedule your home inspection with our two-inspector team.</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ background: 'var(--color-red)', color: 'white', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', flexShrink: 0 }}>2</div>
                  <div>
                    <h4 style={{ marginBottom: '0.25rem' }}>Get Introduced</h4>
                    <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '0.95rem' }}>After payment, you&apos;ll get a quick email intro to the Utilities Plus team.</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ background: 'var(--color-red)', color: 'white', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', flexShrink: 0 }}>3</div>
                  <div>
                    <h4 style={{ marginBottom: '0.25rem' }}>One Phone Call</h4>
                    <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '0.95rem' }}>Take one short call with your concierge. They&apos;ll compare local options and connect everything together.</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ background: 'var(--color-red)', color: 'white', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', flexShrink: 0 }}>4</div>
                  <div>
                    <h4 style={{ marginBottom: '0.25rem' }}>Move In Ready</h4>
                    <p style={{ color: 'var(--color-gray-dark)', margin: 0, fontSize: '0.95rem' }}>Walk into your new home with the lights on and the Wi-Fi working.</p>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(212,175,55,0.1)', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-gray-dark)' }}>
                <em>Rather set up utilities yourself? No problem. The intro email includes a one-click opt-out link.</em>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section bg-slate" style={{ background: 'var(--color-slate-dark)', color: 'white', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Ready to Book Your Inspection?</h2>
          <p style={{ fontSize: '1.15rem', color: '#94A3B8', marginBottom: '2.5rem' }}>
            You get two certified inspectors, $35,000 in combined protection, and free utility setup with every primary home inspection.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ padding: '1.25rem 2.5rem', fontSize: '1.1rem' }}>
              Schedule Your Inspection &rarr;
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
