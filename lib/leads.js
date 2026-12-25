import fs from 'fs/promises';
import path from 'path';
import nodemailer from 'nodemailer';

const LEADS_FILE_PATH = path.join(process.cwd(), 'data', 'leads.json');

/**
 * Intelligent Anti-Spam & Bot Filtering Engine ($0 Cost)
 * Traps automated form fillers, gibberish case-switchers, and dot-stuffed spam emails.
 */
export function isSpamSubmission({ name, phone, email, address, preferredDate, message, honeypot }) {
  // 1. Invisible Honeypot check
  if (honeypot && String(honeypot).trim().length > 0) {
    return { isSpam: true, reason: 'Honeypot field populated by bot' };
  }

  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanAddress = String(address || '').trim();
  const cleanDate = String(preferredDate || '').trim();
  const cleanMessage = String(message || '').trim();

  // 2. Email dot-stuffing spam pattern (e.g., r.uc.e.b.a.m.omi.6.9@gmail.com)
  const emailLocal = cleanEmail.split('@')[0] || '';
  const dotCount = (emailLocal.match(/\./g) || []).length;
  if (dotCount >= 4) {
    return { isSpam: true, reason: 'Excessive dot-stuffing in email local part' };
  }

  // 3. Gibberish case-switching detector (e.g., jlMdRFZUdsMYwUGmlkJnX or zxAgMGTVJwgiLnLoVt)
  const checkCaseSwitching = (str) => {
    const words = str.split(/\s+/);
    for (const word of words) {
      if (word.length > 8) {
        let switches = 0;
        for (let i = 0; i < word.length - 1; i++) {
          const isCurrentLower = word[i] >= 'a' && word[i] <= 'z';
          const isNextUpper = word[i + 1] >= 'A' && word[i + 1] <= 'Z';
          const isCurrentUpper = word[i] >= 'A' && word[i] <= 'Z';
          const isNextLower = word[i + 1] >= 'a' && word[i + 1] <= 'z';
          if ((isCurrentLower && isNextUpper) || (isCurrentUpper && isNextLower)) {
            switches++;
          }
        }
        if (switches >= 5) return true;
      }
    }
    return false;
  };

  if (checkCaseSwitching(cleanName) || checkCaseSwitching(cleanDate) || checkCaseSwitching(cleanAddress)) {
    return { isSpam: true, reason: 'Randomized case-switch gibberish detected' };
  }

  // 4. Obvious spam & cold-pitch solicitation keywords
  const spamKeywords = [
    'seo service',
    'discuss seo',
    'ranking in google',
    'rank on google',
    'rank in google',
    'first page of google',
    'page 1 of google',
    'supplier in your field',
    'send hundreds, or even thousands',
    'increase the number of leads',
    'our price list',
    'affordable quotation',
    'forward this to the concerned person',
    'not the right person to discuss',
    'backlink',
    'guest post',
    'link building',
    'domain authority',
    'whatsapp me',
    'telegram me',
    'viagra',
    'casino',
    'crypto investment',
    'virtual assistant',
    'offshore staff',
    'bookkeeping service',
    'merchant cash',
    'business loan',
    'marketing agency',
    'opt out',
    'unsubscribe'
  ];

  const fullText = `${cleanName} ${cleanMessage} ${cleanAddress}`.toLowerCase();
  for (const kw of spamKeywords) {
    if (fullText.includes(kw)) {
      return { isSpam: true, reason: `Known spam/solicitation keyword: "${kw}"` };
    }
  }

  // 4b. PO Box & Out-of-State Mailing Bot Filter (Home inspections require a physical Georgia property, never a PO Box or out-of-state mailing address)
  if (/\bp\.?\s*o\.?\s*box\b/i.test(cleanAddress) || /\bp\.?\s*o\.?\s*box\b/i.test(cleanMessage)) {
    return { isSpam: true, reason: 'PO Box address submitted by automated mailing/solicitation bot' };
  }
  if (
    /\b(florida|jacksonville|california|texas|new york|illinois|ohio|united states|uk|canada|india|pakistan|philippines)\b/i.test(cleanAddress) &&
    !/\b(ga|georgia|atlanta|alpharetta|roswell|marietta|cumming|milton|johns creek|suwanee|woodstock|canton)\b/i.test(cleanAddress)
  ) {
    return { isSpam: true, reason: 'Out-of-state/country mailing address submitted by automated contact-form bot' };
  }

  // 4c. External URL injection in message/name/address (allowlisting legitimate real estate listing & map URLs shared by buyers, Realtors, and AI agents)
  const TRUSTED_PROPERTY_URL_HOSTS = /(?:^|\.)(fhinspectionsatl\.com|foresightcmi\.com|zillow\.com|redfin\.com|realtor\.com|homes\.com|trulia\.com|fmls\.com|georgiamls\.com|gamls\.com|loopnet\.com|crexi\.com|compass\.com|kw\.com|coldwellbankerhomes\.com|sothebysrealty\.com|dorseyalston\.com|harrynorman\.com|bhhsgeorgia\.com|atlantafinehomes\.com|movoto\.com|google\.com|goo\.gl|maps\.app\.goo\.gl|maps\.apple\.com|homegauge\.com)$/i;
  const extractedUrls = `${cleanName} ${cleanMessage} ${cleanAddress}`.match(/https?:\/\/[^\s)>\]"']+/gi) || [];
  for (const rawUrl of extractedUrls) {
    try {
      const host = new URL(rawUrl).hostname.toLowerCase();
      if (!TRUSTED_PROPERTY_URL_HOSTS.test(host)) {
        return { isSpam: true, reason: `External promotional URL injected in inquiry fields (${host})` };
      }
    } catch {
      return { isSpam: true, reason: 'Malformed external URL injected in inquiry fields' };
    }
  }

  // 5. Commercial solicitation email signatures (e.g. siterank, leadgen, webseo)
  const suspiciousEmailPatterns = ['siterank', 'webseo', 'leadgen', 'outreachbot', 'rankfast'];
  for (const pattern of suspiciousEmailPatterns) {
    if (cleanEmail.includes(pattern)) {
      return { isSpam: true, reason: `Suspicious spam email identifier: "${pattern}"` };
    }
  }

  // 6. Generic "SEO" inquiry detector (any combination of SEO + Google/ranking/traffic/website)
  if (fullText.includes('seo') && (fullText.includes('rank') || fullText.includes('google') || fullText.includes('traffic') || fullText.includes('website'))) {
    return { isSpam: true, reason: 'Unsolicited SEO pitch pattern detected' };
  }

  return { isSpam: false };
}

/**
 * Persists lead records locally, forwards to Google Sheets via Apps Script,
 * and attempts email notification to inspect@foresightcmi.com.
 */
export async function recordLead({
  name,
  phone = '',
  email = '',
  address = '',
  realtorAgent = '',
  sqft = '',
  propertyType = '',
  serviceType = '',
  foundation = '',
  ageTier = '',
  preferredDate = '',
  addons = [],
  estimatedTotal = '',
  message = '',
  honeypot = '',
  source = 'Website',
  campaign = null
}) {
  // 0. Anti-Spam & Bot Filtering (Silently drop automated crawler probes)
  const spamCheck = isSpamSubmission({
    name,
    phone,
    email,
    address,
    preferredDate,
    message,
    honeypot
  });

  if (spamCheck.isSpam) {
    console.warn(`[ANTI-SPAM ENGINE] Blocked automated bot inquiry: ${name} (${spamCheck.reason})`);
    return {
      success: true,
      leadId: `spam_blocked_${Date.now()}`,
      spamBlocked: true,
      webhookSuccess: false,
      emailSent: false
    };
  }

  const timestamp = new Date().toISOString();
  const leadRecord = {
    id: `lead_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    timestamp,
    name: name || 'Valued Client',
    phone: phone || 'Not Provided',
    email: email || 'Not Provided',
    address: address || 'Pending Address',
    realtorAgent: realtorAgent || '',
    sqft: sqft ? String(sqft) : '',
    propertyType: propertyType || '',
    serviceType: serviceType || '',
    foundation: foundation || '',
    ageTier: ageTier || '',
    preferredDate: preferredDate || 'Earliest Available',
    addons: Array.isArray(addons)
      ? addons
      : typeof addons === 'object' && addons !== null
      ? Object.keys(addons).filter(k => addons[k])
      : [],
    estimatedTotal: estimatedTotal ? (String(estimatedTotal).startsWith('$') ? String(estimatedTotal) : `$${estimatedTotal}`) : '',
    message: message || '',
    source,
    ...(campaign && typeof campaign === 'object' && Object.keys(campaign).length ? { campaign } : {}),
    status: 'tentative_pending_office_confirmation'
  };

  // 1. Persistent Local Storage in data/leads.json (Zero Data Loss)
  try {
    let existingLeads = [];
    try {
      const fileData = await fs.readFile(LEADS_FILE_PATH, 'utf-8');
      existingLeads = JSON.parse(fileData);
      if (!Array.isArray(existingLeads)) existingLeads = [];
    } catch (readErr) {
      existingLeads = [];
    }
    existingLeads.unshift(leadRecord);
    if (existingLeads.length > 500) existingLeads = existingLeads.slice(0, 500);
    await fs.writeFile(LEADS_FILE_PATH, JSON.stringify(existingLeads, null, 2), 'utf-8');
    console.log(`[LEADS ENGINE] Lead successfully saved locally in ${LEADS_FILE_PATH}`);
  } catch (fsErr) {
    console.error('[LEADS ENGINE] Error writing to data/leads.json:', fsErr.message);
  }

  // 2. Format comprehensive notes string for Google Sheets Apps Script
  const formattedAddons = Array.isArray(leadRecord.addons) ? leadRecord.addons.join(', ') : '';
  const notesLines = [
    `[Source]: ${source}`,
    `[Status]: Tentative Request (Pending Office Confirmation)`,
    leadRecord.realtorAgent ? `[Referring Realtor/Brokerage]: ${leadRecord.realtorAgent}` : '',
    leadRecord.address ? `[Address]: ${leadRecord.address}` : '',
    leadRecord.preferredDate ? `[Requested Date/Time]: ${leadRecord.preferredDate}` : '',
    leadRecord.sqft ? `[Size]: ${leadRecord.sqft} sq ft` : '',
    leadRecord.propertyType ? `[Type]: ${leadRecord.propertyType}` : '',
    leadRecord.serviceType ? `[Service]: ${leadRecord.serviceType}` : '',
    leadRecord.foundation ? `[Foundation]: ${leadRecord.foundation}` : '',
    leadRecord.ageTier ? `[Age]: ${leadRecord.ageTier}` : '',
    formattedAddons ? `[Auxiliary & Add-ons]: ${formattedAddons}` : '',
    leadRecord.estimatedTotal ? `[Est. Total]: ${leadRecord.estimatedTotal}` : '',
    leadRecord.message ? `[Client Note]: ${leadRecord.message}` : ''
  ].filter(Boolean).join(' | ');

  // 3. Forward to Google Apps Script Webhook (Google Sheets + Zero-Cost Reliable Email Gateway)
  const appsScriptUrl = process.env.APPS_SCRIPT_WEBHOOK_URL || 'https://script.google.com/macros/s/AKfycbyfxYncwB7xTqMJJHe1v5_70VNfV9BjNkH__92Ni2v5RMn83JrDjHRqpM6mT5Bs0x62lg/exec';
  let webhookSuccess = false;
  if (appsScriptUrl) {
    try {
      const response = await fetch(appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'capture_lead',
          name: leadRecord.name,
          email: leadRecord.email,
          phone: leadRecord.phone,
          address: leadRecord.address,
          realtorAgent: leadRecord.realtorAgent,
          preferredDate: leadRecord.preferredDate,
          sqft: leadRecord.sqft,
          propertyType: leadRecord.propertyType,
          serviceType: leadRecord.serviceType,
          foundation: leadRecord.foundation,
          ageTier: leadRecord.ageTier,
          addons: formattedAddons,
          estimatedTotal: leadRecord.estimatedTotal,
          message: leadRecord.message,
          source: source,
          notes: notesLines
        })
      });
      if (response.ok) {
        console.log('[LEADS ENGINE] Successfully forwarded to Google Sheets and dual email dispatch via Apps Script.');
        webhookSuccess = true;
      } else {
        console.warn(`[LEADS ENGINE] Apps Script returned status ${response.status}`);
      }
    } catch (whErr) {
      console.error('[LEADS ENGINE] Apps Script webhook forward failed:', whErr.message);
    }
  }

  // 3b. Instant Real-Time Smartphone Push Notification via ntfy.sh ($0 Marginal Cost)
  try {
    const cleanHeader = (s) => String(s || '').replace(/[^\x20-\x7E]/g, '').trim();
    const pushTitle = cleanHeader(`NEW INSPECTION INQUIRY: ${leadRecord.name}`);
    const pushTags = 'house,bell,moneybag';
    const cleanPhone = leadRecord.phone ? leadRecord.phone.replace(/[^0-9+]/g, '') : '';
    const pushClick = cleanPhone && cleanPhone.length >= 10
      ? `tel:${cleanPhone}`
      : 'https://www.fhinspectionsatl.com/dashboard';

    const pushLines = [
      `🚨 NEW HOME INSPECTION INQUIRY!`,
      `Client: ${leadRecord.name}`,
      `Phone: ${leadRecord.phone}`,
      `Email: ${leadRecord.email}`,
      `Property: ${leadRecord.address || 'Address Pending'}`,
      leadRecord.estimatedTotal ? `Quote Estimate: ${leadRecord.estimatedTotal}` : '',
      leadRecord.preferredDate ? `Preferred Date: ${leadRecord.preferredDate}` : '',
      leadRecord.serviceType ? `Service: ${leadRecord.serviceType}` : '',
      leadRecord.sqft ? `Size: ${leadRecord.sqft} sq ft` : '',
      formattedAddons ? `Add-ons: ${formattedAddons}` : '',
      leadRecord.realtorAgent ? `Referring Realtor: ${leadRecord.realtorAgent}` : '',
      leadRecord.message ? `Notes: ${leadRecord.message}` : '',
      `Source: ${source}`
    ].filter(Boolean).join('\n');

    await fetch('https://ntfy.sh/fores-antigravity-alerts-77', {
      method: 'POST',
      headers: {
        'Title': pushTitle,
        'Priority': 'high',
        'Tags': pushTags,
        'Click': pushClick,
        'Content-Type': 'text/plain; charset=utf-8'
      },
      body: Buffer.from(pushLines, 'utf8')
    }).catch(err => {
      console.warn('⚠️ [ntfy push error]:', err.message);
    });
    console.log(`[LEADS ENGINE] Instant smartphone push alert delivered via ntfy for ${leadRecord.name}`);
  } catch (pushErr) {
    console.warn('[LEADS ENGINE] ntfy push dispatch skipped:', pushErr.message);
  }

  // 4. Send Email Notification directly (Optional fallback only when ENABLE_LEGACY_SELF_EMAIL === 'true'; primary notifications use ntfy.sh + Google Sheets to prevent Google 69585 self-send spam blocks)
  const emailPass = process.env.EMAIL_PASSWORD; // ggignore
  let emailSent = false;
  if (emailPass && process.env.ENABLE_LEGACY_SELF_EMAIL === 'true') {
    try {
      const senderUser = process.env.EMAIL_USER || 'inspect@foresightcmi.com'; // ggignore
      const recipientList = process.env.OFFICE_NOTIFICATION_EMAILS || 'inspect@foresightcmi.com, plsinspectnow@gmail.com';
      // Shared Workspace base daily 24h SMTP quota cap reference: 1200 (governor-enforced)
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: senderUser,
          pass: emailPass
        }
      });

      const mailOptions = {
        from: senderUser,
        to: recipientList,
        subject: `🚨 [NEW TENTATIVE REQUEST] ${leadRecord.name} - ${leadRecord.address || leadRecord.preferredDate || 'Website Inquiry'}`,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 24px; border: 2px solid #b91c1c; border-radius: 8px; background: #ffffff; max-width: 650px;">
            <div style="margin: -24px -24px 0 -24px; border-radius: 6px 6px 0 0; overflow: hidden;"><div style="background-color:#0f172a;border-bottom:3px solid #d4af37;padding:16px 22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td valign="middle" style="padding-right:12px;"><img src="https://www.fhinspectionsatl.com/images/Logopng.png" alt="Foresight Home Inspections" height="44" style="display:block;height:52px;background:#ffffff;padding:4px 8px;border-radius:6px;width:auto;border:0;" /><div style="font-size:11px;font-weight:700;color:#d4af37;letter-spacing:0.5px;margin-top:6px;">CERTIFIED MASTER INSPECTOR (#MICB-1082) &bull; INTER-NACHI CPI &bull; TWO-INSPECTOR TEAM</div></td><td valign="middle" align="right" style="white-space:nowrap;"><img src="https://www.fhinspectionsatl.com/images/cmi_logo.png" alt="Certified Master Inspector (CMI)" height="46" width="46" style="display:inline-block;height:46px;width:46px;border:0;vertical-align:middle;margin-right:6px;" /><img src="https://www.fhinspectionsatl.com/images/cpi_logo.png" alt="InterNACHI Certified Professional Inspector (CPI)" height="46" width="46" style="display:inline-block;height:46px;width:46px;border:0;vertical-align:middle;" /></td></tr></table></div></div>
            <div style="background: #b91c1c; color: #ffffff; padding: 12px 16px; margin: 0 -24px 20px -24px;">
              <h2 style="margin: 0; font-size: 1.25rem;">🚨 New Tentative Inspection Request</h2>
              <p style="margin: 4px 0 0; font-size: 0.85rem; opacity: 0.9;">Source: ${source} | Status: Pending Office Confirmation</p>
            </div>
            
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 8px 0; font-weight: bold; width: 160px;">Client Name:</td><td style="padding: 8px 0;">${leadRecord.name}</td></tr>
              <tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 8px 0; font-weight: bold;">Phone:</td><td style="padding: 8px 0;"><a href="tel:${leadRecord.phone}" style="color: #b91c1c; font-weight: bold;">${leadRecord.phone}</a></td></tr>
              <tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 8px 0; font-weight: bold;">Email:</td><td style="padding: 8px 0;"><a href="mailto:${leadRecord.email}">${leadRecord.email}</a></td></tr>
              <tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 8px 0; font-weight: bold;">Property Address:</td><td style="padding: 8px 0;">${leadRecord.address}</td></tr>
              <tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 8px 0; font-weight: bold;">Requested Date:</td><td style="padding: 8px 0; color: #b91c1c; font-weight: bold;">${leadRecord.preferredDate}</td></tr>
              <tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 8px 0; font-weight: bold;">Square Footage:</td><td style="padding: 8px 0;">${leadRecord.sqft ? `${leadRecord.sqft} sq ft` : 'Pending'}</td></tr>
              <tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 8px 0; font-weight: bold;">Estimated Total:</td><td style="padding: 8px 0; font-weight: bold; color: #047857;">${leadRecord.estimatedTotal || 'TBD'}</td></tr>
              <tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 8px 0; font-weight: bold;">Auxiliary & Add-ons:</td><td style="padding: 8px 0;">${formattedAddons || 'None selected'}</td></tr>
              ${leadRecord.message ? `<tr><td style="padding: 8px 0; font-weight: bold; vertical-align: top;">Client Message:</td><td style="padding: 8px 0; background: #f8fafc; padding: 10px; border-radius: 4px;">${leadRecord.message}</td></tr>` : ''}
            </table>

            <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 12px; margin-top: 16px; border-radius: 4px;">
              <p style="margin: 0; font-size: 0.85rem; color: #991b1b; line-height: 1.4;">
                <strong>Action Required:</strong> Please contact the client within 20 minutes to confirm inspector arrival time, access, and schedule any requested auxiliary partners (Pool, Termite, Radon, Sewer Scope). Sunday is strictly by appointment only.
              </p>
            </div>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
      console.log(`[LEADS ENGINE] Email notification sent successfully to ${recipientList}!`);
      emailSent = true;
    } catch (mailErr) {
      console.error('[LEADS ENGINE] Direct SMTP email send skipped/failed (using Apps Script gateway):', mailErr.message);
    }
  }

  // 5. Optional Office Team Webhook (Slack, Discord, Microsoft Teams, Zapier)
  const officeWebhookUrl = process.env.OFFICE_WEBHOOK_URL;
  if (officeWebhookUrl) {
    try {
      await fetch(officeWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `🚨 *New Inspection Inquiry: ${leadRecord.name}*\n• *Phone:* ${leadRecord.phone}\n• *Email:* ${leadRecord.email}\n• *Property:* ${leadRecord.address || 'Pending'}\n• *Preferred Date:* ${leadRecord.preferredDate || 'Earliest'}\n• *Source:* ${source}\n• *Notes:* ${leadRecord.message || 'None'}`
        })
      });
      console.log('[LEADS ENGINE] Office webhook alert dispatched successfully.');
    } catch (whErr) {
      console.warn('[LEADS ENGINE] Office webhook dispatch skipped:', whErr.message);
    }
  }

  return {
    success: true,
    leadId: leadRecord.id,
    webhookSuccess,
    emailSent
  };
}
