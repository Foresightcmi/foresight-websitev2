// Unified Foresight Home Inspections Persona & Website-First Attribution Engine
// Priority #1: All outbound channels (Email, Social, GBP, Video, SMS) exist strictly to drive
// high-intent home buyers, sellers, and Georgia Realtors to https://fhinspectionsatl.com

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TRUTH_PATH = path.resolve(__dirname, '../data/truth.json');

export function loadCanonicalTruth() {
  return JSON.parse(fs.readFileSync(TRUTH_PATH, 'utf8'));
}

export const FORESIGHT_UNIFIED_PERSONA = {
  priorityOneHub: 'https://www.fhinspectionsatl.com',
  conversionEndpoints: {
    instantQuote: 'https://www.fhinspectionsatl.com/quote',
    directSchedule: 'https://www.fhinspectionsatl.com/quote',
    preDrywall: 'https://www.fhinspectionsatl.com/services/pre-drywall-inspection',
    builderWarranty: 'https://www.fhinspectionsatl.com/services/11-month-warranty-inspection',
    dekalbLowFlow: 'https://www.fhinspectionsatl.com/service-areas/dekalb-county-compliance',
    radonTesting: 'https://www.fhinspectionsatl.com/services/radon-testing',
    sewerScope: 'https://www.fhinspectionsatl.com/services/sewer-scope-inspection',
    moldTesting: 'https://www.fhinspectionsatl.com/services/mold-testing',
    strCompliance: 'https://www.fhinspectionsatl.com/blog/metro-atlanta-short-term-rental-str-compliance-guide',
    realtorVip: 'https://www.fhinspectionsatl.com/realtors'
  },
  leadInspector: {
    name: 'Christopher Boykin, CMI®',
    credential: 'Certified Master Inspector® (#MICB-1082)',
    phone: '(678) 480-2110',
    email: 'inspect@foresightcmi.com',
    socialHandle: '@plsinspectnow'
  },
  voicePillars: [
    'Write like a trusted, knowledgeable neighbor, never an ad agency, across First-time buyers, Buyers\' agents, Sellers, Investors, and New construction buyers',
    'Warm, plain-spoken, confident tone with short sentences and zero unexplained jargon',
    'Always lead with the customer\'s worry or goal first (e.g., "Buying a home is a big decision"), never with our company, and explain plainly what we look for and what it can save them',
    'Close video scripts with: "Hindsight can be expensive ... Call Foresight!" (~0.9s natural pause)',
    'Never robotic, cold, or academic; never pushy; always accepts No graciously',
    'Every social post, video, email, and SMS links directly back to https://www.fhinspectionsatl.com',
    'Zero Southern slang clichés and zero raw markdown asterisks (*)',
    'Strictly use authentic home inspector terminology (inspection, evaluate, evaluation, check, walkthrough) — never corporate accounting words like "audit"'
  ],
  bannedAcademicJargon: [
    'best',
    'premier',
    'unmatched',
    'unrivaled',
    'world-class',
    'second-to-none',
    'white-glove',
    'psychrometric moisture loads',
    'parallel return paths on grounding conductors',
    'hygroscopic equilibrium',
    'thermodynamic enthalpy',
    'audit',
    'audits',
    'audited',
    'auditing',
    'delve',
    'tapestry',
    'game-changer',
    'pivotal',
    'testament',
    'seamless'
  ],
  coreValueStack: {
    inspectorTeam: '2 Certified Inspectors on Every Job (2x Diagnostic Depth • Zero Solo Fatigue)',
    ratingSummary: '4.8★ Across 53 Verified Google Reviews',
    warrantyTotal: '$35,000 in Combined Warranty & Guarantee Protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee)',
    includedTech: 'Free Calibrated Infrared Thermal Imaging & Free 4K Aerial Roof Scans',
    turnaround: 'Same-Day / 24-Hour Interactive Digital Reports with One-Click Repair Request Builder',
    pricing: {
      singleFamilyStart: '$345',
      condoStart: '$295',
      preDrywallStart: 'From $275 ($275 up to 2,500 sq ft | $325 for 2,501–4,000 sq ft | $375 for 4,001–5,500 sq ft)',
      newConstructionStart: 'From $345',
      preListingStart: '$345 ($295 Condos)',
      elevenMonthStart: '$345',
      reInspection: '$150',
      moldStart: '$295 bundled / $395 standalone',
      sewerScopeFlat: 'Call (678) 480-2110 for Quote',
      radonFlat: 'From $175 (Call to Confirm Distance)',
      termiteStart: 'Call (678) 480-2110 for Quote',
      poolFlat: 'Call (678) 480-2110 for Quote',
      strStart: 'Call (678) 480-2110 for Quote',
      dekalbLowFlow: '$75 bundled / $125 standalone (unincorporated DeKalb only; verifies 4 fixture classes)',
      repairCostEstimate: '$85 bundled / $125 standalone'
    }
  }
};
