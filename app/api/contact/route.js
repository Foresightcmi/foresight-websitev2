import { NextResponse } from 'next/server';
import { recordLead } from '../../../lib/leads';
import { enforceApiSecurity } from '../../../lib/apiSecurity.js';

export async function POST(request) {
  const sec = enforceApiSecurity(request, { routeKey: 'api-contact', maxRequests: 8, windowMs: 60_000 });
  if (!sec.ok) return sec.response;
  try {
    const data = await request.json();
    const { name, phone, email, address, preferredDate, message, honeypot, _hp } = data || {};

    if (!name || (!email && !phone)) {
      return NextResponse.json(
        { success: false, message: 'Name and either email or phone are required.' },
        { status: 400 }
      );
    }

    const result = await recordLead({
      name: String(name).slice(0, 120),
      phone: String(phone || '').slice(0, 40),
      email: String(email || '').slice(0, 160),
      address: String(address || '').slice(0, 240),
      preferredDate: String(preferredDate || '').slice(0, 60),
      message: String(message || '').slice(0, 3000),
      honeypot: String(honeypot || _hp || '').slice(0, 200),
      source: 'Contact Page Form'
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Message received! Our office will contact you within 20 minutes with your official appointment confirmation and next steps.',
      leadId: result.leadId 
    }, { status: 200 });

  } catch (error) {
    console.error("Error processing contact form:", error);
    return NextResponse.json({ success: false, message: 'Failed to send message. Please call us directly at 678-480-2110.' }, { status: 500 });
  }
}
