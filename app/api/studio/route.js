import { NextResponse } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { FORESIGHT_UNIFIED_PERSONA } from '../../../lib/foresight-persona.mjs';
import { enforceApiSecurity, isAuthorizedAdminRequest } from '../../../lib/apiSecurity.js';

// Vercel Pro Extended Serverless Execution (up to 300s / 800s)
export const maxDuration = 300;
export const dynamic = 'force-dynamic';

function readDataJsonSafe(fileName, fallback = []) {
  try {
    const full = path.join(process.cwd(), 'data', fileName);
    if (fs.existsSync(full)) {
      return JSON.parse(fs.readFileSync(full, 'utf8'));
    }
  } catch {}
  return fallback;
}

export async function GET(request) {
  const url = new URL(request.url);
  const isAdmin = isAuthorizedAdminRequest({
    headers: request.headers,
    cookies: request.cookies,
    searchParams: url.searchParams,
  });
  if (!isAdmin) {
    return NextResponse.json(
      {
        ok: true,
        authorized: false,
        priorityOneHub: FORESIGHT_UNIFIED_PERSONA.priorityOneHub,
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    );
  }
  const truth = readDataJsonSafe('truth.json', {});
  const underContract = readDataJsonSafe('under-contract-realtors.json', []);
  const cloudQueue = readDataJsonSafe('cloud-realtor-nurture-queue.json', []);
  const cloudState = readDataJsonSafe('cloud-realtor-nurture-state.json', {});
  const warrantyCrm = readDataJsonSafe('warranty-tracker-crm.json', []);
  const unsubscribed = readDataJsonSafe('unsubscribed_contacts.json', []);
  const linkedInPosts = readDataJsonSafe('linkedin-tobi-engine.json', []);
  const studioPackets = readDataJsonSafe('unified-studio-packets.json', []);
  const outreachLog = readDataJsonSafe('due-diligence-outreach-log.json', []);
  const socialQueue = readDataJsonSafe('social-queue.json', []);

  return NextResponse.json({
    ok: true,
    priorityOneHub: FORESIGHT_UNIFIED_PERSONA.priorityOneHub,
    persona: FORESIGHT_UNIFIED_PERSONA,
    plan: 'Vercel Pro Unified Command Hub',
    maxDurationSeconds: 300,
    truth,
    metrics: {
      activeDueDiligence48h: underContract.length,
      cloudRealtorQueueCount: Array.isArray(cloudQueue) ? cloudQueue.length : (cloudQueue.contacts?.length || 0),
      cloudEmailsSentTotal: cloudState.totalSent || 0,
      warrantyClientsTracked: Array.isArray(warrantyCrm) ? warrantyCrm.length : (warrantyCrm.clients?.length || 0),
      suppressedOptOuts: Array.isArray(unsubscribed) ? unsubscribed.length : 0,
      linkedInStoriesReady: Array.isArray(linkedInPosts) ? linkedInPosts.length : (linkedInPosts.posts?.length || 0),
      videoStudioPacketsReady: Array.isArray(studioPackets) ? studioPackets.length : 0,
      dueDiligenceDispatchedTotal: Array.isArray(outreachLog) ? outreachLog.length : 0,
      socialQueueOmnichannelCount: Array.isArray(socialQueue) ? socialQueue.length : 0
    },
    socialQueue: Array.isArray(socialQueue) ? socialQueue : [],
    recentUnderContract: isAdmin ? underContract.slice(0, 12) : [],
    studioPackets: Array.isArray(studioPackets) ? studioPackets.slice(0, 12) : [],
    linkedInPosts: (Array.isArray(linkedInPosts) ? linkedInPosts : (linkedInPosts.posts || [])).slice(0, 8)
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(request) {
  const url = new URL(request.url);
  if (!isAuthorizedAdminRequest({ headers: request.headers, cookies: request.cookies, searchParams: url.searchParams })) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'private, no-store' } });
  }
  const sec = enforceApiSecurity(request, { routeKey: 'api-studio', maxRequests: 15, windowMs: 60_000 });
  if (!sec.ok) return sec.response;
  try {
    const body = await request.json().catch(() => ({}));
    const topic = String(body.topic || 'Phase 1 Pre-Drywall & New Construction Inspections').trim().slice(0, 140);
    const city = String(body.city || 'Atlanta').trim().slice(0, 60);
    const audience = String(body.audience || 'Both Buyers & Realtors').trim();
    const truth = readDataJsonSafe('truth.json', {});
    const p = truth.pricing || {};

    const isDeKalb = /dekalb|decatur|lithonia|stone mountain|dunwoody|brookhaven|tucker|chamblee|clarkston|doraville|avondale|stonecrest|redan/i.test(city) || /dekalb|low-flow/i.test(topic);
    const dekalbPrice = p.dekalbLowFlow || 'Call for Quote';
    const dekalbNote = isDeKalb
      ? ` Plus, for pre-1993 unincorporated DeKalb homes, we provide same-day signed DeKalb Low-Flow Plumbing Certificates (${dekalbPrice}: 1.6 GPF toilets, 2.5 GPM showers, 2.0 GPM bath faucets, 2.2 GPM kitchen faucets).`
      : '';

    const packet = {
      generatedAt: new Date().toISOString(),
      topic,
      city,
      audience,
      canonicalPricingLock: {
        singleFamily: `From ${p.singleFamily || '$345'}`,
        condoTownhome: `From ${p.condoTownhome || '$295'}`,
        preDrywall: `From ${p.preDrywall || '$275'}`,
        newConstruction: `From ${p.newConstruction || '$345'}`,
        elevenMonthWarranty: `From ${p.elevenMonthWarranty || '$345'}`,
        dekalbLowFlow: dekalbPrice,
        combinedWarranty: truth.business?.warranties?.combinedProtection || '$35,000'
      },
      videoStudioScript: {
        avatarPrompt: `@plsinspectnow standing on-site in ${city}, Georgia wearing a crisp Foresight Home Inspections polo, warm natural daylight, 9:16 vertical 4K.`,
        hook0to3s: `Buying or building a home in ${city}? Here is what most people miss about ${topic} before closing—and how catching it early saves thousands in seller credits.`,
        body3to22s: `I'm Christopher Boykin, Certified Master Inspector with Foresight Home Inspections. Under InterNACHI Standards of Practice, we send two certified inspectors to every property—evaluating structural framing, roofing, electrical, plumbing, and HVAC with free calibrated infrared thermal imaging and free 4K aerial roof scans.${dekalbNote}`,
        cta22to29s: `Single-family homes start from ${p.singleFamily || '$345'}, condos from ${p.condoTownhome || '$295'}, Phase 1 Pre-Drywall from ${p.preDrywall || '$275'}, and New Construction from ${p.newConstruction || '$345'}—all backed by up to $35,000 in warranty protection. Book in 30 seconds at fhinspectionsatl.com/quote or call (678) 480-2110.`
      },
      carouselSlides: [
        `Slide 1 (Hook): ${topic} in ${city}, GA — What Every Buyer & Realtor Needs to Check Before Closing`,
        `Slide 2 (The Hidden Risk & Seller Credits): Georgia doesn't require a state license for home inspectors. Catching hidden moisture, roof leaks, and wiring hazards before due diligence ends helps buyers ask for $1,500–$12,000+ in seller repair credits.`,
        `Slide 3 (Two Inspectors on Every Home): Foresight sends 2 Certified Inspectors together so nothing gets rushed, plus Free Thermal Camera Scans + Free 4K Aerial Roof Scans.`,
        `Slide 4 (Transparent Starting Pricing): Homes from ${p.singleFamily || '$345'} • Condos from ${p.condoTownhome || '$295'} • Pre-Drywall from ${p.preDrywall || '$275'} / New Construction from ${p.newConstruction || '$345'} • 11-Month Warranty from ${p.elevenMonthWarranty || '$345'}.`,
        `Slide 5 (Action): Backed by $35,000 in Combined Warranty & Guarantee Protection. Instant quote at fhinspectionsatl.com/quote | (678) 480-2110`
      ],
      socialPosts: {
        gbp: `🏡 ${topic} in ${city}, GA\n\nAt Foresight Home Inspections, LLC, we send two certified inspectors to every job. We include free thermal camera scans, free aerial roof photos, and same-day digital reports to back up your buyer's repair requests.${dekalbNote}\n\n✅ Homes from ${p.singleFamily || '$345'} | Condos from ${p.condoTownhome || '$295'} | Pre-Drywall from ${p.preDrywall || '$275'} / New Construction from ${p.newConstruction || '$345'}\n🛡️ Backed by $35,000 in Combined Warranty & Guarantee Protection\n👉 Instant Quote: https://www.fhinspectionsatl.com/quote | (678) 480-2110`,
        linkedin: `Most buyers and agents in ${city} assume one inspector walking through alone catches everything on ${topic}.\n\nHere's what our two-inspector Certified Master Inspector (CMI) team sees every week across Metro Atlanta, and how clear photos help protect thousands in Georgia Repair Amendment credits:\n\n1. Two certified inspectors on every house so one covers the structure and roof while the other checks outlets, appliances, and plumbing.\n2. Free thermal camera scans and aerial roof photos on every full inspection.\n3. Clear starting rates: Single-Family Homes & Townhomes (From ${p.singleFamily || '$345'}), Condos (From ${p.condo || p.condoTownhome || '$295'}), Phase 1 Pre-Drywall (From ${p.preDrywall || '$275'}), New Construction Final (From ${p.newConstruction || '$345'}), and 11-Month Builder Warranty (From ${p.elevenMonthWarranty || '$345'}).${dekalbNote}\n4. Up to $35,000 in combined warranty and guarantee protection ($0 deductible).\n\nNeed a 48-hour inspection slot in ${city}? Grab an instant quote at https://www.fhinspectionsatl.com/quote or text/call (678) 480-2110.`,
        instagramReels: `${topic} in ${city}, GA 🔍🏡 Two Certified Inspectors on every home + Free Thermal Camera Scans + Free Aerial Roof Photos! Homes from ${p.singleFamily || '$345'}, Condos from ${p.condoTownhome || '$295'}, Pre-Drywall from ${p.preDrywall || '$275'} / New Construction from ${p.newConstruction || '$345'}. Backed by $35,000 in protection. Link in bio or visit https://www.fhinspectionsatl.com/quote #AtlantaRealEstate #AtlantaRealtor #HomeInspection #${city.replace(/\s+/g, '')}GA`
      },
      emailCampaignSnippet: {
        subject: `Quick note on ${topic} for your ${city} buyers (2-Inspector CMI Team)`,
        body: `Hi {{FirstName}},\n\nI work closely with agents in ${city} on ${topic} and wanted to share our current 48-hour due diligence availability.\n\nMy partner and I inspect every home as a two-inspector Certified Master Inspector (CMI) team with active SUPRA eKEY access and same-day digital reports built to back up your buyer's repair requests:\n• Single-Family Homes & Townhomes (From ${p.singleFamily || '$345'}) & Condos (From ${p.condo || p.condoTownhome || '$295'})\n• Phase 1 Pre-Drywall (From ${p.preDrywall || '$275'}), New Construction Final (From ${p.newConstruction || '$345'}) & 11-Month Warranty (From ${p.elevenMonthWarranty || '$345'})\n• Free Thermal Camera Scans, Free Aerial Roof Photos & $35,000 Combined Protection${dekalbNote ? '\n• ' + dekalbNote.trim() : ''}\n\nInstant Quote: https://www.fhinspectionsatl.com/quote\nDirect Priority Desk: (678) 480-2110\n\nBest regards,\nChristopher Boykin, CMI`
      }
    };

    return NextResponse.json({ ok: true, packet });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
