import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { syncNetworkClock } from './lib/network-clock.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const LEADS_FILE = path.join(ROOT_DIR, 'data', 'permit-leads.json');
const CRM_FILE = path.join(ROOT_DIR, 'data', 'permit-leads-crm.json');
const DOSSIERS_DIR = path.join(ROOT_DIR, 'public', 'dossiers');

let _netClock = null;
function getNowIso() {
  return _netClock?.ok ? new Date(_netClock.nowMs).toISOString() : new Date().toISOString();
}
function getTodayStr() {
  return _netClock?.ok && _netClock.easternDateStr ? _netClock.easternDateStr : getNowIso().split('T')[0];
}
function getNowYear() {
  return Number(getTodayStr().slice(0, 4)) || 2026;
}

function addDays(dateStr, days) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 'TBD';
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function generateBrandDossierHtml(lead) {
  const permitDate = lead.statusDate && lead.statusDate !== 'Unknown' ? lead.statusDate : getTodayStr();
  const framingStart = addDays(permitDate, 30);
  const framingEnd = addDays(permitDate, 75);
  const finalStart = addDays(permitDate, 150);
  const finalEnd = addDays(permitDate, 210);
  const warrantyDate = addDays(permitDate, 330);
  const formattedValuation = Number(lead.jobValue || 0).toLocaleString();

  const isDeKalb = (lead.jurisdiction || '').includes('DeKalb') || (lead.address || '').includes('DeKalb');
  const isSTR = (lead.jurisdiction || '').includes('Short-Term Rental') || (lead.recordId || '').startsWith('STR-');
  const titleText = isSTR 
    ? `Optional STR Safety Check: ${lead.address} | Foresight Home Inspections`
    : (isDeKalb 
        ? `Independent Inspection Options: ${lead.address} | Foresight Home Inspections`
        : `Pre-Drywall & Warranty Due Diligence Dossier: ${lead.address} | Foresight Home Inspections`);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${titleText}</title>
  <meta name="description" content="Independent inspection options for ${lead.address} from Foresight Home Inspections, a private company.">
  <meta name="robots" content="noindex, nofollow">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@400;600;700;800&display=swap" rel="stylesheet">
  <style>
    :root {
      --color-black: #0F172A;
      --color-white: #ffffff;
      --color-gray-light: #F8FAFC;
      --color-gray-mid: #94A3B8;
      --color-gray-dark: #334155;
      --color-gray: #64748B;
      --color-gold: #D4AF37;
      --color-gold-hover: #B89528;
      --color-slate-dark: #0F172A;
      --color-slate-navy: #1E293B;
      --color-red: #9B2C2C;
      --font-main: 'Inter', system-ui, -apple-system, sans-serif;
      --font-heading: 'Outfit', sans-serif;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background-color: var(--color-gray-light);
      color: var(--color-slate-dark);
      font-family: var(--font-main);
      line-height: 1.6;
    }
    a { text-decoration: none; color: inherit; transition: all 0.2s; }

    /* Brand Top Banner */
    .top-banner {
      background: linear-gradient(90deg, #0F172A 0%, #1E293B 100%);
      color: #FFFFFF;
      text-align: center;
      padding: 0.5rem 1rem;
      font-size: 0.85rem;
      font-weight: 500;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .top-banner .gold { color: var(--color-gold); font-weight: 700; }
    .top-banner .phone { color: #E2E8F0; font-weight: 700; }
    
    .trust-ribbon {
      background: var(--color-gold);
      color: #0F172A;
      padding: 0.5rem 1rem;
      text-align: center;
      font-weight: 700;
      font-size: 0.9rem;
      letter-spacing: 0.3px;
    }
    .guarantee-ribbon {
      background: var(--color-red);
      color: #FFFFFF;
      padding: 0.45rem 1rem;
      text-align: center;
      font-weight: 600;
      font-size: 0.85rem;
    }

    /* Brand Header */
    .navbar {
      background: #FFFFFF;
      border-bottom: 1px solid #E2E8F0;
      padding: 0.75rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 10px rgba(0,0,0,0.03);
    }
    .logo-container {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    .logo-img {
      height: 75px;
      width: auto;
      object-fit: contain;
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 1.25rem;
    }
    .nav-phone {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--color-slate-dark);
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }
    .btn-gold {
      background-color: var(--color-gold);
      color: #0F172A !important;
      font-weight: 700;
      padding: 0.65rem 1.4rem;
      border-radius: 0.375rem;
      font-size: 0.9rem;
      box-shadow: 0 4px 14px rgba(212, 175, 55, 0.35);
    }
    .btn-gold:hover {
      background-color: var(--color-gold-hover);
      transform: translateY(-2px);
    }

    /* Main Content Container */
    .container {
      max-width: 1100px;
      margin: 0 auto;
      padding: 2.5rem 1.5rem;
    }

    /* Dossier Card */
    .dossier-card {
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 1rem;
      box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
      overflow: hidden;
      margin-bottom: 2.5rem;
    }
    .dossier-header {
      background: linear-gradient(135deg, var(--color-slate-dark) 0%, var(--color-slate-navy) 100%);
      color: #FFFFFF;
      padding: 2.5rem;
      position: relative;
    }
    .dossier-tag {
      display: inline-block;
      background: rgba(212, 175, 55, 0.2);
      border: 1px solid var(--color-gold);
      color: var(--color-gold);
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 0.75rem;
    }
    .dossier-header h1 {
      font-family: var(--font-heading);
      font-size: 2.25rem;
      font-weight: 800;
      color: #FFFFFF;
      line-height: 1.2;
      margin-bottom: 0.5rem;
    }
    .dossier-sub {
      color: var(--color-gray-mid);
      font-size: 1.05rem;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.25rem;
      margin-top: 1.5rem;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
    .meta-item .label {
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--color-gray-mid);
    }
    .meta-item .val {
      font-size: 1.2rem;
      font-weight: 700;
      color: #FFFFFF;
      margin-top: 0.15rem;
    }
    .meta-item .val.gold { color: var(--color-gold); }

    .dossier-body {
      padding: 2.5rem;
    }

    /* Warning Callout */
    .danger-box {
      background: #FFF5F5;
      border-left: 5px solid #E53E3E;
      border-radius: 0.5rem;
      padding: 1.25rem 1.5rem;
      margin-bottom: 2rem;
    }
    .danger-box h3 {
      font-family: var(--font-heading);
      color: #9B2C2C;
      font-size: 1.15rem;
      margin-bottom: 0.4rem;
    }
    .danger-box p {
      color: #4A5568;
      font-size: 0.95rem;
      line-height: 1.5;
    }

    /* Milestones Grid */
    .milestone-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2.5rem;
    }
    .milestone-card {
      background: var(--color-gray-light);
      border: 1px solid #E2E8F0;
      border-radius: 0.75rem;
      padding: 1.5rem;
      position: relative;
    }
    .milestone-card.featured {
      border: 2px solid var(--color-gold);
      background: #FFFDF7;
    }
    .card-badge {
      font-size: 0.7rem;
      font-weight: 700;
      color: var(--color-gold-hover);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .card-title {
      font-family: var(--font-heading);
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--color-slate-dark);
      margin: 0.25rem 0 0.5rem 0;
    }
    .card-dates {
      font-size: 0.9rem;
      color: var(--color-gray);
      margin-bottom: 0.75rem;
    }
    .card-price {
      font-size: 1.2rem;
      font-weight: 800;
      color: var(--color-slate-dark);
    }

    /* Advantage Grid */
    .advantage-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1.5rem;
      margin-bottom: 2.5rem;
    }
    .advantage-item {
      background: #FFFFFF;
      border: 1px solid #E2E8F0;
      border-radius: 0.75rem;
      padding: 1.25rem;
    }
    .advantage-item h4 {
      font-family: var(--font-heading);
      font-size: 1.1rem;
      color: var(--color-slate-dark);
      margin-bottom: 0.35rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .advantage-item p {
      font-size: 0.9rem;
      color: var(--color-gray);
      line-height: 1.5;
    }

    /* Trust Logos Ribbon */
    .credentials-bar {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 2.5rem;
      padding: 1.5rem;
      background: var(--color-gray-light);
      border-radius: 0.75rem;
      margin-bottom: 2.5rem;
      flex-wrap: wrap;
    }
    .credentials-bar img {
      height: 70px;
      width: auto;
      object-fit: contain;
    }

    /* Action CTA */
    .booking-cta {
      background: linear-gradient(135deg, var(--color-slate-dark) 0%, var(--color-slate-navy) 100%);
      color: #FFFFFF;
      border-radius: 1rem;
      padding: 2.5rem;
      text-align: center;
    }
    .booking-cta h2 {
      font-family: var(--font-heading);
      font-size: 1.85rem;
      font-weight: 800;
      color: #FFFFFF;
      margin-bottom: 0.5rem;
    }
    .booking-cta p {
      color: #CBD5E1;
      max-width: 650px;
      margin: 0 auto 1.5rem auto;
      font-size: 1rem;
    }
    .cta-buttons {
      display: flex;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .btn-large {
      padding: 0.9rem 2rem;
      font-size: 1rem;
      border-radius: 0.5rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }
    .btn-outline {
      background: transparent;
      color: #FFFFFF;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }
    .btn-outline:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    /* Website Footer */
    .footer {
      background: #0F172A;
      color: #94A3B8;
      padding: 3.5rem 2rem 2rem 2rem;
      font-size: 0.9rem;
    }
    .footer-grid {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr;
      gap: 2.5rem;
      max-width: 1200px;
      margin: 0 auto;
    }
    .footer-grid h3 {
      font-family: var(--font-heading);
      color: #FFFFFF;
      font-size: 1.15rem;
      margin-bottom: 1rem;
    }
    .footer-grid ul { list-style: none; display: flex; flex-direction: column; gap: 0.5rem; }
    .footer-grid a { color: #94A3B8; }
    .footer-grid a:hover { color: var(--color-gold); }
    .footer-bottom {
      max-width: 1200px;
      margin: 2.5rem auto 0 auto;
      padding-top: 1.5rem;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }

    @media (max-width: 768px) {
      .footer-grid { grid-template-columns: 1fr; }
      .advantage-grid { grid-template-columns: 1fr; }
      .navbar { flex-direction: column; gap: 1rem; }
      .dossier-header h1 { font-size: 1.65rem; }
    }
  </style>
</head>
<body>
  <!-- Live Foresight Site Banners -->
  <div class="top-banner">
    <span>● <span class="gold">Book Online 24/7</span> — No waiting. Instant scheduling anytime.</span>
    <span>|</span>
    <a href="tel:678-480-2110" class="phone">📞 678-480-2110</a>
    <span>|</span>
    <span>Serving Metro Atlanta &amp; 77+ Cities</span>
  </div>
  <div class="trust-ribbon">
    🎁 BONUS: Every inspection includes a FREE VIP Utility &amp; Smart Home Setup Concierge ($150 Value)! ⚡
  </div>
  <div class="guarantee-ribbon">
    🛡️ The Certified Master Inspector Advantage: Up to $35,000 in Combined Warranty &amp; Guarantee Protection Included!
  </div>

    <!-- Live Foresight Site Navbar -->
  <header class="navbar">
    <div class="logo-container">
      <a href="https://www.fhinspectionsatl.com" style="display:flex;align-items:center;gap:14px;">
        <img src="https://www.fhinspectionsatl.com/images/Logopng.png" alt="Foresight Home Inspections" class="logo-img">
        <img src="https://www.fhinspectionsatl.com/images/cmi_logo.png" alt="Certified Master Inspector (CMI)" style="height:56px;width:auto;object-fit:contain;">
        <img src="https://www.fhinspectionsatl.com/images/cpi_logo.png" alt="InterNACHI Certified Professional Inspector (CPI)" style="height:56px;width:auto;object-fit:contain;">
      </a>
    </div>
    <div class="nav-actions">
      <a href="tel:6784802110" class="nav-phone">📞 (678) 480-2110</a>
      <a href="https://www.fhinspectionsatl.com/quote" class="btn-gold">Get Instant Price &rarr;</a>
    </div>
  </header>

  <!-- Dossier Body Content -->
  <main class="container">
    <div class="dossier-card">
      <div class="dossier-header">
        <span class="dossier-tag">Inspection Planning Page</span>
        <h1>${lead.address}</h1>
        <p class="dossier-sub">Prepared by Foresight Home Inspections, a private company, from public permit records.</p>

        <div class="meta-grid">
          <div class="meta-item">
            <div class="label">Public Permit / License #</div>
            <div class="val">${lead.recordId}</div>
          </div>
          <div class="meta-item">
            <div class="label">Jurisdiction</div>
            <div class="val">${lead.jurisdiction || 'Metro Atlanta'}</div>
          </div>
          <div class="meta-item">
            <div class="label">Municipal Parcel ID</div>
            <div class="val">${lead.parcel || 'N/A'}</div>
          </div>
        </div>
      </div>

      <div class="dossier-body">
        ${''}

        ${isSTR ? `
        <div style="background: #FFFDF7; border: 2px solid var(--color-gold); border-radius: 12px; padding: 1.75rem; margin-bottom: 2rem;">
          <h3 style="font-size: 1.3rem; color: #0F172A; margin-bottom: 0.5rem; font-family: var(--font-heading);">
            Optional 3rd-Party Short-Term Rental Safety &amp; Guest Readiness Check (Call for Quote)
          </h3>
          <p style="font-size: 0.95rem; color: #334155; line-height: 1.6; margin-bottom: 1rem;">
            The City of Atlanta relies on owner self-certification affidavits and does not require a third-party inspection for your STR license. However, many Atlanta Airbnb and VRBO hosts choose an independent CMI evaluation to verify guest life-safety systems and document property condition for insurance and liability protection.
          </p>
          <a href="https://www.fhinspectionsatl.com/service-areas/atlanta-str-compliance" class="btn-large btn-gold" style="padding: 0.75rem 1.5rem; font-size: 0.95rem;">STR Safety Check Details &rarr;</a>
        </div>

        <h2 style="font-family: var(--font-heading); font-size: 1.5rem; margin-bottom: 1rem; color: var(--color-slate-dark);">
          🛡️ Short-Term Rental Safety &amp; Guest Readiness Scope
        </h2>
        <div class="milestone-grid">
          <div class="milestone-card featured">
            <div class="card-badge">Pillar 1: Life-Safety &amp; Alarms</div>
            <div class="card-title">Smoke, CO &amp; Egress Evaluation</div>
            <div class="card-dates">Turnaround: <strong>Same-Day / 24-Hr Report</strong></div>
            <div class="card-price">Call (678) 480-2110 for Quote</div>
            <p style="font-size: 0.85rem; color: var(--color-gray); margin-top: 0.5rem;">
              Verification of smoke and carbon monoxide alarm placement, manufacture dates, audible testing, fire extinguisher ratings, and bedroom emergency egress windows.
            </p>
          </div>
          <div class="milestone-card">
            <div class="card-badge">Pillar 2: Electrical &amp; Exterior</div>
            <div class="card-title">GFCI, Panel &amp; Deck Safety</div>
            <div class="card-dates">Scope: <strong>Interior &amp; Exterior</strong></div>
            <div class="card-price">Call (678) 480-2110 for Quote</div>
            <p style="font-size: 0.85rem; color: var(--color-gray); margin-top: 0.5rem;">
              Testing of kitchen, bath, and exterior GFCI outlets, main electrical panel grounding, plus deck ledger boards, guardrails, handrails, and stair stability.
            </p>
          </div>
          <div class="milestone-card">
            <div class="card-badge">Pillar 3: Host Documentation</div>
            <div class="card-title">Thermal Scan &amp; Photo Report</div>
            <div class="card-dates">Deliverable: <strong>Digital PDF + HD Photos</strong></div>
            <div class="card-price">Call (678) 480-2110 for Quote</div>
            <p style="font-size: 0.85rem; color: var(--color-gray); margin-top: 0.5rem;">
              Includes high-resolution infrared thermal scanning for hidden plumbing or roof leaks and a 24-hour digital checklist report for your host and insurance records.
            </p>
          </div>
        </div>
        ` : `
        ${isDeKalb ? `
        <div style="background: #FFFDF7; border: 2px solid var(--color-gold); border-radius: 12px; padding: 1.75rem; margin-bottom: 2rem;">
          <h3 style="font-size: 1.3rem; color: #0F172A; margin-bottom: 0.5rem; font-family: var(--font-heading);">
            DeKalb County Low-Flow Plumbing Fixture Certificate (Call for Quote)
          </h3>
          <p style="font-size: 0.95rem; color: #334155; line-height: 1.6; margin-bottom: 1rem;">
            Selling or buying a pre-1993 home in unincorporated DeKalb County? DeKalb requires a signed Certificate of Compliance before water service is set up in the new owner's name (toilets &le;1.6 GPF, showerheads &le;2.5 GPM, lavatory faucets &le;2.0 GPM, kitchen faucets &le;2.2 GPM). We confirm whether it applies to your address, then verify the fixtures and sign it, same day — call (678) 480-2110 for quote.
          </p>
          <a href="https://www.fhinspectionsatl.com/service-areas/dekalb-county-compliance" class="btn-large btn-gold" style="padding: 0.75rem 1.5rem; font-size: 0.95rem;">DeKalb Low-Flow Certificate Details &rarr;</a>
        </div>
        ` : ''}

        <div style="background: var(--color-gray-light); border: 1px solid #E2E8F0; border-radius: 0.75rem; padding: 1.25rem 1.5rem; margin-bottom: 2rem;">
          <h3 style="font-family: var(--font-heading); font-size: 1.15rem; margin-bottom: 0.4rem;">Why some owners add an independent inspection</h3>
          <p style="color: #4A5568; font-size: 0.95rem; line-height: 1.5;">
            County inspections still happen as normal. An independent pre-drywall inspection is optional: it lets you see framing, plumbing, electrical, and HVAC rough-ins while they are still visible, before insulation and drywall cover them.
          </p>
        </div>

        <h2 style="font-family: var(--font-heading); font-size: 1.5rem; margin-bottom: 1rem; color: var(--color-slate-dark);">
          ⏱️ Project Inspection Milestones &amp; Windows
        </h2>
        <div class="milestone-grid">
          <div class="milestone-card featured">
            <div class="card-badge">Phase 1: Before Drywall</div>
            <div class="card-title">Pre-Drywall Rough-In Evaluation</div>
            <div class="card-dates">Typical window (estimate): <strong>${framingStart} – ${framingEnd}</strong></div>
            <div class="card-price">From $275 Base</div>
            <p style="font-size: 0.85rem; color: var(--color-gray); margin-top: 0.5rem;">
              Full inspection of studs, load-bearing headers, floor trusses, hurricane ties, electrical rough-in, and plumbing stacks before drywall hides them.
            </p>
          </div>
          <div class="milestone-card">
            <div class="card-badge">Phase 2: Final Walkthrough</div>
            <div class="card-title">Pre-Closing Final Inspection</div>
            <div class="card-dates">Typical window (estimate): <strong>${finalStart} – ${finalEnd}</strong></div>
            <div class="card-price">From $400 Base</div>
            <p style="font-size: 0.85rem; color: var(--color-gray); margin-top: 0.5rem;">
              Comprehensive operational test of HVAC, appliances, electrical panels, plumbing fixtures, roof, and crawlspace/basement before signing final closing documents.
            </p>
          </div>
          <div class="milestone-card">
            <div class="card-badge">Phase 3: Warranty Protection</div>
            <div class="card-title">11th-Month Builder Warranty</div>
            <div class="card-dates">Typical window (estimate): <strong>${warrantyDate}</strong></div>
            <div class="card-price">From $345 Base</div>
            <p style="font-size: 0.85rem; color: var(--color-gray); margin-top: 0.5rem;">
              Comprehensive diagnostic sweep conducted at Month 11 so you can hand the builder an indisputable repair punchlist before your 1-year warranty expires.
            </p>
          </div>
        </div>
        `}

        <h2 style="font-family: var(--font-heading); font-size: 1.5rem; margin-bottom: 1rem; color: var(--color-slate-dark);">
          🛡️ The Foresight Certified Master Inspector® Advantage
        </h2>
        <div class="advantage-grid">
          <div class="advantage-item">
            <h4>👥 Two Certified Inspectors on Every Job</h4>
            <p>Two certified inspectors work the home at the same time, so each area gets a second set of eyes.</p>
          </div>
          <div class="advantage-item">
            <h4>🔥 High-Resolution Infrared Thermal Imaging Included</h4>
            <p>High-resolution thermal infrared scans detect missing attic insulation, thermal bridging, and HVAC duct leakage invisible to the naked eye.</p>
          </div>
          <div class="advantage-item">
            <h4>🚁 4K Aerial Drone Roof Analysis</h4>
            <p>High-resolution 4K aerial drone imaging to inspect steep pitches, architectural shingles, chimney flashing, and plumbing boots safely.</p>
          </div>
          <div class="advantage-item">
            <h4>🛡️ Up to $35,000 in Guarantee Protection</h4>
            <p>Every full inspection includes our $10,000 Elite Master Inspection Warranty ($0 deductible) plus InterNACHI's $25,000 Honor Guarantee.</p>
          </div>
        </div>

        <div class="credentials-bar">
          <img src="https://www.fhinspectionsatl.com/images/cmi_logo.png" alt="Certified Master Inspector">
          <img src="https://www.fhinspectionsatl.com/images/cpi_logo.png" alt="Certified Professional Inspector">
          <img src="https://www.fhinspectionsatl.com/trust_badge.png" alt="35,000 Warranty Guarantee Protection">
        </div>

        <div class="booking-cta">
          <h2>Interested in an Independent Inspection?</h2>
          <p>
            If an independent inspection would help with <strong>${lead.address}</strong>, you can get a price online or call us. If not, no action is needed.
          </p>
          <div class="cta-buttons">
            <a href="https://www.fhinspectionsatl.com/quote" class="btn-gold btn-large">
              📅 Calculate Instant Quote Online &rarr;
            </a>
            <a href="tel:6784802110" class="btn-outline btn-large">
              📞 Direct CMI Hotline: 678-480-2110
            </a>
          </div>
        </div>
      </div>
    </div>
  </main>

  <!-- Live Foresight Site Footer -->
  <footer class="footer">
    <div class="footer-grid">
      <div>
        <h3>Foresight Home Inspections, LLC</h3>
        <p style="font-style: italic; color: #CBD5E1; margin-bottom: 0.75rem; font-weight: 600;">"Hindsight is expensive... Choose Foresight!"</p>
        <p>Two sets of expert eyes on every job. Unparalleled thoroughness, accuracy, and building science due diligence.</p>
        <p style="margin-top: 1rem; color: #64748B; font-size: 0.8rem;">
          InterNACHI® Certified Master Inspector #NACHI18051119
        </p>
      </div>
      <div>
        <h3>Inspection Services</h3>
        <ul>
          <li><a href="https://www.fhinspectionsatl.com/services/new-construction-inspection">New Construction Final (From $400)</a></li>
          <li><a href="https://www.fhinspectionsatl.com/services/new-construction-inspection">Pre-Drywall Rough-In (From $275)</a></li>
          <li><a href="https://www.fhinspectionsatl.com/services/11-month-warranty-inspection">11-Month Warranty (From $345)</a></li>
          <li><a href="https://www.fhinspectionsatl.com/services/buyer-inspection">Buyer Home Inspection (From $345)</a></li>
          <li><a href="https://www.fhinspectionsatl.com/services/radon-testing">Radon Gas Testing (Call for Quote)</a></li>
          <li><a href="https://www.fhinspectionsatl.com/services/sewer-scope-inspection">Sewer Scope Camera (Call for Quote)</a></li>
        </ul>
      </div>
      <div>
        <h3>Service Areas</h3>
        <ul>
          <li><a href="https://www.fhinspectionsatl.com/service-areas/atlanta">Atlanta Home Inspection</a></li>
          <li><a href="https://www.fhinspectionsatl.com/service-areas/sandy-springs">Sandy Springs, GA</a></li>
          <li><a href="https://www.fhinspectionsatl.com/service-areas/alpharetta">Alpharetta, GA</a></li>
          <li><a href="https://www.fhinspectionsatl.com/service-areas/marietta">Marietta, GA</a></li>
          <li><a href="https://www.fhinspectionsatl.com/service-areas/decatur">Decatur, GA</a></li>
          <li><a href="https://www.fhinspectionsatl.com/service-areas">Explore All 87 Cities &rarr;</a></li>
        </ul>
      </div>
      <div>
        <h3>Direct Contact</h3>
        <ul>
          <li><a href="https://www.fhinspectionsatl.com/quote" style="color: var(--color-gold); font-weight: 700;">Instant Quote Calculator</a></li>
          <li><a href="tel:678-480-2110" style="color: #FFFFFF; font-weight: 700;">📞 678-480-2110</a></li>
          <li><a href="mailto:inspect@foresightcmi.com">✉️ inspect@foresightcmi.com</a></li>
          <li><span>Serving 87+ Metro Atlanta Cities (Sun By Appointment Only)</span></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; ${getNowYear()} Foresight Home Inspections, LLC. A private company, not affiliated with any county, city, or government agency. Prepared from publicly available permit records. To opt out, email inspect@foresightcmi.com with "unsubscribe".</p>
      <a href="https://www.fhinspectionsatl.com/dashboard" style="color: #64748B;">🔒 Owner Command Center</a>
    </div>
  </footer>
</body>
</html>`;
}

function inferJurisdictionFromId(recId = '') {
  if (recId.startsWith('DKB-')) return 'DeKalb County';
  if (recId.startsWith('COB-')) return 'Cobb County (Marietta / Smyrna / West Metro)';
  if (recId.startsWith('SSP-')) return 'City of Sandy Springs (North Fulton)';
  if (recId.startsWith('FOR-')) return 'Forsyth County (Cumming / North Metro)';
  if (recId.startsWith('ALP-')) return 'City of Alpharetta (North Fulton)';
  if (recId.startsWith('JCK-')) return 'City of Johns Creek (North Fulton)';
  if (recId.startsWith('STR-')) return 'City of Atlanta (Short-Term Rental)';
  return 'City of Atlanta (Fulton County)';
}

async function main() {
  _netClock = await syncNetworkClock();
  if (!fs.existsSync(LEADS_FILE)) {
    console.error('❌ [Dossier Generator] Permit leads file not found:', LEADS_FILE);
    process.exit(1);
  }

  const rawLeads = JSON.parse(fs.readFileSync(LEADS_FILE, 'utf8'));
  const LOG_FILE = path.join(ROOT_DIR, 'data', 'permit-outreach-log.json');
  const loggedLeads = fs.existsSync(LOG_FILE) ? JSON.parse(fs.readFileSync(LOG_FILE, 'utf8')) : [];
  const leadMap = new Map();
  for (const l of rawLeads) {
    if (l.recordId) leadMap.set(l.recordId, l);
  }
  for (const entry of loggedLeads) {
    if (entry.recordId && !leadMap.has(entry.recordId)) {
      leadMap.set(entry.recordId, {
        recordId: entry.recordId,
        address: entry.address || 'Metro Atlanta, GA',
        jurisdiction: inferJurisdictionFromId(entry.recordId),
        permitType: entry.inspectionTarget || 'Residential Permit',
        jobValue: entry.jobValue || 0,
        statusDate: (entry.dispatchedAt || getNowIso()).split('T')[0],
      });
    }
  }
  if (fs.existsSync(DOSSIERS_DIR)) {
    for (const file of fs.readdirSync(DOSSIERS_DIR)) {
      if (!file.endsWith('.html')) continue;
      const recId = file.replace(/\.html$/, '');
      if (/^(ALP|BB|COB|DKB|FOR|JCK|SSP|STR)-/.test(recId) && !leadMap.has(recId)) {
        const oldHtml = fs.readFileSync(path.join(DOSSIERS_DIR, file), 'utf8');
        const h1Match = oldHtml.match(/<h1>([^<]+)<\/h1>/);
        const addr = h1Match ? h1Match[1].trim() : 'Metro Atlanta, GA';
        leadMap.set(recId, {
          recordId: recId,
          address: addr,
          jurisdiction: inferJurisdictionFromId(recId),
          permitType: recId.startsWith('STR-') ? 'Short-Term Rental License' : 'Residential New Construction',
          jobValue: 0,
          statusDate: getTodayStr(),
        });
      }
    }
  }

  console.log(`🎨 [Dossier Generator] Rendering brand-matched dossiers for ${leadMap.size} active & historical leads...`);

  if (!fs.existsSync(DOSSIERS_DIR)) {
    fs.mkdirSync(DOSSIERS_DIR, { recursive: true });
  }

  const crmRecords = [];

  for (const lead of leadMap.values()) {
    const filename = `${lead.recordId}.html`;
    const filepath = path.join(DOSSIERS_DIR, filename);
    const html = generateBrandDossierHtml(lead);

    fs.writeFileSync(filepath, html, 'utf8');

    const permitDate = lead.statusDate && lead.statusDate !== 'Unknown' ? lead.statusDate : getTodayStr();
    crmRecords.push({
      recordId: lead.recordId,
      address: lead.address,
      permitType: lead.permitType,
      jobValue: lead.jobValue,
      permitDate: permitDate,
      framingStageWindow: `${addDays(permitDate, 30)} - ${addDays(permitDate, 75)}`,
      warrantyExpirationTarget: addDays(permitDate, 330),
      dossierUrl: `https://www.fhinspectionsatl.com/dossiers/${filename}`,
      acaLink: lead.acaLink,
      status: 'Active Pipeline',
      generatedAt: getNowIso()
    });
  }

  fs.writeFileSync(CRM_FILE, JSON.stringify(crmRecords, null, 2), 'utf8');
  console.log(`✅ [Dossier Generator] Successfully rendered ${crmRecords.length} brand-matched dossiers in public/dossiers/`);
}

main();
