import Link from 'next/link';
import ProofOverVolumeSection from './ProofOverVolumeSection';

export default function TrueValueComparison() {
  return (
    <section id="comparison" className="section tvc-section">
      <div className="tvc-glow" />

      <div className="container tvc-container">
        <div className="tvc-header">
          <div className="tvc-pill">
            Georgia Due Diligence Advisory: Unlicensed State Standard
          </div>
          <h2 className="tvc-title">
            The &ldquo;$25 Savings&rdquo; Illusion:<br />
            <span className="tvc-gold">The True Cost of a Standard Solo Inspection in Georgia</span>
          </h2>
          <p className="tvc-lead">
            Georgia doesn&apos;t require a state license for home inspectors, so you face a clear choice: hire one inspector working alone, or book Foresight&apos;s two-inspector CMI team. Once you compare on-site focus, fatigue, and add-on fees, here&apos;s how the numbers actually stack up.
          </p>
        </div>

        <div className="tvc-table-card">
          <div className="tvc-scroll">
            <table className="tvc-table">
              <thead>
                <tr className="tvc-thead-row">
                  <th className="tvc-th">Inspection Deliverable</th>
                  <th className="tvc-th-solo">Standard Solo Inspector ($320)</th>
                  <th className="tvc-th-fh">Foresight Two-Inspector Team (From $345)</th>
                </tr>
              </thead>
              <tbody>
                <tr className="tvc-row">
                  <td className="tvc-td-label">Inspectors On-Site</td>
                  <td className="tvc-td-solo">
                    <span className="tvc-x">✗</span> 1 Inspector Alone <span className="tvc-note-muted">(3.5–5 hrs on-site, human fatigue on 400+ points)</span>
                  </td>
                  <td className="tvc-td-fh">
                    <span className="tvc-check">✓</span> 2 Certified Inspectors <span className="tvc-note-gold">(Double coverage, dedicated structural + mechanical focus)</span>
                  </td>
                </tr>

                <tr className="tvc-row">
                  <td className="tvc-td-label">High-Resolution Infrared Thermal Scan</td>
                  <td className="tvc-td-solo">
                    <span className="tvc-x">✗</span> +$125 to +$150 Extra <span className="tvc-note-muted">(often skipped or visual only)</span>
                  </td>
                  <td className="tvc-td-fh">
                    <span className="tvc-check">✓</span> INCLUDED FREE ($0)
                  </td>
                </tr>

                <tr className="tvc-row">
                  <td className="tvc-td-label">4K Aerial Roof Scan</td>
                  <td className="tvc-td-solo">
                    <span className="tvc-x">✗</span> +$75 to +$125 Extra <span className="tvc-note-muted">(or ground binoculars only)</span>
                  </td>
                  <td className="tvc-td-fh">
                    <span className="tvc-check">✓</span> INCLUDED FREE ($0)
                  </td>
                </tr>

                <tr className="tvc-row">
                  <td className="tvc-td-label">Post-Inspection Financial Protection</td>
                  <td className="tvc-td-solo">
                    <span className="tvc-x">✗</span> $0 Warranty <span className="tvc-note-muted">(Buyer assumes 100% post-closing risk)</span>
                  </td>
                  <td className="tvc-td-fh">
                    <span className="tvc-check">✓</span> Up to $35,000 Combined Protection <span className="tvc-note-gold">($0 Deductible)</span>
                  </td>
                </tr>

                <tr className="tvc-row">
                  <td className="tvc-td-label">Lead Inspector Verification</td>
                  <td className="tvc-td-solo">
                    <span className="tvc-x">✗</span> Standard Entry Credential <span className="tvc-note-muted">(Without Master Board vetting)</span>
                  </td>
                  <td className="tvc-td-fh">
                    <span className="tvc-check">✓</span> Certified Master Inspector® <span className="tvc-note-gold">(Top 3% Nationally)</span>
                  </td>
                </tr>

                <tr className="tvc-row">
                  <td className="tvc-td-label">Digital Report Delivery Time</td>
                  <td className="tvc-td-solo">
                    <span className="tvc-x">✗</span> 24–48+ Hours <span className="tvc-note-muted">(Eats up your 5-to-10 day due diligence window)</span>
                  </td>
                  <td className="tvc-td-fh">
                    <span className="tvc-check">✓</span> Same-Day / Under 24 Hours <span className="tvc-note-gold">(Includes Digital Repair Request Builder)</span>
                  </td>
                </tr>

                <tr className="tvc-total-row">
                  <td className="tvc-total-label">REAL OUT-OF-POCKET COST:</td>
                  <td className="tvc-total-solo">
                    $445 – $520+
                    <div className="tvc-total-solo-sub">(Base $320 + $125 Thermal = costs more)</div>
                  </td>
                  <td className="tvc-total-fh">
                    From $345 Complete
                    <div className="tvc-total-fh-sub">Includes 2 Inspectors, Thermal &amp; $35k Warranty</div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="tvc-callout">
          <div className="tvc-callout-body">
            <span className="tvc-callout-kicker">The Bottom Line For Atlanta Homebuyers</span>
            <h3 className="tvc-callout-title">
              Foresight is actually $100+ cheaper than a &ldquo;discount&rdquo; inspector.
            </h3>
            <p className="tvc-callout-text">
              Once you add a $125 thermal upcharge and zero warranty coverage on a solo visit, that $25 &ldquo;savings&rdquo; disappears fast. With Foresight, you get two certified inspectors, free calibrated thermal scans, and up to $35,000 in protection starting From $345.
            </p>
          </div>

          <div className="tvc-callout-actions">
            <a
              href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-gold tvc-btn-primary"
            >
              Schedule Two-Inspector Team
            </a>
            <Link prefetch={false} href="/quote" className="btn btn-outline-light tvc-btn-secondary">
              Instant Online Quote
            </Link>
          </div>
        </div>

        <ProofOverVolumeSection compact />
      </div>
    </section>
  );
}
