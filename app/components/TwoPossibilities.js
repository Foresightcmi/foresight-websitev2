import Link from 'next/link';

export default function TwoPossibilities() {
  return (
    <section className="section" style={{ background: '#0F172A', color: '#FFFFFF', padding: '5rem 0', position: 'relative', overflow: 'hidden' }}>
      {/* Subtle background glow */}
      <div style={{ position: 'absolute', top: '-10%', left: '50%', transform: 'translateX(-50%)', width: '800px', height: '400px', background: 'radial-gradient(circle, rgba(212,175,55,0.08) 0%, rgba(15,23,42,0) 70%)', pointerEvents: 'none' }} />

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        {/* Section Header */}
        <div className="section-title text-center" style={{ marginBottom: '3.5rem' }}>
          <span className="badge" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#F87171', border: '1px solid rgba(239, 68, 68, 0.4)', padding: '0.45rem 1.25rem', borderRadius: '2rem', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.06em', display: 'inline-block', marginBottom: '1.25rem' }}>
            GEORGIA CONSUMER ADVISORY: ZERO STATE LICENSING REQUIRED
          </span>
          <h2 style={{ fontSize: 'clamp(2rem, 4vw, 2.75rem)', fontWeight: 800, color: '#FFFFFF', lineHeight: 1.2, marginBottom: '1rem', letterSpacing: '-0.02em' }}>
            The Two Possibilities on Inspection Day<br />
            <span style={{ color: 'var(--color-gold)' }}>Which Will You Choose for Your Investment?</span>
          </h2>
          <p style={{ color: '#94A3B8', maxWidth: '780px', margin: '0 auto', fontSize: '1.1rem', lineHeight: 1.7 }}>
            Most homebuyers don&rsquo;t realize that <strong>Georgia doesn&apos;t license home inspectors</strong>. Anyone can legally inspect a house without passing a state exam. When you book an inspection in Metro Atlanta, you&apos;re really choosing between two very different experiences.
          </p>
        </div>

        {/* The Two Possibilities Contrast Grid */}
        <div className="grid grid-2" style={{ gap: '2rem', alignItems: 'stretch', marginBottom: '3.5rem' }}>
          
          {/* Possibility 1: The Unvetted Solo Inspector Gamble */}
          <div style={{ background: 'rgba(30, 41, 59, 0.65)', border: '1px solid rgba(239, 68, 68, 0.4)', borderRadius: 'var(--radius-lg)', padding: '2.5rem 2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', boxShadow: '0 8px 30px rgba(0,0,0,0.35)' }}>
            <div style={{ position: 'absolute', top: '-13px', left: '24px', background: '#DC2626', color: '#FFFFFF', fontSize: '0.75rem', fontWeight: 800, padding: '0.25rem 0.9rem', borderRadius: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              POSSIBILITY A &bull; THE $15,000+ GAMBLE
            </div>
            <div>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#F87171', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
                The Unvetted Solo Inspector
              </h3>
              <p style={{ color: '#CBD5E1', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.5rem', borderBottom: '1px solid rgba(239, 68, 68, 0.2)', paddingBottom: '1rem' }}>
                A solo operator working without board credentials. Seems inexpensive on paper, but risks catastrophic hidden repair costs after closing.
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.92rem', color: '#E2E8F0' }}>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: '#EF4444', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1 }}>✗</span>
                  <div>
                    <strong style={{ color: '#FFFFFF' }}>Unlicensed &amp; Unverified in Georgia:</strong> No state exam or criminal background vetting required. Anyone with a flashlight can claim to be an expert.
                  </div>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: '#EF4444', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1 }}>✗</span>
                  <div>
                    <strong style={{ color: '#FFFFFF' }}>Severe 4+ Hour Fatigue:</strong> One person inspecting a 3,000 sq ft home alone for 4 hours in a 130&deg;F Georgia attic gets exhausted, missing critical structural defects and active roof leaks.
                  </div>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: '#EF4444', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1 }}>✗</span>
                  <div>
                    <strong style={{ color: '#FFFFFF' }}>Drywall-Blind (No Thermal Imaging):</strong> Uses only basic visual flashlights. Hidden plumbing leaks, insulation voids, and overheating electrical breakers remain completely invisible.
                  </div>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: '#EF4444', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1 }}>✗</span>
                  <div>
                    <strong style={{ color: '#FFFFFF' }}>Slow 48–72 Hour Turnaround:</strong> You lose 2 to 3 days of your 5-to-10 day Georgia due diligence window waiting on a PDF, leaving less time to negotiate repair credits.
                  </div>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: '#EF4444', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1 }}>✗</span>
                  <div>
                    <strong style={{ color: '#FFFFFF' }}>$0 Post-Closing Warranty:</strong> If the HVAC fails or the roof leaks 3 weeks after moving in, you are entirely on your own with an unexpected $8,000 to $15,000 repair bill.
                  </div>
                </li>
              </ul>
            </div>
            <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 'var(--radius-md)', fontSize: '0.88rem', color: '#FCA5A5', lineHeight: 1.5 }}>
              <strong>The Cost:</strong> A minor $50 upfront savings can easily result in thousands in undiscovered repairs after you take title.
            </div>
          </div>

          {/* Possibility 2: The Certified Master Inspector Dual-Team Standard */}
          <div style={{ background: 'linear-gradient(145deg, #1E293B, #0F172A)', border: '2px solid var(--color-gold)', borderRadius: 'var(--radius-lg)', padding: '2.5rem 2rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', boxShadow: '0 12px 35px rgba(212, 175, 55, 0.2)' }}>
            <div style={{ position: 'absolute', top: '-13px', right: '24px', background: 'var(--color-gold)', color: '#0F172A', fontSize: '0.75rem', fontWeight: 800, padding: '0.25rem 0.9rem', borderRadius: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              POSSIBILITY B &bull; THE FORESIGHT CMI STANDARD
            </div>
            <div>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-gold)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
                Board-Certified Master Inspector &bull; Dual Team
              </h3>
              <p style={{ color: '#E2E8F0', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1.5rem', borderBottom: '1px solid rgba(212, 175, 55, 0.25)', paddingBottom: '1rem' }}>
                Led by Christopher Boykin, CMI® (top 1% to 3% nationwide), with two certified inspectors on every home and up to $35,000 in combined protection.
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.92rem', color: '#F1F5F9' }}>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: '#22C55E', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1 }}>✓</span>
                  <div>
                    <strong style={{ color: '#FFFFFF' }}>Top 1% Board-Certified CMI:</strong> Peer-reviewed and credentialed by the Master Inspector Certification Board with 1,000+ verified inspections, zero criminal record, and advanced building science mastery.
                  </div>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: '#22C55E', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1 }}>✓</span>
                  <div>
                    <strong style={{ color: '#FFFFFF' }}>Two Certified Inspectors on Every Job:</strong> Dual-coverage splits the property simultaneously (interior vs. exterior), delivering dedicated attention to every system with twice the eyes, zero fatigue, and showing-friendly efficiency.
                  </div>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: '#22C55E', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1 }}>✓</span>
                  <div>
                    <strong style={{ color: '#FFFFFF' }}>Calibrated Infrared Thermal &amp; 4K Aerial Included:</strong> Infrared thermal cameras spot hidden leaks, missing insulation, and hot breakers. 4K aerial scans inspect steep roofs and chimney flashings safely at no extra charge.
                  </div>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: '#22C55E', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1 }}>✓</span>
                  <div>
                    <strong style={{ color: '#FFFFFF' }}>Same-Day Report &amp; Digital Repair Request Builder:</strong> You&apos;ll get your interactive digital report the same day (always within 24 hours), complete with our Digital Repair Request Builder for your Georgia Repair Amendment.
                  </div>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: '#22C55E', fontWeight: 800, fontSize: '1.1rem', lineHeight: 1 }}>✓</span>
                  <div>
                    <strong style={{ color: '#FFFFFF' }}>Up to $35,000 in Protection:</strong> Our $10,000 Elite Master Warranty ($0 deductible) covering appliances, structural elements, HVAC, plumbing, electrical, mold, and roof + InterNACHI&rsquo;s $25,000 Honor Guarantee.
                  </div>
                </li>
              </ul>
            </div>
            <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <a
                href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-gold"
                style={{ flex: '1 1 200px', textAlign: 'center', padding: '0.9rem 1.5rem', fontWeight: 700 }}
              >
                Schedule Inspection Now
              </a>
              <Link
                href="/quote"
                className="btn btn-outline"
                style={{ flex: '1 1 160px', textAlign: 'center', padding: '0.9rem 1.5rem', borderColor: '#FFFFFF', color: '#FFFFFF' }}
              >
                Instant Price Calculator →
              </Link>
            </div>
          </div>

        </div>

        {/* What Is a Certified Master Inspector (CMI®)? Credential Deep Dive */}
        <div style={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid rgba(212, 175, 55, 0.35)', borderRadius: 'var(--radius-lg)', padding: '2.5rem', backdropFilter: 'blur(8px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(212, 175, 55, 0.15)', border: '1px solid rgba(212, 175, 55, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-gold)', fontWeight: 800, fontSize: '0.9rem' }}>CMI</div>
            <div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF', margin: 0 }}>
                What Is a Certified Master Inspector (CMI®)?
              </h3>
              <p style={{ color: 'var(--color-gold)', margin: 0, fontSize: '0.95rem', fontWeight: 600 }}>
                The Highest Professional Designation in North American Home Inspection
              </p>
            </div>
          </div>
          <p style={{ color: '#CBD5E1', fontSize: '1rem', lineHeight: 1.7, marginBottom: '2rem' }}>
            Because Georgia doesn&apos;t license home inspectors, the <strong>Certified Master Inspector® (CMI)</strong> credential gives buyers a verified benchmark. Awarded by the Master Inspector Certification Board, it&apos;s not a weekend class or paid club. It&apos;s an earned board certification held by the top 1% to 3% of inspectors in North America.
          </p>

          <div className="grid grid-4" style={{ gap: '1.5rem' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 'var(--radius-md)', padding: '1.5rem 1.25rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-gold)', marginBottom: '0.5rem' }}>1,000+</div>
              <h4 style={{ fontSize: '1.05rem', color: '#FFFFFF', marginBottom: '0.4rem', fontWeight: 700 }}>Verified Inspections</h4>
              <p style={{ color: '#94A3B8', fontSize: '0.88rem', margin: 0, lineHeight: 1.5 }}>
                Must prove at least 1,000 fee-paid inspections or accredited equivalent hours. Zero beginners.
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 'var(--radius-md)', padding: '1.5rem 1.25rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-gold)', marginBottom: '0.5rem' }}>Top 1%</div>
              <h4 style={{ fontSize: '1.05rem', color: '#FFFFFF', marginBottom: '0.4rem', fontWeight: 700 }}>Top National Standing</h4>
              <p style={{ color: '#94A3B8', fontSize: '0.88rem', margin: 0, lineHeight: 1.5 }}>
                Recognized nationwide among the most thoroughly trained, experienced inspectors in the U.S. and Canada.
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 'var(--radius-md)', padding: '1.5rem 1.25rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-gold)', marginBottom: '0.5rem' }}>100%</div>
              <h4 style={{ fontSize: '1.05rem', color: '#FFFFFF', marginBottom: '0.4rem', fontWeight: 700 }}>Vetted Background</h4>
              <p style={{ color: '#94A3B8', fontSize: '0.88rem', margin: 0, lineHeight: 1.5 }}>
                Strict criminal background vetting, mandatory continuous education, and flawless professional standing.
              </p>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.04)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: 'var(--radius-md)', padding: '1.5rem 1.25rem' }}>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-gold)', marginBottom: '0.5rem' }}>InterNACHI</div>
              <h4 style={{ fontSize: '1.05rem', color: '#FFFFFF', marginBottom: '0.4rem', fontWeight: 700 }}>Highest Standards</h4>
              <p style={{ color: '#94A3B8', fontSize: '0.88rem', margin: 0, lineHeight: 1.5 }}>
                Strict adherence to InterNACHI Standards of Practice, backed by the $25,000 InterNACHI Honor Guarantee.
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
