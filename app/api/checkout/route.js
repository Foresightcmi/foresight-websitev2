import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { recordLead } from '../../../lib/leads';
import { isStripeKeyConfigured } from '../../../lib/stripeFulfillment';
import { enforceApiSecurity } from '../../../lib/apiSecurity.js';

function resolveAllowedOrigin(rawOrigin) {
  if (!rawOrigin) return 'https://www.fhinspectionsatl.com';
  try {
    const parsed = new URL(rawOrigin);
    if (
      parsed.hostname === 'www.fhinspectionsatl.com' ||
      parsed.hostname === 'fhinspectionsatl.com' ||
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      /^foresight-website[a-z0-9-]*\.vercel\.app$/.test(parsed.hostname.toLowerCase())
    ) {
      return parsed.origin;
    }
  } catch {
    // Fallback to canonical production domain
  }
  return 'https://www.fhinspectionsatl.com';
}

export async function POST(req) {
  const sec = enforceApiSecurity(req, { routeKey: 'api-checkout', maxRequests: 10, windowMs: 60_000 });
  if (!sec.ok) return sec.response;
  try {
    const body = await req.json();
    const {
      serviceType = 'outside-report-audit',
      name = '',
      email = '',
      phone = '',
      address = '',
      reportLink = '',
      notes = '',
      amount = 49,
    } = body;

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required to proceed to checkout.' }, { status: 400 });
    }

    const origin = resolveAllowedOrigin(req.headers.get('origin') || '');
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const stripeReady = isStripeKeyConfigured(stripeKey);

    const isInstantAudit = serviceType === 'outside-report-audit';
    const isCmiReview = serviceType === 'cmi-reviewed-audit';
    const tierPrice = isInstantAudit ? 49 : isCmiReview ? 99 : Math.max(49, Math.min(5000, Number(amount) || 49));
    const tierLabel = isCmiReview
      ? '$99 CMI-Reviewed Exhibit (Same Business Day / Next Morning)'
      : isInstantAudit
        ? '$49 Instant Repair Cost Exhibit'
        : `$${tierPrice} Inspection Deposit`;

    // Log intake durably to Google Sheets + ntfy.sh + local leads.json
    await recordLead({
      name,
      phone,
      email,
      address,
      serviceType,
      estimatedTotal: `$${tierPrice}`,
      message: `${reportLink ? `Report Link: ${reportLink} | ` : ''}${notes || `Initiated ${tierLabel} checkout`}`,
      source: stripeReady ? `${tierLabel} Checkout Initiated` : `${tierLabel} Request (Stripe Pending Setup)`,
    }).catch((err) => console.warn('[CHECKOUT] Lead intake warning:', err.message));

    if (!stripeReady) {
      return NextResponse.json({
        setupMode: true,
        message: `Your ${tierLabel} request has been logged! Stripe live billing is being finalized—our office has been alerted and will reach out to you at ` + (phone || email) + '.',
        contactPhone: '678-480-2110',
        directEmail: 'inspect@foresightcmi.com',
      });
    }

    const stripe = new Stripe(stripeKey.trim());
    const unitCents = Math.round(tierPrice * 100);

    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: isCmiReview
                ? 'Foresight CMI-Reviewed Repair Cost & Amendment Package ($99)'
                : isInstantAudit
                  ? 'Foresight Instant Repair Cost & Georgia Amendment Exhibit ($49)'
                  : 'Foresight Home Inspection Service Deposit',
              description: isCmiReview
                ? 'Instant downloadable Metro Atlanta repair cost PDF + CSV, plus personal Certified Master Inspector review delivered Same Business Day / Next Business Morning.'
                : isInstantAudit
                  ? 'Instant downloadable Metro Atlanta contractor repair cost PDF, CSV spreadsheet, and Georgia Repair Amendment stipulation exhibit.'
                  : 'Initial deposit for scheduled home inspection services with Foresight Home Inspections, LLC.',
              images: ['https://www.fhinspectionsatl.com/images/Logopng.png'],
            },
            unit_amount: unitCents,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      customer_email: email || undefined,
      client_reference_id: `EVAL-${Date.now()}`,
      payment_intent_data: {
        statement_descriptor: 'FORESIGHT INSPECT',
      },
      metadata: {
        client_name: String(name).slice(0, 450),
        client_email: String(email).slice(0, 450),
        client_phone: String(phone).slice(0, 100),
        property_address: String(address).slice(0, 450),
        report_link: String(reportLink).slice(0, 450),
        notes: String(notes).slice(0, 450),
        service_type: String(serviceType).slice(0, 100),
      },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&service=${encodeURIComponent(serviceType)}`,
      cancel_url: `${origin}/checkout/cancel?service=${encodeURIComponent(serviceType)}`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Stripe Checkout Error:', error);
    return NextResponse.json(
      { error: 'Failed to initiate checkout session. Please call (678) 480-2110.' },
      { status: 500 }
    );
  }
}
