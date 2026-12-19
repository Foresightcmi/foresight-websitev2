export default function ProcessSteps() {
  const steps = [
    {
      id: 1,
      stepNum: '01',
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#854d0e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
      title: 'Book Online',
      description: 'Book in 60 seconds through our 24/7 online scheduler. Pick your date, time, and any specialty add-ons.',
    },
    {
      id: 2,
      stepNum: '02',
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#854d0e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      ),
      title: 'Two-Inspector Check',
      description: 'Two certified inspectors walk the home side by side, checking the roof, structure, HVAC, electrical, and plumbing with calibrated thermal cameras and 4K aerial scans.',
    },
    {
      id: 3,
      stepNum: '03',
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#854d0e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      ),
      title: 'Same-Day Report',
      description: "You'll get your interactive digital report within 24 hours with HD photos, thermal images, and plain repair recommendations.",
    },
    {
      id: 4,
      stepNum: '04',
      icon: (
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#854d0e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      ),
      title: '$35K Protection',
      description: "Walk away backed by our $10,000 Elite Master Inspection Warranty ($0 deductible) plus InterNACHI's $25,000 Honor Guarantee, included free.",
    },
  ];

  return (
    <section className="section bg-white ps-sec">
      <div className="container">
        <div className="ps-header">
          <span className="badge ps-badge">How It Works</span>
          <h2 className="ps-h2">How Your Inspection Works</h2>
          <p className="ps-lead">
            Four straightforward steps to protect your closing timeline during Georgia&apos;s due diligence window.
          </p>
        </div>

        <div className="process-steps-grid">
          <div className="process-connecting-line"></div>

          {steps.map((step) => (
            <div key={step.id} className="ps-card">
              <div className="ps-num">{step.id}</div>
              <div className="ps-icon">{step.icon}</div>
              <h3 className="ps-h3">{step.title}</h3>
              <p className="ps-desc">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
