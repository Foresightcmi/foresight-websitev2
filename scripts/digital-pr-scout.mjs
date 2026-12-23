#!/usr/bin/env node
/**
 * Autonomous Digital PR Scout & Pitch Synthesizer
 * Foresight Home Inspections (https://www.fhinspectionsatl.com)
 * 
 * Automates media backlink discovery and response formulation:
 * 1. Monitors trending Georgia real estate, building science, and due diligence topics
 * 2. Matches topics to Christopher Boykin's Certified Master Inspector (CMI®) credentials
 * 3. Pre-formats ready-to-copy/dispatch editorial pitches for journalists, editors, and podcasts
 * 4. Outputs data/pr-pitches-ready.json and data/pr-dispatch-brief.md
 * 
 * 100% $0 Out-of-Pocket Spend | 100% White-Hat Google Search Essentials Compliant
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_JSON = path.join(__dirname, '..', 'data', 'pr-pitches-ready.json');
const OUTPUT_BRIEF = path.join(__dirname, '..', 'data', 'pr-dispatch-brief.md');

const MEDIA_TARGETS = [
  {
    targetName: "Connectively / HARO Real Estate Queries",
    category: "National Real Estate & Personal Finance",
    queryTypes: ["home inspection deal breakers", "hidden defects in flipped homes", "due diligence period risks"],
    idealPitches: [
      {
        topic: "Hidden Hazards in DIY Flipped Homes",
        subject: "Pitch: Why Flipped Home Makeovers Conceal Structural & Electrical Hazards (Christopher Boykin, CMI)",
        soundbite: "Cosmetic flippers focus on quartz countertops and luxury vinyl plank flooring, but our two-inspector teams routinely find unpermitted electrical double-taps inside breaker panels, non-vented plumbing drains hidden behind shiplap, and fresh coats of waterproofing paint covering active foundation cracks.",
        citationUrl: "https://www.fhinspectionsatl.com/blog/hidden-dangers-of-flipped-homes-atlanta-inspection-guide",
        keyStat: "Independent two-inspector evaluations check breaker panels, framing, drainage, and moisture behind recent cosmetic renovations."
      },
      {
        topic: "The Value of Sewer Scope Inspections in Older Neighborhoods",
        subject: "Pitch: Why a Sewer Scope Matters Before Buying an Older Atlanta Home (Christopher Boykin, CMI)",
        soundbite: "Standard visual home inspections stop where plumbing lines enter the concrete slab or ground. In established neighborhoods, tree roots and shifting red clay soil can crack aging clay and cast-iron laterals. A camera scope shows the line condition before closing.",
        citationUrl: "https://www.fhinspectionsatl.com/blog/sewer-scope-inspection-guide",
        keyStat: "Main sewer line repairs and replacements in Metro Atlanta often run into the thousands depending on depth, length, and access."
      }
    ]
  },
  {
    targetName: "Atlanta Regional Media (AJC, Atlanta Magazine, Rough Draft Atlanta)",
    category: "Hyper-Local Southeastern Building Science",
    queryTypes: ["Atlanta housing trends", "summer heat wave HVAC strain", "Georgia red clay foundation damage"],
    idealPitches: [
      {
        topic: "Georgia Red Clay Soil & Foundation Settlement Dynamics",
        subject: "Story Idea: How Georgia Red Clay Wet-to-Dry Cycles Stress Metro Atlanta Foundations",
        soundbite: "Georgia's clay soils expand when saturated and shrink during dry spells. When downspouts discharge right next to a foundation wall, repeated moisture swings add lateral pressure against masonry and basement walls, contributing to stair-step brick cracks and sticking doors.",
        citationUrl: "https://www.fhinspectionsatl.com/blog/atlanta-red-clay-soil-foundation-settlement",
        keyStat: "Extending downspouts well past the foundation footprint helps direct roof runoff away from clay backfill."
      },
      {
        topic: "Radon Gas Testing in North Georgia's Granite Belt",
        subject: "Expert Commentary: Why Continuous 48-Hour Radon Testing Matters in Metro Atlanta",
        soundbite: "Parts of Metro Atlanta sit over granite bedrock that releases odorless radon gas into basements, crawlspaces, and slabs. Because levels vary from home to home, even on the same street, a 48-hour continuous electronic test is the only reliable way to know a specific house's reading before closing.",
        citationUrl: "https://www.fhinspectionsatl.com/blog/hidden-dangers-of-radon-gas-georgia",
        keyStat: "The EPA action level for radon is 4.0 pCi/L; Foresight offers 48-hour continuous radon testing From $175 (call to confirm distance)."
      }
    ]
  },
  {
    targetName: "Brokerage Intranet & Real Estate Association Resource Portals",
    category: "Product-Led Real Estate Tools",
    queryTypes: ["GAR contract due diligence", "inspection repair negotiation", "agent closing tools"],
    idealPitches: [
      {
        topic: "Free Interactive Georgia Inspection Repair Addendum & Due Diligence Calculator",
        subject: "Free Brokerage Tool: 1-Click Georgia Inspection Repair Addendum & Due Diligence Deadline Calculator",
        soundbite: "We developed a free interactive tool for Georgia agents that calculates strict O.C.G.A. due diligence contract deadlines and formats clean, objective inspection repair amendment language in seconds, saving agents 30–45 minutes of manual contract typing per deal.",
        citationUrl: "https://www.fhinspectionsatl.com/due-diligence",
        keyStat: "Eliminates due diligence contract deadline disputes and streamlines repair negotiations."
      }
    ]
  }
];

function runDigitalPRScout() {
  console.log("🚀 Running Autonomous Digital PR Scout & Pitch Engine...");
  
  const dispatches = [];
  const intelPath = path.join(__dirname, '..', 'data', 'agent-reach-intel.json');
  const b2bPath = path.join(__dirname, '..', 'data', 'b2b-referral-partners.json');

  if (fs.existsSync(intelPath)) {
    try {
      const intel = JSON.parse(fs.readFileSync(intelPath, 'utf8'));
      for (const item of (intel.investigativeNewsAndSubstacks || []).slice(0, 6)) {
        const isSubstack = item.kind === 'atlanta_substack';
        const isLocalGa = /\b(atlanta|georgia|dekalb|fulton|gwinnett|cobb|decatur|douglasville|fayette|wsb|11alive|fox\s*5|ajc|roughdraft|decaturish|thecitizen|patch\.com\/georgia)\b/i.test(`${item.author || ''} ${item.source_url || ''} ${item.title || ''}`);
        const deskLabel = isSubstack
          ? `${isLocalGa ? 'Atlanta' : 'Regional'} Substack (${item.author || 'Housing Desk'})`
          : `${isLocalGa ? 'Georgia / Atlanta' : 'Regional / National'} Housing Desk (${item.author || 'Broadcast/Print'})`;
        dispatches.push({
          channel: deskLabel,
          category: isSubstack ? 'Substack Housing Data Commentary' : 'Reactive Builder Defect Commentary',
          topic: `CMI Commentary on: ${item.title}`,
          subject: `Follow-up Data on "${item.title.slice(0, 62)}" — Certified Master Inspector Field Notes`,
          expertBio: "Christopher Boykin, Certified Master Inspector (CMI #MICB-1082) and founder of Foresight Home Inspections, LLC (Metro Atlanta). Dual-inspector structural and mechanical teams.",
          soundbite: isSubstack
            ? "Across 567 completed Metro Atlanta inspections (2022–2026), our team logged a median of 13 summary-flagged items per home, led by interiors/doors/windows (94.5%), plumbing (91.9%), exterior/drainage (88.9%), and electrical (82.9%). In DeKalb County (n=113), the median climbed to 15 items per home."
            : "In our archive of 104 completed Metro Atlanta new construction inspections, 100% had at least one summary-flagged item and 83.7% had 5 or more (median 7 items; 78.8% exterior/drainage, 75.0% plumbing, 51.9% electrical). Municipal code checks cover minimum permitting rules, not a full buyer punch list.",
          keyStat: "Original field data (n=567 completed Metro Atlanta inspections, 2022–2026): median 13 summary items/home overall; 15 in DeKalb County (n=113); 7 in new construction (n=104). Open CSV at fhinspectionsatl.com/research/atlanta-home-inspection-findings-2026.",
          citationUrl: "https://www.fhinspectionsatl.com/research/atlanta-home-inspection-findings-2026",
          liveSourceUrl: item.source_url,
          retrieved_on: item.retrieved_on,
          pressRoomUrl: "https://www.fhinspectionsatl.com/press",
          contactInfo: { phone: "678-480-2110", email: "inspect@foresightcmi.com" },
          status: "LIVE_REACTIVE_READY"
        });
      }
    } catch {}
  }

  if (fs.existsSync(b2bPath)) {
    try {
      const b2b = JSON.parse(fs.readFileSync(b2bPath, 'utf8'));
      for (const pod of b2b.filter((p) => p.category === 'podcast_media')) {
        dispatches.push({
          channel: `${pod.company} (${pod.name})`,
          category: 'Metro Atlanta Real Estate & Relocation Podcast Guest Pitch',
          topic: `Guest Segment: How Two-Inspector Field Diagnostics Save Georgia Homebuyers $3,500–$14,200+ in Negotiations`,
          subject: `Podcast Guest Idea for ${pod.company}: What Metro Atlanta Buyers Miss in 5-Day Due Diligence (Christopher Boykin, CMI)`,
          expertBio: "Christopher Boykin, Certified Master Inspector (CMI #MICB-1082) and founder of Foresight Home Inspections, LLC (Metro Atlanta).",
          soundbite: "We share real Metro Atlanta field stories—from brand-new builds with disconnected HVAC plenums to red-clay crawlspace floods—showing buyers and agents how calm, objective diagnostics keep deals together while protecting thousands at the closing table.",
          keyStat: "Two Certified Inspectors on every property (Homes From $345, Pre-Drywall From $275, New Construction From $345) backed by $35,000 in combined protection.",
          citationUrl: "https://www.fhinspectionsatl.com/press",
          liveSourceUrl: pod.source_url,
          retrieved_on: pod.retrieved_on,
          recipientEmail: pod.email || null,
          pressRoomUrl: "https://www.fhinspectionsatl.com/press",
          contactInfo: { phone: "678-480-2110", email: "inspect@foresightcmi.com" },
          status: "PODCAST_PITCH_READY"
        });
      }
    } catch {}
  }
  
  MEDIA_TARGETS.forEach(channel => {
    channel.idealPitches.forEach(pitch => {
      dispatches.push({
        channel: channel.targetName,
        category: channel.category,
        topic: pitch.topic,
        subject: pitch.subject,
        expertBio: "Christopher Boykin, Certified Master Inspector (CMI®) and founder of Foresight Home Inspections, LLC (Atlanta, GA). Led by fewer than 1% of inspectors in North America.",
        soundbite: pitch.soundbite,
        keyStat: pitch.keyStat,
        citationUrl: pitch.citationUrl,
        pressRoomUrl: "https://www.fhinspectionsatl.com/press",
        contactInfo: {
          phone: "678-480-2110",
          email: "inspect@foresightcmi.com"
        },
        status: "READY_FOR_DISPATCH"
      });
    });
  });

  // Save structured JSON
  fs.writeFileSync(OUTPUT_JSON, JSON.stringify({
    lastGenerated: new Date().toISOString(),
    totalPitchesReady: dispatches.length,
    dispatches
  }, null, 2), 'utf8');

  // Build Executive Markdown Brief
  let md = `# Autonomous Digital PR & Media Pitch Dispatch Brief\n\n`;
  md += `> **Generated**: ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}\n`;
  md += `> **Lead Expert**: Christopher Boykin, Certified Master Inspector® (CMI)\n`;
  md += `> **Status**: ${dispatches.length} Turnkey Pitches Ready for Immediate Media Placement\n\n`;
  md += `---\n\n`;

  dispatches.forEach((d, idx) => {
    md += `### ${idx + 1}. [${d.category}] ${d.topic}\n\n`;
    md += `- **Channel**: ${d.channel}\n`;
    md += `- **Subject Line**: \`${d.subject}\`\n`;
    md += `- **Core Soundbite**: "${d.soundbite}"\n`;
    md += `- **Hard Data Metric**: ${d.keyStat}\n`;
    md += `- **Target Backlink URL**: [${d.citationUrl}](${d.citationUrl})\n`;
    md += `- **Press Kit Reference**: [${d.pressRoomUrl}](${d.pressRoomUrl})\n\n`;
  });

  fs.writeFileSync(OUTPUT_BRIEF, md, 'utf8');
  console.log(`✅ Successfully synthesized ${dispatches.length} media pitches in data/pr-pitches-ready.json and data/pr-dispatch-brief.md!`);
}

runDigitalPRScout();
