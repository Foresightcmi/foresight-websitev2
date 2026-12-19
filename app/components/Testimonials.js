export default function Testimonials() {
  const reviews = [
    {
      name: 'Sarah & Marcus T.',
      location: 'Sandy Springs, GA',
      rating: 5,
      saving: 'Saved $24,500',
      tag: 'Foundation & Sewer Issues',
      text: '“Foresight’s two-person inspection team made all the difference. They found a major foundation crack hidden behind basement paneling and a collapsed clay pipe. Their clear report gave our realtor solid proof to negotiate a $24,500 seller repair credit at closing!”',
    },
    {
      name: 'David L.',
      location: 'Alpharetta, GA',
      rating: 5,
      saving: 'Saved $18,000',
      tag: 'HVAC & Water Leaks',
      text: '“Christopher Boykin used his infrared thermal camera to locate active moisture leaks in the second-story subfloor and cracked heat exchangers in both HVAC systems venting carbon monoxide. Armed with this detailed report, our agent negotiated a full $18,000 price reduction to cover total HVAC replacements before closing.”',
    },
    {
      name: 'Elena R.',
      location: 'Decatur, GA',
      rating: 5,
      saving: 'Saved $12,500+',
      tag: 'New Construction Defects',
      text: '“We hired Foresight for a new construction final inspection. Their team caught an improperly wired subpanel, missing attic fire-stops, and high radon levels. The report gave our realtor the exact proof needed to force the builder to install a radon mitigation system and redo the electrical work before closing, saving us over $12,500.”',
    },
  ];

  return (
    <section className="section bg-white tst-sec">
      <div className="container">
        <div className="section-title text-center tst-header">
          <span className="badge tst-badge">Real Client Success</span>
          <h2 className="tst-h2">
            How Choosing Foresight Saves <span className="tst-amber">Thousands</span>
          </h2>
          <p className="tst-lead">
            When you&apos;re under contract in Georgia, finding a major problem early can save you thousands. Our two-inspector team and calibrated thermal scans document hidden system issues so your agent can negotiate real repair credits.
          </p>
        </div>

        <div className="grid grid-3 tst-grid">
          {reviews.map((r, i) => (
            <div key={i} className="card card-premium testimonial-card-hover tst-card">
              <div>
                <div className="tst-top">
                  <div className="tst-stars">{'★'.repeat(r.rating)}</div>
                  <span className="tst-saving">{r.saving}</span>
                </div>
                <p className="tst-text">{r.text}</p>
              </div>

              <div className="tst-meta">
                <strong className="tst-name">{r.name}</strong>
                <div className="tst-loc-row">
                  <span>{r.location}</span>
                  <span className="tst-tag">{r.tag}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="tst-trust">
          <span className="tst-trust-stars">★★★★★</span>
          <span>
            Rated <strong className="tst-trust-strong">4.8 out of 5 stars</strong> across 53+ verified Google Reviews.{' '}
            <a href="/review" className="tst-trust-link">Share your experience →</a>
          </span>
        </div>

        <div className="tst-stats">
          <div className="tst-stat">
            <strong className="tst-stat-num">24/7</strong>
            <span className="tst-stat-lbl">Online Booking</span>
          </div>
          <div className="tst-stat">
            <strong className="tst-stat-num">2</strong>
            <span className="tst-stat-lbl">Inspectors On-Site</span>
          </div>
          <div className="tst-stat">
            <strong className="tst-stat-num">$35K</strong>
            <span className="tst-stat-lbl">Combined Protection</span>
          </div>
          <div className="tst-stat">
            <strong className="tst-stat-num">87+</strong>
            <span className="tst-stat-lbl">Cities Served</span>
          </div>
        </div>
      </div>
    </section>
  );
}
