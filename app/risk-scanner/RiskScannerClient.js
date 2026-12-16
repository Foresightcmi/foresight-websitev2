'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { parseMetroAtlantaListingInput } from '../../lib/listingUrlParser';

const COUNTIES_DATA = {
  fulton: { name: 'Fulton County (Atlanta, Alpharetta, Sandy Springs, Roswell, Johns Creek)', radonZone: 1, radonRisk: 'Zone 1 (High > 4.0 pCi/L)', soil: 'Granite bedrock + expansive red clay' },
  dekalb: { name: 'DeKalb County (Decatur, Brookhaven, Dunwoody, Stonecrest, Chamblee)', radonZone: 1, radonRisk: 'Zone 1 (High > 4.0 pCi/L)', soil: 'Piedmont granite shelf + aging sewer lateral grid' },
  gwinnett: { name: 'Gwinnett County (Lawrenceville, Duluth, Suwanee, Buford, Norcross)', radonZone: 1, radonRisk: 'Zone 1 (High > 4.0 pCi/L)', soil: 'Granite bedrock + 1980s-90s suburban boom era' },
  cobb: { name: 'Cobb County (Marietta, Smyrna, Kennesaw, Acworth, Mableton)', radonZone: 1, radonRisk: 'Zone 1 (High > 4.0 pCi/L)', soil: 'High-plasticity red clay + granite outcrops' },
  cherokee: { name: 'Cherokee County (Woodstock, Canton, Holly Springs)', radonZone: 1, radonRisk: 'Zone 1 (High > 4.0 pCi/L)', soil: 'North Georgia Piedmont bedrock' },
  forsyth: { name: 'Forsyth County (Cumming)', radonZone: 1, radonRisk: 'Zone 1 (High > 4.0 pCi/L)', soil: 'High granite concentration + rapid new construction' },
  henry: { name: 'Henry County (McDonough, Stockbridge, Hampton)', radonZone: 2, radonRisk: 'Zone 2 (Moderate 2.0 - 4.0 pCi/L)', soil: 'Red clay soil with severe seasonal shrink-swell' },
  clayton: { name: 'Clayton County (Jonesboro, Forest Park, Morrow)', radonZone: 2, radonRisk: 'Zone 2 (Moderate 2.0 - 4.0 pCi/L)', soil: 'Dense clay subsoil + mature tree root sewer hazards' },
  douglas: { name: 'Douglas County (Douglasville, Lithia Springs)', radonZone: 2, radonRisk: 'Zone 2 (Moderate 2.0 - 4.0 pCi/L)', soil: 'Piedmont clay with drainage slope challenges' },
  fayette: { name: 'Fayette County (Peachtree City, Fayetteville)', radonZone: 2, radonRisk: 'Zone 2 (Moderate 2.0 - 4.0 pCi/L)', soil: 'Sandy loam over red clay + mature septic/sewer' },
  coweta: { name: 'Coweta County (Newnan, Senoia, Sharpsburg)', radonZone: 2, radonRisk: 'Zone 2 (Moderate 2.0 - 4.0 pCi/L)', soil: 'Granite and clay transitional zone' },
  paulding: { name: 'Paulding County (Dallas, Hiram)', radonZone: 2, radonRisk: 'Zone 2 (Moderate 2.0 - 4.0 pCi/L)', soil: 'Steep lot grades and red clay foundation movement' },
  rockdale: { name: 'Rockdale County (Conyers)', radonZone: 1, radonRisk: 'Zone 1 (High > 4.0 pCi/L)', soil: 'Heavy granite bedrock formation' },
  hall: { name: 'Hall County (Gainesville, Flowery Branch)', radonZone: 1, radonRisk: 'Zone 1 (High > 4.0 pCi/L)', soil: 'Lake Lanier basin granite geology' },
  bartow: { name: 'Bartow County (Cartersville, Emerson)', radonZone: 2, radonRisk: 'Zone 2 (Moderate 2.0 - 4.0 pCi/L)', soil: 'Limestone valley and clay interface' },
  carroll: { name: 'Carroll County (Carrollton, Villa Rica)', radonZone: 2, radonRisk: 'Zone 2 (Moderate 2.0 - 4.0 pCi/L)', soil: 'Piedmont red clay' },
  newton: { name: 'Newton County (Covington)', radonZone: 2, radonRisk: 'Zone 2 (Moderate 2.0 - 4.0 pCi/L)', soil: 'Granite and clay mix' },
  walton: { name: 'Walton County (Monroe, Loganville)', radonZone: 2, radonRisk: 'Zone 2 (Moderate 2.0 - 4.0 pCi/L)', soil: 'High clay content' },
  barrow: { name: 'Barrow County (Winder, Auburn)', radonZone: 2, radonRisk: 'Zone 2 (Moderate 2.0 - 4.0 pCi/L)', soil: 'Red clay soil' },
  spalding: { name: 'Spalding County (Griffin)', radonZone: 2, radonRisk: 'Zone 2 (Moderate 2.0 - 4.0 pCi/L)', soil: 'Clay loam' },
};

const ERA_PRESETS = [
  { label: 'Pre-1950 Historic', year: 1935, foundation: 'crawlspace', siding: 'wood' },
  { label: '1950-1964 Mid-Century', year: 1958, foundation: 'crawlspace', siding: 'brick' },
  { label: '1965-1973 Aluminum Wire', year: 1970, foundation: 'crawlspace', siding: 'brick' },
  { label: '1978-1995 Polybutylene & FPE', year: 1988, foundation: 'slab', siding: 'vinyl' },
  { label: '1985-2000 Synthetic Stucco', year: 1994, foundation: 'basement-finished', siding: 'eifs' },
  { label: '2001-2019 Modern Suburban', year: 2012, foundation: 'slab', siding: 'hardie' },
  { label: '2020-2026 New Construction', year: 2025, foundation: 'slab', siding: 'hardie' },
];

export default function RiskScannerClient() {
  const [yearBuilt, setYearBuilt] = useState(1988);
  const [county, setCounty] = useState('fulton');
  const [foundation, setFoundation] = useState('crawlspace');
  const [siding, setSiding] = useState('brick');
  const [sqft, setSqft] = useState(2500);
  const [copiedLink, setCopiedLink] = useState(false);
  const [agentName, setAgentName] = useState('');
  const [agentPhone, setAgentPhone] = useState('');
  const [dossierName, setDossierName] = useState('');
  const [dossierEmail, setDossierEmail] = useState('');
  const [dossierPhone, setDossierPhone] = useState('');
  const [dossierAddress, setDossierAddress] = useState('');
  const [listingInput, setListingInput] = useState('');
  const [listingMatchNote, setListingMatchNote] = useState('');
  const [dossierHp, setDossierHp] = useState('');
  const [dossierStatus, setDossierStatus] = useState('idle'); // idle, sending, sent, error

  const applyListingInput = useCallback((val) => {
    setListingInput(val);
    const parsed = parseMetroAtlantaListingInput(val);
    if (parsed.address) setDossierAddress(parsed.address);
    if (parsed.county && COUNTIES_DATA[parsed.county]) {
      setCounty(parsed.county);
      setListingMatchNote(`Matched ${parsed.city ? `${parsed.city} -> ` : ''}${COUNTIES_DATA[parsed.county].name.split('(')[0].trim()}`);
    } else {
      setListingMatchNote('');
    }
  }, []);

  // Initialize from URL params if present
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const p = new URLSearchParams(window.location.search);
      if (p.get('year')) setYearBuilt(Number(p.get('year')) || 1988);
      if (p.get('county') && COUNTIES_DATA[p.get('county')]) setCounty(p.get('county'));
      if (p.get('foundation')) setFoundation(p.get('foundation'));
      if (p.get('siding')) setSiding(p.get('siding'));
      if (p.get('sqft')) setSqft(Number(p.get('sqft')) || 2500);
      if (p.get('agent')) setAgentName(p.get('agent'));
      if (p.get('agentPhone')) setAgentPhone(p.get('agentPhone'));
      if (p.get('prop')) applyListingInput(p.get('prop'));
    }
  }, [applyListingInput]);

  const countyInfo = COUNTIES_DATA[county] || COUNTIES_DATA.fulton;

  // Diagnostic Calculation Engine
  const diagnostic = useMemo(() => {
    const year = Number(yearBuilt) || 1988;
    const items = [];
    let score = 15; // baseline structural diligence
    let minExposure = 0;
    let maxExposure = 0;

    // 1. Plumbing Era Hazard
    if (year >= 1978 && year <= 1995) {
      score += 24;
      minExposure += 4500;
      maxExposure += 12000;
      items.push({
        id: 'polybutylene',
        severity: 'critical',
        badge: 'CRITICAL LIFE-SAFETY / FLOODING',
        title: 'Polybutylene (Quest PB2110) Plumbing Hazard (1978 - 1995)',
        standard: '$950M Cox v. Shell Oil Class Action',
        description: 'Many homes from this era used blue or grey polybutylene water pipes. Treated city water wears down plastic fittings from the inside, which can lead to sudden leaks inside walls or ceilings.',
        exposure: '$4,500 – $12,000+ (Full PEX-a Repipe)',
        foresightProtocol: 'Two inspectors check risers, manifolds, and water heater tie-ins with pressure tests and calibrated infrared thermal scans.'
      });
    } else if (year < 1970) {
      score += 18;
      minExposure += 3500;
      maxExposure += 9000;
      items.push({
        id: 'galvanized-lead',
        severity: 'high',
        badge: 'HIGH CONTAMINATION & RESTRICTION',
        title: 'Galvanized Steel & Lead-Solder Water Pipes (Pre-1970)',
        standard: 'EPA Safe Drinking Water Act / InterNACHI Standards',
        description: 'Old steel pipes rust from the inside out, choking water pressure down to a trickle. Lead solder on copper pipes made before 1986 can also put lead in drinking water.',
        exposure: '$3,500 – $9,000+ (Repiping)',
        foresightProtocol: 'Two inspectors run sinks, tubs, and showers together to test pressure drops and look for old steel or lead-soldered lines.'
      });
    }

    // 2. Electrical Era Hazard
    if (year >= 1965 && year <= 1973) {
      score += 28;
      minExposure += 2500;
      maxExposure += 6500;
      items.push({
        id: 'aluminum-wiring',
        severity: 'critical',
        badge: 'CRITICAL RESIDENTIAL FIRE HAZARD',
        title: 'Single-Strand Aluminum Wiring (1965 - 1973)',
        standard: 'U.S. CPSC Safety Alert #516 / National Electrical Code',
        description: 'Aluminum wire heats up and expands more than copper, which loosens connections behind switches and outlets. Loose, corroded connections spark and overheat, raising fire risk.',
        exposure: '$2,500 – $6,500 (Safety Connectors or Rewiring)',
        foresightProtocol: 'We scan every breaker and junction box with a thermal camera to catch hot spots (15°F+ warmer than normal) before they cause trouble.'
      });
    } else if (year < 1990) {
      score += 20;
      minExposure += 1800;
      maxExposure += 3800;
      items.push({
        id: 'fpe-zinsco',
        severity: 'high',
        badge: 'BREAKER PANEL FIRE HAZARD',
        title: 'Federal Pacific (FPE) Stab-Lok & Zinsco Breaker Panels',
        standard: 'Independent Lab Testing (25% - 60% Failure-to-Trip Rate)',
        description: 'Normal breakers trip to shut off power during an overload. Lab tests show FPE Stab-Lok and Zinsco breakers often fail to trip, letting wires overheat inside your walls.',
        exposure: '$1,800 – $3,800 (New 200A Breaker Panel)',
        foresightProtocol: 'Our Certified Master Inspector pulls the panel cover to check the bus bar for burn marks and scans every breaker with a thermal camera.'
      });
    }

    // 3. Exterior & Siding Trap
    if (siding === 'eifs') {
      score += 26;
      minExposure += 15000;
      maxExposure += 55000;
      items.push({
        id: 'eifs-stucco',
        severity: 'critical',
        badge: 'CONCEALED WALL CAVITY ROT RISK',
        title: 'Synthetic Stucco (EIFS) Moisture Risk (1985 - 2000 Era)',
        standard: 'Dedicated Stucco Specialist Referral',
        description: 'Barrier EIFS walls from 1985–2000 don\'t include a drainage plane. Unsealed kick-out flashings, window headers, and deck ledgers can trap rain behind the foam and rot framing out of sight.',
        exposure: '$15,000 – $55,000+ (Cladding & Framing Repairs)',
        foresightProtocol: 'Important: Foresight Home Inspections doesn\'t perform EIFS, synthetic stucco, or hard-coat stucco inspections. You\'ll want a dedicated stucco moisture specialist to inspect stucco cladding separately.'
      });
    } else if (siding === 'wood' && year < 2000) {
      score += 12;
      minExposure += 2000;
      maxExposure += 6000;
      items.push({
        id: 'lp-siding',
        severity: 'moderate',
        badge: 'MOISTURE ROT & TERMITES',
        title: 'Wood / Hardboard Siding Rot & Termite Risk',
        standard: 'InterNACHI Exterior Standards / Georgia Termite Rules',
        description: 'Wood or composite siding that sits closer than 6 inches to red clay soil wicks up rain water. Wet wood swells, rots, and creates an easy path for termites.',
        exposure: '$2,000 – $6,000 (Siding Repairs & Termite Treatment)',
        foresightProtocol: 'We measure ground clearance, test siding moisture, and offer an Official Georgia Termite Letter (WDO).'
      });
    }

    // 4. Sewer Line Lateral Hazard
    if (year < 1995) {
      score += 15;
      minExposure += 4500;
      maxExposure += 14000;
      items.push({
        id: 'sewer-lateral',
        severity: 'high',
        badge: 'HIDDEN UNDERGROUND PIPE DAMAGE',
        title: 'Older Cast Iron or Clay Sewer Line (30+ Years Old)',
        standard: 'Homeowner Main Line Responsibility',
        description: 'Atlanta homes built before 1995 often have cast iron or clay drain pipes under yards and driveways. Tree roots push into joints, and old iron rusts through at the bottom.',
        exposure: '$4,500 – $14,000+ (Sewer Line Repair or Replacement)',
        foresightProtocol: 'We push a 150-ft waterproof HD camera from the house cleanout all the way to the street connection.'
      });
    }

    // 5. Geological & Foundation Hazards
    if (foundation === 'crawlspace') {
      score += 20;
      minExposure += 3500;
      maxExposure += 12000;
      items.push({
        id: 'red-clay-crawlspace',
        severity: 'high',
        badge: 'FUNGAL DECAY & HIGH RELATIVE HUMIDITY',
        title: 'Georgia Red Clay Crawlspace Moisture & Subfloor Rot',
        standard: 'GA Dept of Agriculture Fungal Guidelines (>19% WME Rot Threshold)',
        description: 'Vented Georgia crawlspaces pull in humid summer air that condenses on cool ducts. Wet red clay pushes humidity over 70%, feeding wood-decay fungus and weakening floor joists.',
        exposure: '$3,500 – $12,000+ (12-mil Encapsulation & Commercial Dehumidifier)',
        foresightProtocol: 'Two inspectors check the crawlspace perimeter with digital humidity meters and wood moisture gauges.'
      });
    } else if (foundation.includes('basement')) {
      score += 14;
      minExposure += 2500;
      maxExposure += 8000;
      items.push({
        id: 'hydrostatic-pressure',
        severity: 'moderate',
        badge: 'RED CLAY WATER PRESSURE ON WALLS',
        title: 'Red-Clay Soil Pressure & Basement Wall Cracks',
        standard: 'Georgia Building Code Foundation Standards',
        description: 'Wet Georgia red clay swells up after heavy rain and pushes hard against concrete block basement walls. Over time, that side pressure can cause long horizontal cracks.',
        exposure: '$2,500 – $8,000 (Wall Straps or Pier Anchors)',
        foresightProtocol: 'We check basement walls with laser levels for bowing and scan for hidden water leaks with a thermal camera.'
      });
    }

    // 6. Radon Gas Zone 1 Granite Radiation
    if (countyInfo.radonZone === 1 && (foundation === 'crawlspace' || foundation.includes('basement'))) {
      score += 18;
      minExposure += 1500;
      maxExposure += 2500;
      items.push({
        id: 'radon-zone-1',
        severity: 'critical',
        badge: 'EPA RADON ZONE 1 HEALTH HAZARD',
        title: `EPA Radon Zone 1 Warning: ${countyInfo.name}`,
        standard: 'EPA Action Level 4.0 pCi/L / North Georgia Granite Belt',
        description: 'North Metro Atlanta sits over deep granite rock. As uranium in that rock breaks down, invisible radioactive radon gas rises into basements and crawlspaces. You can\'t smell or see it.',
        exposure: '$1,500 – $2,500 (Radon Venting System)',
        foresightProtocol: 'We set up a 48-hour continuous digital radon monitor that logs hourly readings under EPA closed-house test rules.'
      });
    }

    // 7. New Construction Rapid-Build Window
    if (year >= 2022) {
      score += 22;
      minExposure += 3000;
      maxExposure += 10000;
      items.push({
        id: 'new-construction-concealment',
        severity: 'high',
        badge: 'DRYWALL CONCEALMENT TIMELINE RISK',
        title: 'New Construction Framing & Subcontractor Errors',
        standard: 'Georgia State Minimum Standard One and Two Family Dwelling Code (IRC 2018)',
        description: 'Fast build schedules often leave notched framing, unglued drain lines, and loose attic ducts hidden once drywall goes up. County code officials usually spend under 15 minutes per visit.',
        exposure: '$3,000 – $10,000 (Post-Closing Repairs)',
        foresightProtocol: 'Our two-inspector CMI team handles Pre-Drywall (From $275), Final New Construction (From $400), and 11-Month Warranty (From $345) inspections.'
      });
    }

    if (county === 'dekalb' && year < 1993) {
      items.push({
        id: 'dekalb-low-flow',
        severity: 'high',
        badge: 'UNINCORPORATED DEKALB CLOSING REQUIREMENT',
        title: 'Unincorporated DeKalb County Low-Flow Plumbing Certificate Check',
        standard: 'DeKalb County Code §25-228 (Verified by County Tax District)',
        description: 'Resale homes built prior to 1993 located in unincorporated DeKalb County (verified strictly by County Tax District, not mailing city name) require a signed Low-Flow Plumbing Retrofit Certificate to transfer water service at closing.',
        exposure: 'Call (678) 480-2110 for Quote (Same-Day Signed Certificate With Inspection)',
        foresightProtocol: 'Authorized DeKalb County certifiers verify toilets, showerheads, and aerators onsite so water service transfers without closing table delays.'
      });
    }

    const clampedScore = Math.min(98, Math.max(15, score));
    let tier = {
      level: 'MODERATE',
      color: '#EAB308',
      label: 'MODERATE - Normal Wear for Its Age',
      summary: 'This home shows normal wear for its age. Plan on testing major systems carefully and camera-scoping the main sewer line.'
    };

    if (clampedScore >= 75) {
      tier = {
        level: 'CRITICAL',
        color: '#EF4444',
        label: 'CRITICAL - Major Safety & Repair Risks',
        summary: 'Multiple high-cost hazards stand out for this build year and home setup (like recalled panels, old pipes, or moisture traps). Having two inspectors go through the home carefully is essential.'
      };
    } else if (clampedScore >= 50) {
      tier = {
        level: 'HIGH',
        color: '#F97316',
        label: 'HIGH - Key Age & Soil Risks Found',
        summary: 'Several common high-cost issues show up based on Georgia red clay, radon zones, and the year this home was built.'
      };
    } else if (clampedScore < 30) {
      tier = {
        level: 'LOW',
        color: '#22C55E',
        label: 'LOW - Modern Code Compliance Baseline',
        summary: 'Newer building codes reduce legacy material risks, but an independent two-inspector check still catches subcontractor shortcuts before closing.'
      };
    }

    return {
      score: clampedScore,
      tier,
      items,
      minExposure,
      maxExposure
    };
  }, [yearBuilt, county, foundation, siding, countyInfo]);

  // Recommended Inspection Package Builder
  const recommendedPackage = useMemo(() => {
    const year = Number(yearBuilt) || 1988;
    const isNew = year >= 2024;
    const baseService = isNew ? 'new-construction' : 'buyer';
    
    let basePrice = 345;
    if (isNew) {
      basePrice = sqft <= 1800 ? 400 : sqft <= 2500 ? 455 : 485;
    } else {
      basePrice = sqft <= 1000 ? 345 : sqft <= 1500 ? 375 : sqft <= 2000 ? 405 : sqft <= 2500 ? 435 : 465;
    }

    const needsRadon = countyInfo.radonZone === 1 || foundation.includes('basement') || foundation === 'crawlspace';
    const needsSewer = year < 2000;
    const needsTermite = foundation === 'crawlspace' || year < 1995;

    let total = basePrice;
    const services = [
      {
        name: isNew ? 'New Construction Phased / Final Inspection' : 'Pre-Purchase Buyer Home Inspection',
        price: `From $${basePrice}`,
        cost: basePrice,
        included: true,
        desc: 'Two Certified Inspectors on site concurrently. Full 1,600-point InterNACHI SOP evaluation.'
      },
      {
        name: 'High-Resolution Infrared Thermal Imaging Scan',
        price: 'FREE ($150 Value)',
        cost: 0,
        included: true,
        desc: 'Radiometric infrared detection of hidden moisture leaks and electrical panel hotspots.'
      },
      {
        name: '4K Aerial Roof Analysis',
        price: 'FREE ($125 Value)',
        cost: 0,
        included: true,
        desc: '4K aerial inspection of steep roof planes, flashings, and boots.'
      },
      {
        name: 'Up to $35,000 Combined Warranty Protection',
        price: 'INCLUDED ($0 Deductible)',
        cost: 0,
        included: true,
        desc: '$10,000 Elite Master Warranty ($0 deductible) + InterNACHI $25,000 Honor Guarantee.'
      }
    ];

    if (needsRadon) {
      services.push({
        name: '48-Hour Electronic Continuous Radon Testing',
        price: 'Call for Quote',
        cost: 0,
        recommended: true,
        reason: `${countyInfo.name} is EPA Radon Zone 1 with high granite soil emissions.`
      });
    }

    if (needsSewer) {
      services.push({
        name: 'High-Definition Sewer Scope Camera Inspection',
        price: 'Call for Quote',
        cost: 0,
        recommended: true,
        reason: `Built in ${year}. Sewer laterals over 25 years old require lateral camera verification.`
      });
    }

    if (needsTermite) {
      services.push({
        name: 'Official Georgia Wood Infestation Report (WDO / Termite)',
        price: 'Call for Quote',
        cost: 0,
        recommended: true,
        reason: 'Georgia red clay soil is high-risk subterranean termite territory.'
      });
    }

    return {
      baseService,
      basePrice,
      total,
      services,
      needsRadon,
      needsSewer,
      needsTermite
    };
  }, [yearBuilt, sqft, countyInfo, foundation]);

  const handleCopyLink = () => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      const params = new URLSearchParams({
        year: String(yearBuilt),
        county,
        foundation,
        siding,
        sqft: String(sqft)
      });
      if (agentName.trim()) params.set('agent', agentName.trim());
      if (agentPhone.trim()) params.set('agentPhone', agentPhone.trim());
      const url = `${window.location.origin}/risk-scanner?${params.toString()}`;
      navigator.clipboard.writeText(url).then(() => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      });
    }
  };

  const handleDossierSave = async (e) => {
    e.preventDefault();
    setDossierStatus('sending');
    try {
      const hazardList = diagnostic.items.map(i => `${i.title} (${i.exposure})`).join('; ');
      const res = await fetch('/api/lead-capture', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: dossierName,
          email: dossierEmail,
          phone: dossierPhone,
          address: dossierAddress || `${countyInfo.name} (${yearBuilt} Build)`,
          realtorAgent: agentName ? `${agentName}${agentPhone ? ' (' + agentPhone + ')' : ''}` : '',
          sqft,
          propertyType: 'single-family',
          serviceType: recommendedPackage.baseService,
          foundation,
          ageTier: yearBuilt < 1976 ? 'over-50' : yearBuilt <= 2001 ? '25-49' : 'under-25',
          addons: recommendedPackage.services.map(s => `${s.name} (${s.price})`),
          estimatedTotal: recommendedPackage.total,
          notes: `[Risk Scanner Dossier Saved] Score: ${diagnostic.score}/100 | Exposure: $${diagnostic.minExposure.toLocaleString()}-$${diagnostic.maxExposure.toLocaleString()} | Hazards: ${hazardList}`,
          _hp: dossierHp,
          source: 'Property Risk Scanner Dossier & Buyer Checklist'
        })
      });
      if (res.ok) {
        setDossierStatus('sent');
      } else {
        setDossierStatus('error');
      }
    } catch (err) {
      setDossierStatus('error');
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  // Build target link to QuoteClient with pre-filled parameters
  const quoteTargetUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set('service', recommendedPackage.baseService);
    params.set('sqft', String(sqft));
    params.set('foundation', foundation.includes('basement') ? 'basement' : foundation === 'crawlspace' ? 'crawlspace' : 'slab');
    if (Number(yearBuilt) < 1976) params.set('age', 'over-50');
    if (recommendedPackage.needsRadon) params.set('radon', 'true');
    if (recommendedPackage.needsSewer) params.set('sewer', 'true');
    if (recommendedPackage.needsTermite) params.set('termite', 'true');
    if (dossierAddress && dossierAddress.trim()) params.set('prop', dossierAddress.trim());
    return `/quote?${params.toString()}`;
  }, [recommendedPackage, sqft, foundation, yearBuilt, dossierAddress]);

  return (
    <div style={{ background: '#F8FAFC', minHeight: '100vh', paddingBottom: '5rem' }}>
      {/* Hero Header */}
      <section style={{
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
        color: '#FFFFFF',
        padding: '3.5rem 1rem 4rem 1rem',
        borderBottom: '3px solid var(--color-gold)',
        position: 'relative'
      }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(212, 175, 55, 0.15)', border: '1px solid var(--color-gold)', padding: '0.35rem 1rem', borderRadius: '50px', marginBottom: '1.25rem' }}>
            <span className="font-mono text-xs font-bold text-primary mr-1">[RISK SCAN]</span>
            <span style={{ color: 'var(--color-gold)', fontWeight: 700, fontSize: '0.85rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Georgia Home Risk Checker
            </span>
          </div>

          <h1 style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(2rem, 4vw, 3.2rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            marginBottom: '1rem',
            color: '#FFFFFF'
          }}>
            Georgia Property Risk &amp; Age Scanner
          </h1>

          <p style={{
            color: '#CBD5E1',
            fontSize: 'clamp(1rem, 1.8vw, 1.25rem)',
            maxWidth: '820px',
            margin: '0 auto 1.5rem auto',
            lineHeight: 1.6
          }}>
            Before you make an offer or lose due-diligence days, see what tends to hide in a Georgia home by build year and county. Check for recalled pipes, older panels, radon zones, and red-clay moisture.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.9rem', color: '#94A3B8' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <strong style={{ color: 'var(--color-gold)' }}>Two CMI Inspectors</strong> on Every Job
            </span>
            <span>•</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <strong style={{ color: 'var(--color-gold)' }}>Free Infrared Thermal</strong>
            </span>
            <span>•</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <strong style={{ color: 'var(--color-gold)' }}>Up to $35,000</strong> Warranty Included
            </span>
          </div>
        </div>
      </section>

      {/* Main Interactive Container */}
      <main style={{ maxWidth: '1180px', margin: '-2rem auto 0 auto', padding: '0 1rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(320px, 420px) minmax(320px, 1fr)',
          gap: '2rem',
          alignItems: 'start'
        }}>
          {/* LEFT COLUMN: Input Controls */}
          <div style={{
            background: '#FFFFFF',
            borderRadius: '1.25rem',
            padding: '2rem',
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
            border: '1px solid #E2E8F0',
            position: 'sticky',
            top: '2rem'
          }}>
            <h2 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.35rem',
              fontWeight: 800,
              color: 'var(--color-slate-dark)',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span>Property Parameters</span>
              <button
                type="button"
                onClick={handlePrint}
                style={{
                  background: 'transparent',
                  border: '1px solid #CBD5E1',
                  borderRadius: '6px',
                  padding: '0.25rem 0.6rem',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#475569',
                  cursor: 'pointer'
                }}
              >
                Print Report
              </button>
            </h2>

            {/* Instant Zillow / Redfin / Address Autofill + Starting-Price Strip */}
            <div style={{ marginBottom: '1.35rem', padding: '0.95rem', borderRadius: '10px', background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
              <label htmlFor="listing-url-input" style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase', marginBottom: '0.4rem', letterSpacing: '0.04em' }}>
                Paste Zillow / Redfin Link or Property Address
              </label>
              <input
                id="listing-url-input"
                type="text"
                value={listingInput}
                onChange={(e) => applyListingInput(e.target.value)}
                placeholder="e.g. zillow.com/homedetails/... or 520 Coventry Way, McDonough, GA"
                style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.84rem', color: '#0F172A', background: '#FFFFFF', boxSizing: 'border-box' }}
              />
              {listingMatchNote && (
                <div style={{ marginTop: '0.4rem', fontSize: '0.76rem', fontWeight: 700, color: '#047857' }}>
                  ✓ {listingMatchNote} (Pre-fills /quote automatically)
                </div>
              )}
              <div style={{ marginTop: '0.6rem', paddingTop: '0.55rem', borderTop: '1px solid #E2E8F0', fontSize: '0.73rem', color: '#475569', lineHeight: 1.45 }}>
                <strong style={{ color: '#0F172A' }}>Transparent Starting Rates:</strong> Homes <strong>From $345</strong> • Condos <strong>From $295</strong> • Pre-Drywall <strong>From $275</strong> • New Construction <strong>From $400</strong> • Specialty Add-Ons: <strong>Call (678) 480-2110 for Quote</strong>
              </div>
            </div>

            {/* Quick Era Presets */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: '0.5rem', letterSpacing: '0.05em' }}>
                Quick Era Select
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {ERA_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setYearBuilt(preset.year);
                      setFoundation(preset.foundation);
                      setSiding(preset.siding);
                    }}
                    style={{
                      background: yearBuilt === preset.year ? 'var(--color-slate-dark)' : '#F1F5F9',
                      color: yearBuilt === preset.year ? 'var(--color-gold)' : '#334155',
                      border: yearBuilt === preset.year ? '1px solid var(--color-gold)' : '1px solid #E2E8F0',
                      borderRadius: '6px',
                      padding: '0.35rem 0.6rem',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Year Built Slider */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                <label htmlFor="year-input" style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0F172A' }}>
                  Year Built
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <input
                    id="year-input"
                    type="number"
                    min="1900"
                    max="2026"
                    value={yearBuilt}
                    onChange={(e) => setYearBuilt(Math.min(2026, Math.max(1900, Number(e.target.value) || 1988)))}
                    style={{
                      width: '80px',
                      padding: '0.35rem 0.5rem',
                      border: '2px solid var(--color-gold)',
                      borderRadius: '6px',
                      fontWeight: 800,
                      fontSize: '1.05rem',
                      color: '#0F172A',
                      textAlign: 'center'
                    }}
                  />
                  <span style={{ fontSize: '0.8rem', color: '#64748B' }}>({2026 - yearBuilt} yrs)</span>
                </div>
              </div>
              <input
                type="range"
                aria-label="Year Built Range Slider"
                min="1900"
                max="2026"
                value={yearBuilt}
                onChange={(e) => setYearBuilt(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-gold)', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: '#94A3B8', marginTop: '0.2rem' }}>
                <span>1900 (Historic)</span>
                <span>1985 (Boom Era)</span>
                <span>2026 (New Build)</span>
              </div>
            </div>

            {/* Metro Atlanta County */}
            <div style={{ marginBottom: '1.35rem' }}>
              <label htmlFor="county-select" style={{ display: 'block', fontWeight: 700, fontSize: '0.9rem', color: '#0F172A', marginBottom: '0.4rem' }}>
                Metro Atlanta County
              </label>
              <select
                id="county-select"
                value={county}
                onChange={(e) => setCounty(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.7rem 0.85rem',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: '#0F172A'
                }}
              >
                {Object.entries(COUNTIES_DATA).map(([key, data]) => (
                  <option key={key} value={key}>
                    {data.name} {data.radonZone === 1 ? 'Zone 1 (High)' : 'Zone 2 (Moderate)'}
                  </option>
                ))}
              </select>
              <div style={{ fontSize: '0.75rem', color: countyInfo.radonZone === 1 ? '#DC2626' : '#D97706', marginTop: '0.35rem', fontWeight: 600 }}>
                {countyInfo.radonZone === 1 ? 'EPA Radon Zone 1 (>4.0 pCi/L)' : 'EPA Radon Zone 2 (2.0 - 4.0 pCi/L)'} • {countyInfo.soil}
              </div>
            </div>

            {/* Foundation Type */}
            <div style={{ marginBottom: '1.35rem' }}>
              <label htmlFor="foundation-select" style={{ display: 'block', fontWeight: 700, fontSize: '0.9rem', color: '#0F172A', marginBottom: '0.4rem' }}>
                Foundation Type
              </label>
              <select
                id="foundation-select"
                value={foundation}
                onChange={(e) => setFoundation(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.7rem 0.85rem',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: '#0F172A'
                }}
              >
                <option value="crawlspace">Georgia Red Clay Crawlspace (Vented)</option>
                <option value="encapsulated">Encapsulated Sealed Crawlspace</option>
                <option value="slab">Concrete Slab-on-Grade</option>
                <option value="basement-unfinished">Full Unfinished Basement</option>
                <option value="basement-finished">Full Finished Basement</option>
              </select>
            </div>

            {/* Exterior Siding */}
            <div style={{ marginBottom: '1.35rem' }}>
              <label htmlFor="siding-select" style={{ display: 'block', fontWeight: 700, fontSize: '0.9rem', color: '#0F172A', marginBottom: '0.4rem' }}>
                Exterior Cladding
              </label>
              <select
                id="siding-select"
                value={siding}
                onChange={(e) => setSiding(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.7rem 0.85rem',
                  borderRadius: '8px',
                  border: '1px solid #CBD5E1',
                  background: '#FFFFFF',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: '#0F172A'
                }}
              >
                <option value="eifs">Synthetic Stucco (EIFS Barrier Trap)</option>
                <option value="brick">Brick Veneer / Masonry</option>
                <option value="hardie">Fiber Cement (HardiePlank)</option>
                <option value="wood">Wood / LP / Hardboard Siding</option>
                <option value="vinyl">Traditional Vinyl Siding</option>
              </select>
            </div>

            {/* Approximate Square Footage */}
            <div style={{ marginBottom: '1.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <label htmlFor="sqft-range" style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0F172A' }}>
                  Home Square Footage
                </label>
                <span style={{ fontWeight: 800, color: 'var(--color-slate-dark)', fontSize: '1rem' }}>
                  {sqft.toLocaleString()} sq ft
                </span>
              </div>
              <input
                id="sqft-range"
                type="range"
                min="800"
                max="6500"
                step="100"
                value={sqft}
                onChange={(e) => setSqft(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-gold)', cursor: 'pointer' }}
              />
            </div>

            {/* Realtor Co-Branding & Share Box */}
            <div style={{
              background: '#F8FAFC',
              border: '1px solid #E2E8F0',
              borderRadius: '10px',
              padding: '0.95rem',
              marginBottom: '0.85rem'
            }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.45rem' }}>
                • Realtor Client-Share Co-Branding (Optional)
              </div>
              <input
                type="text"
                placeholder="Agent Name & Brokerage (e.g. Jane Doe, Keller Williams)"
                aria-label="Agent Name and Brokerage"
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.55rem 0.7rem',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  fontSize: '0.82rem',
                  marginBottom: '0.45rem',
                  background: '#FFFFFF',
                  color: '#0F172A'
                }}
              />
              <input
                type="tel"
                placeholder="Agent Mobile (Optional)"
                aria-label="Agent Mobile Phone"
                value={agentPhone}
                onChange={(e) => setAgentPhone(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.55rem 0.7rem',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  fontSize: '0.82rem',
                  background: '#FFFFFF',
                  color: '#0F172A'
                }}
              />
            </div>

            {/* Share / Copy Button */}
            <button
              type="button"
              onClick={handleCopyLink}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--color-gold)',
                background: copiedLink ? '#ECFDF5' : 'rgba(212, 175, 55, 0.1)',
                color: copiedLink ? '#065F46' : 'var(--color-slate-dark)',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                transition: 'all 0.2s'
              }}
            >
              <span>{copiedLink ? 'Co-Branded Report Link Copied' : 'Copy Shareable Client Report Link'}</span>
            </button>
          </div>

          {/* RIGHT COLUMN: Diagnostic Results */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {agentName && (
              <div style={{
                background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
                border: '1px solid var(--color-gold)',
                borderRadius: '1rem',
                padding: '1rem 1.5rem',
                color: '#FFFFFF',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem'
              }}>
                <div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--color-gold)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.05em', display: 'block' }}>
                    Client Due Diligence Briefing Prepared Courtesy Of:
                  </span>
                  <strong style={{ fontSize: '1.05rem', color: '#FFFFFF' }}>{agentName}</strong>
                  {agentPhone && <span style={{ color: '#CBD5E1', fontSize: '0.9rem', marginLeft: '0.75rem' }}>• {agentPhone}</span>}
                </div>
                <span style={{ fontSize: '0.78rem', background: 'rgba(212,175,55,0.18)', color: 'var(--color-gold)', padding: '0.25rem 0.65rem', borderRadius: '50px', fontWeight: 700 }}>
                  VIP Partner -$25 Eligible
                </span>
              </div>
            )}
            {/* Risk Gauge Header Card */}
            <div style={{
              background: '#FFFFFF',
              borderRadius: '1.25rem',
              padding: '2.25rem',
              boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
              border: `2px solid ${diagnostic.tier.color}`
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1.25rem' }}>
                <div>
                  <span style={{
                    display: 'inline-block',
                    background: `${diagnostic.tier.color}15`,
                    color: diagnostic.tier.color,
                    border: `1px solid ${diagnostic.tier.color}`,
                    padding: '0.35rem 0.85rem',
                    borderRadius: '50px',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                    marginBottom: '0.5rem'
                  }}>
                    {diagnostic.tier.label}
                  </span>
                  <h2 style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.85rem',
                    fontWeight: 800,
                    color: '#0F172A',
                    margin: 0
                  }}>
                    Property Vulnerability Score: {diagnostic.score} / 100
                  </h2>
                </div>

                <div style={{
                  background: '#0F172A',
                  color: '#FFFFFF',
                  padding: '1rem 1.5rem',
                  borderRadius: '1rem',
                  textAlign: 'right'
                }}>
                  <div style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase', fontWeight: 700 }}>
                    Concealed Defect Exposure
                  </div>
                  <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--color-gold)' }}>
                    ${diagnostic.minExposure.toLocaleString()} – ${diagnostic.maxExposure.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Progress Meter Bar */}
              <div style={{ background: '#E2E8F0', height: '12px', borderRadius: '50px', overflow: 'hidden', marginBottom: '1rem' }}>
                <div style={{
                  width: `${diagnostic.score}%`,
                  height: '100%',
                  background: `linear-gradient(90deg, #22C55E 0%, #EAB308 50%, #EF4444 100%)`,
                  borderRadius: '50px',
                  transition: 'width 0.4s ease'
                }} />
              </div>

              <p style={{ color: '#475569', fontSize: '0.95rem', margin: 0, lineHeight: 1.6 }}>
                <strong>Risk Summary:</strong> {diagnostic.tier.summary} Based on Georgia Association of Realtors due-diligence timelines, EPA radon maps, and Georgia home building codes.
              </p>
            </div>

            {/* Identified Vulnerabilities Section */}
            <div>
              <h3 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.45rem',
                fontWeight: 800,
                color: '#0F172A',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <span>Identified Age &amp; Geological Vulnerabilities ({diagnostic.items.length})</span>
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {diagnostic.items.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      background: '#FFFFFF',
                      borderRadius: '1rem',
                      padding: '1.75rem',
                      border: '1px solid #E2E8F0',
                      borderLeft: `5px solid ${item.severity === 'critical' ? '#EF4444' : item.severity === 'high' ? '#F97316' : '#EAB308'}`,
                      boxShadow: '0 4px 15px rgba(0,0,0,0.03)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.65rem' }}>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        color: item.severity === 'critical' ? '#EF4444' : item.severity === 'high' ? '#EA580C' : '#CA8A04',
                        background: '#F8FAFC',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '4px',
                        border: '1px solid #E2E8F0'
                      }}>
                        {item.badge}
                      </span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#DC2626' }}>
                        Liability: {item.exposure}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0F172A', margin: '0 0 0.35rem 0' }}>
                      {item.title}
                    </h4>

                    <div style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600, marginBottom: '0.75rem' }}>
                      Reference: {item.standard}
                    </div>

                    <p style={{ color: '#334155', fontSize: '0.92rem', lineHeight: 1.6, margin: '0 0 1rem 0' }}>
                      {item.description}
                    </p>

                    <div style={{
                      background: 'rgba(212, 175, 55, 0.08)',
                      border: '1px solid rgba(212, 175, 55, 0.3)',
                      borderRadius: '8px',
                      padding: '0.85rem 1rem',
                      fontSize: '0.88rem',
                      color: '#0F172A'
                    }}>
                      <strong style={{ color: 'var(--color-gold-hover)' }}>How Our Two Inspectors Check This:</strong>{' '}
                      {item.foresightProtocol}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Custom Recommended Package Card */}
            <div style={{
              background: 'linear-gradient(145deg, #0F172A 0%, #1E293B 100%)',
              borderRadius: '1.25rem',
              padding: '2.5rem',
              color: '#FFFFFF',
              boxShadow: '0 20px 40px rgba(15, 23, 42, 0.25)',
              border: '2px solid var(--color-gold)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1.75rem' }}>
                <div>
                  <span style={{
                    background: 'rgba(212, 175, 55, 0.2)',
                    color: 'var(--color-gold)',
                    border: '1px solid var(--color-gold)',
                    padding: '0.35rem 0.85rem',
                    borderRadius: '50px',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    textTransform: 'uppercase',
                    display: 'inline-block',
                    marginBottom: '0.5rem'
                  }}>
                    Recommended Inspection Plan
                  </span>
                  <h3 style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.75rem',
                    fontWeight: 800,
                    color: '#FFFFFF',
                    margin: 0
                  }}>
                    Recommended Foresight Inspection Package
                  </h3>
                  <p style={{ color: '#94A3B8', fontSize: '0.92rem', margin: '0.35rem 0 0 0' }}>
                    Built to check the main risks for a {yearBuilt} home in {countyInfo.name}.
                  </p>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.8rem', color: '#94A3B8', textTransform: 'uppercase', fontWeight: 700 }}>
                    Estimated Total Package
                  </div>
                  <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--color-gold)', lineHeight: 1.1 }}>
                    From ${recommendedPackage.total}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#22C55E', fontWeight: 600 }}>
                    Zero Hidden Fees • Transparent Online Pricing
                  </div>
                </div>
              </div>

              {/* Package Item List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '2rem' }}>
                {recommendedPackage.services.map((srv, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      padding: '0.85rem 1.15rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.75rem'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span>{srv.included ? '[INCLUDED]' : '[ADD-ON]'}</span>
                        <span>{srv.name}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#94A3B8', marginTop: '0.2rem' }}>
                        {srv.desc || srv.reason}
                      </div>
                    </div>
                    <div style={{ fontWeight: 800, color: 'var(--color-gold)', fontSize: '0.95rem' }}>
                      {srv.price}
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <Link
                  href={quoteTargetUrl}
                  style={{
                    background: 'var(--color-gold)',
                    color: '#0F172A',
                    fontWeight: 800,
                    fontSize: '1.05rem',
                    padding: '1rem 2rem',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 4px 15px rgba(212, 175, 55, 0.4)',
                    transition: 'all 0.2s'
                  }}
                >
                  <span>Calculate Instant Quote Online</span>
                  <span>&rarr;</span>
                </Link>

                <a
                  href="tel:678-480-2110"
                  style={{
                    background: 'transparent',
                    color: '#FFFFFF',
                    border: '1px solid #475569',
                    fontWeight: 700,
                    fontSize: '1rem',
                    padding: '1rem 1.75rem',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <span>CMI Direct: 678-480-2110</span>
                </a>
              </div>

              {/* Layer 5 Guestbook: Email Me This Property Risk Dossier + Buyer Checklist */}
              <div style={{
                marginTop: '1.85rem',
                paddingTop: '1.5rem',
                borderTop: '1px dashed rgba(255, 255, 255, 0.2)'
              }}>
                {dossierStatus === 'sent' ? (
                  <div style={{
                    background: 'rgba(16, 185, 129, 0.16)',
                    border: '1px solid #10B981',
                    borderRadius: '10px',
                    padding: '1.25rem',
                    color: '#FFFFFF'
                  }}>
                    <div style={{ fontWeight: 800, color: '#34D399', fontSize: '1.05rem', marginBottom: '0.35rem' }}>
                      ✓ Property Risk Dossier &amp; Estimate (From ${recommendedPackage.total}) Saved
                    </div>
                    <p style={{ fontSize: '0.86rem', color: '#E2E8F0', margin: '0 0 0.85rem 0', lineHeight: 1.5 }}>
                      We&apos;ve saved your risk summary (Recommended Base Package: <strong>From ${recommendedPackage.total}</strong>) for {dossierAddress || countyInfo.name}. You can open our printable 25-Point Atlanta Buyer Checklist below:
                    </p>
                    <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <Link
                        href={quoteTargetUrl}
                        style={{
                          background: 'var(--color-gold)',
                          color: '#0F172A',
                          padding: '0.6rem 1.15rem',
                          borderRadius: '6px',
                          fontWeight: 800,
                          fontSize: '0.85rem',
                          textDecoration: 'none'
                        }}
                      >
                        Book Online With Pre-Filled Property Details &rarr;
                      </Link>
                      <a
                        href="/dossiers/atlanta-buyer-inspection-checklist.html"
                        target="_blank"
                        rel="nofollow noopener noreferrer"
                        style={{
                          background: 'rgba(255,255,255,0.1)',
                          color: '#FFFFFF',
                          border: '1px solid rgba(255,255,255,0.25)',
                          padding: '0.6rem 1.15rem',
                          borderRadius: '6px',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          textDecoration: 'none'
                        }}
                      >
                        → Open 25-Point Buyer Checklist
                      </a>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleDossierSave} style={{ background: 'rgba(0, 0, 0, 0.28)', padding: '1.25rem', borderRadius: '10px', border: '1px solid rgba(212, 175, 55, 0.35)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <strong style={{ color: 'var(--color-gold)', fontSize: '0.95rem' }}>
                        • Not Ready to Book Today? Save This Risk Dossier + Free 25-Point Buyer Checklist
                      </strong>
                      <span style={{ fontSize: '0.75rem', color: '#34D399', fontWeight: 700 }}>
                        Recommended Base Package: From ${recommendedPackage.total}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#CBD5E1', margin: '0 0 0.85rem 0', lineHeight: 1.45 }}>
                      Still negotiating an offer or comparing properties? Send this {yearBuilt} {countyInfo.name.split('(')[0].trim()} hazard breakdown and our printable 25-Point Metro Atlanta Buyer Checklist straight to your inbox.
                    </p>
                    <div style={{ display: 'none' }} aria-hidden="true">
                      <input type="text" name="_hp" tabIndex="-1" autoComplete="off" value={dossierHp} onChange={(e) => setDossierHp(e.target.value)} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.6rem', marginBottom: '0.6rem' }}>
                      <input
                        type="text"
                        required
                        placeholder="Your Name"
                        aria-label="Your Name"
                        value={dossierName}
                        onChange={(e) => setDossierName(e.target.value)}
                        style={{ padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', fontSize: '0.85rem' }}
                      />
                      <input
                        type="email"
                        required
                        placeholder="Your Email Address"
                        aria-label="Your Email Address"
                        value={dossierEmail}
                        onChange={(e) => setDossierEmail(e.target.value)}
                        style={{ padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', fontSize: '0.85rem' }}
                      />
                      <input
                        type="tel"
                        placeholder="Mobile Phone (Optional)"
                        aria-label="Mobile Phone"
                        value={dossierPhone}
                        onChange={(e) => setDossierPhone(e.target.value)}
                        style={{ padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', fontSize: '0.85rem' }}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                      <input
                        type="text"
                        placeholder="Property Address or Subdivision (Optional)"
                        aria-label="Property Address or Subdivision"
                        value={dossierAddress}
                        onChange={(e) => setDossierAddress(e.target.value)}
                        style={{ flex: 1, minWidth: '200px', padding: '0.6rem 0.75rem', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', fontSize: '0.85rem' }}
                      />
                      <button
                        type="submit"
                        disabled={dossierStatus === 'sending'}
                        style={{
                          padding: '0.6rem 1.25rem',
                          borderRadius: '6px',
                          border: '1px solid var(--color-gold)',
                          background: 'rgba(212, 175, 55, 0.2)',
                          color: 'var(--color-gold)',
                          fontWeight: 800,
                          fontSize: '0.85rem',
                          cursor: dossierStatus === 'sending' ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {dossierStatus === 'sending' ? 'Saving...' : 'Save Dossier + Free Checklist'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Educational Guarantee Banner */}
            <div style={{
              background: '#FFFFFF',
              borderRadius: '1rem',
              padding: '1.75rem',
              border: '1px solid #E2E8F0',
              display: 'flex',
              alignItems: 'center',
              gap: '1.5rem',
              flexWrap: 'wrap'
            }}>
              <div className="font-mono text-sm font-bold text-primary mb-2">[WARRANTY CERTIFIED]</div>
              <div style={{ flex: 1, minWidth: '260px' }}>
                <h4 style={{ margin: '0 0 0.25rem 0', color: '#0F172A', fontSize: '1.1rem', fontWeight: 800 }}>
                  Backed by Up to $35,000 in Combined Warranty Protection
                </h4>
                <p style={{ margin: 0, color: '#64748B', fontSize: '0.88rem', lineHeight: 1.5 }}>
                  Every full Foresight home inspection includes our $10,000 Elite Master Warranty ($0 deductible) covering mechanicals, roof leaks, appliances, and mold, plus InterNACHI&apos;s $25,000 Honor Guarantee.
                </p>
              </div>
              <div>
                <Link
                  href="/due-diligence"
                  style={{
                    color: 'var(--color-gold-hover)',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    textDecoration: 'none'
                  }}
                >
                  Learn About Due Diligence Protection &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
