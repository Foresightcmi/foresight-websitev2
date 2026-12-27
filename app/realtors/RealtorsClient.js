'use client';

import Link from 'next/link';
import { useState } from 'react';

const GAR_PRESETS = [
  {
    id: 'hvac',
    label: 'HVAC System',
    category: 'HVAC System & Mechanicals',
    repairClause: 'Seller agrees to hire a licensed HVAC contractor to service and repair the primary HVAC system, including [e.g., low temperature split / failing capacitor / refrigerant charge]. Seller will give Buyer a paid invoice showing normal operation before closing.',
    defaultCredit: 1850,
  },
  {
    id: 'electrical',
    label: 'Electrical Panel',
    category: 'Electrical Service Panel',
    repairClause: 'Seller agrees to hire a licensed electrician to evaluate the main panel, fix double-tapped breakers, and properly bond neutral and ground buses. Seller will give Buyer the licensed electrician\'s paid invoice before closing.',
    defaultCredit: 1200,
  },
  {
    id: 'moisture',
    label: 'Crawlspace Moisture',
    category: 'Crawlspace Moisture & Vapor Barrier',
    repairClause: 'Seller agrees to hire a qualified contractor to stop crawlspace moisture intrusion and repair any damaged subflooring or framing. Contractor will install a continuous 6-mil vapor barrier over all exposed crawlspace soil before closing.',
    defaultCredit: 2800,
  },
  {
    id: 'roof',
    label: 'Roof & Flashing',
    category: 'Roofing & Flashing Penetrations',
    repairClause: 'Seller agrees to hire a licensed roofer to replace damaged or missing shingles and reseal all pipe boot and step flashings. Seller will give Buyer a paid invoice and transferable workmanship warranty before closing.',
    defaultCredit: 1500,
  },
  {
    id: 'wdo',
    label: 'Termite / WDO',
    category: 'Termite & Wood Destroying Organisms',
    repairClause: 'Seller agrees to provide an Official Georgia Wood Infestation Inspection Report (WDO) and hire a licensed pest company for liquid soil termite treatment. Seller will transfer a 1-year renewable warranty to Buyer at closing.',
    defaultCredit: 1250,
  },
  {
    id: 'plumbing',
    label: 'Plumbing & PRV',
    category: 'Plumbing Supply & Pressure Regulating Valve',
    repairClause: 'Seller agrees to hire a licensed master plumber to fix active leaks, replace damaged shut-off valves, and regulate water pressure to 50-70 PSI. Seller will give Buyer a paid invoice before closing.',
    defaultCredit: 1600,
  },
];

export default function RealtorsClient() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [copiedBadgeId, setCopiedBadgeId] = useState(null);
  const [grecError, setGrecError] = useState('');
  
  // Interactive Repair Amendment Builder State
  const [requestMode, setRequestMode] = useState('repair'); // 'repair' | 'credit'
  const [selectedPresetId, setSelectedPresetId] = useState('hvac');
  const [propertyAddress, setPropertyAddress] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [creditAmount, setCreditAmount] = useState('1850');
  const [includeHeader, setIncludeHeader] = useState(false);
  const [copiedClause, setCopiedClause] = useState(false);

  const currentPreset = GAR_PRESETS.find((p) => p.id === selectedPresetId) || GAR_PRESETS[0];

  const generatedClause = (() => {
    let text = '';
    if (requestMode === 'repair') {
      text = currentPreset.repairClause;
    } else {
      const formattedAmount = Number(creditAmount || currentPreset.defaultCredit).toLocaleString();
      text = `Instead of Seller completing repairs for ${currentPreset.category}, Seller agrees to credit Buyer $${formattedAmount} at closing. Credit applies toward Buyer's closing costs, prepaids, discount points, or loan fees as allowed by Buyer's lender.`;
    }

    if (includeHeader && (propertyAddress || buyerName)) {
      const headerParts = ['GEORGIA REAL ESTATE REPAIR & CREDIT AMENDMENT REQUEST'];
      if (propertyAddress) headerParts.push(`Property: ${propertyAddress}`);
      if (buyerName) headerParts.push(`Buyer(s): ${buyerName}`);
      headerParts.push('Special Stipulation / Amendment Language:');
      return `${headerParts.join('\n')}\n\n"${text}"`;
    }

    return text;
  })();

  const handleCopyBadge = (id, snippet) => {
    navigator.clipboard.writeText(snippet);
    setCopiedBadgeId(id);
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'realtor_badge_copied', {
        event_category: 'realtor_tool',
        event_label: id,
        badge_type: id,
      });
    }
    setTimeout(() => setCopiedBadgeId(null), 2500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus(null);

    const name = e.target.name.value.trim();
    const grecLicense = e.target.grecLicense.value.trim();
    const brokerage = e.target.brokerage.value.trim();
    const phone = e.target.phone.value.trim();
    const email = e.target.email.value.trim();
    const message = e.target.message.value.trim();
    const supraNeeded = e.target.supraNeeded.checked ? 'Yes' : 'No';

    // Proof of Licensure: Validate Georgia Real Estate Commission (GREC) License Number
    const numericLic = grecLicense.replace(/[^0-9]/g, '');
    if (!grecLicense || numericLic.length < 5) {
      setGrecError('A valid Georgia Real Estate Commission (GREC) License Number (minimum 5 digits) is required to verify Realtor partner credentials.');
      return;
    }
    setGrecError('');
    setIsSubmitting(true);

    const formData = {
      name,
      grecLicense,
      brokerage,
      phone,
      email,
      message,
      supraNeeded,
    };

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          message: `REALTOR VIP INQUIRY & GREC LICENSURE PROOF:\nAgent Name: ${formData.name}\nGREC License #: ${formData.grecLicense}\nBrokerage Firm: ${formData.brokerage}\nSUPRA Access Needed: ${formData.supraNeeded}\nGREC Verification Status: Queued for Registry Check\n\nAgent Notes / Requests:\n${formData.message || 'None'}`
        }),
      });

      if (response.ok) {
        setSubmitStatus('success');
        if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
          window.gtag('event', 'realtor_engaged', {
            event_category: 'lead',
            event_label: formData.brokerage || 'Independent',
            brokerage: formData.brokerage,
            supra_needed: formData.supraNeeded,
          });
        }
        e.target.reset();
      } else {
        setSubmitStatus('error');
      }
    } catch (error) {
      setSubmitStatus('error');
    }

    setIsSubmitting(false);
  };

  return (
    <>
      {/* Hero Section */}
      <section className="section bg-dark text-white text-center" style={{ padding: '6rem 0', position: 'relative', overflow: 'hidden' }}>
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <span className="badge" style={{ marginBottom: '1.5rem', background: 'rgba(212,175,55,0.15)', color: 'var(--color-gold)', border: '1px solid rgba(212,175,55,0.45)', fontSize: '0.9rem', padding: '0.5rem 1.25rem', backdropFilter: 'blur(8px)' }}>
            Exclusive Realtor Partner Program
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: '3.5rem', fontWeight: 800, marginBottom: '1.5rem', textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>
            Your Negotiation Asset.<br />
            <span style={{ color: 'var(--color-gold)', textShadow: '0 2px 14px rgba(212, 175, 55, 0.45)' }}>Never a Deal Killer.</span>
          </h1>
          <p style={{ color: '#F1F5F9', maxWidth: '800px', margin: '0 auto', fontSize: '1.25rem', lineHeight: 1.6, textShadow: '0 1px 4px rgba(0,0,0,0.6)' }}>
            A good inspection protects your buyer without spooking the deal. We explain findings calmly in plain English, show up with active SUPRA eKEY access and two certified inspectors, and back every standard inspection with $35,000 in combined protection.
          </p>
          <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="#gar-tool" className="btn" style={{ padding: '1rem 2.25rem', fontSize: '1.125rem', background: 'rgba(212, 175, 55, 0.2)', color: 'var(--color-gold)', border: '1.5px solid var(--color-gold)', fontWeight: 700, boxShadow: '0 4px 14px rgba(212, 175, 55, 0.25)' }}>
              Try Repair Amendment Builder ↓
            </a>
            <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ padding: '1rem 2.25rem', fontSize: '1.125rem', borderColor: 'var(--color-gold)', color: 'var(--color-gold)', fontWeight: 700 }}>
              Priority Schedule for My Client
            </a>
            <a href="#partner-form" className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.125rem' }}>
              Join VIP Partner Program
            </a>
            <a href="tel:6784802110" className="btn" style={{ padding: '1rem 2rem', fontSize: '1.125rem', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', fontWeight: 600 }}>
              VIP Line: (678) 480-2110
            </a>
          </div>

          {/* Instant Realtor Fast-Actions Bar */}
          <div style={{ marginTop: '2rem', display: 'inline-flex', gap: '1.25rem', justifyContent: 'center', flexWrap: 'wrap', background: 'rgba(15, 23, 42, 0.75)', border: '1px solid rgba(212, 175, 55, 0.3)', borderRadius: '999px', padding: '0.75rem 2rem', backdropFilter: 'blur(8px)' }}>
            <a href="#gar-tool" style={{ color: 'var(--color-gold)', textDecoration: 'none', fontWeight: 600, fontSize: '0.925rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span>Interactive Repair Amendment Builder</span>
            </a>
            <span style={{ color: '#475569' }}>|</span>
            <span style={{ color: '#E2E8F0', fontSize: '0.925rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span>Active SUPRA eKEY</span>
            </span>
            <span style={{ color: '#475569' }}>|</span>
            <span style={{ color: '#E2E8F0', fontSize: '0.925rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span>1-Click Repair Amendment Builder</span>
            </span>
            <span style={{ color: '#475569' }}>|</span>
            <span style={{ color: '#E2E8F0', fontSize: '0.925rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span>$10,000 Guarantee Included</span>
            </span>
          </div>
        </div>
        {/* Subtle background decoration */}
        <div style={{ position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', background: 'radial-gradient(circle, rgba(211,47,47,0.05) 0%, transparent 60%)', zIndex: 1, pointerEvents: 'none' }} />
      </section>

      {/* Strategic Pillars Section */}
      <section className="section bg-white">
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '4rem' }}>
            <span className="badge" style={{ marginBottom: '1rem' }}>How We Support You</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800 }}>The Foresight Realtor Advantage</h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '1rem auto 0', fontSize: '1.1rem' }}>
              Your reputation rides on every vendor you recommend. Our reports explain real issues calmly so you and your buyers can negotiate repairs or credits with clear facts, not fear-based guesswork.
            </p>
          </div>

          <div className="grid grid-3" style={{ gap: '2rem' }}>
            {/* Pillar 1: SUPRA Key */}
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', borderTop: '4px solid var(--color-red)', padding: '2.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div className="font-mono text-sm font-bold text-primary mb-3">[ACCESS]</div>
              <h3 style={{ marginBottom: '1rem', fontWeight: 700 }}>Active SUPRA Key Access</h3>
              <p style={{ color: 'var(--color-gray-dark)', flexGrow: 1, fontSize: '1.025rem', lineHeight: 1.6 }}>
                Stop driving across Metro Atlanta just to open doors. We carry <strong>active SUPRA eKEY access</strong> for lockbox entry, so we handle arrival, inspection, and lockup while you keep hours of your day back.
              </p>
            </div>

            {/* Pillar 2: Two Person Inspection Team speed */}
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', borderTop: '4px solid var(--color-red)', padding: '2.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div className="font-mono text-sm font-bold text-primary mb-3">[TWO INSPECTORS]</div>
              <h3 style={{ marginBottom: '1rem', fontWeight: 700 }}>The Due Diligence Accelerator</h3>
              <p style={{ color: 'var(--color-gray-dark)', flexGrow: 1, fontSize: '1.025rem', lineHeight: 1.6 }}>
                Short 5-to-10 day Georgia due-diligence periods leave no room for slow reports. We send <strong>two certified inspectors</strong> to split structural and mechanical systems in parallel. You get your report within 24 hours so you have real days left to negotiate.
              </p>
            </div>

            {/* Pillar 3: Utilities Plus */}
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', borderTop: '4px solid var(--color-red)', padding: '2.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div className="font-mono text-sm font-bold text-primary mb-3">[TOOLS INCLUDED]</div>
              <h3 style={{ marginBottom: '1rem', fontWeight: 700 }}>Free Utility Concierge Service</h3>
              <p style={{ color: 'var(--color-gray-dark)', flexGrow: 1, fontSize: '1.025rem', lineHeight: 1.6 }}>
                Take moving-week chores off your buyers&apos; plate. Through <strong>Utilities Plus</strong>, every Foresight buyer gets free concierge help setting up water, gas, power, internet, and home security in one call.
              </p>
            </div>

            {/* Pillar 4: $10,000 Master Warranty */}
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', borderTop: '4px solid var(--color-red)', padding: '2.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div className="font-mono text-sm font-bold text-primary mb-3">[WARRANTY]</div>
              <h3 style={{ marginBottom: '1rem', fontWeight: 700 }}>$10,000 Client Protection</h3>
              <p style={{ color: 'var(--color-gray-dark)', flexGrow: 1, fontSize: '1.025rem', lineHeight: 1.6 }}>
                Every standard inspection led by Christopher Boykin, CMI, includes our <strong>$10,000 Elite Master Warranty</strong> ($0 deductible) plus InterNACHI&apos;s $25,000 Honor Guarantee. It backs covered mechanicals, structure, appliances, mold, and roof leaks after closing.
              </p>
            </div>

            {/* Pillar 5: 1-Click Repair Amendment */}
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', borderTop: '4px solid var(--color-red)', padding: '2.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div className="font-mono text-sm font-bold text-primary mb-3">[REPAIR CLAUSES]</div>
              <h3 style={{ marginBottom: '1rem', fontWeight: 700 }}>1-Click Repair Amendment Tool</h3>
              <p style={{ color: 'var(--color-gray-dark)', flexGrow: 1, fontSize: '1.025rem', lineHeight: 1.6 }}>
                Tired of copying and pasting findings into Word docs at midnight? Our interactive digital report includes our Digital Repair Request Builder so you can select items and draft a clean repair list in minutes.
              </p>
            </div>

            {/* Pillar 6: CMI credentials */}
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', borderTop: '4px solid var(--color-red)', padding: '2.5rem', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div className="font-mono text-sm font-bold text-primary mb-3">[CMI CERTIFIED]</div>
              <h3 style={{ marginBottom: '1rem', fontWeight: 700 }}>CMI-Led Dual Inspections</h3>
              <p style={{ color: 'var(--color-gray-dark)', flexGrow: 1, fontSize: '1.025rem', lineHeight: 1.6 }}>
                We don&apos;t send an unsupervised rookie out alone. Every job pairs a certified inspector directly with Board-Certified Master Inspector Christopher Boykin (CMI #MICB-1082).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 1-CLICK REPAIR AMENDMENT FEATURE HIGHLIGHT */}
      <section className="section" style={{ background: '#0F172A', color: '#FFFFFF', padding: '5rem 0', borderTop: '1px solid #1E293B', borderBottom: '1px solid #1E293B' }}>
        <div className="container">
          <div className="grid grid-2" style={{ gap: '3.5rem', alignItems: 'center' }}>
            <div>
              <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.2)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', marginBottom: '1rem', fontWeight: 600 }}>
                Agent Efficiency Tool
              </span>
              <h2 style={{ color: '#FFFFFF', fontSize: '2.5rem', fontWeight: 800, marginBottom: '1.25rem' }}>
                Build Custom Georgia Repair Amendments in Minutes
              </h2>
              <p style={{ color: '#94A3B8', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                Never waste hours copying and pasting inspection report findings into amendment contracts again. Foresight digital reports include interactive <strong>1-Click Repair Amendment Builder</strong>, built specifically for real estate agents.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: 'var(--color-gold)', fontWeight: 800, fontSize: '1.2rem' }}>✓</span>
                  <p style={{ color: '#CBD5E1', margin: 0, fontSize: '1rem' }}><strong>One-Click Selection:</strong> Select repair items directly from our digital report into your amendment draft.</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: 'var(--color-gold)', fontWeight: 800, fontSize: '1.2rem' }}>✓</span>
                  <p style={{ color: '#CBD5E1', margin: 0, fontSize: '1rem' }}><strong>Dollar Amount Customization:</strong> Request seller credit amounts or contractor repairs with exact line items.</p>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <span style={{ color: 'var(--color-gold)', fontWeight: 800, fontSize: '1.2rem' }}>✓</span>
                  <p style={{ color: '#CBD5E1', margin: 0, fontSize: '1rem' }}><strong>Clean PDF Export:</strong> Export a clear PDF addendum ready to attach directly to your Georgia Repair Amendment.</p>
                </div>
              </div>
              <a href="#partner-form" className="btn btn-gold" style={{ padding: '0.9rem 2rem' }}>
                Connect with Foresight Realtor VIP
              </a>
            </div>

            <div style={{ background: '#1E293B', border: '2px solid var(--color-gold)', borderRadius: 'var(--radius-lg)', padding: '2.5rem', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid #334155', paddingBottom: '1rem' }}>
                <div className="font-mono text-sm font-bold text-primary mb-2">[REPAIR AMENDMENT]</div>
                <div>
                  <h3 style={{ color: '#FFFFFF', margin: 0, fontSize: '1.25rem' }}>Interactive Repair Amendment Preview</h3>
                  <span style={{ color: 'var(--color-gold)', fontSize: '0.85rem', fontWeight: 600 }}>Included Standard on Every Foresight Report</span>
                </div>
              </div>
              <div style={{ background: '#0F172A', borderRadius: 'var(--radius-md)', padding: '1.25rem', marginBottom: '1rem', borderLeft: '4px solid var(--color-gold)' }}>
                <p style={{ color: '#F1F5F9', fontWeight: 600, fontSize: '0.95rem', margin: '0 0 0.25rem 0' }}>Item 3.2: HVAC Condenser Heat Surcharge</p>
                <p style={{ color: '#94A3B8', fontSize: '0.85rem', margin: 0 }}>Selected for Repair Request &bull; Requested Credit: $1,200</p>
              </div>
              <div style={{ background: '#0F172A', borderRadius: 'var(--radius-md)', padding: '1.25rem', marginBottom: '1.5rem', borderLeft: '4px solid var(--color-gold)' }}>
                <p style={{ color: '#F1F5F9', fontWeight: 600, fontSize: '0.95rem', margin: '0 0 0.25rem 0' }}>Item 5.1: Main Electrical Panel Grounding Rod</p>
                <p style={{ color: '#94A3B8', fontSize: '0.85rem', margin: 0 }}>Selected for Contractor Repair Prior to Closing</p>
              </div>
              <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0, textAlign: 'center', fontStyle: 'italic' }}>
                Agents report saving 45+ minutes per transaction using the Foresight 1-click repair amendment builder.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ZERO-CLICK AGENT TOOL: INSTANT Georgia repair amendment REPAIR & CREDIT BUILDER */}
      <section id="gar-tool" className="section" style={{ background: '#0F172A', borderBottom: '1px solid #1E293B', padding: '4.5rem 0' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '3rem' }}>
            <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.2)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', marginBottom: '1rem', fontWeight: 600 }}>
              Interactive Repair Amendment Builder
            </span>
            <h2 style={{ color: '#FFFFFF', fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem' }}>
              Georgia REALTOR® Repair &amp; Credit Amendment Builder
            </h2>
            <p style={{ color: '#94A3B8', maxWidth: '750px', margin: '0 auto', fontSize: '1.1rem', lineHeight: 1.6 }}>
              Drafting repair requests during your due diligence period? Choose whether your client wants certified contractor repairs or a closing cost credit, select the defect category, and generate ready-to-paste Georgia repair amendment addendum copy.
            </p>
          </div>

          {/* Generator Interface */}
          <div style={{ maxWidth: '960px', margin: '0 auto', background: '#1E293B', borderRadius: 'var(--radius-lg)', padding: '2.5rem', border: '1px solid #334155', boxShadow: '0 12px 40px rgba(0,0,0,0.35)' }}>
            <div style={{ marginBottom: '1.75rem', padding: '1rem 1.25rem', background: 'rgba(15, 23, 42, 0.85)', borderLeft: '4px solid var(--color-gold)', borderRadius: '6px', border: '1px solid #334155' }}>
              <p style={{ margin: '0 0 0.5rem', fontSize: '0.9rem', color: '#E2E8F0', lineHeight: 1.55 }}>
                <strong>Georgia Legal &amp; Managing Broker Review Notice (O.C.G.A. &sect; 15-19-51):</strong> These physical defect scope notes are educational starting points only, not legal advice or contract drafting. Always review and finalize Georgia Repair Amendment stipulations with your Managing Broker or a Georgia closing attorney prior to your Due Diligence deadline.
              </p>
              <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--color-gold)' }}>
                Brand-new Georgia agent (0&ndash;12 months licensed)? <Link href="/first-deal" style={{ color: '#FFFFFF', textDecoration: 'underline', fontWeight: 700 }}>Open the First-Inspection Survival Kit &rarr;</Link>
              </p>
            </div>
            
            {/* Step 1: Mode Switcher */}
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ fontSize: '0.85rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                Step 1: Choose Negotiation Strategy
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setRequestMode('repair')}
                  style={{
                    padding: '1rem 1.25rem',
                    borderRadius: 'var(--radius-md)',
                    border: requestMode === 'repair' ? '2px solid var(--color-gold)' : '1px solid #334155',
                    background: requestMode === 'repair' ? 'rgba(212, 175, 55, 0.15)' : '#0F172A',
                    color: requestMode === 'repair' ? '#FFFFFF' : '#94A3B8',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '0.25rem',
                    transition: 'all 0.2s ease',
                    textAlign: 'left'
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: '1.05rem', color: requestMode === 'repair' ? 'var(--color-gold)' : '#FFFFFF' }}>
                    Contractor Repair Clause
                  </span>
                  <span style={{ fontSize: '0.82rem', color: '#94A3B8' }}>
                    Requires licensed trade contractor with paid invoice before closing
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRequestMode('credit');
                    if (!creditAmount) setCreditAmount(String(currentPreset.defaultCredit));
                  }}
                  style={{
                    padding: '1rem 1.25rem',
                    borderRadius: 'var(--radius-md)',
                    border: requestMode === 'credit' ? '2px solid var(--color-gold)' : '1px solid #334155',
                    background: requestMode === 'credit' ? 'rgba(212, 175, 55, 0.15)' : '#0F172A',
                    color: requestMode === 'credit' ? '#FFFFFF' : '#94A3B8',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: '0.25rem',
                    transition: 'all 0.2s ease',
                    textAlign: 'left'
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: '1.05rem', color: requestMode === 'credit' ? 'var(--color-gold)' : '#FFFFFF' }}>
                    Closing Cost Credit in Lieu of Repairs
                  </span>
                  <span style={{ fontSize: '0.82rem', color: '#94A3B8' }}>
                    Secures buyer credit towards closing costs, rate buydown, or fees
                  </span>
                </button>
              </div>
            </div>

            {/* Step 2: Category Selector */}
            <div style={{ marginBottom: '2rem' }}>
              <div style={{ fontSize: '0.85rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                Step 2: Select Inspection Defect Category
              </div>
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                {GAR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setSelectedPresetId(preset.id);
                      if (requestMode === 'credit') {
                        setCreditAmount(String(preset.defaultCredit));
                      }
                    }}
                    style={{
                      padding: '0.65rem 1.2rem',
                      borderRadius: '50px',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      border: '1px solid',
                      borderColor: selectedPresetId === preset.id ? 'var(--color-gold)' : '#334155',
                      background: selectedPresetId === preset.id ? 'rgba(212,175,55,0.2)' : '#0F172A',
                      color: selectedPresetId === preset.id ? 'var(--color-gold)' : '#94A3B8',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Customization Inputs */}
            <div style={{ background: '#0F172A', borderRadius: 'var(--radius-md)', padding: '1.25rem', border: '1px solid #334155', marginBottom: '2rem' }}>
              <div style={{ fontSize: '0.85rem', color: '#94A3B8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
                Step 3: Customize Transaction Details (Optional)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                {requestMode === 'credit' && (
                  <div>
                    <label htmlFor="gar-credit-amount" style={{ display: 'block', color: '#E2E8F0', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                      Credit Amount ($ USD)
                    </label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontWeight: 700 }}>$</span>
                      <input
                        id="gar-credit-amount"
                        type="number"
                        value={creditAmount}
                        onChange={(e) => setCreditAmount(e.target.value)}
                        placeholder="2500"
                        style={{
                          width: '100%',
                          background: '#1E293B',
                          border: '1px solid #475569',
                          borderRadius: 'var(--radius-sm)',
                          padding: '0.55rem 0.75rem 0.55rem 1.75rem',
                          color: '#FFFFFF',
                          fontSize: '0.95rem',
                          fontWeight: 600
                        }}
                      />
                    </div>
                  </div>
                )}
                <div>
                  <label htmlFor="gar-property-address" style={{ display: 'block', color: '#E2E8F0', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                    Property Address
                  </label>
                  <input
                    id="gar-property-address"
                    type="text"
                    value={propertyAddress}
                    onChange={(e) => setPropertyAddress(e.target.value)}
                    placeholder="e.g., 425 Peachtree St NE, Atlanta"
                    style={{
                      width: '100%',
                      background: '#1E293B',
                      border: '1px solid #475569',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.55rem 0.75rem',
                      color: '#FFFFFF',
                      fontSize: '0.95rem'
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="gar-buyer-name" style={{ display: 'block', color: '#E2E8F0', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                    Buyer / Client Name
                  </label>
                  <input
                    id="gar-buyer-name"
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="e.g., John &amp; Sarah Smith"
                    style={{
                      width: '100%',
                      background: '#1E293B',
                      border: '1px solid #475569',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.55rem 0.75rem',
                      color: '#FFFFFF',
                      fontSize: '0.95rem'
                    }}
                  />
                </div>
              </div>

              {(propertyAddress || buyerName) && (
                <div style={{ marginTop: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    id="includeHeader"
                    checked={includeHeader}
                    onChange={(e) => setIncludeHeader(e.target.checked)}
                    style={{ accentColor: 'var(--color-gold)', width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                  <label htmlFor="includeHeader" style={{ color: '#94A3B8', fontSize: '0.85rem', cursor: 'pointer' }}>
                    Include Repair Amendment Document Header block above clause
                  </label>
                </div>
              )}
            </div>

            {/* Step 4: Display Output Box */}
            <div style={{ background: '#0B1120', borderRadius: 'var(--radius-md)', padding: '1.75rem', border: '1px solid #334155', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Generated Repair Amendment Clause
                  </span>
                  <span style={{ background: requestMode === 'repair' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(34, 197, 94, 0.2)', color: requestMode === 'repair' ? '#60A5FA' : '#4ADE80', fontSize: '0.75rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                    {requestMode === 'repair' ? 'Contractor Repair' : 'Closing Credit'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedClause);
                      setCopiedClause(true);
                      if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
                        window.gtag('event', 'realtor_gar_clause_copied', {
                          event_category: 'realtor_tool',
                          event_label: `${selectedPresetId}_${requestMode}`,
                          clause_type: selectedPresetId,
                          request_mode: requestMode,
                        });
                      }
                      setTimeout(() => setCopiedClause(false), 2200);
                    }}
                    style={{
                      background: copiedClause ? '#22C55E' : 'var(--color-gold)',
                      color: '#0F172A',
                      border: 'none',
                      padding: '0.5rem 1.1rem',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {copiedClause ? 'Copied to Clipboard' : 'Copy Full GAR Clause'}
                  </button>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(`Repair Amendment Clause - ${currentPreset.label}`)}&body=${encodeURIComponent(`Repair Amendment Special Stipulation:\n\n${generatedClause}\n\nGenerated via Foresight Home Inspections Realtor VIP Portal (www.fhinspectionsatl.com/realtors).`)}`}
                    style={{
                      background: 'rgba(255, 255, 255, 0.08)',
                      color: '#F1F5F9',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      padding: '0.5rem 1.1rem',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      textDecoration: 'none',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    Email Clause
                  </a>
                </div>
              </div>

              <div style={{ background: '#030712', borderRadius: 'var(--radius-sm)', padding: '1.25rem', border: '1px solid #1E293B' }}>
                <pre style={{ color: '#E2E8F0', fontSize: '0.95rem', lineHeight: 1.6, margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'monospace' }}>
                  {generatedClause}
                </pre>
              </div>

              <p style={{ color: '#64748B', fontSize: '0.8rem', marginTop: '0.85rem', marginBottom: 0, textAlign: 'center' }}>
                Aligned with Georgia real estate repair amendment standards. Certified Master Inspector Christopher Boykin recommends attaching the corresponding Foresight inspection report defect page and contractor estimate to eliminate seller pushback.
              </p>
            </div>
          </div>

          {/* New Realtor Tool Spotlight: Property Risk Scanner */}
          <div style={{
            marginTop: '3rem',
            background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.12) 0%, rgba(15, 23, 42, 0.6) 100%)',
            border: '1px solid var(--color-gold)',
            borderRadius: '1rem',
            padding: '1.75rem 2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem'
          }}>
            <div style={{ maxWidth: '700px' }}>
              <span style={{ background: 'var(--color-gold)', color: '#0F172A', fontWeight: 800, fontSize: '0.75rem', textTransform: 'uppercase', padding: '0.2rem 0.6rem', borderRadius: '4px', letterSpacing: '0.05em' }}>
                New Realtor Pre-Offer Utility
              </span>
              <h3 style={{ color: '#FFFFFF', fontSize: '1.35rem', fontWeight: 800, margin: '0.5rem 0 0.25rem 0' }}>
                Georgia Property Risk &amp; Age Scanner
              </h3>
              <p style={{ color: '#CBD5E1', fontSize: '0.92rem', margin: 0, lineHeight: 1.5 }}>
                Showing buyers an older Metro Atlanta home? Enter the year built and county to flag era-specific risks like polybutylene pipe, aluminum wiring, Federal Pacific panels, and Radon Zone 1 before you write the offer.
              </p>
            </div>
            <Link
              href="/risk-scanner"
              style={{
                background: 'var(--color-gold)',
                color: '#0F172A',
                fontWeight: 700,
                fontSize: '0.95rem',
                padding: '0.85rem 1.6rem',
                borderRadius: '6px',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 14px rgba(212, 175, 55, 0.3)'
              }}
            >
              <span>Launch Risk Scanner</span>
              <span>&rarr;</span>
            </Link>
          </div>

          {/* Realtor Tool Spotlight: Contractor Repair Estimates & Outside Report Reviews */}
          <div style={{
            marginTop: '1.5rem',
            background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.85) 100%)',
            border: '1px solid rgba(212, 175, 55, 0.35)',
            borderRadius: '1rem',
            padding: '1.75rem 2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem'
          }}>
            <div style={{ maxWidth: '700px' }}>
              <span style={{ background: 'rgba(212, 175, 55, 0.2)', color: 'var(--color-gold)', fontWeight: 800, fontSize: '0.75rem', textTransform: 'uppercase', padding: '0.2rem 0.6rem', borderRadius: '4px', letterSpacing: '0.05em' }}>
                Optional Realtor Negotiation Service &bull; $85 bundled / $125 standalone
              </span>
              <h3 style={{ color: '#FFFFFF', fontSize: '1.35rem', fontWeight: 800, margin: '0.5rem 0 0.25rem 0' }}>
                Itemized Contractor Repair Cost Estimates &amp; Outside Report Reviews ($85 bundled / $125 standalone)
              </h3>
              <p style={{ color: '#CBD5E1', fontSize: '0.92rem', margin: 0, lineHeight: 1.5 }}>
                Standard Georgia inspections note problems under InterNACHI rules without contractor pricing. When you need local trade numbers for a Georgia Repair Amendment, we offer an optional <strong>Itemized Contractor Repair Cost Estimate ($85 bundled / $125 standalone)</strong> built from regional Atlanta contractor cost data. <em>We also offer a 4-hour standalone review if your client already used another inspector.</em>
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link
                href="/repair-credit-calculator"
                style={{
                  background: 'var(--color-gold)',
                  color: '#0F172A',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  padding: '0.8rem 1.4rem',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  boxShadow: '0 4px 14px rgba(212, 175, 55, 0.25)'
                }}
              >
                <span>Repair Credit Negotiator</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>

          {/* Realtor Tool Spotlight: Due Diligence Repair Credit Negotiator */}
          <div style={{
            marginTop: '1.5rem',
            background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%)',
            border: '1px solid #38BDF8',
            borderRadius: '1rem',
            padding: '1.75rem 2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem'
          }}>
            <div style={{ maxWidth: '700px' }}>
              <span style={{ background: '#0284C7', color: '#FFFFFF', fontWeight: 800, fontSize: '0.75rem', textTransform: 'uppercase', padding: '0.2rem 0.6rem', borderRadius: '4px', letterSpacing: '0.05em' }}>
                Regional Contractor Benchmarks
              </span>
              <h3 style={{ color: '#FFFFFF', fontSize: '1.35rem', fontWeight: 800, margin: '0.5rem 0 0.25rem 0' }}>
                Due Diligence Repair Credit &amp; Cost Negotiator
              </h3>
              <p style={{ color: '#CBD5E1', fontSize: '0.92rem', margin: 0, lineHeight: 1.5 }}>
                Need to calculate multi-item repair credits for an active transaction? Select documented inspection defects, calculate contractor ranges with regional construction cost data, check lender concession limits, and generate sample repair amendment wording.
              </p>
            </div>
            <Link
              href="/repair-credit-calculator"
              style={{
                background: '#0284C7',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.95rem',
                padding: '0.85rem 1.6rem',
                borderRadius: '6px',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)'
              }}
            >
              <span>Launch GAR Negotiator</span>
              <span>&rarr;</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Negotiation Partner Section */}
      <section className="section" style={{ padding: '6rem 0', background: 'linear-gradient(135deg, var(--color-dark) 0%, #1a1a2e 100%)' }}>
        <div className="container">
          <div className="grid grid-2" style={{ gap: '4rem', alignItems: 'center' }}>
            <div>
              <span className="badge" style={{ marginBottom: '1rem', background: 'rgba(211,47,47,0.15)', color: 'var(--color-red-light)', fontSize: '0.9rem', padding: '0.5rem 1.25rem' }}>
                Your Negotiation Edge
              </span>
              <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--color-white)', marginBottom: '1.5rem', lineHeight: 1.2 }}>
                We Help You Close Deals,<br />
                <span style={{ color: 'var(--color-red)' }}>Not Kill Them.</span>
              </h2>
              <p style={{ color: 'var(--color-gray-mid)', fontSize: '1.1rem', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                Agents rightly worry about inspectors who panic buyers over minor maintenance items. We do the opposite. We explain real defects calmly and clearly so your clients can make smart decisions at the table without unnecessary fear.
              </p>
              <p style={{ color: 'var(--color-gray-mid)', fontSize: '1.1rem', lineHeight: 1.7 }}>
                When buyers know what a home actually needs, you can ask for fair repair credits or seller fixes backed by solid proof. Our interactive digital report and Digital Repair Request Builder cut amendment prep down to minutes. Your clients get a fair deal, and you look like a <strong style={{ color: 'var(--color-white)' }}>prepared, calm advocate</strong> at closing.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div className="card" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', padding: '1.75rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div className="font-mono text-xs font-bold text-primary mb-1">[01]</div>
                  <div>
                    <h3 style={{ color: 'var(--color-white)', fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.5rem' }}>Clear, Plain-English Reporting</h3>
                    <p style={{ color: 'var(--color-gray-mid)', margin: 0, fontSize: '0.95rem', lineHeight: 1.6 }}>
                      We sort findings by safety and cost so buyers immediately see what&apos;s routine maintenance and what deserves a repair request.
                    </p>
                  </div>
                </div>
              </div>

              <div className="card" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', padding: '1.75rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div className="font-mono text-xs font-bold text-primary mb-1">[02]</div>
                  <div>
                    <h3 style={{ color: 'var(--color-white)', fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.5rem' }}>Stronger Negotiation Footing</h3>
                    <p style={{ color: 'var(--color-gray-mid)', margin: 0, fontSize: '0.95rem', lineHeight: 1.6 }}>
                      Calibrated infrared thermal photos and clear defect notes give your buyers solid evidence when requesting closing credits or licensed repairs.
                    </p>
                  </div>
                </div>
              </div>

              <div className="card" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', padding: '1.75rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div className="font-mono text-xs font-bold text-primary mb-1">[03]</div>
                  <div>
                    <h3 style={{ color: 'var(--color-white)', fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.5rem' }}>Protect Your Reputation</h3>
                    <p style={{ color: 'var(--color-gray-mid)', margin: 0, fontSize: '0.95rem', lineHeight: 1.6 }}>
                      When buyers close feeling informed instead of blindsided, they remember who recommended their inspector. That trust turns into repeat referrals.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Realtor Testimonials Section */}
      <section className="section bg-white" style={{ padding: '6rem 0' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '4rem' }}>
            <span className="badge" style={{ marginBottom: '1rem', background: 'var(--color-red-light)', color: 'var(--color-red)', fontWeight: 600, padding: '0.4rem 1rem', borderRadius: '50px', fontSize: '0.875rem' }}>
              Partner Testimonials
            </span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem' }}>
              What Atlanta Real Estate Partners Say
            </h2>
            <p style={{ color: 'var(--color-gray-dark)', maxWidth: '700px', margin: '0 auto', fontSize: '1.1rem', lineHeight: 1.6 }}>
              Discover how Foresight's two person inspection team efficiency, SUPRA access, and $10,000 client warranties help local real estate agents save hours of work and protect their deals.
            </p>
          </div>

          <div className="grid grid-3" style={{ gap: '2rem' }}>
            {/* Agent Testimonial 1 */}
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', borderTop: '4px solid var(--color-red)', padding: '2.5rem', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: '#fbbf24', fontSize: '1.15rem', marginBottom: '1.25rem', letterSpacing: '0.08em' }}>★★★★★</div>
                <p style={{ color: 'var(--color-gray-dark)', fontSize: '1.025rem', lineHeight: 1.65, fontStyle: 'italic', margin: '0 0 1.5rem 0' }}>
                  "Foresight is my go-to for negotiations. On a recent Sandy Springs transaction, they caught a collapsed clay sewer line. Armed with their detailed report and the 1-click repair amendment builder, I put together an amendment in minutes and negotiated a <strong>$24,500 repair credit</strong> for my buyers before closing."
                </p>
              </div>
              <div style={{ borderTop: '1px solid var(--color-gray-mid)', paddingTop: '1.25rem', marginTop: 'auto' }}>
                <strong style={{ display: 'block', color: 'var(--color-dark)', fontSize: '1.05rem', marginBottom: '0.25rem' }}>
                  Melissa S.
                </strong>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-gray-mid)', fontSize: '0.875rem' }}>
                  <span>Keller Williams Peachtree Rd</span>
                  <span style={{ fontWeight: 600, color: 'var(--color-red)' }}>Buyer Agent</span>
                </div>
              </div>
            </div>

            {/* Agent Testimonial 2 */}
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', borderTop: '4px solid var(--color-red)', padding: '2.5rem', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: '#fbbf24', fontSize: '1.15rem', marginBottom: '1.25rem', letterSpacing: '0.08em' }}>★★★★★</div>
                <p style={{ color: 'var(--color-gray-dark)', fontSize: '1.025rem', lineHeight: 1.65, fontStyle: 'italic', margin: '0 0 1.5rem 0' }}>
                  "The two-inspector model and active SUPRA lockbox access save me hours. I no longer have to drive across town just to open and lock up properties. Foresight enters with SUPRA, runs a thorough inspection, and sends the report same-day. That takes a huge coordination load off every closing."
                </p>
              </div>
              <div style={{ borderTop: '1px solid var(--color-gray-mid)', paddingTop: '1.25rem', marginTop: 'auto' }}>
                <strong style={{ display: 'block', color: 'var(--color-dark)', fontSize: '1.05rem', marginBottom: '0.25rem' }}>
                  Marcus G.
                </strong>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-gray-mid)', fontSize: '0.875rem' }}>
                  <span>Compass Atlanta</span>
                  <span style={{ fontWeight: 600, color: 'var(--color-red)' }}>Listing Agent</span>
                </div>
              </div>
            </div>

            {/* Agent Testimonial 3 */}
            <div className="card card-premium" style={{ background: 'var(--color-gray-light)', borderTop: '4px solid var(--color-red)', padding: '2.5rem', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ color: '#fbbf24', fontSize: '1.15rem', marginBottom: '1.25rem', letterSpacing: '0.08em' }}>★★★★★</div>
                <p style={{ color: 'var(--color-gray-dark)', fontSize: '1.025rem', lineHeight: 1.65, fontStyle: 'italic', margin: '0 0 1.5rem 0' }}>
                  "Having a Certified Master Inspector lead the evaluation is great, but the complimentary $10,000 warranty is what really shields my buyers. When a water heater failed weeks after closing, the warranty covered it 100%. No stress, no angry buyer phone calls, and zero post-closing agent liability."
                </p>
              </div>
              <div style={{ borderTop: '1px solid var(--color-gray-mid)', paddingTop: '1.25rem', marginTop: 'auto' }}>
                <strong style={{ display: 'block', color: 'var(--color-dark)', fontSize: '1.05rem', marginBottom: '0.25rem' }}>
                  Sarah K.
                </strong>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-gray-mid)', fontSize: '0.875rem' }}>
                  <span>Harry Norman Realtors</span>
                  <span style={{ fontWeight: 600, color: 'var(--color-red)' }}>Realtor Partner</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Co-Branded Marketing / Quick Quote Integration Section */}
      <section className="section bg-gray-light" style={{ borderTop: '1px solid var(--color-gray-mid)', borderBottom: '1px solid var(--color-gray-mid)' }}>
        <div className="container">
          <div className="grid grid-2" style={{ gap: '4rem', alignItems: 'center' }}>
            <div>
              <span className="badge" style={{ marginBottom: '1rem' }}>Marketing Support</span>
              <h2 style={{ fontSize: '2.25rem', fontWeight: 800, marginBottom: '1.5rem' }}>
                Co-Branded Marketing & Client Care Kits
              </h2>
              <p style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--color-gray-dark)' }}>
                When you partner with Foresight, we help you shine. We provide customized, co-branded home buyer guides and inspection prep sheets that you can share with your listing or buying clients.
              </p>
              <ul className="cms-content" style={{ listStyle: 'none', marginBottom: '2rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontSize: '1.05rem' }}>
                  <span style={{ color: 'var(--color-red)', fontWeight: 'bold' }}>✓</span> <strong>Buyer Vetting Sheets</strong>: Help clients spot issues before making an offer.
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontSize: '1.05rem' }}>
                  <span style={{ color: 'var(--color-red)', fontWeight: 'bold' }}>✓</span> <strong>Seller Prep Checklists</strong>: Ensure listing homes are prepared to pass inspection smoothly.
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem', fontSize: '1.05rem' }}>
                  <span style={{ color: 'var(--color-red)', fontWeight: 'bold' }}>✓</span> <strong>Co-Branded PDF Guides</strong>: Professional home maintenance advice custom-branded with your face and info.
                </li>
              </ul>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <Link href="/quote" className="btn btn-outline" style={{ borderWidth: '2px' }}>
                  Try Instant Quote Calculator
                </Link>
                <a href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ borderWidth: '2px' }}>
                  Book Client Inspection
                </a>
              </div>
            </div>

            {/* Signup Form */}
            <div className="card card-premium" id="partner-form" style={{ padding: '3rem', background: 'var(--color-white)' }}>
              <h3 style={{ marginBottom: '0.5rem', fontSize: '1.75rem', fontWeight: 800 }}>Join the VIP Program</h3>
              <p style={{ color: 'var(--color-gray-dark)', marginBottom: '1.5rem' }}>
                Register as a Foresight Realtor Partner to secure prioritized scheduling, SUPRA lockbox coordination, and co-branded marketing materials.
              </p>

              {/* Licensure Proof Callout */}
              <div style={{
                background: 'rgba(212, 175, 55, 0.08)',
                border: '1.5px solid #d4af37',
                borderRadius: 'var(--radius-md)',
                padding: '1rem 1.25rem',
                marginBottom: '1.75rem',
                fontSize: '0.85rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <strong style={{ color: '#b45309', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
                    Georgia Real Estate Commission (GREC) Licensure Required
                  </strong>
                  <a 
                    href="https://services.grec.state.ga.us/" 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    style={{ fontSize: '0.75rem', color: 'var(--color-red)', textDecoration: 'underline', fontWeight: 600 }}
                  >
                    GREC Registry Lookup &rarr;
                  </a>
                </div>
                <p style={{ margin: 0, color: 'var(--color-gray-dark)', fontSize: '0.8rem', lineHeight: 1.45 }}>
                  We partner strictly with licensed Georgia agents and brokers. Your active GREC License # verifies partner status, SUPRA eKEY coordination, and the -$25 Realtor courtesy discount.
                </p>
              </div>

              {submitStatus === 'success' ? (
                <div style={{ padding: '2rem', textAlign: 'center', background: 'var(--color-red-light)', borderRadius: 'var(--radius-md)', color: 'var(--color-red-dark)' }}>
                  <h4 style={{ marginBottom: '1rem', color: 'var(--color-red)', fontSize: '1.25rem', fontWeight: 700 }}>Welcome to the VIP Program</h4>
                  <p style={{ marginBottom: '1.5rem' }}>Christopher Boykin will reach out shortly with your co-branded guides and confirm your SUPRA details.</p>
                  <button onClick={() => setSubmitStatus(null)} className="btn btn-outline" style={{ display: 'inline-flex' }}>Register Another Agent</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <label className="form-label" htmlFor="name" style={{ fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>Full Legal Name (Required)</label>
                    <input type="text" id="name" name="name" className="form-control" placeholder="e.g. Sarah Jenkins" required />
                  </div>

                  <div className="grid grid-2" style={{ gap: '1rem' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                        <label className="form-label" htmlFor="grecLicense" style={{ fontWeight: 600, margin: 0 }}>GREC License # (Required)</label>
                      </div>
                      <input 
                        type="text" 
                        id="grecLicense" 
                        name="grecLicense" 
                        className="form-control" 
                        placeholder="e.g. 412093" 
                        required 
                        onChange={() => setGrecError('')}
                        style={{ borderColor: grecError ? 'var(--color-red)' : undefined }}
                      />
                      <span style={{ fontSize: '0.72rem', color: 'var(--color-gray-dark)', display: 'block', marginTop: '3px' }}>
                        Active 5 to 7 digit Georgia license #
                      </span>
                    </div>
                    <div>
                      <label className="form-label" htmlFor="brokerage" style={{ fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>Real Estate Brokerage / Firm (Required)</label>
                      <input type="text" id="brokerage" name="brokerage" className="form-control" placeholder="e.g. Keller Williams Atlanta" required />
                    </div>
                  </div>

                  {grecError && (
                    <div style={{ background: 'rgba(211, 47, 47, 0.1)', border: '1px solid var(--color-red)', borderRadius: '4px', padding: '0.65rem 0.85rem' }}>
                      <p style={{ color: 'var(--color-red)', fontWeight: 600, fontSize: '0.825rem', margin: 0 }}>
                        {grecError}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-2" style={{ gap: '1rem' }}>
                    <div>
                      <label className="form-label" htmlFor="phone" style={{ fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>Phone (Required)</label>
                      <input type="tel" id="phone" name="phone" className="form-control" placeholder="678-555-0199" required />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="email" style={{ fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>Email (Required)</label>
                      <input type="email" id="email" name="email" className="form-control" placeholder="sarah@brokerage.com" required />
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '0.25rem 0' }}>
                    <input type="checkbox" id="supraNeeded" name="supraNeeded" style={{ width: '1.2rem', height: '1.2rem', accentColor: 'var(--color-red)', cursor: 'pointer' }} defaultChecked />
                    <label htmlFor="supraNeeded" style={{ fontSize: '0.925rem', color: 'var(--color-gray-dark)', cursor: 'pointer', userSelect: 'none' }}>
                      I want Foresight to handle SUPRA key lockbox entry on my inspections.
                    </label>
                  </div>

                  <div>
                    <label className="form-label" htmlFor="message" style={{ fontWeight: 600, display: 'block', marginBottom: '0.4rem' }}>Additional Comments or Special Requests</label>
                    <textarea id="message" name="message" className="form-control" rows="3" placeholder="e.g. Please send details about co-branded home buyers guides..."></textarea>
                  </div>

                  {submitStatus === 'error' && (
                    <p style={{ color: 'var(--color-red)', fontWeight: 500, margin: 0 }}>
                      There was a problem sending your inquiry. Please try again or contact us directly at 678-480-2110.
                    </p>
                  )}

                  <button type="submit" className="btn btn-primary" disabled={isSubmitting} style={{ width: '100%', padding: '1rem', fontSize: '1.125rem', opacity: isSubmitting ? 0.7 : 1 }}>
                    {isSubmitting ? 'Verifying Licensure & Registering...' : 'Verify Licensure & Join VIP Partner Program'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* REALTOR PARTNER EMBED BADGES & BACKLINK WIDGETS */}
      <section className="section" style={{ background: '#0B1120', color: '#FFFFFF', padding: '5rem 0', borderBottom: '1px solid #1E293B' }}>
        <div className="container">
          <div className="section-title text-center" style={{ marginBottom: '3.5rem' }}>
            <span className="badge" style={{ background: 'rgba(212, 175, 55, 0.2)', color: 'var(--color-gold)', border: '1px solid var(--color-gold)', marginBottom: '1rem', fontWeight: 600 }}>
              Realtor Partner Digital Assets
            </span>
            <h2 style={{ color: '#FFFFFF', fontSize: '2.5rem', fontWeight: 800 }}>
              Embed Preferred Partner Badges &amp; Due Diligence Tools
            </h2>
            <p style={{ color: '#94A3B8', maxWidth: '750px', margin: '1rem auto 0', fontSize: '1.1rem', lineHeight: 1.6 }}>
              Add Foresight&apos;s Certified Master Inspector credential badges or interactive Due Diligence Calculator to your brokerage website, buyer guide, or recommended vendor page with 1-click HTML snippets.
            </p>
          </div>

          <div className="grid grid-3" style={{ gap: '2rem' }}>
            {/* Asset 1: Certified Master Inspector Badge */}
            <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 'var(--radius-lg)', padding: '2rem', display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                Option 1 &bull; Visual Partner Badge
              </span>
              <h3 style={{ color: '#FFFFFF', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                CMI® Preferred Partner Badge
              </h3>
              <p style={{ color: '#94A3B8', fontSize: '0.9rem', lineHeight: 1.5, flexGrow: 1, marginBottom: '1.5rem' }}>
                A clear, trust-building badge for your website&apos;s footer or recommended vendors section showing your partnership with Georgia&apos;s trusted dual-inspector team.
              </p>
              <div style={{ background: '#0F172A', padding: '1rem', borderRadius: '8px', border: '1px solid #334155', marginBottom: '1.25rem', textAlign: 'center' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#1E293B', border: '1px solid var(--color-gold)', padding: '6px 14px', borderRadius: '6px' }}>
                  <span className="font-mono text-xs font-bold text-primary mr-1">[VERIFIED]</span>
                  <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
                    <div style={{ color: '#FFFFFF', fontSize: '0.75rem', fontWeight: 700 }}>PREFERRED INSPECTION PARTNER</div>
                    <div style={{ color: 'var(--color-gold)', fontSize: '0.7rem' }}>Foresight CMI® &bull; 4.8★ (53 Reviews)</div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleCopyBadge('badge-cmi', '<a href="https://www.fhinspectionsatl.com" target="_blank" rel="noopener" title="Foresight Home Inspections - Atlanta Certified Master Inspector"><img src="https://www.fhinspectionsatl.com/images/cmi_logo.png" alt="Foresight Home Inspections - Certified Master Inspector Atlanta" width="110" height="110" /></a>')}
                style={{
                  background: copiedBadgeId === 'badge-cmi' ? '#22C55E' : 'var(--color-gold)',
                  color: '#0F172A',
                  border: 'none',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  width: '100%',
                  transition: 'all 0.2s'
                }}
              >
                {copiedBadgeId === 'badge-cmi' ? 'HTML Snippet Copied' : 'Copy Badge HTML Snippet'}
              </button>
            </div>

            {/* Asset 2: Due Diligence Calculator Widget Link */}
            <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 'var(--radius-lg)', padding: '2rem', display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                Option 2 &bull; Interactive Buyer Widget
              </span>
              <h3 style={{ color: '#FFFFFF', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                Georgia Due Diligence Tool Card
              </h3>
              <p style={{ color: '#94A3B8', fontSize: '0.9rem', lineHeight: 1.5, flexGrow: 1, marginBottom: '1.5rem' }}>
                An embeddable card for your buyer blog posts or client portal so buyers can check due-diligence dates directly.
              </p>
              <div style={{ background: '#0F172A', padding: '1rem', borderRadius: '8px', border: '1px solid #334155', marginBottom: '1.25rem' }}>
                <div style={{ color: '#FFFFFF', fontSize: '0.85rem', fontWeight: 700, marginBottom: '4px' }}>Due Diligence Calculator</div>
                <p style={{ color: '#94A3B8', fontSize: '0.75rem', margin: '0 0 6px 0', lineHeight: 1.3 }}>Check inspection deadlines &amp; Georgia Repair Amendment dates.</p>
                <span style={{ color: 'var(--color-gold)', fontSize: '0.75rem', fontWeight: 600 }}>Open Free Calculator &rarr;</span>
              </div>
              <button
                onClick={() => handleCopyBadge('badge-widget', '<div style="border:1px solid #e2e8f0;border-radius:8px;padding:16px;max-width:360px;font-family:sans-serif;background:#ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.05);"><h4 style="margin:0 0 8px;font-size:16px;color:#1e293b;">Georgia Due Diligence Calculator</h4><p style="margin:0 0 12px;font-size:13px;color:#64748b;line-height:1.4;">Check inspection deadlines, Georgia Repair Amendment dates, and home age risks.</p><a href="https://www.fhinspectionsatl.com/due-diligence" target="_blank" rel="noopener" style="display:inline-block;background:#d32f2f;color:#ffffff;text-decoration:none;padding:8px 16px;border-radius:6px;font-size:13px;font-weight:700;">Open Free Calculator &rarr;</a><div style="margin-top:10px;font-size:11px;color:#94a3b8;">Provided by <a href="https://www.fhinspectionsatl.com" target="_blank" rel="noopener" style="color:#d32f2f;text-decoration:none;font-weight:600;">Foresight Home Inspections</a></div></div>')}
                style={{
                  background: copiedBadgeId === 'badge-widget' ? '#22C55E' : 'var(--color-gold)',
                  color: '#0F172A',
                  border: 'none',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  width: '100%',
                  transition: 'all 0.2s'
                }}
              >
                {copiedBadgeId === 'badge-widget' ? 'Widget HTML Copied' : 'Copy Widget HTML Snippet'}
              </button>
            </div>

            {/* Asset 3: Preferred Vendor Link & Endorsement */}
            <div style={{ background: '#1E293B', border: '1px solid #334155', borderRadius: 'var(--radius-lg)', padding: '2rem', display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-gold)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                Option 3 &bull; Preferred Vendor Text
              </span>
              <h3 style={{ color: '#FFFFFF', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                Recommended Vendor Listing
              </h3>
              <p style={{ color: '#94A3B8', fontSize: '0.9rem', lineHeight: 1.5, flexGrow: 1, marginBottom: '1.5rem' }}>
                Pre-formatted, SEO-optimized text recommendation ready to drop into your brokerage&apos;s &quot;Trusted Local Partners&quot; or buyer onboarding emails.
              </p>
              <div style={{ background: '#0F172A', padding: '1rem', borderRadius: '8px', border: '1px solid #334155', marginBottom: '1.25rem' }}>
                <p style={{ color: '#CBD5E1', fontSize: '0.8rem', margin: 0, lineHeight: 1.4, fontStyle: 'italic' }}>
                  &quot;For dual-inspector thoroughness, guaranteed 48-hour scheduling, and same-day reports, we recommend Foresight Home Inspections...&quot;
                </p>
              </div>
              <button
                onClick={() => handleCopyBadge('badge-text', '<p>For trusted, dual-inspector home inspections with guaranteed 48-hour booking and same-day digital reports, we recommend <a href="https://www.fhinspectionsatl.com" target="_blank" rel="noopener">Foresight Home Inspections</a>, led by Certified Master Inspector Christopher Boykin (Phone: <a href="tel:6784802110">678-480-2110</a>).</p>')}
                style={{
                  background: copiedBadgeId === 'badge-text' ? '#22C55E' : 'var(--color-gold)',
                  color: '#0F172A',
                  border: 'none',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  width: '100%',
                  transition: 'all 0.2s'
                }}
              >
                {copiedBadgeId === 'badge-text' ? 'Text Snippet Copied' : 'Copy Text HTML Snippet'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Realtor VIP Program FAQ Section */}
      <section className="section bg-white" style={{ padding: '6rem 0' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <div className="section-title text-center" style={{ marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.25rem', fontWeight: 800 }}>Realtor VIP Program FAQ</h2>
            <p style={{ color: 'var(--color-gray-dark)', margin: '0.5rem 0 0' }}>Answers to common agent coordination questions.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ borderBottom: '1px solid var(--color-gray-mid)', paddingBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-dark)' }}>
                How do we coordinate SUPRA lockbox entry?
              </h3>
              <p style={{ color: 'var(--color-gray-dark)', margin: 0 }}>
                We hold active Metro Atlanta board memberships and active SUPRA eKEY access. Just book the inspection and share the lockbox info or address. We&apos;ll access the home, complete the inspection, and lock up behind us.
              </p>
            </div>

            <div style={{ borderBottom: '1px solid var(--color-gray-mid)', paddingBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-dark)' }}>
                How long do your dual inspections take?
              </h3>
              <p style={{ color: 'var(--color-gray-dark)', margin: 0 }}>
                Time on site scales with the home&apos;s square footage, age, and foundation so nothing gets rushed. Two certified inspectors divide structural and mechanical checks in parallel, keeping showing windows smooth for sellers and getting your report out the same day.
              </p>
            </div>

            <div style={{ borderBottom: '1px solid var(--color-gray-mid)', paddingBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-dark)' }}>
                How does the complimentary Utilities Plus service benefit agents?
              </h3>
              <p style={{ color: 'var(--color-gray-dark)', margin: 0 }}>
                Setting up utilities is one of the biggest headaches during a move. Your buyers get free access to Utilities Plus so one short call compares local options and sets up power, gas, water, internet, and security before move-in.
              </p>
            </div>

            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--color-dark)' }}>
                What happens if a defect is found after closing?
              </h3>
              <p style={{ color: 'var(--color-gray-dark)', margin: 0 }}>
                Every standard buyer inspection includes our free <strong>$10,000 Elite Master Warranty</strong> ($0 deductible) plus InterNACHI&apos;s $25,000 Honor Guarantee. If a covered appliance, HVAC, plumbing, structural item, or roof leak shows up within 90 days of closing (or 120 days of inspection), your buyer has real financial backing.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
