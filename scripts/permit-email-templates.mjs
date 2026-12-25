// Permit outreach email templates (calibrated & refined 2026-12-07).
// Rules every template follows:
//  1. Plain, direct, warm neighbor voice from Christopher Boykin, CMI®.
//  2. Opens with the recipient's situation and goal first, never company bio.
//  3. Transparently states Foresight is NOT affiliated with any municipal or county agency.
//  4. Never claims an inspection is legally required or mandatory.
//  5. No "Notice", "Advisory", "Mandatory", "Warning", or bureaucratic styling.
//  6. Transparent "From" pricing, Two Certified Master Inspectors, and $35,000 warranty protection.
//  7. Full CAN-SPAM compliance with physical postal address and 1-click unsubscribe.

const SITE = 'https://www.fhinspectionsatl.com';
const PHONE = '(678) 480-2110';
const EMAIL = 'inspect@foresightcmi.com';
const POSTAL = 'Foresight Home Inspections, LLC | 1816 S Deshon Rd, Lithonia, GA 30058 | Serving Metro Atlanta';

import { withUtm } from './lib/campaign-links.mjs';

export const LIST_UNSUBSCRIBE_HEADER = `<mailto:${EMAIL}?subject=unsubscribe>`;

function esc(s) {
  return String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function firstNameOrGreeting(name) {
  const n = String(name || '').trim();
  if (!n || /\d|llc|inc|homes|builders|corp|company|post|lp\b|trust|properties|holdings|greystar|owner|future|homeowner|buyer|representation|new\s+construction|project|permit|reapply|residential|group|partners|ventures|realty/i.test(n)) {
    return 'Hello';
  }
  const first = n.replace(/^(mr|mrs|ms|dr)\.?\s+/i, '').split(/\s+/)[0];
  if (!first || first.length < 2) return 'Hello';
  const pretty = first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
  return `Hi ${pretty}`;
}

function cleanAddress(address) {
  const raw = String(address || '').trim();
  const cleaned = raw
    .replace(/(?:,\s*(?:DeKalb County|Cobb County|Fulton County|Gwinnett County|Atlanta|Sandy Springs|Alpharetta|Johns Creek|Forsyth County|Cumming|Decatur|Lithonia|Brookhaven|Dunwoody|Chamblee|Stonecrest|Tucker),?\s*GA(?:\s*\d{5})?)+$/i, '')
    .trim();
  return cleaned || raw || 'your property';
}

function resolveAgencyName(jurisdiction = '') {
  if (jurisdiction.includes('DeKalb')) return 'DeKalb County';
  if (jurisdiction.includes('Cobb')) return 'Cobb County';
  if (jurisdiction.includes('Sandy Springs')) return 'the City of Sandy Springs';
  if (jurisdiction.includes('Forsyth')) return 'Forsyth County';
  if (jurisdiction.includes('Alpharetta')) return 'the City of Alpharetta';
  if (jurisdiction.includes('Johns Creek')) return 'the City of Johns Creek';
  return 'the City of Atlanta or Fulton County';
}

function disclosureText(agencyName) {
  return [
    `Foresight Home Inspections, LLC is an independent, privately owned firm and isn't affiliated with, endorsed by, or representing ${agencyName} or any government agency. Contact details were retrieved from public permit and licensing records.`,
    `To opt out of future notes, reply "unsubscribe" or email ${EMAIL} with "unsubscribe" in the subject line.`,
    POSTAL
  ].join('\n');
}

function wrapHtml(paragraphsHtml, agencyName) {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:24px;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;line-height:1.65;font-size:15px;">
  <div style="max-width:600px;margin:0 auto;background-color:#ffffff;">
    <div style="background-color:#ffffff;border-bottom:3px solid #D4AF37;padding:16px 20px;text-align:center;margin-bottom:22px;">
      <img src="https://www.fhinspectionsatl.com/images/Logopng.png" alt="Foresight Home Inspections" height="70" style="height:70px;width:auto;vertical-align:middle;margin:0 10px;border:0;" />
      <img src="https://www.fhinspectionsatl.com/images/cmi_logo.png" alt="Certified Master Inspector (CMI)" height="78" style="height:78px;width:auto;vertical-align:middle;margin:0 10px;border:0;" />
      <img src="https://www.fhinspectionsatl.com/images/cpi_logo.png" alt="InterNACHI Certified Professional Inspector (CPI)" height="70" style="height:70px;width:auto;vertical-align:middle;margin:0 10px;border:0;" />
    </div>
    ${paragraphsHtml}
    <p style="margin:24px 0 0;font-size:14px;color:#0f172a;">
      Warm regards,<br><br>
      <strong>Christopher Boykin, CMI®</strong><br>
      Lead Inspector &amp; Founder | Foresight Home Inspections, LLC<br>
      <a href="tel:6784802110" style="color:#0f172a;text-decoration:none;font-weight:600;">${PHONE}</a> &middot; <a href="mailto:${EMAIL}" style="color:#0f172a;text-decoration:none;">${EMAIL}</a><br>
      <a href="${SITE}" style="color:#0f172a;text-decoration:none;">fhinspectionsatl.com</a>
    </p>
    <hr style="border:none;border-top:1px solid #e2e8f0;margin:28px 0 14px;">
    <p style="font-size:12px;color:#64748b;margin:0 0 8px;line-height:1.5;">
      Foresight Home Inspections, LLC is an independent, privately owned firm and is <strong>not affiliated with, endorsed by, or representing ${esc(agencyName)}</strong> or any government agency. Contact details were retrieved from public permit and licensing records.
    </p>
    <p style="font-size:12px;color:#64748b;margin:0 0 8px;">
      To opt out of future notes, reply "unsubscribe" or email <a href="mailto:${EMAIL}?subject=unsubscribe" style="color:#64748b;">${EMAIL}</a> with "unsubscribe" in the subject line.
    </p>
    <p style="font-size:12px;color:#64748b;margin:0;">${POSTAL}</p>
  </div>
</body>
</html>`;
}

// New construction permits ONLY (remodels, additions, and alterations excluded).
// Optional third-party inspection note. No legal-requirement claims.
export function buildConstructionEmail(lead, { utmSource = 'permit', stage = 'PRE_DRYWALL', touch = 1 } = {}) {
  const greeting = firstNameOrGreeting(lead.ownerName);
  const addr = cleanAddress(lead.address);
  const agencyName = resolveAgencyName(lead.jurisdiction || '');
  const stageSlug = String(stage || 'PRE_DRYWALL').toLowerCase();
  const campaign = `${stageSlug}-t${touch}`;
  const rawDossierLink = `${SITE}/dossiers/${encodeURIComponent(lead.recordId)}.html`;
  const dossierLink = withUtm(rawDossierLink, { source: utmSource, medium: 'email', campaign, content: 'dossier' });
  const serviceUrl = withUtm(`${SITE}/services/new-construction-inspection`, { source: utmSource, medium: 'email', campaign, content: 'service' });
  const quoteUrl = withUtm(`${SITE}/quote?service=${encodeURIComponent(stageSlug === 'final_new_construction' ? 'final-new-construction' : 'pre-drywall')}&prop=${encodeURIComponent(addr)}`, { source: utmSource, medium: 'email', campaign, content: 'quote' });

  const subject = `Independent pre-drywall & new construction inspection for ${addr} - Foresight Home Inspections`;

  const bodyText = `${greeting},

Once drywall goes up at ${addr}, framing gaps, roof step-flashing leaks, pinched electrical runs, rough plumbing misses, and loose HVAC ducts disappear behind finished walls. Catching those rough-in issues while the studs are still open lets your builder's superintendent fix them now instead of cutting into finished rooms later.

County and city code officials check basic municipal minimums, though an optional private inspection gives you an advocate focused solely on your build. I'm Christopher Boykin, lead Certified Master Inspector at Foresight Home Inspections here in Metro Atlanta. We've put together a Property Inspection Dossier for ${addr} with phase timing and new-build checkpoints:
${dossierLink}

How our Two Certified Master Inspectors work on site:
- Dedicated structural/exterior and mechanical/interior focus, giving your build double the diagnostic eyes with zero solo-inspector fatigue.
- Calibrated infrared thermal camera scans included at no extra fee to spot hidden moisture, duct leaks, and missing insulation.
- Same-day interactive digital report with HD photos, video, and our Digital Repair Request Builder ready for your builder's superintendent ($1,250 to $14,200+ in typical Metro Atlanta repair findings).
- Backed by up to $35,000 in protection ($10,000 Elite Master Warranty plus the $25,000 InterNACHI Honor Guarantee).

Straightforward starting prices:
- Pre-Drywall From $275 (framing, load paths, rough plumbing, electrical runs, and ductwork)
- Final New Construction From $345 (full systems, roof, attic, thermal scan, and closing walkthrough)
- 11-Month Builder Warranty From $345 (full punch list before your one-year builder warranty expires)
- Single-Family Homes From $345 (complete resale or pre-listing home inspection)
- DeKalb Low-Flow Certificate: Call (678) 480-2110 for Quote

If you've already lined up an independent inspector, you're in good shape and can ignore this note. To get on our schedule for pre-drywall or final walkthroughs, reply with your target week, book at ${quoteUrl}, or call/text me at ${PHONE}. You can also review phase details at ${serviceUrl}.

Warm regards,

Christopher Boykin, CMI®
Lead Inspector & Founder | Foresight Home Inspections, LLC
${PHONE} | ${EMAIL}
${SITE}

---
${disclosureText(agencyName)}`;

  const html = wrapHtml(`
    <p style="margin:0 0 14px;">${esc(greeting)},</p>
    <p style="margin:0 0 14px;">Once drywall goes up at <strong>${esc(addr)}</strong>, framing gaps, roof step-flashing leaks, pinched electrical runs, rough plumbing misses, and loose HVAC ducts disappear behind finished walls. Catching those rough-in issues while the studs are still open lets your builder's superintendent fix them now instead of cutting into finished rooms later.</p>
    <p style="margin:0 0 14px;">County and city code officials check basic municipal minimums, though an optional private inspection gives you an advocate focused solely on your build. I'm Christopher Boykin, lead Certified Master Inspector at Foresight Home Inspections here in Metro Atlanta. We've put together a Property Inspection Dossier for ${esc(addr)} with phase timing and new-build checkpoints:</p>
    <div style="margin:0 0 16px;padding:12px 16px;background-color:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #D4AF37;border-radius:6px;">
      <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:4px;">Property Inspection Dossier</div>
      <a href="${esc(dossierLink)}" style="color:#0f52ba;font-weight:600;text-decoration:underline;word-break:break-all;">${esc(dossierLink)}</a>
    </div>
    <p style="margin:0 0 6px;"><strong>How our Two Certified Master Inspectors work on site:</strong></p>
    <ul style="margin:0 0 14px;padding-left:20px;">
      <li>Dedicated structural/exterior and mechanical/interior focus, giving your build double the diagnostic eyes with zero solo-inspector fatigue.</li>
      <li>Calibrated infrared thermal camera scans included at no extra fee to spot hidden moisture, duct leaks, and missing insulation.</li>
      <li>Same-day interactive digital report with HD photos, video, and our Digital Repair Request Builder ready for your builder's superintendent ($1,250 to $14,200+ in typical Metro Atlanta repair findings).</li>
      <li>Backed by up to $35,000 in protection ($10,000 Elite Master Warranty plus the $25,000 InterNACHI Honor Guarantee).</li>
    </ul>
    <p style="margin:0 0 6px;"><strong>Straightforward starting prices:</strong></p>
    <ul style="margin:0 0 14px;padding-left:20px;">
      <li><strong>Pre-Drywall From $275</strong> (framing, load paths, rough plumbing, electrical runs, and ductwork)</li>
      <li><strong>Final New Construction From $345</strong> (full systems, roof, attic, thermal scan, and closing walkthrough)</li>
      <li><strong>11-Month Builder Warranty From $345</strong> (full punch list before your one-year builder warranty expires)</li>
      <li><strong>Single-Family Homes From $345</strong> (complete resale or pre-listing home inspection)</li>
      <li><strong>DeKalb Low-Flow Certificate:</strong> Call (678) 480-2110 for Quote</li>
    </ul>
    <p style="margin:0 0 14px;">If you've already lined up an independent inspector, you're in good shape and can ignore this note. To get on our schedule for pre-drywall or final walkthroughs, reply with your target week, <a href="${esc(quoteUrl)}" style="color:#0f52ba;font-weight:600;text-decoration:underline;">request a slot online</a>, or call/text me at <a href="tel:6784802110" style="color:#0f172a;font-weight:600;">${PHONE}</a>. You can also review phase details at <a href="${esc(serviceUrl)}" style="color:#0f172a;">fhinspectionsatl.com/services/new-construction-inspection</a>.</p>
  `, agencyName);

  return { subject, bodyText, html, dossierUrl: rawDossierLink, trackedDossierUrl: dossierLink, quoteUrl };
}

// City of Atlanta short-term rental licenses.
// The City's STR license relies on owner affidavits and doesn't require a third-party inspection.
export function buildSTREmail(lead, { utmSource = 'permit', stage = 'STR', touch = 1 } = {}) {
  const greeting = firstNameOrGreeting(lead.ownerName);
  const addr = cleanAddress(lead.address);
  const agencyName = 'the City of Atlanta';
  const campaign = `${String(stage || 'str').toLowerCase()}-t${touch}`;
  const rawDossierLink = `${SITE}/dossiers/${encodeURIComponent(lead.recordId)}.html`;
  const dossierLink = withUtm(rawDossierLink, { source: utmSource, medium: 'email', campaign, content: 'dossier' });
  const strChecklistUrl = withUtm(`${SITE}/service-areas/atlanta-str-compliance`, { source: utmSource, medium: 'email', campaign, content: 'checklist' });

  const subject = `Short-term rental safety & guest readiness check for ${addr} - Foresight Home Inspections`;

  const bodyText = `${greeting},

Giving guests at ${addr} a safe stay without surprise electrical, deck, or alarm hazards protects both your guest reviews and your peace of mind. One tripped breaker, loose stair rail, or expired carbon monoxide alarm can turn a weekend booking into an emergency refund.

To be clear upfront, the City of Atlanta relies on owner self-certification affidavits and doesn't require a third-party inspection for a short-term rental license. Many Atlanta hosts still bring in our independent team before welcoming guests or renewing so they have dated photo records on file.

I'm Christopher Boykin, lead Certified Master Inspector at Foresight Home Inspections here in Metro Atlanta. We've put together a Property Inspection Dossier for ${addr} covering local guest-safety checkpoints:
${dossierLink}

What our Two Certified Master Inspectors check on site:
- Dedicated structural/exterior and mechanical/interior focus from two inspectors on site, with zero solo-inspector fatigue.
- Smoke and carbon monoxide alarm placement, manufacture dates, and live audible testing in sleeping and common areas.
- Emergency egress windows, clear exit paths, fire extinguisher ratings, and deck ledger boards, guardrails, and stairs.
- Electrical service panels, grounding, GFCI outlet protection in kitchens, baths, and exteriors, plus a calibrated infrared thermal camera scan.
- Same-day interactive digital report with HD photos and our Digital Repair Request Builder for your host binder and insurer.

Straightforward starting prices:
- STR Life-Safety Check From $395 (guest life-safety, egress, alarms, GFCI/electrical panel, decks, and photo report)
- Single-Family Homes From $345 (full structural, roof, crawlspace, plumbing, electrical, and HVAC inspection)
- 11-Month Builder Warranty From $345 (for newly built rentals still under a one-year builder warranty)
- DeKalb Low-Flow Certificate: Call (678) 480-2110 for Quote

If you've already handled your safety walkthroughs for the season, you're all set and can ignore this note. To book an optional STR safety check between guest turnovers, reply with an open date or call/text me at ${PHONE}. You can also see our host checklist at ${strChecklistUrl}.

Warm regards,

Christopher Boykin, CMI®
Lead Inspector & Founder | Foresight Home Inspections, LLC
${PHONE} | ${EMAIL}
${SITE}

---
${disclosureText(agencyName)}`;

  const html = wrapHtml(`
    <p style="margin:0 0 14px;">${esc(greeting)},</p>
    <p style="margin:0 0 14px;">Giving guests at <strong>${esc(addr)}</strong> a safe stay without surprise electrical, deck, or alarm hazards protects both your guest reviews and your peace of mind. One tripped breaker, loose stair rail, or expired carbon monoxide alarm can turn a weekend booking into an emergency refund.</p>
    <p style="margin:0 0 14px;">To be clear upfront, the City of Atlanta relies on owner self-certification affidavits and doesn't require a third-party inspection for a short-term rental license. Many Atlanta hosts still bring in our independent team before welcoming guests or renewing so they have dated photo records on file.</p>
    <p style="margin:0 0 14px;">I'm Christopher Boykin, lead Certified Master Inspector at Foresight Home Inspections here in Metro Atlanta. We've put together a Property Inspection Dossier for ${esc(addr)} covering local guest-safety checkpoints:</p>
    <div style="margin:0 0 16px;padding:12px 16px;background-color:#f8fafc;border:1px solid #e2e8f0;border-left:4px solid #D4AF37;border-radius:6px;">
      <div style="font-size:13px;font-weight:700;color:#0f172a;margin-bottom:4px;">Property Inspection Dossier</div>
      <a href="${esc(dossierLink)}" style="color:#0f52ba;font-weight:600;text-decoration:underline;word-break:break-all;">${esc(dossierLink)}</a>
    </div>
    <p style="margin:0 0 6px;"><strong>What our Two Certified Master Inspectors check on site:</strong></p>
    <ul style="margin:0 0 14px;padding-left:20px;">
      <li>Dedicated structural/exterior and mechanical/interior focus from two inspectors on site, with zero solo-inspector fatigue.</li>
      <li>Smoke and carbon monoxide alarm placement, manufacture dates, and live audible testing in sleeping and common areas.</li>
      <li>Emergency egress windows, clear exit paths, fire extinguisher ratings, and deck ledger boards, guardrails, and stairs.</li>
      <li>Electrical service panels, grounding, GFCI outlet protection in kitchens, baths, and exteriors, plus a calibrated infrared thermal camera scan.</li>
      <li>Same-day interactive digital report with HD photos and our Digital Repair Request Builder for your host binder and insurer.</li>
    </ul>
    <p style="margin:0 0 6px;"><strong>Straightforward starting prices:</strong></p>
    <ul style="margin:0 0 14px;padding-left:20px;">
      <li><strong>STR Life-Safety Check From $395</strong> (guest life-safety, egress, alarms, GFCI/electrical panel, decks, and photo report)</li>
      <li><strong>Single-Family Homes From $345</strong> (full structural, roof, crawlspace, plumbing, electrical, and HVAC inspection)</li>
      <li><strong>11-Month Builder Warranty From $345</strong> (for newly built rentals still under a one-year builder warranty)</li>
      <li><strong>DeKalb Low-Flow Certificate:</strong> Call (678) 480-2110 for Quote</li>
    </ul>
    <p style="margin:0 0 14px;">If you've already handled your safety walkthroughs for the season, you're all set and can ignore this note. To book an optional STR safety check between guest turnovers, reply with an open date or call/text me at <a href="tel:6784802110" style="color:#0f172a;font-weight:600;">${PHONE}</a>. You can also see our host checklist at <a href="${esc(strChecklistUrl)}" style="color:#0f172a;">fhinspectionsatl.com/service-areas/atlanta-str-compliance</a>.</p>
  `, agencyName);

  return { subject, bodyText, html, dossierUrl: rawDossierLink, trackedDossierUrl: dossierLink };
}

/**
 * Builds touch 2 (short plain-text-style bump, 3-4 sentences) or touch 3 (one concrete offer)
 * follow-up email with Tri-Logo header, CAN-SPAM footer, and UTM-tagged links.
 */
export function buildFollowUpEmail(lead = {}, { touch = 2, stage = 'PRE_DRYWALL', utmSource = 'permit' } = {}) {
  const greeting = firstNameOrGreeting(lead.ownerName || lead.name || '');
  const addr = cleanAddress(lead.address || '');
  const normStage = String(stage || 'PRE_DRYWALL').toUpperCase();
  const stageSlug = normStage.toLowerCase();
  const campaign = `${stageSlug}-t${touch}`;
  const agencyName = resolveAgencyName(lead.jurisdiction || '');

  const serviceParam =
    normStage === 'ELEVEN_MONTH_WARRANTY'
      ? '11-month-warranty'
      : normStage === 'FINAL_NEW_CONSTRUCTION'
        ? 'final-new-construction'
        : 'pre-drywall';

  const quoteUrl = withUtm(
    `${SITE}/quote?service=${encodeURIComponent(serviceParam)}&prop=${encodeURIComponent(addr)}`,
    { source: utmSource, medium: 'email', campaign, content: 'quote' }
  );
  const rawDossierLink = lead.dossierUrl
    ? String(lead.dossierUrl)
    : (lead.recordId ? `${SITE}/dossiers/${encodeURIComponent(lead.recordId)}.html` : '');
  const dossierLink = rawDossierLink
    ? withUtm(rawDossierLink, { source: utmSource, medium: 'email', campaign, content: 'dossier' })
    : '';

  const isWarranty = normStage === 'ELEVEN_MONTH_WARRANTY' || normStage === 'VIP_AGENT';
  const isFinal = normStage === 'FINAL_NEW_CONSTRUCTION';

  let subject;
  let sentences;

  if (Number(touch) === 2) {
    if (isWarranty) {
      subject = `Quick follow-up on ${addr} before the one-year window closes`;
      sentences = [
        `Just circling back on ${addr} in case my earlier note got buried.`,
        `Once the builder's 365-day window wraps up, workmanship items like settling drywall, loose trim, or HVAC balancing usually shift to the homeowner.`,
        `Our 11-Month Builder Warranty inspection (From $345) brings Two Certified Master Inspectors, $35,000 combined protection, and a 4.8-star Google rating (53 reviews).`,
        `If you still need a walkthrough on the books, reply here with a good day, pick a slot at ${quoteUrl}, or call ${PHONE}.`
      ];
    } else if (isFinal) {
      subject = `Quick follow-up on the final walkthrough at ${addr}`;
      sentences = [
        `Bumping my last note on ${addr} in case closing prep got busy this week.`,
        `Getting a private look at the roof, attic, electrical panel, and HVAC before signing gives you clear photos while the builder still has crews on site.`,
        `Our Final New Construction inspection (From $345) includes Two Certified Master Inspectors, $35,000 combined protection, and a 4.8-star Google rating (53 reviews).`,
        `If you haven't booked one yet, reply with your target week, grab a time at ${quoteUrl}, or text me at ${PHONE}.`
      ];
    } else {
      subject = `Quick check-in on pre-drywall timing at ${addr}`;
      sentences = [
        `Just checking back in on ${addr} since insulation and drywall move fast once framing passes.`,
        `If the studs are still open, a quick rough-in check helps catch framing, plumbing, and wiring issues before they disappear behind finished walls.`,
        `Our Pre-Drywall inspection (From $275) includes Two Certified Master Inspectors, $35,000 combined protection, and a 4.8-star Google rating (53 reviews).`,
        `Reply with your target week, request a slot at ${quoteUrl}, or call ${PHONE} if you'd like us to take a look.`
      ];
    }
  } else {
    // Touch 3: one concrete offer
    if (isWarranty || isFinal) {
      subject = normStage === 'VIP_AGENT'
        ? `Ready-to-forward 11-month checklist for your past buyers`
        : `One helpful checklist for ${addr}`;
      sentences = [
        normStage === 'VIP_AGENT'
          ? `Last quick note from me this month. If you have past new-build buyers coming up on month 11, reply "checklist" and I'll send a short homeowner checklist you can forward under your name.`
          : `I'll keep this last note brief. If your closing or one-year warranty date is still ahead at ${addr}, reply "checklist" and I'll send our plain-English 11-month walkthrough checklist.`,
        `When you want our team on site, Final New Construction and 11-Month Warranty inspections start From $345 (Pre-Drywall From $275). Both include Two Certified Master Inspectors, $35,000 combined protection, and a 4.8-star Google rating (53 reviews).`,
        `No pressure either way. Book online at ${quoteUrl} or reach me directly at ${PHONE}.`
      ];
    } else {
      subject = `Same-week pre-drywall slot open for ${addr}`;
      sentences = [
        `One quick final note on ${addr}. We keep a same-week pre-drywall slot open each week for builders and buyers racing an insulation inspection.`,
        `Our Two Certified Master Inspectors walk framing while it's still open and deliver a same-day photo list. Pre-Drywall starts From $275 and Final New Construction starts From $345, backed by $35,000 combined protection and a 4.8-star Google rating (53 reviews).`,
        `Reply "pre-drywall" with your target drywall date if you'd like that slot. You can also book at ${quoteUrl} or call ${PHONE} anytime.`
      ];
    }
  }

  const bodyText = `${greeting},

${sentences.join('\n\n')}${dossierLink ? `\n\nProperty summary: ${dossierLink}` : ''}

Warm regards,

Christopher Boykin, CMI
Lead Inspector & Founder | Foresight Home Inspections, LLC
${PHONE} | ${EMAIL}
${SITE}

---
${disclosureText(agencyName)}`;

  const escapeWithLinkify = (text) => {
    const escaped = esc(text);
    return escaped.replace(/(https?:\/\/[^\s<]+)/g, (u) => `<a href="${u}" style="color:#0f52ba;text-decoration:underline;word-break:break-all;">${u}</a>`);
  };

  const paragraphsHtml = [
    `<p style="margin:0 0 14px;">${esc(greeting)},</p>`,
    ...sentences.map((s) => `<p style="margin:0 0 14px;">${escapeWithLinkify(s)}</p>`),
    dossierLink
      ? `<p style="margin:0 0 14px;font-size:14px;color:#334155;">Property summary: <a href="${esc(dossierLink)}" style="color:#0f52ba;text-decoration:underline;word-break:break-all;">${esc(dossierLink)}</a></p>`
      : ''
  ].filter(Boolean).join('\n    ');

  const html = wrapHtml(paragraphsHtml, agencyName);

  return {
    subject,
    bodyText,
    text: bodyText,
    html,
    dossierUrl: rawDossierLink,
    trackedDossierUrl: dossierLink,
    quoteUrl
  };
}

// Decides whether a permit lead should get an email at all, and which one.
// Strictly restricted to New Construction (or City of Atlanta STR).
// Remodels, additions, alterations, and repairs are permanently excluded.
export function routePermitLead(lead, options = {}) {
  const isSTR = (lead.jurisdiction || '').includes('Short-Term Rental') || (lead.recordId || '').startsWith('STR-');
  if (isSTR) return buildSTREmail(lead, { ...options, stage: options.stage || 'STR' });

  const type = String(lead.permitType || '').toLowerCase();
  // Strictly New Construction ONLY — never additions, alterations, remodels, or repairs.
  const isNewConstruction = /new construction|new residential|residential new/.test(type);
  const isExcluded = /addition|alteration|remodel|repair|renovation|demolition|water meter|sewer tap|sign|fence|pool|roof|solar|generator|mobile home|accessory/i.test(type);
  if (!isNewConstruction || isExcluded) return null;

  return buildConstructionEmail(lead, options);
}

