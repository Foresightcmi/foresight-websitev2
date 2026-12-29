'use client';
import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { captureBrowserFirstTouch } from '../../lib/agentAttribution';
import { calculateQuoteDetails, ADDON_PRICING } from '../../lib/pricing';
import { captureQuoteAttribution, toGa4AttributionParams } from '../../lib/quoteAttribution';

const ValueComparison = dynamic(() => import('../components/ValueComparison'), { ssr: true });
export default function QuoteClient({ showValueComparison = true }) {
  const [propertyType, setPropertyType] = useState('single-family'); // 'single-family', 'condo'
  const [serviceType, setServiceType] = useState('buyer'); // 'buyer', 'seller', 'new-construction', 'warranty', 'str'
  const [sqft, setSqft] = useState(2000);
  const [foundation, setFoundation] = useState('slab'); // 'slab', 'basement', 'crawlspace'
  const [ageTier, setAgeTier] = useState('under-50'); // 'under-50', 'over-50'
  
  const [addons, setAddons] = useState({
    radon: false,
    termite: false,
    pool: false,
    sewer: false,
    lowFlow: false,
    buildfax: false,
    airQuality: false,
    detachedBuilding: false,
    repairEstimates: false
  });
  const [discount, setDiscount] = useState('none'); // 'none' | 'realtor' (Licensed GA Realtors only)
  const [realtorLicense, setRealtorLicense] = useState('');
  const [realtorBrokerage, setRealtorBrokerage] = useState('');
  const [realtorValidationMsg, setRealtorValidationMsg] = useState('');

  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadAddress, setLeadAddress] = useState('');
  const [leadRealtor, setLeadRealtor] = useState('');
  const [leadPreferredDate, setLeadPreferredDate] = useState('');
  const [leadNotes, setLeadNotes] = useState('');
  const [leadHp, setLeadHp] = useState('');
  const [leadStatus, setLeadStatus] = useState('idle'); // idle, submitting, success, error
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [voucherName, setVoucherName] = useState('');
  const [voucherEmail, setVoucherEmail] = useState('');
  const [voucherStatus, setVoucherStatus] = useState('idle'); // idle, sending, sent, error
  const [upsellAdded, setUpsellAdded] = useState({}); // { repairEstimates: true, sewer: true, lowFlow: true }
  const [firstTouchChannel, setFirstTouchChannel] = useState('');
  const [howFound, setHowFound] = useState('');
  const [campaign, setCampaign] = useState({}); // service/sub/zip/prop + utm_* from the landing URL

  // Parse URL parameters for initial states & persist first-touch AI / Search attribution
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setFirstTouchChannel(captureBrowserFirstTouch());
      setCampaign(captureQuoteAttribution(window));
      const params = new URLSearchParams(window.location.search);
      const discountParam = params.get('discount');
      if (discountParam === 'realtor') {
        setDiscount('realtor');
      }
      const typeParam = params.get('type');
      const serviceParam = params.get('service');
      const sqftParam = params.get('sqft');
      const foundationParam = params.get('foundation');
      const radonParam = params.get('radon');
      const sewerParam = params.get('sewer');
      const termiteParam = params.get('termite');
      const poolParam = params.get('pool');
      const propParam = params.get('prop') || params.get('address');

      if (propParam && propParam.trim()) {
        setLeadAddress(propParam.trim());
      }

      if (serviceParam === 'str' || typeParam === 'str') {
        setServiceType('str');
      } else if (serviceParam === '11-month-warranty') {
        setServiceType('warranty');
      } else if (serviceParam === 'pre-drywall') {
        setServiceType('drywall');
      } else if (serviceParam && ['buyer', 'seller', 'new-construction', 'warranty', 'drywall'].includes(serviceParam)) {
        setServiceType(serviceParam);
      }

      if (typeParam === 'condo' || typeParam === 'single-family') {
        setPropertyType(typeParam);
      }

      if (sqftParam) {
        const parsedSq = parseInt(sqftParam, 10);
        if (!isNaN(parsedSq) && parsedSq > 0) setSqft(parsedSq);
      }

      if (foundationParam && ['slab', 'basement', 'crawlspace'].includes(foundationParam)) {
        setFoundation(foundationParam);
      }

      const ageParam = params.get('age');
      if (ageParam === 'over-50' || ageParam === 'under-50') {
        setAgeTier(ageParam);
      }

      const estimatesParam = params.get('estimates') || params.get('repairEstimates');

      setAddons(prev => ({
        ...prev,
        radon: radonParam === 'true' ? true : prev.radon,
        sewer: sewerParam === 'true' ? true : prev.sewer,
        termite: termiteParam === 'true' ? true : prev.termite,
        pool: poolParam === 'true' ? true : prev.pool,
        repairEstimates: estimatesParam === 'true' ? true : prev.repairEstimates,
      }));
    }
  }, []);

  // Calculations logic — single source of truth from lib/pricing.js
  const quoteDetails = calculateQuoteDetails({
    propertyType,
    serviceType,
    sqft,
    foundation,
    ageTier,
    addons,
    discount
  });
  const total = quoteDetails.total;
  const isCustom = quoteDetails.isCustomQuote;
  const isEstateEstimate = quoteDetails.isEstateEstimate;
  const estimatedStarting = quoteDetails.estimatedStarting;
  const hasVariableAddons = quoteDetails.hasVariableAddons;
  const fixedAddonsSelected = quoteDetails.addonBreakdown.filter((a) => a.isFixed);
  const variableAddonsSelected = quoteDetails.addonBreakdown.filter((a) => !a.isFixed);
  const basePrice = typeof quoteDetails.base === 'number' ? quoteDetails.base : null;
  const hasUserInteractedRef = useRef(false);
  const hasFiredQuoteEventRef = useRef(false);
  const [interactionTick, setInteractionTick] = useState(0);

  const fireQuoteCalculatedEvent = () => {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', 'quote_calculated', {
        event_category: 'quote_calculator',
        value: typeof total === 'number' ? total : 0,
        currency: 'USD',
        property_type: propertyType,
        service_type: serviceType,
        sqft: Number(sqft) || 2000,
        ...toGa4AttributionParams(campaign),
      });
      hasFiredQuoteEventRef.current = true;
    }
  };

  const markUserInteraction = () => {
    hasUserInteractedRef.current = true;
    setInteractionTick((prev) => prev + 1);
  };

  useEffect(() => {
    if (!hasUserInteractedRef.current || interactionTick === 0) {
      return undefined;
    }
    const timer = setTimeout(() => {
      fireQuoteCalculatedEvent();
    }, 800);
    return () => clearTimeout(timer);
  }, [interactionTick, total, propertyType, serviceType, sqft]);

  // Register Browser-Native WebMCP Tools (navigator.modelContext) for In-Browser AI Agents
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.modelContext || typeof navigator.modelContext.registerTool !== 'function') {
      return undefined;
    }
    const tools = [
      {
        name: 'calculate_home_inspection_quote',
        description: 'Configure the Metro Atlanta home inspection calculator on this page and return the instant guaranteed base quote.',
        inputSchema: {
          type: 'object',
          properties: {
            propertyType: { type: 'string', enum: ['single-family', 'condo'] },
            serviceType: { type: 'string', enum: ['buyer', 'seller', 'new-construction', 'drywall', 'warranty', 'str'] },
            sqft: { type: 'number', description: 'Finished heated square footage' },
            foundation: { type: 'string', enum: ['slab', 'basement', 'crawlspace'] },
            over50YearsOld: { type: 'boolean' }
          }
        },
        execute: async (input = {}) => {
          if (input.propertyType) setPropertyType(input.propertyType);
          if (input.serviceType) setServiceType(input.serviceType);
          if (input.sqft) setSqft(Number(input.sqft));
          if (input.foundation) setFoundation(input.foundation);
          if (typeof input.over50YearsOld === 'boolean') setAgeTier(input.over50YearsOld ? 'over-50' : 'under-50');
          return { content: [{ type: 'text', text: 'Updated Foresight Instant Quote Calculator state on page. Review guaranteed summary or call /api/mcp calculate_quote for JSON.' }] };
        }
      },
      {
        name: 'prefill_inspection_booking_request',
        description: 'Open and prefill the tentative inspection slot request form for the user to review and submit.',
        inputSchema: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            email: { type: 'string' },
            phone: { type: 'string' },
            address: { type: 'string' },
            preferredDate: { type: 'string' },
            notes: { type: 'string' }
          }
        },
        execute: async (input = {}) => {
          setShowLeadForm(true);
          setHowFound('AI Assistant');
          if (input.name) setLeadName(input.name);
          if (input.email) setLeadEmail(input.email);
          if (input.phone) setLeadPhone(input.phone);
          if (input.address) setLeadAddress(input.address);
          if (input.preferredDate) setLeadPreferredDate(input.preferredDate);
          if (input.notes) setLeadNotes(input.notes);
          return { content: [{ type: 'text', text: 'Prefilled Foresight booking form for user confirmation.' }] };
        }
      }
    ];
    try {
      tools.forEach((t) => navigator.modelContext.registerTool(t));
    } catch {
      // Ignore non-standard browser experimental signature mismatches
    }
    return () => {
      try {
        if (typeof navigator.modelContext?.unregisterTool === 'function') {
          tools.forEach((t) => navigator.modelContext.unregisterTool(t.name));
        }
      } catch {
        // Ignore teardown errors
      }
    };
  }, []);

  // Calculate potential negotiation leverage dynamically based on inspection details
  const calculateNegotiatingLeverage = () => {
    let minLeverage = 2000;
    let maxLeverage = 6000;

    // Scale by size/price range using the 0.14 rate
    const multiplier = (Math.max(1000, Number(sqft)) * 0.14) / 350;
    minLeverage = Math.round(minLeverage * multiplier);
    maxLeverage = Math.round(maxLeverage * multiplier);

    // Scale by age tier
    if (ageTier === '25-49') {
      minLeverage += 1000;
      maxLeverage += 3000;
    } else if (ageTier === 'over-50') {
      minLeverage += 2000;
      maxLeverage += 6000;
    }

    // Adjust by service type
    if (serviceType === 'buyer') {
      minLeverage = Math.round(minLeverage * 1.25);
      maxLeverage = Math.round(maxLeverage * 1.35);
    } else if (serviceType === 'new-construction') {
      minLeverage = Math.round(minLeverage * 0.95);
      maxLeverage = Math.round(maxLeverage * 1.15);
    } else if (serviceType === 'warranty') {
      minLeverage = Math.round(minLeverage * 0.85);
      maxLeverage = Math.round(maxLeverage * 1.05);
    }

    // Adjust by add-ons
    if (addons.repairEstimates) {
      minLeverage += 2000;
      maxLeverage += 5000;
    }
    if (addons.sewer) {
      minLeverage += 3000;
      maxLeverage += 8000;
    }
    if (addons.radon) {
      minLeverage += 1500;
      maxLeverage += 2500;
    }
    if (addons.pool) {
      minLeverage += 2000;
      maxLeverage += 6000;
    }
    if (addons.termite) {
      minLeverage += 800;
      maxLeverage += 3000;
    }

    // Round clean to nearest 100
    return {
      min: Math.max(1000, Math.round(minLeverage / 100) * 100),
      max: Math.max(3000, Math.round(maxLeverage / 100) * 100)
    };
  };

  const leverage = calculateNegotiatingLeverage();

  const handleAddonToggle = (addon) => {
    setAddons(prev => ({ ...prev, [addon]: !prev[addon] }));
    markUserInteraction();
  };

  const handleSaveVoucher = async (e) => {
    e.preventDefault();
    if (!hasFiredQuoteEventRef.current) {
      hasUserInteractedRef.current = true;
      fireQuoteCalculatedEvent();
    }
    setVoucherStatus('sending');
    const savedEstimate = isCustom ? 'Call (678) 480-2110 for Quote' : total;
    try {
      const res = await fetch('/api/lead-capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: voucherName,
          email: voucherEmail,
          sqft,
          propertyType,
          serviceType,
          foundation,
          ageTier,
          estimatedTotal: savedEstimate,
          attributionChannel: firstTouchChannel,
          howFound,
          campaign,
          notes: `[Quote Calculator Estimate & 25-Point Buyer Checklist Saved] Estimate: ${isCustom ? savedEstimate : `$${savedEstimate}`} (${sqft} sq ft ${propertyType}, ${serviceType})`,
          source: 'Quote Calculator Saved Estimate & Buyer Checklist'
        })
      });
      if (res.ok) {
        setVoucherStatus('sent');
        if (!leadName) setLeadName(voucherName);
        if (!leadEmail) setLeadEmail(voucherEmail);
      } else {
        setVoucherStatus('error');
      }
    } catch (err) {
      setVoucherStatus('error');
    }
  };

  const handlePostSubmitUpsell = async (addonKey, addonLabel) => {
    setAddons(prev => ({ ...prev, [addonKey]: true }));
    setUpsellAdded(prev => ({ ...prev, [addonKey]: true }));
    try {
      await fetch('/api/lead-capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadName || 'Valued Client',
          email: leadEmail,
          phone: leadPhone,
          address: leadAddress,
          sqft,
          propertyType,
          serviceType,
          foundation,
          ageTier,
          addons: [`1-CLICK POST-BOOKING UPGRADE: ${addonLabel}`],
          estimatedTotal: total,
          attributionChannel: firstTouchChannel,
          howFound,
          campaign,
          notes: `Client clicked 1-Click Post-Request Add-On Upgrade to attach ${addonLabel} to their tentative request for ${leadAddress || 'their property'}.`,
          source: 'Quote Post-Submission 1-Click Upsell'
        })
      });
    } catch (err) {
      console.error('Upsell update error:', err);
    }
  };

  const handleHoldSlot = async (e) => {
    e.preventDefault();
    if (!hasFiredQuoteEventRef.current) {
      hasUserInteractedRef.current = true;
      fireQuoteCalculatedEvent();
    }
    setLeadStatus('submitting');
    try {
      if (discount === 'realtor') {
        const cleanLic = realtorLicense.trim().replace(/[^0-9]/g, '');
        if (!realtorLicense.trim() || cleanLic.length < 5 || !realtorBrokerage.trim()) {
          setRealtorValidationMsg('A valid Georgia Real Estate Commission (GREC) License # (minimum 5 digits) and Brokerage Name are required to claim the Realtor Partner Discount.');
          setLeadStatus('idle');
          const element = document.getElementById('grec-verification-section');
          if (element) element.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }

      const activeAddonNames = Object.keys(addons)
        .filter(k => addons[k])
        .map(k => {
          const def = ADDON_PRICING[k];
          if (def) return `${def.shortName} (${def.priceLabel})`;
          return k;
        });
      if (discount === 'realtor') {
        activeAddonNames.push(`Verified Licensed Realtor Partner Discount (-$25) [GREC #${realtorLicense.trim()} - ${realtorBrokerage.trim()}]`);
      }

      const formattedRealtor = leadRealtor
        ? `${leadRealtor}${realtorLicense ? ` (Agent Claim: GREC #${realtorLicense.trim()} - ${realtorBrokerage.trim()})` : ''}`
        : (realtorLicense ? `Verified Realtor Partner: GREC #${realtorLicense.trim()} - ${realtorBrokerage.trim()}` : '');

      const res = await fetch('/api/lead-capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: leadName,
          email: leadEmail,
          phone: leadPhone,
          address: leadAddress,
          realtorAgent: formattedRealtor,
          preferredDate: leadPreferredDate,
          sqft,
          propertyType,
          serviceType,
          foundation,
          ageTier,
          addons: activeAddonNames,
          estimatedTotal: total,
          attributionChannel: firstTouchChannel,
          howFound,
          campaign,
          notes: leadNotes,
          _hp: leadHp,
          source: 'Quote Calculator Online Booking'
        })
      });
      if (res.ok) {
        setLeadStatus('success');
        if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
          window.gtag('event', 'quote_lead_generated', {
            event_category: 'conversion',
            value: typeof total === 'number' ? total : 0,
            currency: 'USD',
            service_type: serviceType,
            property_type: propertyType,
            ...toGa4AttributionParams(campaign),
          });
        }
      } else {
        setLeadStatus('error');
      }
    } catch (err) {
      setLeadStatus('error');
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "potentialAction": {
              "@type": "QuoteAction",
              "target": {
                "@type": "EntryPoint",
                "urlTemplate": "https://www.fhinspectionsatl.com/quote?type={propertyType}&service={serviceType}",
                "actionPlatform": [
                  "https://schema.org/DesktopWebPlatform",
                  "https://schema.org/MobileWebPlatform"
                ]
              },
              "result": {
                "@type": "PriceSpecification",
                "priceCurrency": "USD"
              }
            }
          })
        }}
      />
      <section className="section bg-gray-light quote-calculator-section" style={{ paddingTop: '1.5rem', paddingBottom: '3.5rem' }}>
      <div className="container">
        <div className="section-title quote-hero-header" style={{ marginBottom: '1.75rem', textAlign: 'center' }}>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3.8vw, 2.65rem)', fontWeight: 800, margin: '0 0 0.6rem', color: 'var(--color-dark)', lineHeight: 1.15 }}>
            Free Home Inspection Quote &amp; Cost Calculator
          </h1>
          <span className="badge" style={{ backgroundColor: 'rgba(212, 175, 55, 0.15)', color: '#854d0e', border: '1px solid rgba(212, 175, 55, 0.4)', padding: '0.3rem 0.9rem', borderRadius: '2rem', fontWeight: 700, fontSize: '0.8rem', display: 'inline-block', marginBottom: '0.6rem' }}>
            100% Transparent Flat-Rate Pricing &bull; Two Inspectors Included
          </span>
          <p style={{ color: 'var(--color-gray-dark)', maxWidth: '650px', margin: '0 auto', fontSize: '0.98rem', lineHeight: 1.5 }}>
            See your exact inspection price in about 30 seconds before you lock in a due-diligence slot. Every primary inspection includes two certified inspectors, calibrated infrared thermal scans, 4K aerial roof photos, and $35,000 in combined protection.
          </p>
        </div>

        <div style={{ maxWidth: '820px', margin: '0 auto 2.25rem', textAlign: 'left' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 0.6rem', color: 'var(--color-dark)', lineHeight: 1.25 }}>How much does a certified home inspection cost in Metro Atlanta?</h2>
          <p id="aeo-direct-answer" style={{ margin: 0, fontSize: '1rem', lineHeight: 1.6, color: 'var(--color-gray-dark)' }}>
            A certified home inspection in Metro Atlanta starts at $345, and the price climbs with finished square footage. Single-family homes, townhomes, and final new construction run from $345 up to $895 at 6,000 sq ft. Homes over 6,000 sq ft get a custom quote of $895 plus $0.20 per sq ft. Condos start at $295, and Phase 1 Pre-Drywall inspections start at $275. Add $75 each for homes 50 or more years old, unfinished crawlspaces, or unfinished basements. Two certified inspectors work every home, led by CMI Christopher Boykin (#MICB-1082). Your fee includes calibrated infrared thermal scans, 4K aerial roof photos, and $35,000 in zero-deductible protection. We serve 87 cities across 20 Metro Atlanta counties. Partner add-ons aren&apos;t flat-rate, so call (678) 480-2110 and we&apos;ll quote them by phone. Use the free calculator below to see your exact total in about 30 seconds, with no phone call needed.
          </p>
        </div>

        <div className="grid grid-2" style={{ gap: '3rem', alignItems: 'start' }}>
          <div className="card">
            <h2 style={{ marginBottom: '2rem' }}>1. Property Type</h2>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
              <button 
                type="button"
                className={`btn ${propertyType === 'single-family' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1, minHeight: '44px' }}
                onClick={() => { setPropertyType('single-family'); markUserInteraction(); }}
              >
                Home / Townhouse
              </button>
              <button 
                type="button"
                className={`btn ${propertyType === 'condo' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1, minHeight: '44px' }}
                onClick={() => { setPropertyType('condo'); markUserInteraction(); }}
              >
                Condo Unit
              </button>
            </div>

            <h2 style={{ marginBottom: '1.5rem' }}>2. Inspection Service</h2>
            <div className="form-group">
              <label htmlFor="quote-service-type" className="form-label">Select Inspection Service</label>
              <select 
                id="quote-service-type"
                className="form-control" 
                value={serviceType} 
                onChange={(e) => { setServiceType(e.target.value); markUserInteraction(); }}
              >
                <option value="buyer">Pre-Purchase Buyer Inspection (2 Inspectors)</option>
                {propertyType === 'single-family' && <option value="new-construction">New Construction Inspection</option>}
                {propertyType === 'single-family' && <option value="drywall">Pre-Drywall / Framing Inspection</option>}
                <option value="seller">Pre-Listing Seller Inspection</option>
                <option value="warranty">11-Month Warranty Inspection</option>
                <option value="str">Short-Term Rental (STR) Compliance Inspection</option>
              </select>
            </div>

            <h2 style={{ marginBottom: '1.5rem' }}>3. Finished / Heated Size</h2>
            <div className="form-group">
              <label htmlFor="quote-sqft" className="form-label">
                Total Heated Square Footage {propertyType === 'single-family' && serviceType !== 'str' && serviceType !== 'drywall' && Number(sqft) > 6000 && <span style={{ color: 'var(--color-red)', fontWeight: 600, fontSize: '0.85rem' }}>(Estate 6,000+ sq ft — Starting Estimate Shown; Final Scope Confirmed by Office)</span>}
                {serviceType === 'drywall' && Number(sqft) > 5500 && <span style={{ color: 'var(--color-red)', fontWeight: 600, fontSize: '0.85rem' }}>(Large Build 5,500+ sq ft — Starting Estimate Shown; Final Scope Confirmed by Office)</span>}
              </label>
              <input 
                id="quote-sqft"
                type="number"
                min="100"
                step="10"
                className="form-control"
                value={sqft}
                onChange={(e) => { setSqft(e.target.value); markUserInteraction(); }}
                placeholder="e.g. 2000"
              />
            </div>

            {serviceType === 'str' && (
              <div style={{ 
                background: 'rgba(211, 47, 47, 0.03)', 
                border: '1px dashed rgba(211, 47, 47, 0.2)', 
                borderRadius: 'var(--radius-md)', 
                padding: '1.25rem', 
                marginBottom: '2rem',
                fontSize: '0.875rem', 
                color: 'var(--color-gray-dark)', 
                lineHeight: 1.5 
              }}>
                <strong>Short-Term Rental (STR) Compliance Inspection:</strong>
                <p style={{ margin: '0.25rem 0 0.5rem 0', fontSize: '0.825rem', color: 'var(--color-gray-dark)', lineHeight: 1.4 }}>
                  Local Atlanta counties enforce strict short-term rental safety rules. We check the core items inspectors look for (Call 678-480-2110 for Quote):
                </p>
                <ul style={{ paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <li>Smoke detector placement & functional testing (each level & sleeping area).</li>
                  <li>Carbon monoxide alarm placement & testing (minimum 1 per level).</li>
                  <li>Visible and accessible fire extinguisher safety checks (minimum 1 per level).</li>
                  <li>Emergency exit route and egress safety evaluations.</li>
                  <li>Posted local 24-hour agent contact & evacuation map signage checks.</li>
                </ul>
              </div>
            )}

            {propertyType === 'single-family' && (
              <>
                <h2 style={{ marginBottom: '1.5rem' }}>4. Foundation Details</h2>
                <div className="form-group" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', minHeight: '44px' }}>
                    <input type="radio" name="foundation" checked={foundation === 'slab'} onChange={() => { setFoundation('slab'); markUserInteraction(); }} />
                    Slab
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', minHeight: '44px' }}>
                    <input type="radio" name="foundation" checked={foundation === 'basement'} onChange={() => { setFoundation('basement'); markUserInteraction(); }} />
                    Unfinished/Partial Basement (+$75)
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', minHeight: '44px' }}>
                    <input type="radio" name="foundation" checked={foundation === 'crawlspace'} onChange={() => { setFoundation('crawlspace'); markUserInteraction(); }} />
                    Unfinished Crawlspace (+$75)
                  </label>
                </div>
              </>
            )}

            <>
              <h2 style={{ marginBottom: '1.5rem' }}>5. Age of Property</h2>
              <div className="form-group">
                <label htmlFor="quote-age-tier" className="form-label">Property Construction Age</label>
                <select 
                  id="quote-age-tier"
                  className="form-control"
                  value={ageTier}
                  onChange={(e) => { setAgeTier(e.target.value); markUserInteraction(); }}
                >
                  <option value="under-50">Under 50 Years Old ($0 Surcharge)</option>
                  <option value="over-50">50+ Years Old (Built before ~1975) {serviceType !== 'str' && '(+ $75 Vintage Home Surcharge)'}</option>
                </select>
              </div>
            </>

            {propertyType === 'single-family' && serviceType !== 'str' && (
              <div style={{ 
                background: 'rgba(211, 47, 47, 0.04)', 
                border: '1px dashed rgba(211, 47, 47, 0.15)', 
                borderRadius: 'var(--radius-md)', 
                padding: '0.75rem 1rem', 
                marginBottom: '2rem',
                fontSize: '0.825rem', 
                color: 'var(--color-gray-dark)', 
                lineHeight: 1.45 
              }}>
                • <strong>Property Complexity Fees:</strong> We add <strong>$75</strong> for an unfinished crawlspace, <strong>$75</strong> for an unfinished or partially finished basement, and <strong>$75</strong> for a home 50+ years old.
              </div>
            )}

            <>
              <h2 style={{ marginTop: '2.5rem', marginBottom: '1.5rem' }}>6. Specialized Services & Add-ons</h2>
              
              <div style={{
                background: 'rgba(211, 47, 47, 0.04)',
                border: '1px solid rgba(211, 47, 47, 0.15)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem 1.25rem',
                marginBottom: '1.5rem',
                fontSize: '0.85rem',
                color: 'var(--color-gray-dark)',
                lineHeight: 1.5
              }}>
                <strong>In-House vs. Partner Add-Ons:</strong> Fixed in-house add-ons (Mold/IAQ <strong>+$295</strong>, DeKalb Low-Flow <strong>+$75</strong>, and Repair Cost Estimates <strong>+$85</strong>) are included directly in your estimate below. Subcontracted and distance-dependent services (Termite/WDO, Pool &amp; Spa, Sewer Scope, and outer-area Radon) are confirmed by our office at <a href="tel:678-480-2110" style={{ color: 'var(--color-red)', fontWeight: 700 }}>(678) 480-2110</a>.
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <label className="checkbox-container" style={{
                  background: addons.repairEstimates ? 'rgba(212, 175, 55, 0.14)' : '#F8FAFC',
                  border: addons.repairEstimates ? '1.5px solid #D4AF37' : '1px solid #CBD5E1',
                  borderRadius: '8px',
                  padding: '12px',
                  minHeight: '48px',
                  cursor: 'pointer'
                }}>
                  <input 
                    type="checkbox" className="quote-checkbox-input" style={{ width: '22px', height: '22px', accentColor: 'var(--color-gold)', flexShrink: 0 }} 
                    checked={addons.repairEstimates} 
                    onChange={() => handleAddonToggle('repairEstimates')} 
                  />
                  <div>
                    <span style={{ fontWeight: 700, display: 'block', color: addons.repairEstimates ? '#854D0E' : 'var(--color-dark)' }}>
                      Contractor Repair Cost &amp; Pricing Estimate (+$85 Bundled | $125 Standalone)
                    </span>
                    <span style={{ fontSize: '0.825rem', color: 'var(--color-gray-dark)', display: 'block', marginTop: '2px', lineHeight: 1.45 }}>
                      <strong>Optional In-House Add-On:</strong> Local contractor labor and material cost ranges for reported defects, ready for your Georgia Repair Amendment. <em>(Standard inspections don&apos;t include repair pricing unless you add this service.)</em>
                    </span>
                  </div>
                </label>

                <label className="checkbox-container" style={{ minHeight: '48px', alignItems: 'center', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" className="quote-checkbox-input" style={{ width: '22px', height: '22px', accentColor: 'var(--color-gold)', flexShrink: 0 }} 
                    checked={addons.airQuality} 
                    onChange={() => handleAddonToggle('airQuality')} 
                  />
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>Indoor Air Quality / Mold Lab Testing (+$295 Bundled | $395 Standalone)</span>
                    <span style={{ fontSize: '0.825rem', color: 'var(--color-gray-dark)' }}>1 outdoor control + 2 indoor spore-trap air samples + certified lab report (+$75 per extra sample on site).</span>
                  </div>
                </label>

                <label className="checkbox-container" style={{ minHeight: '48px', alignItems: 'center', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" className="quote-checkbox-input" style={{ width: '22px', height: '22px', accentColor: 'var(--color-gold)', flexShrink: 0 }} 
                    checked={addons.lowFlow} 
                    onChange={() => handleAddonToggle('lowFlow')} 
                  />
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>DeKalb Low-Flow Compliance Certification (+$75 Bundled | $125 Standalone)</span>
                    <span style={{ fontSize: '0.825rem', color: 'var(--color-gray-dark)' }}>Mandatory signed Certificate of Compliance for pre-1993 unincorporated DeKalb County property transfers (verified per County Tax District).</span>
                  </div>
                </label>

                <label className="checkbox-container" style={{ minHeight: '48px', alignItems: 'center', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" className="quote-checkbox-input" style={{ width: '22px', height: '22px', accentColor: 'var(--color-gold)', flexShrink: 0 }} 
                    checked={addons.radon} 
                    onChange={() => handleAddonToggle('radon')} 
                  />
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>48-Hour Radon Gas Test (From $175 — Call to Confirm Distance)</span>
                    <span style={{ fontSize: '0.825rem', color: 'var(--color-gray-dark)' }}>Continuous 48-hour digital radon test following EPA guidelines. Performed in-house locally; contracted out on outer-ring distances.</span>
                  </div>
                </label>

                <label className="checkbox-container" style={{ minHeight: '48px', alignItems: 'center', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" className="quote-checkbox-input" style={{ width: '22px', height: '22px', accentColor: 'var(--color-gold)', flexShrink: 0 }} 
                    checked={addons.sewer} 
                    onChange={() => handleAddonToggle('sewer')} 
                  />
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>Sewer Scope Inspection (Call for Quote — depends on cleanout access / plumbing removal)</span>
                    <span style={{ fontSize: '0.825rem', color: 'var(--color-gray-dark)' }}>High-definition video camera inspection of the main sewer lateral. Contracted out; pulling a toilet or plumbing trap changes final cost.</span>
                  </div>
                </label>

                <label className="checkbox-container" style={{ minHeight: '48px', alignItems: 'center', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" className="quote-checkbox-input" style={{ width: '22px', height: '22px', accentColor: 'var(--color-gold)', flexShrink: 0 }} 
                    checked={addons.pool} 
                    onChange={() => handleAddonToggle('pool')} 
                  />
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>Pool &amp; Spa Inspection (Call for Quote — Partner-Performed)</span>
                    <span style={{ fontSize: '0.825rem', color: 'var(--color-gray-dark)' }}>Full pump, filter, heater, bonding safety check, and shell review by a specialist partner.</span>
                  </div>
                </label>

                <label className="checkbox-container" style={{ minHeight: '48px', alignItems: 'center', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" className="quote-checkbox-input" style={{ width: '22px', height: '22px', accentColor: 'var(--color-gold)', flexShrink: 0 }} 
                    checked={addons.termite} 
                    onChange={() => handleAddonToggle('termite')} 
                  />
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>
                      Termite / WDO Inspection (Call for Quote — Partner-Performed)
                    </span>
                    <span style={{ fontSize: '0.825rem', color: 'var(--color-gray-dark)' }}>Official Georgia Wood Infestation Inspection Report (GAR compliant) performed by licensed pest partner.</span>
                  </div>
                </label>

                <label className="checkbox-container" style={{ minHeight: '48px', alignItems: 'center', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" className="quote-checkbox-input" style={{ width: '22px', height: '22px', accentColor: 'var(--color-gold)', flexShrink: 0 }} 
                    checked={addons.detachedBuilding} 
                    onChange={() => handleAddonToggle('detachedBuilding')} 
                  />
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>Detached Building / Workshop Inspection (From $150 — Call to Confirm Scope)</span>
                    <span style={{ fontSize: '0.825rem', color: 'var(--color-gray-dark)' }}>Inspection of separate workshop, storage garage, or detached structure (custom quoted if over 600 sq ft or has HVAC/kitchen).</span>
                  </div>
                </label>

                <label className="checkbox-container" style={{ minHeight: '48px', alignItems: 'center', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" className="quote-checkbox-input" style={{ width: '22px', height: '22px', accentColor: 'var(--color-gold)', flexShrink: 0 }} 
                    checked={addons.buildfax} 
                    onChange={() => handleAddonToggle('buildfax')} 
                  />
                  <div>
                    <span style={{ fontWeight: 600, display: 'block' }}>BuildFax Permit &amp; Improvement Report (Call for Quote)</span>
                    <span style={{ fontSize: '0.825rem', color: 'var(--color-gray-dark)' }}>Detailed records of past building permits, additions, renovations, and aging systems.</span>
                  </div>
                </label>

              <h2 style={{ marginTop: '2.5rem', marginBottom: '1.25rem' }}>7. Licensed Georgia Realtor Partner Discount</h2>
              <div className="form-group">
                <label htmlFor="quote-realtor-discount" className="form-label">Eligible Licensed Georgia Realtor Partner Discount ($25 Max — Active GREC License Required)</label>
                <select 
                  id="quote-realtor-discount"
                  className="form-control"
                  value={discount}
                  onChange={(e) => {
                    setDiscount(e.target.value);
                    setRealtorValidationMsg('');
                    markUserInteraction();
                  }}
                >
                  <option value="none">Standard Pricing ($0 Discount)</option>
                  <option value="realtor">Verified Licensed Georgia Realtor / Agent Partner (-$25.00)</option>
                </select>
              </div>

              {discount === 'realtor' && (
                <div id="grec-verification-section" style={{
                  marginTop: '1rem',
                  background: 'rgba(212, 175, 55, 0.08)',
                  border: '1.5px solid #d4af37',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                      </svg>
                      <strong style={{ color: '#b45309', fontSize: '0.95rem' }}>
                        Georgia Real Estate Commission (GREC) Licensure Verification
                      </strong>
                    </div>
                    <a 
                      href="https://services.grec.state.ga.us/" 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      style={{ fontSize: '0.75rem', color: 'var(--color-red)', textDecoration: 'underline', fontWeight: 600 }}
                    >
                      GREC Public Registry Lookup &rarr;
                    </a>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--color-gray-dark)', margin: '0 0 0.85rem 0', lineHeight: 1.45 }}>
                    Our -$25 courtesy discount is strictly for Verified Licensed Georgia Realtors. We check every GREC license number in the public registry before dispatch.
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div>
                      <label htmlFor="realtor-grec-license" style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px', color: 'var(--color-dark)' }}>
                        GREC License # (Required)
                      </label>
                      <input 
                        id="realtor-grec-license"
                        type="text" 
                        placeholder="e.g. 412093 (5-7 digits)" 
                        value={realtorLicense} 
                        onChange={e => {
                          setRealtorLicense(e.target.value);
                          if (e.target.value.trim().length >= 5) setRealtorValidationMsg('');
                        }} 
                        className="form-control"
                        style={{ padding: '0.55rem', fontSize: '0.85rem', borderColor: realtorValidationMsg ? 'var(--color-red)' : undefined }}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="realtor-brokerage-firm" style={{ fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '4px', color: 'var(--color-dark)' }}>
                        Active Brokerage / Firm (Required)
                      </label>
                      <input 
                        id="realtor-brokerage-firm"
                        type="text" 
                        placeholder="e.g. Keller Williams Atlanta / Compass" 
                        value={realtorBrokerage} 
                        onChange={e => setRealtorBrokerage(e.target.value)} 
                        className="form-control"
                        style={{ padding: '0.55rem', fontSize: '0.85rem' }}
                        required
                      />
                    </div>
                  </div>
                  {realtorValidationMsg && (
                    <p style={{ color: 'var(--color-red)', fontSize: '0.75rem', margin: '0.5rem 0 0 0', fontWeight: 600 }}>
                      Notice: {realtorValidationMsg}
                    </p>
                  )}
                  {realtorLicense.trim().length >= 5 && realtorBrokerage.trim().length >= 2 && (
                    <div style={{ marginTop: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#16a34a', fontSize: '0.75rem', fontWeight: 600 }}>
                      <span style={{ fontWeight: 700 }}>✓</span> Validated format &bull; GREC #{realtorLicense.trim()} queued for office registry verification.
                    </div>
                  )}
                </div>
              )}
              </div>
            </>
          </div>

          <div style={{ position: 'sticky', top: '120px' }}>
            <div className="card card-premium" style={{ background: 'var(--color-dark)', color: 'var(--color-white)', boxShadow: 'var(--shadow-xl)' }}>
              <h3 style={{ color: 'var(--color-white)', marginBottom: '1rem', borderBottom: '1px solid var(--color-gray-dark)', paddingBottom: '1rem' }}>
                {isEstateEstimate ? 'Estimated Starting Total' : 'Guaranteed Price Summary'}
              </h3>
              
              <div style={{ fontSize: isCustom && !isEstateEstimate ? '1.8rem' : isEstateEstimate ? '2.6rem' : '4rem', fontWeight: 800, color: '#F87171', marginBottom: '0.5rem', lineHeight: 1.05 }}>
                {isEstateEstimate ? `Est. from $${estimatedStarting.toLocaleString('en-US')}` : isCustom ? total : `$${total}`}
              </div>

              {isEstateEstimate && (
                <div style={{
                  background: 'rgba(212, 175, 55, 0.14)',
                  border: '1px solid rgba(212, 175, 55, 0.45)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.7rem 0.85rem',
                  marginBottom: '1rem',
                  fontSize: '0.8rem',
                  color: '#fde68a',
                  lineHeight: 1.4
                }}>
                  <strong>Custom Scope Required:</strong> {quoteDetails.customReason} Submit below or call (678) 480-2110 to lock in your final quote (no automated deposit charged yet).
                </div>
              )}

              {!isCustom && typeof total === 'number' && (
                <div style={{
                  display: 'flex',
                  gap: '0.75rem',
                  background: 'rgba(255, 255, 255, 0.06)',
                  padding: '0.65rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  marginBottom: '1rem',
                  fontSize: '0.8rem'
                }}>
                  <div style={{ flex: 1, borderRight: '1px solid rgba(255, 255, 255, 0.1)', paddingRight: '0.5rem' }}>
                    <span style={{ color: 'var(--color-gray-mid)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 600 }}>50% Deposit to Solidify:</span>
                    <strong style={{ color: '#34d399', fontSize: '1.1rem' }}>${quoteDetails.deposit}</strong>
                    <span style={{ display: 'block', fontSize: '0.68rem', color: '#94a3b8', marginTop: '2px' }}>Due with signed agreement after office confirmation</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <span style={{ color: 'var(--color-gray-mid)', display: 'block', fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 600 }}>Final 50% (Upon Completion):</span>
                    <strong style={{ color: '#f8fafc', fontSize: '1.1rem' }}>${quoteDetails.balanceDue}</strong>
                    <span style={{ display: 'block', fontSize: '0.68rem', color: 'var(--color-gray-mid)', marginTop: '2px' }}>Due prior to report release</span>
                  </div>
                </div>
              )}

              {!isCustom && hasVariableAddons && (
                <p style={{ color: '#fde047', fontSize: '0.78rem', margin: '-0.35rem 0 1rem', lineHeight: 1.4 }}>
                  Note: Subcontracted or distance-dependent add-ons selected below are quoted separately and not included in the ${total} total above.
                </p>
              )}
              
              <p style={{ color: '#CBD5E1', marginBottom: '2rem', fontSize: '0.825rem', lineHeight: 1.4 }}>
                Calculated on real Atlanta area inspection schedules. Subject to verification of tax assessor records and property complexity upon booking.
              </p>

              <div style={{ borderBottom: '1px solid var(--color-gray-dark)', paddingBottom: '1.25rem', marginBottom: '1.25rem' }}>
                <h4 style={{ color: 'var(--color-white)', fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                  Two-Inspector Team Package Includes:
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', borderBottom: '1px dashed rgba(255,255,255,0.1)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--color-white)', fontWeight: 600 }}>Two-Inspector Lead Team</span>
                      <span style={{ fontWeight: 600, color: 'var(--color-white)' }}>Standard</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-mid)' }}>
                      <strong>Two Inspectors = 2x Thorough:</strong> Dedicated parallel structural and mechanical focus with zero solo-inspector fatigue.
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-gray-mid)' }}>High-Resolution Infrared Thermal Imaging</span>
                    <span style={{ fontWeight: 600, color: '#34d399' }}>
                      <span style={{ textDecoration: 'line-through', color: '#94A3B8', marginRight: '0.5rem', fontSize: '0.8rem' }}>$99</span> FREE
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-gray-mid)' }}>High-Resolution Aerial Roof Scan</span>
                    <span style={{ fontWeight: 600, color: '#34d399' }}>
                      <span style={{ textDecoration: 'line-through', color: '#94A3B8', marginRight: '0.5rem', fontSize: '0.8rem' }}>$125</span> FREE
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-gray-mid)' }}>$10,000 Elite Master Warranty Suite</span>
                    <span style={{ fontWeight: 600, color: '#34d399' }}>
                      <span style={{ textDecoration: 'line-through', color: '#94A3B8', marginRight: '0.5rem', fontSize: '0.8rem' }}>$350</span> FREE
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--color-gray-mid)' }}>Utilities Plus Concierge Setup</span>
                    <span style={{ fontWeight: 600, color: '#34d399' }}>
                      <span style={{ textDecoration: 'line-through', color: '#94A3B8', marginRight: '0.5rem', fontSize: '0.8rem' }}>$150</span> FREE
                    </span>
                  </div>
                </div>
                <div style={{ 
                  marginTop: '1rem', 
                  fontSize: '0.85rem', 
                  color: 'var(--color-white)', 
                  textAlign: 'center', 
                  background: 'rgba(211, 47, 47, 0.15)', 
                  padding: '0.75rem', 
                  borderRadius: 'var(--radius-sm)', 
                  border: '1px solid rgba(211, 47, 47, 0.3)',
                  fontWeight: 600
                }}>
                  $724 in thermal, aerial, warranty, and utility setup value included at $0 extra cost.
                </div>

                {(propertyType === 'single-family' && serviceType !== 'str' && (foundation === 'crawlspace' || foundation === 'basement')) || (serviceType !== 'str' && ageTier === 'over-50') ? (
                  <div style={{ marginTop: '1rem', borderTop: '1px dashed rgba(255,255,255,0.2)', paddingTop: '0.75rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-gold)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '0.45rem' }}>
                      Property Complexity:
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      {propertyType === 'single-family' && serviceType !== 'str' && foundation === 'crawlspace' && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', color: '#FFFFFF' }}>
                          <span>Unfinished Crawlspace Inspection</span>
                          <span>+$75</span>
                        </div>
                      )}
                      {propertyType === 'single-family' && serviceType !== 'str' && foundation === 'basement' && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', color: '#FFFFFF' }}>
                          <span>Unfinished / Partial Basement</span>
                          <span>+$75</span>
                        </div>
                      )}
                      {serviceType !== 'str' && ageTier === 'over-50' && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', color: '#FFFFFF' }}>
                          <span>Vintage Home (50+ Years Old)</span>
                          <span>+$75</span>
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}

                {fixedAddonsSelected.length > 0 && (
                  <div style={{ marginTop: '1.25rem', borderTop: '1px dashed rgba(255,255,255,0.2)', paddingTop: '0.85rem' }}>
                    <div style={{ fontSize: '0.75rem', color: '#34d399', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                      Included In-House Add-Ons (Added to Total):
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      {basePrice !== null && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', color: '#cbd5e1' }}>
                          <span>Base Inspection ({Number(sqft).toLocaleString()} sq ft)</span>
                          <span>${basePrice.toLocaleString('en-US')}</span>
                        </div>
                      )}
                      {fixedAddonsSelected.map((item) => (
                        <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', color: item.key === 'repairEstimates' ? '#fde047' : '#FFFFFF', fontWeight: 600 }}>
                          <span>{ADDON_PRICING[item.key]?.shortName || item.name}</span>
                          <span>+${item.amount}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {variableAddonsSelected.length > 0 && (
                  <div style={{ marginTop: '1.25rem', borderTop: '1px dashed rgba(255,255,255,0.2)', paddingTop: '0.85rem' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-gold)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                      Partner / Variable Add-Ons (Confirmed by Office):
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      {variableAddonsSelected.map((item) => (
                        <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', fontSize: '0.8rem', color: '#FFFFFF' }}>
                          <span>{ADDON_PRICING[item.key]?.shortName || item.name}</span>
                          <span style={{ color: '#fde68a', textAlign: 'right' }}>{item.price}</span>
                        </div>
                      ))}
                    </div>
                    <p style={{ fontSize: '0.73rem', color: '#cbd5e1', margin: '0.6rem 0 0 0', lineHeight: 1.4 }}>
                      Our office will call you at <strong style={{ color: '#34d399' }}>(678) 480-2110</strong> to confirm pricing and scheduling for your selected partner or distance-dependent services.
                    </p>
                  </div>
                )}
              </div>
              
              <div style={{ background: 'rgba(211, 47, 47, 0.1)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', border: '1px solid rgba(211, 47, 47, 0.2)' }}>
                <p style={{ color: 'var(--color-white)', fontSize: '0.9rem', fontWeight: 500, lineHeight: 1.4, textAlign: 'center' }}>
                  {serviceType === 'str' 
                    ? 'Check your short-term rental safety setup before county inspections hit. Request your appointment online.' 
                    : "Your inspection includes our $10,000 Elite Master Warranty ($0 deductible) plus the $25,000 InterNACHI Honor Guarantee."}
                </p>
              </div>

              <div style={{ 
                background: 'rgba(16, 185, 129, 0.08)', 
                padding: '1.25rem', 
                borderRadius: 'var(--radius-md)', 
                marginBottom: '1.5rem', 
                border: '1px solid rgba(16, 185, 129, 0.2)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem'
              }}>
                <span style={{ 
                  color: '#34d399', 
                  fontSize: '0.85rem', 
                  fontWeight: '700', 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.05em',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  lineHeight: 1
                }}>
                  Smart Investment & Savings
                </span>
                
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  background: 'rgba(16, 185, 129, 0.05)',
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px dashed rgba(16, 185, 129, 0.2)',
                  margin: '0.25rem 0'
                }}>
                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-gray-mid)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>
                      {serviceType === 'str' ? 'County Safety Compliance' : 'Est. Repair Credit Potential'}
                    </span>
                    <strong style={{ fontSize: '1.4rem', color: '#34d399', letterSpacing: '-0.02em' }}>
                      {serviceType === 'str' ? 'Call for Quote' : `$${leverage.min.toLocaleString()} - $${leverage.max.toLocaleString()}+`}
                    </strong>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-gray-mid)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>
                      {serviceType === 'str' ? 'Compliance Assist' : 'Est. Savings ROI'}
                    </span>
                    <strong style={{ fontSize: '1.15rem', color: '#34d399' }}>
                      {serviceType === 'str' ? 'Avoid Shutdowns' : (typeof total === 'number' && total > 0 ? `${Math.round(((leverage.min - total) / total) * 100)}%` : '700%+')}
                    </strong>
                  </div>
                </div>

                <p style={{ color: 'var(--color-gray-mid)', fontSize: '0.825rem', fontWeight: 400, lineHeight: 1.5, margin: 0 }}>
                  {serviceType === 'str' ? (
                    <span>
                      We check smoke alarms, carbon monoxide detectors, fire extinguishers, and exit routes so you know where you stand with local rules.
                    </span>
                  ) : (
                    <span>
                      Finding hidden issues before Georgia&apos;s due-diligence window closes can save you thousands. Clear photo documentation backs up your request for <strong>seller repairs</strong> or <strong>closing credits</strong> before you sign.
                    </span>
                  )}
                </p>
              </div>

              {/* Primary Direct Action: Book / Request Inspection Online */}
              <div id="quote-request-form" style={{ marginTop: '1.25rem' }}>
                <div style={{ 
                  background: 'rgba(255, 255, 255, 0.05)', 
                  padding: '1.25rem', 
                  borderRadius: 'var(--radius-md)', 
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  marginBottom: '1rem'
                }}>
                  {leadStatus !== 'success' && (
                    <div style={{
                      background: 'rgba(15, 23, 42, 0.78)',
                      border: '1.5px solid rgba(52, 211, 153, 0.48)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.85rem 0.95rem',
                      marginBottom: '0.95rem',
                      textAlign: 'left'
                    }}>
                      <div style={{ fontSize: '0.72rem', color: '#6ee7b7', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.55rem' }}>
                        Fastest Due-Diligence Lock-In &bull; Direct Concierge
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.55rem' }}>
                        <a
                          href="tel:+16784802110"
                          data-tracked-tel="true"
                          data-call-source="quote_concierge"
                          onClick={() => {
                            if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
                              window.gtag('event', 'phone_call_click', { event_category: 'quote_concierge', value: typeof total === 'number' ? total : 345, ...toGa4AttributionParams(campaign) });
                            }
                          }}
                          style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem',
                            minHeight: '44px', padding: '0.55rem 0.85rem', borderRadius: '6px',
                            background: '#10b981', color: '#052e16', border: '1.5px solid #34d399',
                            fontSize: '0.86rem', fontWeight: 800, textDecoration: 'none'
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                          <span>Call (678) 480-2110</span>
                        </a>
                        <a
                          href={`sms:+16784802110?body=${encodeURIComponent(`Hi Christopher, I calculated a Foresight inspection estimate (${isCustom ? total : '$' + total}) on fhinspectionsatl.com/quote and would like to check availability.`)}`}
                          onClick={() => {
                            if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
                              window.gtag('event', 'sms_quote_click', { event_category: 'quote_concierge', value: typeof total === 'number' ? total : 345, ...toGa4AttributionParams(campaign) });
                            }
                          }}
                          style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem',
                            minHeight: '44px', padding: '0.55rem 0.85rem', borderRadius: '6px',
                            background: 'rgba(255, 255, 255, 0.08)', color: '#f8fafc', border: '1.5px solid rgba(248, 250, 252, 0.42)',
                            fontSize: '0.86rem', fontWeight: 700, textDecoration: 'none'
                          }}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                          <span>Text This Quote</span>
                        </a>
                      </div>
                    </div>
                  )}
                  {leadStatus === 'success' ? (
                    <div style={{ 
                      background: 'rgba(16, 185, 129, 0.15)', 
                      border: '2px solid #10b981', 
                      borderRadius: 'var(--radius-sm)', 
                      padding: '1.5rem 1rem', 
                      textAlign: 'center', 
                      color: 'var(--color-white)' 
                    }}>
                      <div style={{ width: '48px', height: '48px', margin: '0 auto 0.75rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.2)', border: '1px solid #10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', fontSize: '1.5rem', fontWeight: 800 }}>✓</div>
                      <h4 style={{ color: '#34d399', fontSize: '1.2rem', marginBottom: '0.5rem', fontWeight: 800 }}>
                        Tentative Request Received
                      </h4>
                      <p style={{ fontSize: '0.9rem', color: '#f1f5f9', lineHeight: 1.4, marginBottom: '1rem' }}>
                        Thanks, <strong>{leadName || 'Valued Client'}</strong>. We&apos;ve logged your request for <strong>{leadAddress || 'your property'}</strong>.
                      </p>
                      <div style={{ 
                        background: 'rgba(0,0,0,0.4)', 
                        padding: '0.85rem', 
                        borderRadius: '4px', 
                        fontSize: '0.8rem', 
                        lineHeight: 1.45, 
                        textAlign: 'left',
                        color: '#cbd5e1',
                        marginBottom: '1rem'
                      }}>
                        <p style={{ color: '#fef08a', fontWeight: 700, margin: '0 0 0.35rem 0' }}>
                          Next Steps (Pending Office Confirmation):
                        </p>
                        <ul style={{ margin: 0, paddingLeft: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          <li><strong>Office Confirmation &amp; Agreements:</strong> We&apos;ll check county tax records and reach out within 20 minutes with your confirmation and inspection agreement.</li>
                          <li><strong>50% Deposit to Lock Your Slot:</strong> You&apos;ll pay the 50% deposit and sign after we confirm your time. The remaining 50% is due at completion before report release.</li>
                          <li><strong>Add-On Coordination:</strong> Auxiliary services (Pool, Termite, Radon, Sewer) are scheduled alongside your primary inspection window.</li>
                          <li><strong>Sunday Inspections:</strong> By Appointment Only.</li>
                        </ul>
                      </div>
                      {(!addons.repairEstimates || !addons.sewer || !addons.lowFlow) && (
                        <div style={{
                          background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(30, 41, 59, 0.92))',
                          border: '1px solid var(--color-gold)',
                          borderRadius: '8px',
                          padding: '1rem',
                          marginBottom: '1rem',
                          textAlign: 'left'
                        }}>
                          <div style={{ fontSize: '0.75rem', color: 'var(--color-gold)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.35rem' }}>
                            → Optional 1-Click Due-Diligence Add-Ons (Attach to Your Request):
                          </div>
                          <p style={{ fontSize: '0.78rem', color: '#cbd5e1', margin: '0 0 0.75rem 0', lineHeight: 1.4 }}>
                            Want extra documentation before our office sends your agreement? Click once to attach any of these add-ons to your request:
                          </p>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {!addons.repairEstimates && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                <div>
                                  <strong style={{ fontSize: '0.82rem', color: '#fde047', display: 'block' }}>Itemized Contractor Repair Cost Estimate</strong>
                                  <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Regional trade pricing + sample Georgia repair amendment wording for seller credit demands.</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handlePostSubmitUpsell('repairEstimates', 'Contractor Repair Cost & Pricing Estimates (+$85)')}
                                  style={{ background: 'var(--color-gold)', color: '#0f172a', border: 'none', borderRadius: '4px', padding: '0.45rem 0.75rem', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer', flexShrink: 0 }}
                                >
                                  + Add ($85)
                                </button>
                              </div>
                            )}
                            {!addons.sewer && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                <div>
                                  <strong style={{ fontSize: '0.82rem', color: '#ffffff', display: 'block' }}>Fiber-Optic Sewer Scope Camera Inspection</strong>
                                  <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Contracted out; cost depends on cleanout access or plumbing removal.</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handlePostSubmitUpsell('sewer', 'Sewer Scope Camera Inspection (Call for Quote — depends on cleanout access / plumbing removal)')}
                                  style={{ background: 'rgba(255,255,255,0.15)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '4px', padding: '0.45rem 0.75rem', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}
                                >
                                  + Request Quote
                                </button>
                              </div>
                            )}
                            {!addons.lowFlow && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.05)', padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)' }}>
                                <div>
                                  <strong style={{ fontSize: '0.82rem', color: '#ffffff', display: 'block' }}>DeKalb County Low-Flow Plumbing Certificate</strong>
                                  <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>Required for water service activation in unincorporated DeKalb County (we verify parcel applicability).</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handlePostSubmitUpsell('lowFlow', 'DeKalb Low-Flow Compliance Certificate (+$75)')}
                                  style={{ background: 'rgba(255,255,255,0.15)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '4px', padding: '0.45rem 0.75rem', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}
                                >
                                  + Add ($75)
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      {Object.keys(upsellAdded).length > 0 && (
                        <div style={{ background: 'rgba(16, 185, 129, 0.25)', border: '1px solid #34d399', borderRadius: '6px', padding: '0.5rem 0.75rem', fontSize: '0.78rem', color: '#ecfdf5', marginBottom: '0.85rem', fontWeight: 700 }}>
                          ✓ Add-on request attached. Our office will confirm pricing when we call you.
                        </div>
                      )}
                      <p style={{ fontSize: '0.8rem', color: 'var(--color-gray-mid)', margin: 0 }}>
                        Need a fast booking during a short 5-day due-diligence window? Call or text Christopher directly at <a href="tel:678-480-2110" style={{ color: '#34d399', fontWeight: 700 }}>678-480-2110</a>.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleHoldSlot} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', textAlign: 'left' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ color: 'var(--color-white)', fontSize: '1.05rem', margin: 0, fontWeight: 700 }}>
                          Submit Online Inspection Request
                        </h4>
                        <span style={{ fontSize: '0.75rem', color: '#34d399', fontWeight: 600 }}>Lock In Price</span>
                      </div>
                      <p style={{ fontSize: '0.78rem', color: 'var(--color-gray-mid)', margin: 0, lineHeight: 1.35 }}>
                        Enter your details below to request your preferred window. To solidify all appointments on our calendar, the 50% deposit along with the signed inspection agreements are completed after our office sends your appointment confirmation. The remaining balance is due upon inspection completion before your report is released.
                      </p>

                      {/* Invisible Honeypot to trap automated bot crawlers */}
                      <div style={{ display: 'none', position: 'absolute', left: '-9999px', opacity: 0, height: 0, width: 0, overflow: 'hidden' }} aria-hidden="true">
                        <input type="text" name="_hp" tabIndex="-1" autoComplete="off" value={leadHp} onChange={e => setLeadHp(e.target.value)} />
                      </div>

                      <div>
                        <label htmlFor="lead-full-name" style={{ fontSize: '0.75rem', color: 'var(--color-gray-mid)', display: 'block', marginBottom: '2px' }}>Your Full Name (Required)</label>
                        <input 
                          id="lead-full-name"
                          type="text" 
                          placeholder="e.g. Alex Morgan" 
                          required 
                          value={leadName} 
                          onChange={e => setLeadName(e.target.value)} 
                          style={{ padding: '0.6rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.2)', width: '100%', background: 'rgba(0,0,0,0.3)', color: '#ffffff' }} 
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                        <div>
                          <label htmlFor="lead-phone" style={{ fontSize: '0.75rem', color: 'var(--color-gray-mid)', display: 'block', marginBottom: '2px' }}>Phone Number (Required)</label>
                          <input 
                            id="lead-phone"
                            type="tel" 
                            placeholder="(678) 000-0000" 
                            required 
                            value={leadPhone} 
                            onChange={e => setLeadPhone(e.target.value)} 
                            style={{ padding: '0.6rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.2)', width: '100%', background: 'rgba(0,0,0,0.3)', color: '#ffffff' }} 
                          />
                        </div>
                        <div>
                          <label htmlFor="lead-email" style={{ fontSize: '0.75rem', color: 'var(--color-gray-mid)', display: 'block', marginBottom: '2px' }}>Email Address (Required)</label>
                          <input 
                            id="lead-email"
                            type="email" 
                            placeholder="alex@example.com" 
                            required 
                            value={leadEmail} 
                            onChange={e => setLeadEmail(e.target.value)} 
                            style={{ padding: '0.6rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.2)', width: '100%', background: 'rgba(0,0,0,0.3)', color: '#ffffff' }} 
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="lead-property-address" style={{ fontSize: '0.75rem', color: 'var(--color-gray-mid)', display: 'block', marginBottom: '2px' }}>Property Address / City (Required)</label>
                        <input 
                          id="lead-property-address"
                          type="text" 
                          placeholder="e.g. 123 Peachtree St, Atlanta, GA" 
                          required 
                          value={leadAddress} 
                          onChange={e => setLeadAddress(e.target.value)} 
                          style={{ padding: '0.6rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.2)', width: '100%', background: 'rgba(0,0,0,0.3)', color: '#ffffff' }} 
                        />
                      </div>

                      <div>
                        <label htmlFor="lead-referring-agent" style={{ fontSize: '0.75rem', color: 'var(--color-gray-mid)', display: 'block', marginBottom: '2px' }}>Referring Real Estate Agent &amp; Brokerage (Optional)</label>
                        <input 
                          id="lead-referring-agent"
                          type="text" 
                          placeholder="e.g. Austin Landers - Dorsey Alston (GREC #412093)" 
                          value={leadRealtor} 
                          onChange={e => setLeadRealtor(e.target.value)} 
                          style={{ padding: '0.6rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.2)', width: '100%', background: 'rgba(0,0,0,0.3)', color: '#ffffff' }} 
                        />
                        <span style={{ fontSize: '0.68rem', color: '#94a3b8', display: 'block', marginTop: '3px' }}>
                          Agents: Add your GREC License # for SUPRA lockbox access and verified partner benefits.
                        </span>
                      </div>

                      <div>
                        <label htmlFor="lead-preferred-date" style={{ fontSize: '0.75rem', color: 'var(--color-gray-mid)', display: 'block', marginBottom: '2px' }}>Preferred Inspection Date &amp; Window</label>
                        <input 
                          id="lead-preferred-date"
                          type="text" 
                          placeholder="e.g. Tomorrow morning (9-10 AM) or Thursday afternoon" 
                          value={leadPreferredDate} 
                          onChange={e => setLeadPreferredDate(e.target.value)} 
                          style={{ padding: '0.6rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.2)', width: '100%', background: 'rgba(0,0,0,0.3)', color: '#ffffff' }} 
                        />
                      </div>

                      <div>
                        <label htmlFor="lead-notes" style={{ fontSize: '0.75rem', color: 'var(--color-gray-mid)', display: 'block', marginBottom: '2px' }}>Special Instructions / Lockbox / Questions (Optional)</label>
                        <textarea 
                          id="lead-notes"
                          rows="2"
                          placeholder="Any gate codes, SUPRA key access details, or questions... (Zillow / Redfin / MLS links welcome)" 
                          value={leadNotes} 
                          onChange={e => setLeadNotes(e.target.value)} 
                          style={{ padding: '0.6rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.2)', width: '100%', background: 'rgba(0,0,0,0.3)', color: '#ffffff', resize: 'vertical' }} 
                        />
                      </div>

                      <div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-gray-mid)', display: 'block', marginBottom: '4px' }}>How did you find us? (Optional)</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                          {['Google Search', 'Realtor Referral', 'AI Assistant (ChatGPT / Grok / Claude / Gemini)', 'Friend / Social'].map((opt) => {
                            const active = howFound === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setHowFound(active ? '' : opt)}
                                aria-pressed={active}
                                style={{
                                  padding: '0.5rem 0.75rem',
                                  minHeight: '44px',
                                  borderRadius: '999px',
                                  border: active ? '1px solid var(--color-gold)' : '1px solid rgba(255,255,255,0.2)',
                                  background: active ? 'rgba(212, 175, 55, 0.22)' : 'rgba(0,0,0,0.28)',
                                  color: active ? '#fde68a' : '#cbd5e1',
                                  fontSize: '0.72rem',
                                  fontWeight: active ? 700 : 500,
                                  cursor: 'pointer'
                                }}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div style={{ background: 'rgba(211,47,47,0.12)', padding: '0.6rem 0.8rem', borderRadius: '4px', border: '1px solid rgba(211,47,47,0.25)', fontSize: '0.75rem', color: '#fca5a5', lineHeight: 1.35 }}>
                        <strong>Tentative Slot Request:</strong> Our office reviews property records and contacts you within 20 minutes with your official appointment confirmation. Sunday is by appointment only.
                      </div>

                      <button 
                        type="submit" 
                        disabled={leadStatus === 'submitting'} 
                        className="btn btn-primary" 
                        style={{ padding: '0.85rem', fontSize: '1.05rem', fontWeight: 700, width: '100%', background: 'var(--color-red)' }}
                      >
                        {leadStatus === 'submitting' ? 'Submitting Request...' : (isCustom ? 'Submit Custom Quote Request' : `Submit Inspection Request ($${total})`)}
                      </button>

                      {leadStatus === 'error' && (
                        <p style={{ color: '#fca5a5', fontSize: '0.825rem', margin: 0, textAlign: 'center' }}>
                          An error occurred while submitting. Please call us directly at 678-480-2110.
                        </p>
                      )}
                    </form>
                  )}
                </div>

                {/* Layer 5 Guestbook: Non-Ready Buyer Estimate Save & Checklist Capture */}
                {!isCustom && leadStatus !== 'success' && (
                  <div style={{
                    background: 'rgba(212, 175, 55, 0.08)',
                    border: '1px dashed rgba(212, 175, 55, 0.45)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1rem',
                    marginBottom: '1rem',
                    textAlign: 'left'
                  }}>
                    {voucherStatus === 'sent' ? (
                      <div>
                        <strong style={{ color: '#34d399', fontSize: '0.88rem', display: 'block', marginBottom: '0.25rem' }}>
                          ✓ Estimate Saved (${total}) &amp; 25-Point Buyer Checklist Ready
                        </strong>
                        <p style={{ fontSize: '0.78rem', color: '#e2e8f0', margin: '0 0 0.5rem 0', lineHeight: 1.4 }}>
                          We&apos;ve saved your property estimate, and your printable 25-Point Atlanta Buyer Checklist is ready:
                        </p>
                        <a
                          href="/dossiers/atlanta-buyer-inspection-checklist.html"
                          target="_blank"
                          rel="nofollow noopener noreferrer"
                          style={{ color: 'var(--color-gold)', fontSize: '0.8rem', fontWeight: 800, textDecoration: 'underline' }}
                        >
                          → Open &amp; Print 25-Point Buyer Inspection Checklist
                        </a>
                      </div>
                    ) : (
                      <form onSubmit={handleSaveVoucher}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                          <strong style={{ color: 'var(--color-gold)', fontSize: '0.85rem' }}>
                            • Still House Hunting? Save This Estimate + Free 25-Point Buyer Checklist
                          </strong>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-gray-mid)', margin: '0 0 0.6rem 0', lineHeight: 1.35 }}>
                          Don&apos;t have a final address or binding date yet? Enter your email to save this <strong>${total}</strong> quote and get our printable 25-Point Metro Atlanta Buyer Checklist.
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem', marginBottom: '0.5rem' }}>
                          <input
                            type="text"
                            required
                            placeholder="Your First Name"
                            aria-label="Your First Name"
                            value={voucherName}
                            onChange={(e) => setVoucherName(e.target.value)}
                            style={{ padding: '0.5rem 0.65rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.35)', color: '#ffffff', fontSize: '0.8rem', width: '100%' }}
                          />
                          <input
                            type="email"
                            required
                            placeholder="Your Email Address"
                            aria-label="Your Email Address"
                            value={voucherEmail}
                            onChange={(e) => setVoucherEmail(e.target.value)}
                            style={{ padding: '0.5rem 0.65rem', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.35)', color: '#ffffff', fontSize: '0.8rem', width: '100%' }}
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={voucherStatus === 'sending'}
                          style={{
                            width: '100%',
                            padding: '0.55rem',
                            borderRadius: '4px',
                            border: '1px solid var(--color-gold)',
                            background: 'rgba(212, 175, 55, 0.2)',
                            color: 'var(--color-gold)',
                            fontWeight: 800,
                            fontSize: '0.8rem',
                            cursor: voucherStatus === 'sending' ? 'not-allowed' : 'pointer'
                          }}
                        >
                          {voucherStatus === 'sending' ? 'Saving Estimate...' : `Save $${total} Quote & Get Free 25-Point Checklist`}
                        </button>
                      </form>
                    )}
                  </div>
                )}

                <div style={{ textAlign: 'center', margin: '0.75rem 0' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-gray-mid)' }}>• OR SCHEDULE ONLINE 24/7 •</span>
                </div>

                <a 
                  href="https://schedulenow.homegauge.com/11ec7d41-999d-45c5-9ccd-df7d23ece8b6/schedule" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="btn btn-outline" 
                  style={{ width: '100%', fontSize: '0.95rem', padding: '0.75rem', textAlign: 'center', display: 'block', borderColor: 'rgba(255,255,255,0.3)', color: 'var(--color-white)' }}
                >
                  Open 24/7 Automated Online Scheduler
                </a>
              </div>
              
              <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--color-gray-mid)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                  Need specialized consulting or WDO explanations?
                </p>
                <a href="/contact" style={{ color: 'var(--color-red-light)', fontWeight: 600, fontSize: '0.95rem' }}>
                  Contact Our Inspection Team &rarr;
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Why Inspection Pays for Itself & Value Guarantee */}
        <div style={{
          background: '#FFFFFF',
          border: '1px solid rgba(226, 232, 240, 0.9)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.75rem 2rem',
          maxWidth: '1000px',
          margin: '3.5rem auto 0',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem', flexWrap: 'wrap' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(212, 175, 55, 0.12)', border: '1px solid rgba(212, 175, 55, 0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#854d0e', fontWeight: 800, fontSize: '0.85rem', flexShrink: 0 }}>ROI</div>
            <div style={{ flex: 1, minWidth: '280px' }}>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--color-dark)', marginBottom: '0.5rem', fontWeight: 700 }}>
                Why a Foresight Inspection Pays for Itself
              </h3>
              <p style={{ color: 'var(--color-gray-dark)', fontSize: '0.95rem', lineHeight: 1.6, margin: 0 }}>
                A thorough physical inspection often pays for itself many times over. We document hidden roof, electrical, and moisture problems clearly so you can ask the seller for repairs or closing credits before due diligence ends.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Mobile Sticky Bottom Price Bar */}
    <div className="mobile-only-sticky-bar" style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 990,
      background: 'var(--color-black)',
      borderTop: '2px solid var(--color-red)',
      padding: '0.75rem 1rem calc(0.75rem + env(safe-area-inset-bottom, 0px)) 1rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 -4px 20px rgba(0,0,0,0.5)'
    }}>
      <div>
        <span style={{ fontSize: '0.7rem', color: 'var(--color-gray-mid)', display: 'block', textTransform: 'uppercase', fontWeight: 600 }}>Est. Inspection Total</span>
                        <strong style={{ fontSize: '1.35rem', color: 'var(--color-red)', fontWeight: 800 }}>
                          {isEstateEstimate ? `Est. $${estimatedStarting.toLocaleString('en-US')}+` : isCustom ? 'Call for Quote' : `$${total}`}
                        </strong>
      </div>
      <a 
        href="#quote-request-form" 
        className="btn btn-primary" 
        style={{ padding: '0.6rem 1.25rem', fontSize: '0.9rem', fontWeight: 700, minHeight: '44px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
      >
        Book / Request Online
      </a>
    </div>

    <style dangerouslySetInnerHTML={{ __html: `
      @media (max-width: 768px) {
        .quote-calculator-section {
          padding-top: 0.5rem !important;
          padding-bottom: 5.5rem !important;
        }
        .quote-hero-header {
          margin-bottom: 1.25rem !important;
        }
        .quote-hero-header h1 {
          font-size: 1.65rem !important;
        }
      }
    ` }} />

    {showValueComparison && (<details className="quote-details-accordion"><summary>Compare Foresight vs. Solo Inspectors ($35,000 Protection Breakdown)</summary><ValueComparison /></details>)}
    </>
  );
}
