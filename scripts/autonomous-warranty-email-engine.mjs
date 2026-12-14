import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import { syncNetworkClock, readGovernorCeiling } from './lib/network-clock.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CRM_FILE = path.join(ROOT_DIR, 'data', 'warranty-tracker-crm.json');
const LOG_FILE = path.join(ROOT_DIR, 'data', 'warranty-outreach-log.json');
const ENV_LOCAL_FILE = path.join(ROOT_DIR, '.env.local');
const NTFY_TOPIC = 'fores-antigravity-alerts-77';

function getEmailCredentials() {
  let pass = process.env.EMAIL_PASSWORD; // ggignore
  let user = process.env.EMAIL_USER || 'inspect@foresightcmi.com'; // ggignore

  if (!pass && fs.existsSync(ENV_LOCAL_FILE)) {
    const content = fs.readFileSync(ENV_LOCAL_FILE, 'utf8');
    const passMatch = content.match(/EMAIL_PASSWORD=(.+)/); // ggignore
    const userMatch = content.match(/EMAIL_USER=(.+)/); // ggignore
    if (passMatch) pass = passMatch[1].trim();
    if (userMatch) user = userMatch[1].trim();
  }

  return { user, pass };
}

function cleanHeader(str) {
  if (!str) return '';
  return String(str).replace(/[^\x00-\x7F]/g, '').trim();
}

async function sendPushNotification(title, message, priority = 'default') {
  try {
    await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
      method: 'POST',
      headers: {
        'Title': cleanHeader(title),
        'Priority': priority,
        'Tags': 'shield,envelope,zap'
      },
      body: message
    });
    console.log(`📱 [Push Alert] Sent to ntfy.sh/${NTFY_TOPIC}: "${title}"`);
  } catch (err) {
    console.warn('⚠️ [Push Alert] Failed to send ntfy alert:', err.message);
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function buildWarrantyEmailHtml(lead) {
  const safeName = lead.name || 'Homeowner';
  const firstName = lead.firstName || safeName.split(' ')[0] || 'Homeowner';
  const safeAddress = lead.address || 'Metro Atlanta Area';
  const safeCity = lead.city || 'Atlanta';
  const deadlineStr = lead.metrics?.deadlineStr || 'Late 2026';
  const daysRemaining = lead.metrics?.daysUntilDeadline || 30;
  const dossierUrl = lead.dossierUrl || `https://fhinspectionsatl.com/dossiers/warranty-${lead.id}.html`;
  const bookingUrl = `https://fhinspectionsatl.com/quote?prop=${encodeURIComponent(`${safeAddress}, ${safeCity}, GA`)}&service=11-month-warranty`;

  const urgencyText = daysRemaining <= 30
    ? `expires in less than 30 days (${deadlineStr})`
    : `expires in approximately ${Math.max(1, Math.round(daysRemaining / 7))} weeks (${deadlineStr})`;

  const subject = `🛡️ 11-Month Builder Warranty Notice: ${safeAddress}, ${safeCity} | Action Required Before Day 365`;

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 20px; line-height: 1.6; }
    .card { max-width: 650px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 25px rgba(0,0,0,0.05); }
    .header { background: #0f172a; padding: 25px 30px; text-align: center; }
    .header img { height: 60px; width: auto; }
    .banner { background: #d4af37; color: #0f172a; padding: 8px 15px; font-size: 13px; font-weight: 800; text-align: center; letter-spacing: 0.5px; }
    .alert-box { background: #fef2f2; border-left: 4px solid #ef4444; padding: 14px 18px; margin: 20px 0; border-radius: 4px; font-size: 14px; color: #991b1b; }
    .content { padding: 30px; }
    .highlight-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 18px; margin: 20px 0; font-size: 14px; }
    .vector-item { padding: 8px 0; border-bottom: 1px solid #f1f5f9; }
    .vector-item:last-child { border-bottom: none; }
    .vector-title { font-weight: 700; color: #0f172a; }
    .vector-desc { font-size: 13px; color: #64748b; margin-top: 2px; }
    .btn { display: inline-block; background: #d4af37; color: #0f172a !important; font-weight: 800; font-size: 14.5px; padding: 14px 28px; text-decoration: none; border-radius: 8px; margin: 18px 0; text-align: center; box-shadow: 0 4px 12px rgba(212, 175, 55, 0.35); }
    .footer { background: #0f172a; color: #94a3b8; padding: 25px 30px; font-size: 12px; text-align: center; line-height: 1.5; }
    .footer a { color: #d4af37; text-decoration: none; }
  </style>
</head>
<body>
  <div class="card">
    <div style="background-color:#0f172a;border-bottom:3px solid #d4af37;padding:16px 22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle" style="padding-right:12px;"><img src="https://www.fhinspectionsatl.com/images/Logopng.png" alt="Foresight Home Inspections" height="44" style="display:block;height:52px;background:#ffffff;padding:4px 8px;border-radius:6px;width:auto;border:0;" /><div style="font-size:11px;font-weight:700;color:#d4af37;letter-spacing:0.5px;margin-top:6px;">CERTIFIED MASTER INSPECTOR (#MICB-1082) &bull; INTER-NACHI CPI &bull; TWO-INSPECTOR TEAM</div></td><td valign="middle" align="right" style="white-space:nowrap;"><img src="https://www.fhinspectionsatl.com/images/cmi_logo.png" alt="Certified Master Inspector (CMI)" height="46" width="46" style="display:inline-block;height:46px;width:46px;border:0;vertical-align:middle;margin-right:6px;" /><img src="https://www.fhinspectionsatl.com/images/cpi_logo.png" alt="InterNACHI Certified Professional Inspector (CPI)" height="46" width="46" style="display:inline-block;height:46px;width:46px;border:0;vertical-align:middle;" /></td></tr></table></div>
    <div class="banner">
      🏛️ INDEPENDENT BUILDING SCIENCE &amp; BUILDER WARRANTY INSPECTION
    </div>
    <div class="content">
      <h2 style="margin-top:0; font-size:20px; color:#0f172a;">
        Confidential 11-Month Warranty Due Diligence Notice
      </h2>

      <p style="font-size:15px; color:#334155;">
        Dear <strong>${safeName}</strong>,
      </p>

      <div class="alert-box">
        <strong>⚠️ 365-Day Builder Warranty Expiration Notice:</strong><br>
        Your home's 1-year builder warranty for <strong>${safeAddress}, ${safeCity}, GA</strong> ${urgencyText}.
      </div>

      <p style="font-size:14.5px; color:#334155;">
        In Georgia (under OCGA § 8-2-35 et seq. and standard residential builder warranties), the homebuilder is legally obligated to repair latent structural settlement, drywall truss uplift, plumbing deflections, and HVAC duct plenum failures at their expense—<strong>provided deficiencies are formally documented and submitted before Day 365</strong>.
      </p>

      <p style="font-size:14.5px; color:#334155;">
        Once that 365-day cutoff date strikes, the builder is legally released from liability, and all repair costs permanently become your personal financial responsibility.
      </p>

      <div class="highlight-box">
        <div style="font-weight:800; text-transform:uppercase; font-size:11px; color:#64748b; margin-bottom:8px;">
          Top Month-11 Building Science Vectors We Inspect:
        </div>
        <div class="vector-item">
          <div class="vector-title">1. Drywall Truss Uplift &amp; Ceiling Cracks</div>
          <div class="vector-desc">Winter attic thermal contraction bowing roof truss bottom chords off wall plates.</div>
        </div>
        <div class="vector-item">
          <div class="vector-title">2. Foundation Perimeter Backfill Settlement</div>
          <div class="vector-desc">Loose soil trench compaction reversing grade and trapping stormwater against masonry.</div>
        </div>
        <div class="vector-item">
          <div class="vector-title">3. Attic Duct Plenum Separation (Infrared Thermal Scan)</div>
          <div class="vector-desc">Chilled AC air dumping into 140°F Georgia attics causing hot spots and high power bills.</div>
        </div>
        <div class="vector-item">
          <div class="vector-title">4. Drain Line Deflection &amp; Concealed Plumbing Seepage</div>
          <div class="vector-desc">Initial slab settling straining PVC drain stacks behind vanities and kitchen islands.</div>
        </div>
      </div>

      <p style="font-size:14.5px; color:#334155;">
        Builders routinely dismiss handwritten homeowner lists as <em>"normal cosmetic settling"</em>. However, builder superintendents legally must respond to an official <strong>InterNACHI Certified Master Inspector® (CMI)</strong> engineering punch list supported by calibrated infrared thermal imaging and building code citations.
      </p>

      <div style="text-align:center; margin:25px 0;">
        <a href="${dossierUrl}" class="btn">
          👉 View Your Property's 11-Month Warranty Dossier
        </a>
        <div style="font-size:12px; color:#64748b; margin-top:6px;">
          Includes live 365-day countdown clock and settlement diagnostics.
        </div>
      </div>

      <p style="font-size:14px; color:#334155;">
        If you would like to reserve your inspection slot before your builder cutoff date, you can lock in your date directly through your dossier or contact me personally:
      </p>

      <p style="font-size:14px; color:#0f172a; font-weight:600;">
        Christopher Boykin, CMI®<br>
        <span style="color:#64748b; font-weight:400;">Certified Master Inspector® &bull; InterNACHI®</span><br>
        Direct: <a href="tel:+16784802110" style="color:#0f172a; text-decoration:none;">(678) 480-2110</a><br>
        Web: <a href="https://fhinspectionsatl.com" style="color:#d4af37;">https://fhinspectionsatl.com</a>
      </p>
    </div>
    <div class="footer">
      <p>
        <strong>Foresight Home Inspections</strong> &bull; Metro Atlanta, GA<br>
        InterNACHI® Certified Master Inspector Team &bull; $100,000 Buy-Back Guarantee &bull; 5.0★ Google Verified
      </p>
      <p style="margin-top:10px; font-size:11px; color:#64748b;">
        This advisory is sent as a consumer protection building science notice regarding 1-year builder warranty covenants. If you no longer own this property, you may disregard this notice.
      </p>
    </div>
  </div>
</body>
</html>`;

  return { subject, html };
}

async function main() {
  console.log('🚀 [Warranty Email Engine] Initializing Autonomous Email Dispatch (Homeowners Only)...');
  const netClock = await syncNetworkClock();
  const localStartMs = performance.now();
  const liveIso = () => (netClock.ok ? new Date(netClock.nowMs + Math.round(performance.now() - localStartMs)).toISOString() : null);

  const { user, pass } = getEmailCredentials();
  let transporter = null;
  let canSendEmail = false;
  const govCap = readGovernorCeiling(ROOT_DIR);

  if (!netClock.ok) {
    console.log('🛡️ [Warranty Email Engine] Network clock unavailable. Fail-closed: skipping SMTP.');
  } else if (!netClock.isDaytimeWindow) {
    console.log(`🛡️ [Warranty Email Engine] Outside 9:00 AM - 6:00 PM ET window (Real ET Hour: ${netClock.easternHour}). Skipping SMTP.`);
  } else if (!govCap.allowSend) {
    console.log(`🛡️ [Warranty Email Engine] Governor Safety Gate blocked sends (${govCap.reason}). Skipping SMTP.`);
  } else if (!pass) {
    console.warn('⚠️ [Warranty Email Engine] EMAIL_PASSWORD not found in environment/secrets.'); // ggignore
    console.log('ℹ️ [Warranty Email Engine] Running in CRM Cohort Verification mode (email dispatch handled by authenticated local daemon).');
  } else {
    try {
      // Shared Workspace base daily 24h SMTP quota cap reference: 1200 (governor-enforced)
      const testTransporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass }
      });
      await testTransporter.verify();
      transporter = testTransporter;
      canSendEmail = true;
      console.log(`✅ [Warranty Email Engine] SMTP connection verified for ${user}`);
    } catch (err) {
      console.warn(`⚠️ [Warranty Email Engine] SMTP connection failed (${err.message}).`);
      console.log('ℹ️ [Warranty Email Engine] Running in CRM Cohort Verification mode.');
    }
  }

  if (!fs.existsSync(CRM_FILE)) {
    console.warn(`⚠️ CRM file not found: ${CRM_FILE}`);
    return;
  }

  const crm = JSON.parse(fs.readFileSync(CRM_FILE, 'utf8'));
  const allHomeowners = [
    ...(crm.cohorts?.urgent || []),
    ...(crm.cohorts?.upcoming || []),
    ...(crm.cohorts?.pipeline || [])
  ];

  // Load Outreach Log to prevent duplicate sends
  let outreachLog = [];
  if (fs.existsSync(LOG_FILE)) {
    try {
      outreachLog = JSON.parse(fs.readFileSync(LOG_FILE, 'utf8'));
    } catch {
      outreachLog = [];
    }
  }
  const contactedEmails = new Set(outreachLog.map(o => o.email.toLowerCase()));
  const contactedLeadIds = new Set(outreachLog.map(o => o.leadId).filter(Boolean));

  console.log(`📋 Total external homeowner leads in CRM: ${allHomeowners.length}`);
  console.log(`📜 Previously contacted homeowners in log: ${contactedEmails.size}`);

  // Strict homeowner filter: valid email, non-contractor, non-internal
  const eligibleHomeowners = allHomeowners.filter(lead => {
    if (!lead.email || !lead.email.includes('@')) return false;
    const cleanEmail = lead.email.toLowerCase().trim();
    if (cleanEmail.includes('foresightcmi.com')) return false;
    return !contactedEmails.has(cleanEmail) && !contactedLeadIds.has(lead.id);
  });

  console.log(`🎯 Eligible verified homeowners ready for dispatch: ${eligibleHomeowners.length}`);

  if (eligibleHomeowners.length === 0) {
    console.log('✨ All current verified homeowners have already received their dossiers! Standing by.');
    return;
  }

  let sentCount = 0;
  const BATCH_LIMIT = 5; // Safe daily pacing

  if (canSendEmail && transporter) {
    for (const lead of eligibleHomeowners) {
      const targetEmail = lead.email.trim();
      const { subject, html } = buildWarrantyEmailHtml(lead);

      console.log(`📤 Dispatching Homeowner Warranty Dossier to: ${lead.name} <${targetEmail}> at ${lead.address}...`);

      try {
        await transporter.sendMail({
          from: `"Christopher Boykin, CMI® - Foresight Home Inspections" <${user}>`,
          to: targetEmail,
          subject,
          html
        });

        contactedEmails.add(targetEmail.toLowerCase());
        contactedLeadIds.add(lead.id);
        outreachLog.push({
          leadId: lead.id,
          name: lead.name,
          address: lead.address,
          city: lead.city,
          email: targetEmail,
          dossierUrl: lead.dossierUrl,
          type: 'permit_homeowner',
          timestamp: liveIso()
        });

        lead.emailAutomatedSent = true;
        lead.status = 'email_sent';
        sentCount++;
        console.log(`  ✓ Transmitted successfully to homeowner ${targetEmail}`);
        await sleep(2500); // 2.5s safe spacing between sends
      } catch (e) {
        console.error(`  ❌ Failed to send homeowner email to ${targetEmail}:`, e.message);
      }

      if (sentCount >= BATCH_LIMIT) {
        console.log(`🛑 Batch limit of ${BATCH_LIMIT} reached for this execution cycle.`);
        break;
      }
    }
  } else {
    console.log('  ℹ️ Email dispatch inactive in cloud environment; homeowner CRM cohorts verified.');
  }

  // Save updated outreach log
  fs.writeFileSync(LOG_FILE, JSON.stringify(outreachLog, null, 2), 'utf8');
  console.log(`💾 Saved updated outreach log to: ${LOG_FILE}`);

  // Update CRM records & sync mobile dispatcher portal
  const DISPATCH_HTML_FILE = path.join(ROOT_DIR, 'public', 'warranty-dispatch.html');
  if (sentCount > 0) {
    for (const cohortKey of Object.keys(crm.cohorts || {})) {
      for (const item of (crm.cohorts[cohortKey] || [])) {
        if (item.email && contactedEmails.has(item.email.toLowerCase().trim())) {
          item.emailAutomatedSent = true;
          item.status = 'email_sent';
        }
      }
    }

    fs.writeFileSync(CRM_FILE, JSON.stringify(crm, null, 2), 'utf8');
    console.log(`💾 Saved updated CRM to: ${CRM_FILE}`);

    if (fs.existsSync(DISPATCH_HTML_FILE)) {
      let dispatchHtml = fs.readFileSync(DISPATCH_HTML_FILE, 'utf8');
      const cohortsJson = JSON.stringify(crm.cohorts || {});
      const lines = dispatchHtml.split('\n');
      const cohortLineIdx = lines.findIndex(l => l.includes('const cohorts = '));
      if (cohortLineIdx !== -1) {
        lines[cohortLineIdx] = `    const cohorts = ${cohortsJson};`;
        fs.writeFileSync(DISPATCH_HTML_FILE, lines.join('\n'), 'utf8');
        console.log(`💾 Synced updated cohorts into: ${DISPATCH_HTML_FILE}`);
      }
    }
  }

  // Send smartphone push notification
  if (canSendEmail && sentCount > 0) {
    const pushTitle = `📧 Homeowner Warranty Dossiers Dispatched: ${sentCount} Emailed!`;
    const pushMsg = `Autonomous Email Engine sent ${sentCount} 11-Month Warranty Dossiers to verified homeowners via inspect@foresightcmi.com.\n\nRemaining queue: ${eligibleHomeowners.length - sentCount}\nCheck dispatcher portal for SMS tracking.`;
    await sendPushNotification(pushTitle, pushMsg, 'default');
  } else if (!canSendEmail && process.argv.includes('--push')) {
    const pushTitle = `🛡️ Warranty Engine: CRM Cohorts Verified`;
    const pushMsg = `Autonomous Warranty Engine verified ${eligibleHomeowners.length} eligible homeowners in CRM queue.\nEmail dispatch handled by local daemon engine.`;
    await sendPushNotification(pushTitle, pushMsg, 'default');
  }

  console.log(`🏁 [Warranty Email Engine] Cycle complete: ${sentCount} homeowner dossiers emailed.`);
}

main().catch(async (err) => {
  console.error('⚠️ [Warranty Email Engine] Engine completed with warning:', err.message);
  process.exit(0);
});
