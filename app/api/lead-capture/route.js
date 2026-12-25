import { NextResponse } from 'next/server';
import { recordLead } from '../../../lib/leads';
import { detectAgentSource } from '../../../lib/agentAttribution';
import { sanitizeQuoteAttribution, formatCampaignTag } from '../../../lib/quoteAttribution';
import { enforceApiSecurity } from '../../../lib/apiSecurity.js';

export async function POST(request) {
  const sec = enforceApiSecurity(request, { routeKey: 'api-lead-capture', maxRequests: 10, windowMs: 60_000 });
  if (!sec.ok) return sec.response;
  try {
    const data = await request.json();
    const {
      name,
      email,
      phone,
      address,
      realtorAgent,
      sqft,
      propertyType,
      serviceType,
      foundation,
      ageTier,
      preferredDate,
      addons,
      estimatedTotal,
      notes,
      message,
      honeypot,
      _hp,
      source,
      attributionChannel,
      howFound,
      campaign: rawCampaign,
    } = data;

    if (!name || (!email && !phone)) {
      return NextResponse.json(
        { success: false, message: 'Name and either email or phone are required.' },
        { status: 400 }
      );
    }

    const detectedChannel = attributionChannel || detectAgentSource({
      referrer: request.headers.get('referer') || '',
      userAgent: request.headers.get('user-agent') || '',
      selfReported: howFound || '',
    });
    const selfTag = howFound && detectedChannel && !detectedChannel.includes(howFound)
      ? ` | Reported: ${howFound}`
      : '';
    const baseSource = source || 'Quote Calculator';
    const enrichedSource = detectedChannel && !baseSource.includes(detectedChannel)
      ? `${baseSource} [Via: ${detectedChannel}${selfTag}]`
      : (howFound ? `${baseSource} [Reported: ${howFound}]` : baseSource);
    // Campaign attribution from /quote URL params (re-sanitized server-side; never trust the client)
    const campaign = sanitizeQuoteAttribution(rawCampaign);
    const campaignTag = formatCampaignTag(campaign);
    const sourceWithCampaign = campaignTag
      ? `${String(enrichedSource).slice(0, Math.max(0, 239 - campaignTag.length))} ${campaignTag}`.slice(0, 240)
      : String(enrichedSource).slice(0, 240);

    const result = await recordLead({
      name: String(name).slice(0, 120),
      phone: String(phone || '').slice(0, 40),
      email: String(email || '').slice(0, 160),
      address: String(address || '').slice(0, 240),
      realtorAgent: String(realtorAgent || '').slice(0, 120),
      sqft: String(sqft || '').slice(0, 30),
      propertyType: String(propertyType || '').slice(0, 60),
      serviceType: String(serviceType || '').slice(0, 60),
      foundation: String(foundation || '').slice(0, 60),
      ageTier: String(ageTier || '').slice(0, 60),
      preferredDate: String(preferredDate || '').slice(0, 60),
      addons,
      estimatedTotal: String(estimatedTotal || '').slice(0, 60),
      message: String(message || notes || '').slice(0, 3000),
      honeypot: String(honeypot || _hp || '').slice(0, 200),
      source: sourceWithCampaign,
      campaign: Object.keys(campaign).length ? campaign : null,
    });

    return NextResponse.json({
      success: true,
      message: 'Inspection request received! Our office will contact you within 20 minutes with your official appointment confirmation and inspection agreements to sign.',
      leadId: result.leadId,
    }, { status: 200 });
  } catch (error) {
    console.error('Error in lead capture API route:', error);
    return NextResponse.json(
      { success: false, message: 'An unexpected internal error occurred.' },
      { status: 500 }
    );
  }
}
