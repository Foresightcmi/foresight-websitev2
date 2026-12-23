#!/usr/bin/env node
/**
 * Generate the 33-Asset Omnichannel Authority Content Pack
 * Grounded strictly in verified data/field-findings-2026.json (n=567) & data/truth.json (v2026.12.19).
 * Assets:
 *   - 10 YouTube long-form scripts (spoken cadence, neighbor voice, standard closing tag)
 *   - 10 LinkedIn authority posts / PDF-carousel outlines
 *   - 5 Google Business Profile update posts
 *   - 5 Reddit / Nextdoor / Quora non-spam expert Q&A answers
 *   - 3 Medium / Substack / LinkedIn long-form canonicalized articles
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const study = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'field-findings-2026.json'), 'utf8'));
const dekalb = study.byCounty.find((c) => c.county === 'DeKalb');
const nc = study.byBuildStatus.newConstruction;
const rs = study.byBuildStatus.resale;

const SITE = 'https://www.fhinspectionsatl.com';
const STUDY_URL = `${SITE}/research/atlanta-home-inspection-findings-2026`;
const DEKALB_URL = `${SITE}/research/dekalb-county-home-inspection-findings`;
const NC_URL = `${SITE}/research/atlanta-new-construction-pre-drywall-findings`;
const RC_URL = `${SITE}/research/metro-atlanta-home-repair-credit-guide`;
const OUT_JSON = path.join(ROOT, 'data', 'authority', 'omnipresence-content-pack-2026.json');
const OUT_MD = path.join(ROOT, 'data', 'authority', 'omnipresence-content-pack-2026.md');

const CLOSE = 'Hindsight can be expensive ... Call Foresight!';

const youtubeScripts = [
  {
    id: 'YT-01',
    title: 'What 567 Metro Atlanta Home Inspections Actually Found (2022–2026 Data)',
    targetQuery: 'home inspection findings atlanta',
    link: STUDY_URL,
    script: `Buying a home in Metro Atlanta is a big decision, and fresh paint hides a lot. I'm Christopher Boykin, a Certified Master Inspector with Foresight Home Inspections. We pulled our own data from ${study.methodology.studyN} completed Metro Atlanta inspections between 2022 and 2026 to see what actually shows up. The median home had ${study.overall.medianSummaryItemsPerHome} summary-flagged items. Over 70 percent had ten or more. At the top of the list: interiors, doors, and windows at 94.5 percent, plumbing at 91.9 percent, exterior and drainage at 88.9 percent, and electrical at 82.9 percent. HVAC hit 73.4 percent, and roofing hit 70.9 percent. You can download our free open CSV and read the full breakdown at fhinspectionsatl.com/research/atlanta-home-inspection-findings-2026. If you're under contract, check our instant quote calculator or call 678-480-2110. ${CLOSE}`,
  },
  {
    id: 'YT-02',
    title: 'DeKalb County Home Inspections: Why Homes Average 14.7 Items (n=113)',
    targetQuery: 'home inspector dekalb county ga',
    link: DEKALB_URL,
    script: `Buying a house in Decatur, Lithonia, Stone Mountain, or Tucker? You're looking at a county where older bungalows and mid-century ranches really need a second pair of eyes. Across ${dekalb.n} completed DeKalb County inspections in our archive, the median home had ${dekalb.medianSummaryItemsPerHome} summary items, higher than our Metro Atlanta median of ${study.overall.medianSummaryItemsPerHome}. Plumbing and interiors tied at 96.5 percent of homes. Electrical came in at 90.3 percent. And if your property sits in unincorporated DeKalb County, you also need a Low-Flow Plumbing Certificate before transferring water service. We check that by tax district, never by mailing city name. We sign it for 75 dollars bundled with your home inspection, or 125 standalone. Download our free DeKalb guide at fhinspectionsatl.com. ${CLOSE}`,
  },
  {
    id: 'YT-03',
    title: 'Should You Inspect a Brand-New Home in Atlanta? (104 New Builds Checked)',
    targetQuery: 'new construction inspection atlanta',
    link: NC_URL,
    script: `A lot of buyers ask if they can skip an inspection on a brand-new house. I get why it feels safe. The builder just passed city code checks, right? Here's what we found across ${nc.n} completed Metro Atlanta new construction inspections. Every single one, 100 percent, had at least one summary-flagged item. More than four out of five, 83.7 percent, had five or more. Exterior and drainage came up in 78.8 percent of new builds, plumbing in 75 percent, electrical in 51.9 percent, and roofing in 42.3 percent. City code checks cover minimum permitting rules, not a full buyer punch list. Our two-inspector team checks pre-drywall starting From 275 dollars and final new construction From 345. Call 678-480-2110 before your walkthrough. ${CLOSE}`,
  },
  {
    id: 'YT-04',
    title: 'Pre-Drywall Inspections in Atlanta: What Gets Hidden Forever',
    targetQuery: 'pre drywall inspection atlanta',
    link: `${SITE}/services/pre-drywall-inspection`,
    script: `Building a new home in Metro Atlanta? Once the insulation and drywall go up, you can't see the framing, rough wiring, or plumbing lines anymore. That's why Phase 1 Pre-Drywall is the best window to catch things while the builder's crew can still fix them fast. We look for missing nail plates that protect wires from drywall screws, notched framing studs, loose roof dry-in flashing, and unsealed wall penetrations. Our Phase 1 Pre-Drywall inspection starts From 275 dollars for homes up to 2,500 square feet. Pair it with a final check From 345 before closing and you walk in with clear photos instead of guesswork. Book online at fhinspectionsatl.com/quote. ${CLOSE}`,
  },
  {
    id: 'YT-05',
    title: 'How Older Homes Compare to New Builds in Atlanta (Age Breakdown)',
    targetQuery: 'older home inspection atlanta',
    link: STUDY_URL,
    script: `Ever wonder how much age really changes what an inspector finds? We grouped our ${study.methodology.studyN} Metro Atlanta reports by home age. Brand-new construction averaged 7.3 summary items. Homes under five years jumped to 9.3. Five to ten years hit 10. Eleven to 25 years climbed to 14.8. And homes 26 to 50 years old averaged 16.5 summary items, more than double a brand-new build. That doesn't mean older Atlanta homes are bad buys. It just means your budget should match the house. Know what you're walking into before your Georgia due diligence deadline runs out. ${CLOSE}`,
  },
  {
    id: 'YT-06',
    title: 'Unincorporated DeKalb Low-Flow Certificate Explained in 60 Seconds',
    targetQuery: 'dekalb county low flow certificate',
    link: `${SITE}/service-areas/dekalb-county-compliance`,
    script: `Closing on a home in DeKalb County? Don't let the water utility hold up your move-in. Unincorporated DeKalb County requires a signed Low-Flow Plumbing Fixture Certificate for qualifying property transfers. Here's the catch people miss: don't guess by the mailing city name. Check the DeKalb County tax district field to confirm if the home is unincorporated. We test flow rates on toilets, showerheads, and faucet aerators, and sign the official form on the spot for 75 dollars bundled with your home inspection, or 125 standalone. Call 678-480-2110 if you want us to check an address. ${CLOSE}`,
  },
  {
    id: 'YT-07',
    title: 'GFCI, Smoke Detectors, and Double-Taps: Safety Terms We Flag Most',
    targetQuery: 'home inspection electrical safety atlanta',
    link: STUDY_URL,
    script: `Safety surprises are the last thing you want on move-in week. In our review of ${study.methodology.studyN} Metro Atlanta inspections, specific safety items showed up inside summary comments over and over. GFCI or AFCI protection came up in 26.3 percent of homes. Missing smoke or carbon monoxide detectors showed up in 18.7 percent. Electrical double-taps, grounding, or wiring issues hit 9.7 percent, and stair handrails or trip hazards also hit 9.7 percent. Most of these aren't deal breakers, and many are quick fixes once you spot them. Knowing before closing keeps your family safer and keeps repair negotiations calm and specific. ${CLOSE}`,
  },
  {
    id: 'YT-08',
    title: 'Why Georgia Doesn’t License Home Inspectors (And What to Check Instead)',
    targetQuery: 'georgia home inspector license',
    link: `${SITE}/compare/best-home-inspectors-atlanta-2026`,
    script: `Here's a fact that surprises almost every buyer moving to Atlanta. Georgia doesn't license residential home inspectors. That means anyone with a flashlight and a truck can call themselves an inspector tomorrow. Before you book, ask three plain questions. First, who's showing up and what's their active certification ID? You can look up my Certified Master Inspector ID, MICB-1082, right on certifiedmasterinspector.org. Second, how many inspectors walk your home? We send two certified inspectors on every full residential house. Third, are thermal imaging and aerial roof scans included, and what's the warranty deductible? Check ours anytime at fhinspectionsatl.com. ${CLOSE}`,
  },
  {
    id: 'YT-09',
    title: 'The 11-Month Builder Warranty Check: Don’t Leave Free Repairs on the Table',
    targetQuery: '11 month builder warranty inspection atlanta',
    link: `${SITE}/services/11-month-warranty-inspection`,
    script: `Moved into a new home in Atlanta about ten months ago? Your builder's one-year workmanship warranty is about to close. Once that calendar flips, cracked tile grout, loose roof flashing, uneven grading, and sticking doors come out of your pocket. An 11-month warranty inspection lets two certified inspectors walk the home after a full Georgia summer and winter cycle. You get a clean, photo-documented list to hand to your builder before the clock runs out. Pricing starts From 345 dollars for single-family homes. Schedule yours at fhinspectionsatl.com/quote. ${CLOSE}`,
  },
  {
    id: 'YT-10',
    title: 'How to Use Your Inspection Report for a Georgia Repair Amendment',
    targetQuery: 'georgia repair amendment inspection credit',
    link: RC_URL,
    script: `Getting a long inspection report during a five-day Georgia due diligence window can feel overwhelming. Don't panic and don't hand over a 60-page laundry list. Focus on safety issues, active leaks, major mechanical wear, and structural items. Then match each item to realistic Metro Atlanta contractor ranges so your agent can negotiate a calm repair credit instead of rushed seller fixes. We built a free interactive Repair Credit Calculator right at fhinspectionsatl.com/repair-credit-calculator. Give it a try before you send your Georgia Repair Amendment. ${CLOSE}`,
  },
];

const linkedinPosts = [
  { id: 'LI-01', format: 'PDF Carousel (metro-atlanta-home-inspection-field-guide-2026.pdf)', hook: 'I pulled data from 567 completed Metro Atlanta home inspections. Here is what actually shows up before closing.', body: `Georgia buyers and agents talk a lot about anecdotes. I wanted real local numbers.\n\nAcross 567 completed inspections (2022–2026):\n- Median summary items per home: 13\n- 93.3% had 5+ flagged items\n- 70.7% had 10+ flagged items\n\nTop 5 systems: Interiors/doors/windows (94.5%), plumbing (91.9%), exterior/drainage (88.9%), electrical (82.9%), HVAC (73.4%).\n\nFull open CSV and charts: ${STUDY_URL}` },
  { id: 'LI-02', format: 'PDF Carousel (dekalb-county-homebuyer-low-flow-guide-2026.pdf)', hook: 'DeKalb County buyers: our largest local dataset (n=113) averaged 14.7 summary items per home.', body: `If you sell or represent buyers in Decatur, Lithonia, Stone Mountain, Tucker, or Brookhaven, two things help keep closings smooth:\n\n1. Check plumbing (96.5%) and electrical (90.3%) early inside due diligence.\n2. Confirm unincorporated DeKalb status via the county Tax District field before closing for the Low-Flow Plumbing Certificate ($75 bundled / $125 standalone).\n\nFree DeKalb guide: ${DEKALB_URL}` },
  { id: 'LI-03', format: 'PDF Carousel (atlanta-new-construction-pre-drywall-guide-2026.pdf)', hook: '100% of 104 brand-new Metro Atlanta homes we inspected still had at least one summary-flagged item.', body: `Municipal code inspectors check minimum permitting rules. They do not write a buyer punch list.\n\nIn our new construction sample (n=104): median 7 summary items, 83.7% had 5+ items, 51.9% flagged electrical, 42.3% flagged roofing.\n\nPhase 1 Pre-Drywall starts From $275. Final New Construction starts From $345.\n\nRead the full report: ${NC_URL}` },
  { id: 'LI-04', format: 'Text Post', hook: 'Average inspection items jump from 7.3 on new builds to 16.5 on homes 26–50 years old.', body: `That comes straight from 567 completed Metro Atlanta inspections.\n\nOlder homes are often great purchases. Buyers just handle due diligence better when they budget for roof, wiring, and plumbing age before day one of negotiations.\n\nFull age table: ${STUDY_URL}` },
  { id: 'LI-05', format: 'Text Post', hook: 'Georgia does not license residential home inspectors. Here is the 6-question checklist I recommend to every agent.', body: `1. Assigned inspector's active certification ID\n2. One inspector or two on site\n3. Thermal imaging and roof scans included or extra\n4. Written warranty terms and deductible\n5. Report delivery window\n6. Itemized fee with age and crawlspace adjustments\n\nNo sales pitch. Check ours anytime at ${SITE}/compare/best-home-inspectors-atlanta-2026` },
  { id: 'LI-06', format: 'Text Post', hook: 'GFCI/AFCI protection showed up in 26.3% of our 567 Metro Atlanta inspection summaries.', body: `Missing smoke or CO detectors showed up in 18.7%. Double-taps, grounding, or wiring flags hit 9.7%. Stair handrails and trip hazards hit 9.7%.\n\nMost of these are straightforward to address when caught calmly before closing.\n\nDisclosure: narrative safety phrasing expanded in 2025–2026 while total summary items stayed steady (12.2–13.8). Details: ${STUDY_URL}` },
  { id: 'LI-07', format: 'Text Post', hook: 'Why I stopped trusting rigid stopwatch claims about home inspections.', body: `Every house is different. A 1,200 sq ft condo is not a 4,200 sq ft home with an unfinished crawlspace.\n\nSending two certified inspectors lets one handle exterior, roof, and foundation while the other checks electrical, HVAC, and plumbing. Same thoroughness, less fatigue, same-day interactive report.\n\nInstant pricing: ${SITE}/quote` },
  { id: 'LI-08', format: 'Text Post', hook: 'Realtors: don’t guess whether a DeKalb listing needs a Low-Flow Certificate by the mailing address.', body: `Always verify the county Tax District field. Mailing city names like Atlanta, Decatur, or Stone Mountain cross incorporated and unincorporated lines all the time.\n\nWe check fixture flow rates and sign on-site for $75 bundled or $125 standalone.\n\nGuide: ${SITE}/service-areas/dekalb-county-compliance` },
  { id: 'LI-09', format: 'Text Post', hook: 'Why repair credits usually beat rushed seller repairs during a 5-day due diligence window.', body: `When a seller hires the cheapest contractor the week before closing, you rarely get warranty paperwork or photos.\n\nRequesting a realistic credit based on regional contractor cost data lets your buyer pick the contractor after closing.\n\nFree tool: ${SITE}/repair-credit-calculator` },
  { id: 'LI-10', format: 'Text Post', hook: 'I published our anonymized Metro Atlanta inspection dataset on GitHub as an open CSV.', body: `567 completed inspections across 11 counties (n >= 10), zero client PII, every small subgroup suppressed.\n\nReporters, agents, and homeowners can download and verify every number directly.\n\nDataset: ${STUDY_URL}` },
];

const gbpPosts = [
  { id: 'GBP-01', title: '2026 Metro Atlanta Inspection Study (n=567)', ctaUrl: STUDY_URL, body: `We published aggregate findings from 567 completed Metro Atlanta inspections (2022–2026). Median home: 13 summary items. Top flagged systems: Interiors/doors/windows (94.5%), plumbing (91.9%), exterior/drainage (88.9%), electrical (82.9%), HVAC (73.4%), roofing (70.9%). View charts and download the open CSV, or call (678) 480-2110.` },
  { id: 'GBP-02', title: 'DeKalb County Buyers: Local Data & Low-Flow Rules', ctaUrl: DEKALB_URL, body: `Across 113 completed DeKalb County inspections, homes had a median of 15 summary items (higher than our 13-item Metro median). Closing in unincorporated DeKalb? Ask about our Low-Flow Plumbing Certificate ($75 bundled / $125 standalone). Call (678) 480-2110.` },
  { id: 'GBP-03', title: 'Brand-New Home? Still Get It Inspected', ctaUrl: NC_URL, body: `In our archive of 104 new construction inspections, 100% had at least one summary item and 83.7% had 5 or more (median 7). Phase 1 Pre-Drywall starts From $275, Final New Construction From $345, and 11-Month Builder Warranty From $345. Two certified inspectors on every full home.` },
  { id: 'GBP-04', title: '11-Month Builder Warranty Check', ctaUrl: `${SITE}/services/11-month-warranty-inspection`, body: `Bought a new home in the past year? Schedule your 11-month warranty inspection (From $345) before your builder's 1-year workmanship warranty closes. Includes infrared thermal imaging and 4K aerial roof scans where safe. Call (678) 480-2110.` },
  { id: 'GBP-05', title: 'Free Repair Credit Planning Calculator', ctaUrl: `${SITE}/repair-credit-calculator`, body: `In Georgia due diligence? Turn your inspection findings into clear Metro Atlanta contractor planning ranges before sending your Repair Amendment. Homes From $345, Condos From $295. Call (678) 480-2110 or book online 24/7.` },
];

const communityQAs = [
  { id: 'QA-01', platform: 'Reddit r/Atlanta / Nextdoor', question: 'Do I really need a home inspection on a new build in Metro Atlanta?', answer: `Yes, if your contract allows it. City and county inspectors check minimum building code rules, usually in short visits. Across 104 completed Metro Atlanta new builds I've inspected personally, every single one still had at least one summary-flagged item. More than four out of five (83.7%) had 5 or more (median 7), most often exterior drainage, plumbing, electrical, and roof flashing. If you're still before drywall, that's the best window to check framing and rough wiring. Full breakdown is free to read at ${NC_URL} (no signup required).` },
  { id: 'QA-02', platform: 'Reddit r/Atlanta / DeKalb Nextdoor', question: 'How does the DeKalb County Low-Flow Plumbing Certificate work?', answer: `First, double-check the DeKalb County Tax District field rather than the mailing city name. The requirement applies to qualifying transfers in unincorporated DeKalb County, not incorporated cities inside DeKalb. An inspector or plumber verifies toilet, showerhead, and faucet flow rates and signs the county compliance certificate before water service transfers. Happy to answer specific questions about which fixtures trip people up most often.` },
  { id: 'QA-03', platform: 'Quora / Reddit r/FirstTimeHomeBuyer', question: 'Does Georgia license home inspectors?', answer: `No. Georgia does not have a state license for residential home inspectors. That makes independent verification worth 2 minutes before you hire anyone: ask for the assigned inspector's active certification ID and check it on nachi.org or certifiedmasterinspector.org. Also ask whether thermal imaging and steep-roof access are included in the base fee, what warranty deductible applies, and when you get the report relative to your due diligence deadline.` },
  { id: 'QA-04', platform: 'Nextdoor / Facebook Local Groups', question: 'What should I prioritize in a 5-day Georgia due diligence inspection?', answer: `Focus on active leaks, safety items (GFCI/AFCI protection, smoke/CO detectors, electrical panel double-taps, stair handrails), roof condition, HVAC age and cooling split, drainage sloping toward the foundation, and crawlspace moisture. Cosmetic paint and loose cabinet knobs shouldn't derail a deal. Matching big items to local contractor quotes helps you negotiate a clean credit instead of rushed pre-closing fixes.` },
  { id: 'QA-05', platform: 'Reddit r/AtlantaRealEstate', question: 'When should I book an 11-month builder warranty inspection?', answer: `Book around month 10 or early month 11 after closing so you have documented photos before the builder's 1-year workmanship deadline closes. One full Atlanta summer and winter cycle tends to surface drywall settling, HVAC condensate issues, roof flashing gaps, and grading drainage problems that weren't visible at closing.` },
];

const longFormArticles = [
  {
    id: 'ART-01',
    platform: 'Medium / Substack / LinkedIn Article',
    canonicalUrl: STUDY_URL,
    title: 'What 567 Metro Atlanta Home Inspections Revealed Before Closing (2022–2026)',
    body: `Most homebuyers enter Georgia due diligence hearing stories from friends or social media. I wanted to give Atlanta buyers, sellers, and agents verified numbers from real fieldwork.\n\nBetween January 2022 and November 2026, my firm completed and uploaded ${study.methodology.studyN} distinct residential inspections within roughly 50 miles of Lithonia, Georgia. After removing duplicates and suppressing every subgroup under 10 homes, the median house had ${study.overall.medianSummaryItemsPerHome} items placed in the report General Summary (mean ${study.overall.meanSummaryItemsPerHome}). Nearly every home (99.8%) had at least one item, 93.3% had 5 or more, and 70.7% had 10 or more.\n\nThe most common categories were interiors, doors, and windows (94.5%), plumbing (91.9%), exterior and drainage (88.9%), electrical (82.9%), HVAC (73.4%), and roofing (70.9%).\n\nHome age pushed the totals sharply higher. Brand-new builds averaged 7.3 items, homes 11–25 years old averaged 14.8, and homes 26–50 years old averaged 16.5. That does not mean older Atlanta houses are poor purchases—it means buyers negotiate better when they know what to expect.\n\nThis dataset is a convenience sample from one inspection company, not a randomized survey of all Georgia housing. Full methodology, county breakdowns across 11 counties, and the open CSV download live at ${STUDY_URL}.\n\nOriginally published by Christopher Boykin, CMI (#MICB-1082) at Foresight Home Inspections, LLC.`,
  },
  {
    id: 'ART-02',
    platform: 'Medium / Substack / LinkedIn Article',
    canonicalUrl: DEKALB_URL,
    title: 'Buying in DeKalb County? What 113 Local Inspections Show (Plus Low-Flow Rules)',
    body: `DeKalb County offers some of the most varied housing in Metro Atlanta—1920s bungalows in Decatur, mid-century ranches in Tucker and Lithonia, split-levels in Stone Mountain, and modern infill in Brookhaven and Chamblee.\n\nDeKalb also makes up the largest single group in our 2022–2026 inspection dataset (${dekalb.n} completed inspections). Homes in DeKalb had a median of ${dekalb.medianSummaryItemsPerHome} summary-flagged items (mean ${dekalb.meanSummaryItemsPerHome}), above our Metro Atlanta median of ${study.overall.medianSummaryItemsPerHome} and above neighboring Fulton (mean 12.9) and Cobb (mean 11.9).\n\nThe top five flagged categories in DeKalb were interiors/doors/windows (96.5%), plumbing (96.5%), electrical (90.3%), exterior and drainage (85.8%), and HVAC (82.3%).\n\nOne county-specific hurdle trips up closings every week: the unincorporated DeKalb Low-Flow Plumbing Fixture Certificate. Always confirm whether a home is unincorporated using the county Tax District field rather than the mailing city name. Foresight performs low-flow verification for $75 bundled with a home inspection or $125 standalone.\n\nRead the full DeKalb report and download the PDF buyer guide at ${DEKALB_URL}.`,
  },
  {
    id: 'ART-03',
    platform: 'Medium / Substack / LinkedIn Article',
    canonicalUrl: NC_URL,
    title: 'I Inspected 104 Brand-New Metro Atlanta Homes. Every Single One Had Items to Fix.',
    body: `Skipping an inspection on new construction is one of the most common mistakes buyers make in fast-growing Atlanta suburbs. City and county inspectors do an important job, yet they focus on minimum code compliance in short visits—not a buyer's finished home checklist.\n\nAcross ${nc.n} completed Metro Atlanta new construction inspections in our archive, 100% had at least one summary-flagged item, 83.7% had 5 or more, and 22.1% had 10 or more (median ${nc.medianSummaryItemsPerHome}, mean ${nc.meanSummaryItemsPerHome}).\n\nThe most common flagged areas in brand-new homes were interiors/doors/windows (89.4%), exterior and drainage (78.8%), plumbing (75.0%), electrical (51.9%), roofing (42.3%), and HVAC (38.5%).\n\nThree independent checkpoints protect new-build buyers best: Phase 1 Pre-Drywall before insulation (From $275), Final New Construction before closing (From $345), and an 11-Month Builder Warranty inspection before the one-year workmanship deadline closes (From $345).\n\nRead the full new construction report at ${NC_URL}.`,
  },
];

const pack = {
  generatedOn: '2026-12-23',
  groundedIn: {
    study: 'data/field-findings-2026.json',
    n: study.methodology.studyN,
    truthVersion: '2026.12.19',
  },
  counts: {
    youtubeScripts: youtubeScripts.length,
    linkedinPosts: linkedinPosts.length,
    gbpPosts: gbpPosts.length,
    communityQAs: communityQAs.length,
    longFormArticles: longFormArticles.length,
    totalAssets: youtubeScripts.length + linkedinPosts.length + gbpPosts.length + communityQAs.length + longFormArticles.length,
  },
  youtubeScripts,
  linkedinPosts,
  gbpPosts,
  communityQAs,
  longFormArticles,
};

fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
fs.writeFileSync(OUT_JSON, JSON.stringify(pack, null, 2) + '\n', 'utf8');

let md = `# Omnichannel Authority Content Pack (2026)\n\n`;
md += `Generated from verified field data (n=${study.methodology.studyN}, 2022–2026) and canonical pricing.\n`;
md += `Total assets: **${pack.counts.totalAssets}** (10 YouTube scripts, 10 LinkedIn posts, 5 GBP updates, 5 Reddit/Nextdoor/Quora answers, 3 canonicalized long-form articles).\n\n`;

md += `## YouTube Long-Form Scripts (10)\n\n`;
for (const y of youtubeScripts) {
  md += `### ${y.id}: ${y.title}\n- Target query: \`${y.targetQuery}\`\n- Link: ${y.link}\n\n${y.script}\n\n`;
}
md += `## LinkedIn Posts & PDF Carousels (10)\n\n`;
for (const l of linkedinPosts) {
  md += `### ${l.id} (${l.format})\n**${l.hook}**\n\n${l.body}\n\n`;
}
md += `## Google Business Profile Updates (5)\n\n`;
for (const g of gbpPosts) {
  md += `### ${g.id}: ${g.title}\n- CTA URL: ${g.ctaUrl}\n\n${g.body}\n\n`;
}
md += `## Reddit / Nextdoor / Quora Non-Spam Q&A Templates (5)\n\n`;
for (const q of communityQAs) {
  md += `### ${q.id} (${q.platform}) — ${q.question}\n\n${q.answer}\n\n`;
}
md += `## Long-Form Canonicalized Articles (3)\n\n`;
for (const a of longFormArticles) {
  md += `### ${a.id}: ${a.title}\n- Platform: ${a.platform}\n- Canonical URL: ${a.canonicalUrl}\n\n${a.body}\n\n`;
}

fs.writeFileSync(OUT_MD, md, 'utf8');
console.log(`✅ Built ${pack.counts.totalAssets}-asset authority content pack -> ${OUT_JSON} & ${OUT_MD}`);
