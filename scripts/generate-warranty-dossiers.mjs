import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CRM_FILE = path.join(ROOT_DIR, 'data', 'warranty-tracker-crm.json');
const DOSSIERS_DIR = path.join(ROOT_DIR, 'public', 'dossiers');

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatDate(date) {
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}

function generateWarrantyDossierHtml(client) {
  const safeName = escapeHtml(client.name || 'Valued Homeowner');
  const safeFirst = escapeHtml(client.firstName || client.name || 'Homeowner');
  const safeAddress = escapeHtml(client.address || 'Metro Atlanta Area');
  const safeCity = escapeHtml(client.city || 'Atlanta');
  const safeService = escapeHtml(client.service || 'Home Inspection');
  const safeDate = escapeHtml(client.date || 'Late 2025');
  const deadlineStr = escapeHtml(client.metrics.deadlineStr || 'Late 2026');
  const daysRemaining = client.metrics.daysUntilDeadline;
  
  const encodedAddress = encodeURIComponent(`${client.address || ''}, ${client.city || 'Atlanta'}, GA`);
  const bookLink = `https://fhinspectionsatl.com/quote?prop=${encodedAddress}&service=11-month-warranty`;
  const smsChristopher = `sms:16784802110?body=${encodeURIComponent(`Hi Christopher, I reviewed the 11-Month Warranty Building Science Dossier for my home at ${client.address} in ${client.city}. I'd like to discuss scheduling our inspection before our builder warranty cutoff.`)}`;

  // Target deadline date object for countdown
  const inspDateObj = new Date(client.date);
  const deadlineObj = new Date(inspDateObj);
  deadlineObj.setFullYear(deadlineObj.getFullYear() + 1);
  const isoDeadline = deadlineObj.toISOString();

  const isUrgent = daysRemaining <= 30;
  const statusBadge = isUrgent
    ? `<span class="badge badge-red">🚨 CRITICAL EXPIRATION: ${daysRemaining <= 0 ? 'DEADLINE REACHED' : `${daysRemaining} DAYS REMAINING`}</span>`
    : `<span class="badge badge-gold">⏳ BUILDER WARRANTY ACTION WINDOW: ${daysRemaining} DAYS REMAINING</span>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>11-Month Builder Warranty Technical Dossier: ${safeAddress}, ${safeCity} GA | Foresight Home Inspections</title>
  <meta name="description" content="Confidential 11-Month Builder Warranty Due Diligence & Building Science settlement evaluation for ${safeAddress}, ${safeCity}, GA. Prepared by Certified Master Inspector® (CMI) two-inspector team.">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@600;700;800;900&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg: #090D16;
      --card-bg: #111827;
      --card-surface: #1E293B;
      --card-border: #334155;
      --gold: #D4AF37;
      --gold-light: #FDE047;
      --gold-glow: rgba(212, 175, 55, 0.25);
      --red: #EF4444;
      --emerald: #10B981;
      --blue: #38BDF8;
      --text-main: #F8FAFC;
      --text-muted: #94A3B8;
      --font-main: 'Inter', system-ui, -apple-system, sans-serif;
      --font-heading: 'Outfit', sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text-main);
      font-family: var(--font-main);
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    a { text-decoration: none; color: inherit; }

    /* Top Advisory Bar */
    .top-bar {
      background: linear-gradient(90deg, #0B1120 0%, #1E293B 100%);
      border-bottom: 1px solid rgba(212, 175, 55, 0.35);
      padding: 10px 20px;
      font-size: 13px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .top-bar .cmi-brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      color: #FFFFFF;
      letter-spacing: 0.5px;
    }
    .cmi-seal {
      background: var(--gold);
      color: #0F172A;
      padding: 2px 7px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 800;
    }
    .top-bar .phone-link {
      color: var(--gold-light);
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .container {
      max-width: 960px;
      margin: 0 auto;
      padding: 32px 20px 80px 20px;
    }

    /* Badges */
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    .badge-red { background: rgba(239, 68, 68, 0.18); color: #FCA5A5; border: 1px solid rgba(239, 68, 68, 0.45); }
    .badge-gold { background: rgba(212, 175, 55, 0.18); color: var(--gold-light); border: 1px solid rgba(212, 175, 55, 0.4); }
    .badge-emerald { background: rgba(16, 185, 129, 0.18); color: #6EE7B7; border: 1px solid rgba(16, 185, 129, 0.4); }

    /* Hero Section */
    .hero-card {
      background: radial-gradient(circle at top right, rgba(212, 175, 55, 0.08) 0%, rgba(17, 24, 39, 0.95) 70%);
      border: 1px solid rgba(212, 175, 55, 0.4);
      border-radius: 20px;
      padding: 36px 32px;
      margin-top: 16px;
      margin-bottom: 28px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 0 25px var(--gold-glow);
    }
    .pretitle {
      font-size: 13px;
      font-weight: 700;
      color: var(--gold);
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-bottom: 8px;
    }
    h1.hero-title {
      font-family: var(--font-heading);
      font-size: clamp(26px, 4vw, 38px);
      font-weight: 900;
      line-height: 1.15;
      color: #FFFFFF;
      margin-bottom: 16px;
    }
    .hero-subtitle {
      font-size: 16px;
      color: var(--text-muted);
      line-height: 1.6;
      margin-bottom: 24px;
      max-width: 820px;
    }

    /* Property Dossier Metadata Grid */
    .property-meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 14px;
      background: rgba(15, 23, 42, 0.7);
      border: 1px solid var(--card-border);
      border-radius: 12px;
      padding: 18px;
      margin-bottom: 24px;
    }
    .meta-item { display: flex; flex-direction: column; }
    .meta-label { font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 600; letter-spacing: 0.05em; }
    .meta-value { font-size: 14px; color: #FFFFFF; font-weight: 700; margin-top: 2px; }
    .meta-value.highlight { color: var(--gold-light); }

    /* Live Countdown Box */
    .countdown-card {
      background: linear-gradient(135deg, rgba(239, 68, 68, 0.12) 0%, rgba(15, 23, 42, 0.95) 100%);
      border: 1px solid rgba(239, 68, 68, 0.4);
      border-radius: 16px;
      padding: 24px;
      text-align: center;
      margin-bottom: 32px;
    }
    .countdown-label {
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #FCA5A5;
      margin-bottom: 14px;
    }
    .countdown-timer {
      display: flex;
      justify-content: center;
      gap: 16px;
      flex-wrap: wrap;
    }
    .timer-block {
      background: rgba(17, 24, 39, 0.85);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: 12px;
      padding: 12px 18px;
      min-width: 80px;
    }
    .timer-num {
      font-family: var(--font-mono);
      font-size: 32px;
      font-weight: 800;
      color: #FFFFFF;
      line-height: 1;
    }
    .timer-unit {
      font-size: 10px;
      text-transform: uppercase;
      color: var(--text-muted);
      margin-top: 4px;
      font-weight: 700;
      letter-spacing: 0.05em;
    }
    .countdown-disclaimer {
      font-size: 12px;
      color: var(--text-muted);
      margin-top: 14px;
      line-height: 1.4;
    }

    /* Primary CTAs */
    .cta-button-group {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 24px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 14px 24px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 800;
      cursor: pointer;
      transition: all 0.2s ease;
      text-align: center;
    }
    .btn-gold {
      background: var(--gold);
      color: #0F172A;
      box-shadow: 0 4px 14px rgba(212, 175, 55, 0.35);
    }
    .btn-gold:hover {
      background: var(--gold-light);
      transform: translateY(-1px);
    }
    .btn-outline {
      background: rgba(255, 255, 255, 0.05);
      color: #FFFFFF;
      border: 1px solid var(--card-border);
    }
    .btn-outline:hover {
      background: rgba(255, 255, 255, 0.12);
      border-color: var(--gold);
    }

    /* Section Styling */
    .section-title {
      font-family: var(--font-heading);
      font-size: 24px;
      font-weight: 800;
      color: #FFFFFF;
      margin-bottom: 8px;
    }
    .section-intro {
      font-size: 14px;
      color: var(--text-muted);
      margin-bottom: 20px;
      line-height: 1.6;
    }

    /* Technical Vectors Grid */
    .vectors-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 16px;
      margin-bottom: 40px;
    }
    .vector-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 14px;
      padding: 20px;
      position: relative;
      overflow: hidden;
    }
    .vector-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 4px;
      height: 100%;
      background: var(--gold);
    }
    .vector-card.high-risk::before { background: var(--red); }
    .vector-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }
    .vector-title {
      font-size: 16px;
      font-weight: 700;
      color: #FFFFFF;
    }
    .vector-icon { font-size: 20px; }
    .vector-desc {
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.5;
      margin-bottom: 12px;
    }
    .vector-spec {
      background: rgba(15, 23, 42, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 11px;
      font-family: var(--font-mono);
      color: var(--gold-light);
    }

    /* Law & Builder Psychology Card */
    .legal-card {
      background: linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.95) 100%);
      border: 1px solid var(--card-border);
      border-radius: 16px;
      padding: 28px;
      margin-bottom: 40px;
    }
    .legal-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 20px;
      margin-top: 16px;
    }
    .legal-col {
      background: rgba(17, 24, 39, 0.6);
      border-radius: 10px;
      padding: 16px;
      border: 1px solid rgba(255, 255, 255, 0.05);
    }
    .legal-col h3 { font-size: 14px; font-weight: 700; color: #FFFFFF; margin-bottom: 8px; }
    .legal-col p { font-size: 12.5px; color: var(--text-muted); line-height: 1.5; }

    /* Deliverables List */
    .deliverables-box {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 40px;
    }
    .deliverable-item {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    }
    .deliverable-item:last-child { border-bottom: none; }
    .check-icon {
      color: var(--emerald);
      font-weight: 800;
      font-size: 16px;
      line-height: 1.4;
    }
    .deliv-title { font-size: 14px; font-weight: 700; color: #FFFFFF; }
    .deliv-desc { font-size: 12.5px; color: var(--text-muted); }

    /* Footer Trust */
    .footer-trust {
      text-align: center;
      padding: 30px 20px;
      border-top: 1px solid var(--card-border);
      margin-top: 50px;
      font-size: 12px;
      color: var(--text-muted);
    }
    .trust-badges {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 20px;
      flex-wrap: wrap;
      margin-bottom: 16px;
      color: var(--gold);
      font-weight: 700;
      font-size: 13px;
    }

    /* Print Formatting */
    @media print {
      body { background: #FFFFFF; color: #000000; }
      .top-bar, .countdown-card, .btn, .cta-button-group { display: none; }
      .hero-card, .vector-card, .legal-card, .deliverables-box {
        background: #FFFFFF;
        border: 1px solid #CCCCCC;
        box-shadow: none;
        color: #000000;
      }
      h1, h2, h3, .vector-title, .meta-value { color: #000000 !important; }
      .vector-desc, .legal-col p, .deliv-desc, .meta-label { color: #444444 !important; }
    }
  </style>
</head>
<body>

  <!-- Top Bar -->
  <div class="top-bar">
    <div class="cmi-brand" style="display:flex;align-items:center;gap:10px;">
      <img src="https://www.fhinspectionsatl.com/images/Logopng.png" alt="Foresight Home Inspections" style="height:44px;background:#ffffff;padding:3px 6px;border-radius:5px;width:auto;">
      <img src="https://www.fhinspectionsatl.com/images/cmi_logo.png" alt="CMI" style="height:44px;background:#ffffff;padding:3px 6px;border-radius:5px;width:36px;object-fit:contain;">
      <img src="https://www.fhinspectionsatl.com/images/cpi_logo.png" alt="CPI" style="height:44px;background:#ffffff;padding:3px 6px;border-radius:5px;width:36px;object-fit:contain;">
      <span>FORESIGHT HOME INSPECTIONS &bull; ATLANTA, GA</span>
    </div>
    <div style="display:flex; align-items:center; gap:16px;">
      <span style="color:var(--text-muted); font-size:12px;">InterNACHI® Certified Master Inspector Team</span>
      <a href="tel:+16784802110" class="phone-link">📞 (678) 480-2110</a>
    </div>
  </div>

  <div class="container">
    
    <div>
      ${statusBadge}
    </div>

    <!-- Hero Card -->
    <div class="hero-card">
      <div class="pretitle">Official Building Science & Warranty Evaluation</div>
      <h1 class="hero-title">11-Month Builder Warranty Due Diligence Dossier</h1>
      <p class="hero-subtitle">
        Prepared exclusively for <strong>${safeName}</strong> regarding your home at <strong>${safeAddress}, ${safeCity}, GA</strong>.
        Independent structural, thermal, and mechanical evaluation documentation to hold your builder legally accountable for settlement deficiencies before your 365-day warranty covenant expires permanently.
      </p>

      <div class="property-meta-grid">
        <div class="meta-item">
          <span class="meta-label">Homeowner</span>
          <span class="meta-value">${safeName}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Property Address</span>
          <span class="meta-value">${safeAddress}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Jurisdiction</span>
          <span class="meta-value">${safeCity}, Georgia</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Initial Inspection</span>
          <span class="meta-value">${safeDate}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">365-Day Warranty Expiration</span>
          <span class="meta-value highlight">${deadlineStr}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Evaluation Protocol</span>
          <span class="meta-value">InterNACHI CMI® 400-Point SOP</span>
        </div>
      </div>

      <div class="cta-button-group">
        <a href="${bookLink}" target="_blank" class="btn btn-gold">
          🚀 Schedule 11-Month Inspection (Lock Date)
        </a>
        <a href="tel:+16784802110" class="btn btn-outline">
          📞 Speak With Inspector Christopher Boykin
        </a>
        <a href="${smsChristopher}" class="btn btn-outline">
          💬 Text Inspector Directly
        </a>
        <button onclick="window.print()" class="btn btn-outline" style="cursor:pointer;">
          🖨️ Print / Save as PDF
        </button>
      </div>
    </div>

    <!-- Countdown Timer Card -->
    <div class="countdown-card">
      <div class="countdown-label">⏳ Builder Legal Liability Countdown Clock</div>
      <div class="countdown-timer">
        <div class="timer-block">
          <div class="timer-num" id="cdDays">--</div>
          <div class="timer-unit">Days</div>
        </div>
        <div class="timer-block">
          <div class="timer-num" id="cdHours">--</div>
          <div class="timer-unit">Hours</div>
        </div>
        <div class="timer-block">
          <div class="timer-num" id="cdMins">--</div>
          <div class="timer-unit">Minutes</div>
        </div>
        <div class="timer-block">
          <div class="timer-num" id="cdSecs">--</div>
          <div class="timer-unit">Seconds</div>
        </div>
      </div>
      <p class="countdown-disclaimer">
        Under standard Georgia residential construction contracts, failure to formally submit an independent third-party inspection punch list before day 365 forfeits the builder's financial obligation to repair latent foundation, framing, and HVAC defects at their expense.
      </p>
    </div>

    <!-- Section 1: The Top 6 Month-11 Settlement Failure Vectors -->
    <div>
      <h2 class="section-title">The Top 6 Month-11 Settlement Failure Vectors</h2>
      <p class="section-intro">
        During the first four seasons of Georgia weather, a new home undergoes severe thermal expansion, structural load transfer, and soil moisture shifts. Builders count on homeowners not noticing latent building science defects until the 1-year mark has passed.
      </p>

      <div class="vectors-grid">
        
        <div class="vector-card high-risk">
          <div class="vector-header">
            <span class="vector-title">1. Truss Uplift & Ceiling Drywall Seam Separation</span>
            <span class="vector-icon">📐</span>
          </div>
          <p class="vector-desc">
            In Georgia attics, cold winter air combined with moisture differential causes bottom truss chords to bow upward while top chords remain rigid. This rips drywall tape along ceiling-to-wall corners.
          </p>
          <div class="vector-spec">
            DIAGNOSTIC: 1/8" to 1/2" crown displacement &amp; backing clip inspection
          </div>
        </div>

        <div class="vector-card high-risk">
          <div class="vector-header">
            <span class="vector-title">2. Perimeter Backfill Settlement & Negative Slope</span>
            <span class="vector-icon">🌧️</span>
          </div>
          <p class="vector-desc">
            Excavation trenches around foundation walls settle significantly over 12 months. Loose soil creates reverse grading where rainwater pools directly against brick veneer and foundation footings.
          </p>
          <div class="vector-spec">
            DIAGNOSTIC: Laser grade transit verification (min 6" drop in first 10 ft)
          </div>
        </div>

        <div class="vector-card high-risk">
          <div class="vector-header">
            <span class="vector-title">3. HVAC Attic Plenum Separation & Thermal Loss</span>
            <span class="vector-icon">❄️</span>
          </div>
          <p class="vector-desc">
            Summer attic temperatures reach 140°F in Atlanta. Flex-duct zip ties and mastic sealants degrade under vibration, dumping chilled air into attics and causing severe room-to-room temperature differentials.
          </p>
          <div class="vector-spec">
            DIAGNOSTIC: infrared thermal camera sweep &amp; static airflow test (&Delta;T 16&deg;F&ndash;22&deg;F)
          </div>
        </div>

        <div class="vector-card">
          <div class="vector-header">
            <span class="vector-title">4. Drain Line Deflection & Hidden P-Trap Seepage</span>
            <span class="vector-icon">💧</span>
          </div>
          <p class="vector-desc">
            Initial framing and subfloor settling puts physical strain on PVC wastewater drains and P-traps behind bathroom vanities and dishwasher supply lines, causing slow, concealed moisture accumulation.
          </p>
          <div class="vector-spec">
            DIAGNOSTIC: Moisture meter pin-probe &amp; high-volume drainage stress test
          </div>
        </div>

        <div class="vector-card">
          <div class="vector-header">
            <span class="vector-title">5. Exterior Envelope Flashing & Sealant Cleavage</span>
            <span class="vector-icon">🏠</span>
          </div>
          <p class="vector-desc">
            Builder exterior caulking contracts and cracks under UV exposure. Roof valley kickout flashings and window head z-flashings separate, funneling bulk stormwater behind siding and brick veneer.
          </p>
          <div class="vector-spec">
            DIAGNOSTIC: 4K Drone optical envelope inspection &amp; kickout evaluation
          </div>
        </div>

        <div class="vector-card">
          <div class="vector-header">
            <span class="vector-title">6. Electrical Terminal Torque & AFCI Nuisance</span>
            <span class="vector-icon">⚡</span>
          </div>
          <p class="vector-desc">
            Thermal cycling of copper and aluminum wiring over 300+ days causes main panel breaker lugs and neutral bars to loosen, creating high-resistance hot spots and arc-fault breaker trip anomalies.
          </p>
          <div class="vector-spec">
            DIAGNOSTIC: Infrared panel thermal scan for resistance overheating
          </div>
        </div>

      </div>
    </div>

    <!-- Section 2: Georgia Law & Builder Psychology -->
    <div class="legal-card">
      <h2 class="section-title">The Legal Reality: Why Builders Dismiss Buyer Lists</h2>
      <p style="font-size:14px; color:var(--text-muted); line-height:1.6;">
        When a homeowner hands their builder warranty department an informal list of concerns, builder customer service representatives are trained to classify them as "normal settling," "homeowner cosmetic maintenance," or "within residential performance tolerances."
      </p>

      <div class="legal-grid">
        <div class="legal-col">
          <h3>❌ The Handwritten Buyer Checklist</h3>
          <p>
            • Treated as cosmetic opinion by the builder.<br>
            • No IRC/Georgia building code citations.<br>
            • Missing infrared thermal evidence &amp; calibrated moisture readings.<br>
            • Easily delayed by builder reps until Day 366 when warranty legally expires.
          </p>
        </div>
        <div class="legal-col" style="border-color:rgba(16, 185, 129, 0.4);">
          <h3 style="color:#6EE7B7;">✅ The Foresight CMI® Punch List</h3>
          <p>
            • Prepared by InterNACHI Certified Master Inspector® (Top 1% in US).<br>
            • Backed by calibrated infrared thermal imaging and drone photography.<br>
            • Cites specific building science structural and mechanical standards.<br>
            • Formal engineering format that superintendents cannot dismiss.
          </p>
        </div>
      </div>
    </div>

    <!-- Section 3: Foresight 11-Month Warranty Deliverables -->
    <div class="deliverables-box">
      <h2 class="section-title">What Is Included in Your 11-Month Warranty Inspection</h2>
      <p class="section-intro">
        Two certified inspectors conduct a meticulous 3 to 4 hour full-envelope investigation of your entire property:
      </p>

      <div class="deliverable-item">
        <span class="check-icon">✓</span>
        <div>
          <div class="deliv-title">Two-Inspector Team Execution</div>
          <div class="deliv-desc">Two pairs of certified eyes covering roof, attic, foundation, electrical, plumbing, and HVAC concurrently for unmatched thoroughness.</div>
        </div>
      </div>

      <div class="deliverable-item">
        <span class="check-icon">✓</span>
        <div>
          <div class="deliv-title">High-Resolution Infrared Thermal Imaging Scan</div>
          <div class="deliv-desc">Detects concealed ceiling insulation voids, duct leakage, plumbing leaks inside walls, and hot electrical connections before they cause catastrophic damage.</div>
        </div>
      </div>

      <div class="deliverable-item">
        <span class="check-icon">✓</span>
        <div>
          <div class="deliv-title">High-Resolution Drone Roof Inspection</div>
          <div class="deliv-desc">evaluates roof shingles, pipe boots, ridge vents, valley metal, and chimney flashings that are impossible to inspect safely from ground level.</div>
        </div>
      </div>

      <div class="deliverable-item">
        <span class="check-icon">✓</span>
        <div>
          <div class="deliv-title">Turnkey Builder Punch-List Digital Report</div>
          <div class="deliv-desc">Delivered same-day with high-resolution photos, video clips, and concise building science descriptions formatted for immediate builder portal upload.</div>
        </div>
      </div>

      <div class="deliverable-item">
        <span class="check-icon">✓</span>
        <div>
          <div class="deliv-title">Optional Itemized Repair Estimate Report ($99)</div>
          <div class="deliv-desc">Detailed contractor-grade pricing estimate for every identified defect, providing the exact repair credit documentation you need when negotiating builder repairs.</div>
        </div>
      </div>

      <div class="deliverable-item">
        <span class="check-icon">✓</span>
        <div>
          <div class="deliv-title">Up to $35,000 Combined Warranty &amp; Guarantee Protection</div>
          <div class="deliv-desc">Every full inspection includes our $10,000 Elite Master Inspection Warranty ($0 deductible) plus InterNACHI's $25,000 Honor Guarantee.</div>
        </div>
      </div>

    </div>

    <!-- Final Call to Action -->
    <div style="background:linear-gradient(135deg, rgba(212, 175, 55, 0.15) 0%, rgba(17, 24, 39, 0.95) 100%); border:1px solid var(--gold); border-radius:18px; padding:36px; text-align:center;">
      <h2 style="font-family:var(--font-heading); font-size:26px; font-weight:800; color:#FFFFFF; margin-bottom:10px;">
        Protect Your Investment Before Day 365 Closes
      </h2>
      <p style="font-size:15px; color:var(--text-muted); max-width:650px; margin:0 auto 24px auto;">
        Your builder has experienced warranty repair crews on retainer—make sure they fix everything on their dime, not yours.
      </p>
      <div style="display:flex; justify-content:center; gap:14px; flex-wrap:wrap;">
        <a href="${bookLink}" target="_blank" class="btn btn-gold" style="font-size:15px; padding:16px 30px;">
          🚀 Reserve Your 11-Month Warranty Inspection Now
        </a>
        <a href="tel:+16784802110" class="btn btn-outline" style="font-size:15px; padding:16px 24px;">
          📞 Call (678) 480-2110
        </a>
      </div>
    </div>

    <!-- Trust Footer -->
    <div class="footer-trust">
      <div class="trust-badges">
        <span>⭐ 4.8 Google Verified (53 Reviews)</span>
        <span>🛡️ InterNACHI Certified Master Inspector®</span>
        <span>🚁 4K Aerial Drone Roof Scans</span>
        <span>🔍 2-Inspector Team Protocol</span>
      </div>
      <p>Foresight Home Inspections &bull; Metro Atlanta, GA &bull; <a href="https://fhinspectionsatl.com" style="color:var(--gold);">https://fhinspectionsatl.com</a></p>
      <p style="margin-top:6px; color:#64748B;">This confidential building science advisory is prepared exclusively for ${safeName}. All rights reserved.</p>
    </div>

  </div>

  <script>
    // Live Countdown Timer
    const deadlineDate = new Date('${isoDeadline}').getTime();

    function updateCountdown() {
      const now = new Date().getTime();
      const distance = deadlineDate - now;

      if (distance < 0) {
        document.getElementById('cdDays').innerText = '0';
        document.getElementById('cdHours').innerText = '0';
        document.getElementById('cdMins').innerText = '0';
        document.getElementById('cdSecs').innerText = '0';
        return;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      document.getElementById('cdDays').innerText = days;
      document.getElementById('cdHours').innerText = hours;
      document.getElementById('cdMins').innerText = minutes < 10 ? '0' + minutes : minutes;
      document.getElementById('cdSecs').innerText = seconds < 10 ? '0' + seconds : seconds;
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
  </script>
</body>
</html>`;
}

function main() {
  console.log('🛡️ [Warranty Dossier Engine] Starting batch generation of individualized dossiers...');

  if (!fs.existsSync(CRM_FILE)) {
    console.error(`❌ CRM file not found: ${CRM_FILE}`);
    process.exit(1);
  }

  const crm = JSON.parse(fs.readFileSync(CRM_FILE, 'utf8'));
  const urgent = crm.cohorts?.urgent || [];
  const upcoming = crm.cohorts?.upcoming || [];
  const allCandidates = [...urgent, ...upcoming];

  console.log(`📋 Total priority candidates (Urgent + Upcoming): ${allCandidates.length}`);

  if (!fs.existsSync(DOSSIERS_DIR)) {
    fs.mkdirSync(DOSSIERS_DIR, { recursive: true });
  }

  let generatedCount = 0;
  for (const client of allCandidates) {
    const filename = `warranty-${client.id}.html`;
    const filepath = path.join(DOSSIERS_DIR, filename);
    const html = generateWarrantyDossierHtml(client);
    fs.writeFileSync(filepath, html, 'utf8');

    client.dossierFilename = filename;
    client.dossierUrl = `https://fhinspectionsatl.com/dossiers/${filename}`;
    client.dossierPath = `/dossiers/${filename}`;
    generatedCount++;
  }

  // Update CRM with dossier links
  crm.updatedAt = new Date().toISOString();
  crm.dossiersGenerated = generatedCount;
  fs.writeFileSync(CRM_FILE, JSON.stringify(crm, null, 2), 'utf8');

  console.log(`✅ [Warranty Dossier Engine] Successfully generated ${generatedCount} individualized warranty dossiers in ${DOSSIERS_DIR}`);
}

main();
