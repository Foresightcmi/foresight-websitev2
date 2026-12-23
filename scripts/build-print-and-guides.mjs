#!/usr/bin/env node
/**
 * Build 3 Downloadable PDF Field Guides (public/guides/*.pdf)
 * + 2 Google Review Velocity Print Cards (public/print/*.pdf)
 * via local headless Chrome. Tri-Logo standard, zero street address, zero *.
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const study = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'field-findings-2026.json'), 'utf8'));
const dekalb = study.byCounty.find((c) => c.county === 'DeKalb');
const nc = study.byBuildStatus.newConstruction;
const rs = study.byBuildStatus.resale;

const imgUrl = (rel) => 'file:///' + path.join(ROOT, 'public', rel).replace(/\\/g, '/');
const LOGO = imgUrl('images/Logopng.png');
const CMI = imgUrl('images/cmi_logo.png');
const CPI = imgUrl('images/cpi_logo.png');
const QUOTE_QR = imgUrl('guides/foresight-quote-qr.png');
const REVIEW_QR = imgUrl('print/foresight-google-review-qr.png');

const commonGuideCss = `
  @page { size: letter; margin: 0.35in 0.42in; }
  * { box-sizing: border-box; }
  body { font-family: 'Segoe UI', Arial, sans-serif; color: #0F172A; margin: 0; font-size: 10.3px; line-height: 1.4; }
  .header { display: flex; justify-content: space-between; align-items: center; background: #FFFFFF; border-bottom: 3px solid #0F172A; padding: 4px 8px 8px; margin-bottom: 10px; }
  .header-left { display: flex; align-items: center; gap: 10px; }
  .logo { height: 38px; width: auto; display: block; }
  .seals { display: flex; gap: 7px; align-items: center; }
  .seal { width: 46px; height: 46px; object-fit: contain; }
  .hero { background: #0F172A; color: #FFFFFF; border-radius: 10px; padding: 13px 16px; margin-bottom: 10px; }
  .hero h1 { margin: 0 0 4px; font-size: 19.5px; line-height: 1.16; }
  .hero p { margin: 0; color: #E2E8F0; font-size: 10.8px; }
  .kicker { color: #FDE047; text-transform: uppercase; letter-spacing: 0.06em; font-weight: 700; font-size: 9px; margin-bottom: 4px; }
  h2 { font-size: 13px; margin: 10px 0 5px; color: #0F172A; border-left: 4px solid #B91C1C; padding-left: 8px; }
  .kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px; }
  .kpi { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 8px; padding: 7px 9px; }
  .kpi .lbl { font-size: 8px; text-transform: uppercase; color: #475569; font-weight: 700; }
  .kpi .val { font-size: 16.5px; font-weight: 800; color: #0F172A; margin: 1px 0; }
  .kpi .sub { font-size: 8px; color: #64748B; }
  .bar-row { margin-bottom: 4.5px; }
  .bar-top { display: flex; justify-content: space-between; font-size: 9.5px; font-weight: 600; margin-bottom: 1.5px; }
  .bar-track { width: 100%; height: 7.5px; background: #E2E8F0; border-radius: 99px; overflow: hidden; }
  .bar-fill { height: 100%; background: #B91C1C; border-radius: 99px; }
  .bar-fill.navy { background: #0F172A; }
  .bar-fill.blue { background: #1D4ED8; }
  table { width: 100%; border-collapse: collapse; font-size: 9.4px; margin-top: 5px; }
  th { background: #0F172A; color: #FFFFFF; padding: 5px 7px; text-align: left; }
  td { padding: 4.5px 7px; border-bottom: 1px solid #E2E8F0; }
  tr:nth-child(even) td { background: #F8FAFC; }
  .box { background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 8px; padding: 8px 11px; margin-top: 8px; font-size: 9.6px; }
  .box.amber { background: #FFFBEB; border-color: #F59E0B; }
  .footer { margin-top: 10px; border-top: 2px solid #0F172A; padding-top: 8px; display: flex; justify-content: space-between; align-items: center; gap: 10px; page-break-inside: avoid; }
  .qr-box { display: flex; align-items: center; gap: 8px; }
  .qr-box img { width: 56px; height: 56px; display: block; border: 1px solid #CBD5E1; padding: 2px; border-radius: 6px; }
  .cite { font-size: 8.5px; color: #475569; margin-top: 6px; }
  .page-break { page-break-before: always; }
`;

function triHeader(tag) {
  return `<div class="header">
    <div class="header-left">
      <img class="logo" src="${LOGO}" alt="Foresight Home Inspections logo" />
      <span style="color:#CBD5E1">|</span>
      <span style="font-size:10px;font-weight:700;color:#334155">${tag}</span>
    </div>
    <div class="seals">
      <img class="seal" src="${CMI}" alt="CMI #MICB-1082" />
      <img class="seal" src="${CPI}" alt="InterNACHI #NACHI18051119" />
    </div>
  </div>`;
}

function guideFooter() {
  return `<div class="footer">
    <div>
      <div style="font-weight:800;font-size:11px">Foresight Home Inspections, LLC — Two Certified Inspectors on Every Home</div>
      <div style="font-size:9.5px;color:#334155;margin-top:2px">Homes From $345 • Condos From $295 • Pre-Drywall From $275 • Final New Construction From $345 • Re-Inspection $150</div>
      <div style="font-size:9.5px;color:#334155">Christopher Boykin, CMI #MICB-1082 • InterNACHI #NACHI18051119 • (678) 480-2110 • fhinspectionsatl.com</div>
      <div class="cite">Note: Foresight does not perform EIFS/stucco or ADA assessments. Sunday hours: By Appointment Only.</div>
    </div>
    <div class="qr-box">
      <img src="${QUOTE_QR}" alt="Scan for instant quote" />
      <div style="font-size:9px;font-weight:700;line-height:1.3">Scan for<br/>Instant Quote<br/><span style="color:#B91C1C">/quote</span></div>
    </div>
  </div>`;
}

function bars(items, cls = '', max = 100, suffix = '%') {
  return items.map((i) => {
    const w = Math.max(2, Math.min(100, (Number(i.val) / max) * 100));
    return `<div class="bar-row">
      <div class="bar-top"><span>${i.label}</span><span>${i.val}${suffix}${i.note ? ` (${i.note})` : ''}</span></div>
      <div class="bar-track"><div class="bar-fill ${cls}" style="width:${w}%"></div></div>
    </div>`;
  }).join('');
}

// 1. Flagship Field Guide PDF
const flagshipHtml = `<!doctype html><html><head><meta charset="utf-8"><style>${commonGuideCss}</style></head><body>
${triHeader('2026 Metro Atlanta Field Guide')}
<div class="hero">
  <div class="kicker">Original Field Data • n=${study.methodology.studyN} Completed Inspections (${study.methodology.dateRange.from} to ${study.methodology.dateRange.to})</div>
  <h1>Metro Atlanta Home Inspection Field Guide (2026)</h1>
  <p>What actually shows up inside Metro Atlanta homes before closing — drawn from ${study.methodology.studyN} completed inspections across 11 counties, zero client PII, and subgroups under n=10 suppressed.</p>
</div>
<div class="kpi-row">
  <div class="kpi"><div class="lbl">Inspections (n)</div><div class="val">${study.methodology.studyN}</div><div class="sub">2022–2026 archive</div></div>
  <div class="kpi"><div class="lbl">Median Items</div><div class="val">${study.overall.medianSummaryItemsPerHome}</div><div class="sub">Mean ${study.overall.meanSummaryItemsPerHome} per home</div></div>
  <div class="kpi"><div class="lbl">10+ Summary Items</div><div class="val">${study.overall.pctWith10PlusItems}%</div><div class="sub">Resale 82.7% • New 22.1%</div></div>
  <div class="kpi"><div class="lbl">DeKalb #1 County</div><div class="val">n=${dekalb.n}</div><div class="sub">Median ${dekalb.medianSummaryItemsPerHome} items</div></div>
</div>
<h2>Top 10 Systems Flagged in Report Summaries</h2>
${bars(study.overall.topCategories.map((c) => ({ label: c.category, val: c.pctHomesFlagged, note: `${c.homesFlagged}/${study.methodology.studyN}` })))}
<h2>Average Summary Items by Home Age</h2>
${bars(study.byAgeBucket.map((a) => ({ label: a.ageBucket, val: a.meanSummaryItemsPerHome, note: `n=${a.n}` })), 'blue', 20, ' items')}
<div class="box">
  <strong>Methodology &amp; Note on Safety Terms:</strong> Convenience sample from one Metro Atlanta firm within 50 miles of Lithonia, GA. Not a randomized survey of all Georgia homes. Specific safety terms noted inside summary items included GFCI/AFCI (26.3%), missing smoke/CO detector (18.7%), electrical double-tap/grounding/wiring (9.7%), and stair handrail/baluster/trip (9.7%). Narrative safety phrasing increased in 2025–2026 while total summary items held steady (12.2–13.8).
</div>
${guideFooter()}
<div class="page-break"></div>
${triHeader('County Breakdown & Buyer Checklist')}
<h2>County-by-County Breakdown (Counties With n &gt;= 10)</h2>
<table>
  <thead><tr><th>County</th><th>Homes (n)</th><th>Mean Items</th><th>Median Items</th><th>Top Flagged Category</th></tr></thead>
  <tbody>
    ${study.byCounty.map((cy) => `<tr><td><strong>${cy.county} County</strong></td><td>${cy.n}</td><td>${cy.meanSummaryItemsPerHome}</td><td>${cy.medianSummaryItemsPerHome}</td><td>${cy.top5Categories[0].category} (${cy.top5Categories[0].pctHomesFlagged}%)</td></tr>`).join('')}
  </tbody>
</table>
<h2>6 Questions to Ask Any Atlanta Home Inspector Before Booking</h2>
<div class="box">
  <ol style="margin:0;padding-left:18px;line-height:1.65">
    <li><strong>Who attends and what is their certification ID?</strong> Georgia does not license residential home inspectors. Verify IDs directly at nachi.org or certifiedmasterinspector.org.</li>
    <li><strong>How many inspectors walk my home?</strong> Foresight sends two certified inspectors on every full residential home for parallel structural and mechanical focus.</li>
    <li><strong>Are thermal imaging and roof scans included?</strong> Confirm whether infrared scans and steep-roof aerial photos are included or billed separately.</li>
    <li><strong>What are the written warranty terms and deductible?</strong> Read the contract before closing. Foresight includes a $10,000 Elite Master Warranty ($0 deductible) plus InterNACHI&apos;s $25,000 Honor Guarantee on qualifying full homes.</li>
    <li><strong>When does the report arrive?</strong> Your Georgia due diligence clock moves fast; confirm same-day or 24-hour delivery.</li>
    <li><strong>What is the full itemized fee?</strong> Ask about square-footage tiers, crawlspace/basement/50+ yr home adjustments (+$75 each at Foresight), and specialty add-ons.</li>
  </ol>
</div>
<h2>Published Add-On &amp; Specialty Reference</h2>
<table>
  <thead><tr><th>Service</th><th>Foresight Starting Fee</th><th>Notes</th></tr></thead>
  <tbody>
    <tr><td>Single-Family / Pre-Listing / 11-Month Warranty / Final New Construction</td><td>From $345</td><td>Unified sq-ft schedule; 2 certified inspectors</td></tr>
    <tr><td>Condos</td><td>From $295</td><td>Full residential interior &amp; system scope</td></tr>
    <tr><td>Phase 1 Pre-Drywall</td><td>From $275</td><td>Framing, rough-in MEP, dry-in before insulation</td></tr>
    <tr><td>Repair Re-Inspection</td><td>$150</td><td>Verify completed Georgia Repair Amendment items</td></tr>
    <tr><td>Mold &amp; Air Quality Lab Testing</td><td>$295 bundled / $395 standalone</td><td>+$75 per additional sample</td></tr>
    <tr><td>DeKalb Low-Flow Certificate</td><td>$75 bundled / $125 standalone</td><td>Unincorporated DeKalb only (tax district verified)</td></tr>
    <tr><td>Itemized Repair Cost Estimate</td><td>$85 bundled / $125 standalone</td><td>Regional contractor planning ranges</td></tr>
    <tr><td>Radon Testing / Detached Building</td><td>From $175 / From $150</td><td>Call (678) 480-2110 to confirm distance / scope</td></tr>
    <tr><td>Sewer Scope, Pool, Termite/WDO, STR, Commercial PCA</td><td>Call for Quote</td><td>Partner-performed or access-dependent</td></tr>
  </tbody>
</table>
${guideFooter()}
</body></html>`;

// 2. DeKalb County Guide PDF
const dekalbHtml = `<!doctype html><html><head><meta charset="utf-8"><style>${commonGuideCss}</style></head><body>
${triHeader('DeKalb County Buyer & Low-Flow Guide')}
<div class="hero">
  <div class="kicker">DeKalb County Field Data • n=${dekalb.n} Completed Inspections</div>
  <h1>DeKalb County Homebuyer &amp; Low-Flow Guide (2026)</h1>
  <p>From Lithonia and Stone Mountain to Decatur, Tucker, Brookhaven, and Chamblee: real findings from ${dekalb.n} DeKalb homes plus unincorporated DeKalb&apos;s Low-Flow Plumbing Certificate steps.</p>
</div>
<div class="kpi-row">
  <div class="kpi"><div class="lbl">DeKalb Homes</div><div class="val">n=${dekalb.n}</div><div class="sub">#1 county in study</div></div>
  <div class="kpi"><div class="lbl">Median Items</div><div class="val">${dekalb.medianSummaryItemsPerHome}</div><div class="sub">vs. ${study.overall.medianSummaryItemsPerHome} Metro median</div></div>
  <div class="kpi"><div class="lbl">Mean Items</div><div class="val">${dekalb.meanSummaryItemsPerHome}</div><div class="sub">Fulton 12.9 • Cobb 11.9</div></div>
  <div class="kpi"><div class="lbl">Low-Flow Fee</div><div class="val">$75</div><div class="sub">Bundled ($125 standalone)</div></div>
</div>
<h2>Top 5 Flagged Systems in DeKalb County (n=${dekalb.n})</h2>
${bars(dekalb.top5Categories.map((c) => ({ label: c.category, val: c.pctHomesFlagged, note: `${c.homesFlagged}/${dekalb.n}` })))}
<h2>Comparison With Neighboring Metro Counties</h2>
${bars(study.byCounty.filter((c) => ['DeKalb', 'Gwinnett', 'Fulton', 'Cobb'].includes(c.county)).map((cy) => ({ label: `${cy.county} County`, val: cy.meanSummaryItemsPerHome, note: `n=${cy.n}, median ${cy.medianSummaryItemsPerHome}` })), 'blue', 20, ' items avg')}
<div class="box amber">
  <strong>Unincorporated DeKalb Low-Flow Plumbing Certificate:</strong> Required by DeKalb Watershed Management for qualifying transfers in <strong>unincorporated DeKalb County only</strong> (verified by the county Tax District field, not by mailing city name). We verify toilets, showerheads, and faucet aerators and sign your certificate on-site for <strong>$75 bundled</strong> with a home inspection or <strong>$125 standalone</strong>. Full rules: fhinspectionsatl.com/service-areas/dekalb-county-compliance
</div>
<h2>What to Watch by DeKalb Neighborhood Era</h2>
<table>
  <thead><tr><th>Area</th><th>Common Housing Stock</th><th>Priority Systems to Check</th></tr></thead>
  <tbody>
    <tr><td><strong>Lithonia &amp; Stonecrest</strong></td><td>Mid-century ranches, split-levels &amp; newer builds</td><td>Drainage grading, crawlspace moisture, granite-belt radon</td></tr>
    <tr><td><strong>Decatur &amp; Avondale Estates</strong></td><td>1920s–1950s bungalows &amp; renovated homes</td><td>Electrical panels, clay sewer laterals, pier framing</td></tr>
    <tr><td><strong>Stone Mountain</strong></td><td>1970s–1990s split-levels &amp; ranches</td><td>Roof flashings, deck ledgers, HVAC age, radon testing</td></tr>
    <tr><td><strong>Tucker &amp; Brookhaven</strong></td><td>Mid-century ranches &amp; modern infill</td><td>Remodeled wiring, plumbing vents, foundation grading</td></tr>
  </tbody>
</table>
${guideFooter()}
</body></html>`;

// 3. New Construction & Pre-Drywall Guide PDF
const ncHtml = `<!doctype html><html><head><meta charset="utf-8"><style>${commonGuideCss}</style></head><body>
${triHeader('New Construction & Pre-Drywall Guide')}
<div class="hero">
  <div class="kicker">New Construction Field Data • n=${nc.n} Brand-New Builds</div>
  <h1>Atlanta New Construction &amp; Pre-Drywall Guide (2026)</h1>
  <p>Why a city code check is not a buyer punch list: real findings from ${nc.n} completed Metro Atlanta new construction inspections vs. ${rs.n} resale homes.</p>
</div>
<div class="kpi-row">
  <div class="kpi"><div class="lbl">New Builds (n)</div><div class="val">${nc.n}</div><div class="sub">vs. n=${rs.n} resale</div></div>
  <div class="kpi"><div class="lbl">Had 1+ Item</div><div class="val">100%</div><div class="sub">83.7% had 5+ items</div></div>
  <div class="kpi"><div class="lbl">Median Items</div><div class="val">${nc.medianSummaryItemsPerHome}</div><div class="sub">Mean ${nc.meanSummaryItemsPerHome} (resale ${rs.meanSummaryItemsPerHome})</div></div>
  <div class="kpi"><div class="lbl">Pre-Drywall</div><div class="val">From $275</div><div class="sub">Final From $345</div></div>
</div>
<h2>Top Flagged Systems in Brand-New Homes (n=${nc.n})</h2>
${bars(nc.topCategories.slice(0, 8).map((c) => ({ label: c.category, val: c.pctHomesFlagged, note: `${c.homesFlagged}/${nc.n}` })), 'navy')}
<h2>The 3 Independent Checkpoints Every New-Build Buyer Should Plan</h2>
<table>
  <thead><tr><th>Checkpoint</th><th>When to Book</th><th>What Two Certified Inspectors Check</th><th>Starting Fee</th></tr></thead>
  <tbody>
    <tr><td><strong>Phase 1 Pre-Drywall</strong></td><td>After framing &amp; rough-in MEP, before insulation</td><td>Framing cuts, roof dry-in, nail plates, plumbing/electrical rough-ins</td><td><strong>From $275</strong></td></tr>
    <tr><td><strong>Final New Construction</strong></td><td>3–7 days before builder walkthrough &amp; closing</td><td>Full systems, thermal scan, 4K aerial roof scan, appliances, grading</td><td><strong>From $345</strong></td></tr>
    <tr><td><strong>11-Month Builder Warranty</strong></td><td>Month 10 or 11 after closing</td><td>Items that appeared after a full Georgia weather cycle before 1-yr warranty ends</td><td><strong>From $345</strong></td></tr>
  </tbody>
</table>
<div class="box">
  <strong>Data Transparency Note:</strong> ${study.byBuildStatus.preDrywallNote} Learn more at fhinspectionsatl.com/research/atlanta-new-construction-pre-drywall-findings.
</div>
${guideFooter()}
</body></html>`;

// 4. Review Card 3.5x2 in (Print-ready Business Card)
const card35x2Html = `<!doctype html><html><head><meta charset="utf-8"><style>
  @page { size: 3.5in 2in; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; width: 3.5in; height: 2in; font-family: 'Segoe UI', Arial, sans-serif; background: #FFFFFF; color: #0F172A; display: flex; flex-direction: column; overflow: hidden; }
  .top { background: #FFFFFF; border-bottom: 2px solid #0F172A; padding: 6px 10px 5px; display: flex; justify-content: space-between; align-items: center; }
  .logo { height: 28px; width: auto; display: block; }
  .seals { display: flex; gap: 5px; align-items: center; }
  .seal { width: 30px; height: 30px; object-fit: contain; }
  .main { flex: 1; display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; gap: 10px; }
  .copy h1 { margin: 0 0 4px; font-size: 11px; font-weight: 800; line-height: 1.2; color: #0F172A; }
  .copy p { margin: 0; font-size: 8.1px; line-height: 1.38; color: #334155; }
  .qr img { width: 78px; height: 78px; display: block; border: 1.5px solid #0F172A; padding: 2px; border-radius: 5px; }
  .bar { background: #0F172A; color: #FFFFFF; padding: 3.5px 10px; font-size: 7.4px; display: flex; justify-content: space-between; font-weight: 600; }
</style></head><body>
  <div class="top">
    <img class="logo" src="${LOGO}" alt="Foresight Home Inspections" />
    <div class="seals">
      <img class="seal" src="${CMI}" alt="CMI" />
      <img class="seal" src="${CPI}" alt="CPI" />
    </div>
  </div>
  <div class="main">
    <div class="copy">
      <h1>Thank you for trusting Foresight today.</h1>
      <p>If you have 30 seconds, an honest Google review helps other Metro Atlanta buyers know what to expect. Completely optional, zero pressure.</p>
    </div>
    <div class="qr"><img src="${REVIEW_QR}" alt="Google Review QR code" /></div>
  </div>
  <div class="bar">
    <span>Christopher Boykin, CMI #MICB-1082</span>
    <span>(678) 480-2110 • fhinspectionsatl.com</span>
  </div>
</body></html>`;

// 5. Review Card 4x6 in (Print-ready Postcard Leave-Behind)
const card4x6Html = `<!doctype html><html><head><meta charset="utf-8"><style>
  @page { size: 4in 6in; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; width: 4in; height: 6in; font-family: 'Segoe UI', Arial, sans-serif; background: #FFFFFF; color: #0F172A; display: flex; flex-direction: column; overflow: hidden; }
  .top { background: #FFFFFF; border-bottom: 3px solid #0F172A; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; }
  .logo { height: 42px; width: auto; display: block; }
  .seals { display: flex; gap: 7px; align-items: center; }
  .seal { width: 46px; height: 46px; object-fit: contain; }
  .body { flex: 1; padding: 20px 22px 14px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .eyebrow { color: #B91C1C; font-size: 9.5px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 8px; }
  h1 { margin: 0 0 10px; font-size: 20px; line-height: 1.2; font-weight: 800; color: #0F172A; }
  .lead { margin: 0 0 18px; font-size: 11.5px; line-height: 1.5; color: #334155; max-width: 3.1in; }
  .qr-wrap { border: 3px solid #0F172A; border-radius: 12px; padding: 10px; background: #FFFFFF; margin-bottom: 10px; }
  .qr-wrap img { width: 155px; height: 155px; display: block; }
  .shortlink { font-size: 9.5px; font-weight: 700; color: #475569; }
  .foot { background: #0F172A; color: #FFFFFF; padding: 12px 16px; text-align: center; }
  .foot .name { font-size: 11px; font-weight: 800; margin-bottom: 2px; }
  .foot .meta { font-size: 9px; color: #CBD5E1; line-height: 1.4; }
</style></head><body>
  <div class="top">
    <img class="logo" src="${LOGO}" alt="Foresight Home Inspections" />
    <div class="seals">
      <img class="seal" src="${CMI}" alt="CMI" />
      <img class="seal" src="${CPI}" alt="CPI" />
    </div>
  </div>
  <div class="body">
    <div class="eyebrow">Two Certified Inspectors • Same-Day Report</div>
    <h1>Thanks for having us inspect your home.</h1>
    <p class="lead">Call anytime if a question pops up after you read your report. If you have 30 seconds, we would be grateful for an honest Google review sharing what your walkthrough was like.</p>
    <div class="qr-wrap">
      <img src="${REVIEW_QR}" alt="Scan to leave a Google review" />
    </div>
    <div class="shortlink">Scan with your phone camera • Opens directly to Google</div>
  </div>
  <div class="foot">
    <div class="name">Christopher Boykin, CMI #MICB-1082 • InterNACHI #NACHI18051119</div>
    <div class="meta">(678) 480-2110 • inspect@foresightcmi.com • fhinspectionsatl.com<br/>Completely optional. No incentives offered.</div>
  </div>
</body></html>`;

const jobs = [
  ['public/guides/metro-atlanta-home-inspection-field-guide-2026.html', 'public/guides/metro-atlanta-home-inspection-field-guide-2026.pdf', flagshipHtml],
  ['public/guides/dekalb-county-homebuyer-low-flow-guide-2026.html', 'public/guides/dekalb-county-homebuyer-low-flow-guide-2026.pdf', dekalbHtml],
  ['public/guides/atlanta-new-construction-pre-drywall-guide-2026.html', 'public/guides/atlanta-new-construction-pre-drywall-guide-2026.pdf', ncHtml],
  ['public/print/review-card-3.5x2.html', 'public/print/review-card-3.5x2.pdf', card35x2Html],
  ['public/print/review-card-4x6.html', 'public/print/review-card-4x6.pdf', card4x6Html],
];

for (const [htmlRel, pdfRel, html] of jobs) {
  const htmlPath = path.join(ROOT, htmlRel);
  const pdfPath = path.join(ROOT, pdfRel);
  fs.mkdirSync(path.dirname(htmlPath), { recursive: true });
  fs.writeFileSync(htmlPath, html, 'utf8');
  const fileUrl = 'file:///' + htmlPath.replace(/\\/g, '/');
  const res = spawnSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    `--print-to-pdf=${pdfPath}`,
    fileUrl,
  ], { encoding: 'utf8', timeout: 60000 });
  if (res.status !== 0 || !fs.existsSync(pdfPath)) {
    console.error(`FAIL rendering ${pdfRel}: status=${res.status}`, res.stderr);
    process.exit(1);
  }
  console.log(`✅ ${pdfRel} (${fs.statSync(pdfPath).size} bytes)`);
}
