import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEBSITE_ROOT = path.resolve(__dirname, '..');
const SCRATCH_ROOT = path.resolve(WEBSITE_ROOT, '..');

const TRUTH_FILE = path.join(WEBSITE_ROOT, 'data', 'truth.json');
const PROFILE_DIR = path.join(SCRATCH_ROOT, 'Foresightcmi-profile');
const EMAIL_ENGINE_DIR = path.join(SCRATCH_ROOT, 'email-campaign-engine');
const VIDEO_STUDIO_DIR = path.join(SCRATCH_ROOT, 'omni-video-publisher');
const AGENCY_DIR = path.join(SCRATCH_ROOT, 'foresight-promotion-agency');
const CINEMA_DIR = path.join(SCRATCH_ROOT, 'flow-cinema-studio');
const INSPECTOR_APK_DIR = path.join(SCRATCH_ROOT, 'foresight-inspector-apk');

const TARGET_FILES = [
  { project: 'foresight-website (AI Concierge Brain)', file: path.join(WEBSITE_ROOT, 'lib', 'chris-brain-prompt.js') },
  { project: 'foresight-website (Unified Persona)', file: path.join(WEBSITE_ROOT, 'lib', 'foresight-persona.mjs') },
  { project: 'foresight-website (Dashboard Client)', file: path.join(WEBSITE_ROOT, 'app', 'dashboard', 'DashboardClient.js') },
  { project: 'foresight-website (Review Client)', file: path.join(WEBSITE_ROOT, 'app', 'review', 'ReviewClient.js') },
  { project: 'foresight-website (AI Knowledge Graph)', file: path.join(WEBSITE_ROOT, 'public', 'llms.txt') },
  { project: 'foresight-website (Comparisons Matrix)', file: path.join(WEBSITE_ROOT, 'data', 'comparisons-pseo.json') },
  { project: 'foresight-website (Social Queue)', file: path.join(WEBSITE_ROOT, 'data', 'social-queue.json') },
  { project: 'foresight-website (GEMINI.md)', file: path.join(WEBSITE_ROOT, 'GEMINI.md') },
  { project: 'foresight-website (Social/LinkedIn)', file: path.join(WEBSITE_ROOT, 'scripts', 'linkedin-content-engine.mjs') },
  { project: 'foresight-website (Multi-Channel)', file: path.join(WEBSITE_ROOT, 'scripts', 'multi-channel-publisher.mjs') },
  { project: 'Foresightcmi-profile', file: path.join(PROFILE_DIR, 'README.md') },
  { project: 'Foresightcmi-profile', file: path.join(PROFILE_DIR, 'ATLANTA_HOME_INSPECTION_COMPARISON_2026.md') },
  { project: 'email-campaign-engine', file: path.join(EMAIL_ENGINE_DIR, 'lightweight_realtor_templates.js') },
  { project: 'email-campaign-engine', file: path.join(EMAIL_ENGINE_DIR, 'governor_bridge.js') },
  { project: 'email-campaign-engine', file: path.join(EMAIL_ENGINE_DIR, 'campaign_active_filer_vip_template.html') },
  { project: 'email-campaign-engine', file: path.join(EMAIL_ENGINE_DIR, 'campaign_slow_season_deal_preserver.html') },
  { project: 'email-campaign-engine', file: path.join(EMAIL_ENGINE_DIR, 'send_social_executive_preview.js') },
  { project: 'omni-video-publisher (Foresight)', file: path.join(VIDEO_STUDIO_DIR, 'core', 'foresight_knowledge.py') },
  { project: 'omni-video-publisher (Foresight)', file: path.join(VIDEO_STUDIO_DIR, 'core', 'social_post_generator.py') },
  { project: 'foresight-promotion-agency', file: path.join(AGENCY_DIR, 'data', 'agency-staff-config.json') },
  { project: 'foresight-promotion-agency', file: path.join(AGENCY_DIR, 'GEMINI.md') },
  { project: 'foresight-promotion-agency', file: path.join(AGENCY_DIR, 'src', 'system-health-monitor.mjs') },
  { project: 'flow-cinema-studio (Foresight)', file: path.join(CINEMA_DIR, 'ventures', 'foresight-home-inspections', 'venture_profile.json') },
  { project: 'flow-cinema-studio (Foresight)', file: path.join(CINEMA_DIR, 'flow_studio', 'venture_registry.py') },
  { project: 'flow-cinema-studio (Foresight)', file: path.join(CINEMA_DIR, 'flow_studio', 'cinema_v3_cards.py') },
  { project: 'foresight-inspector-apk', file: path.join(INSPECTOR_APK_DIR, 'src', 'services', 'gemini.ts') },
  { project: 'foresight-promotion-agency (Social Reply Copilot)', file: path.join(AGENCY_DIR, 'src', 'staff', 'social-reply-copilot.mjs') }
];

const STRIKING_SOCIAL_POSTS = [
  {
    targetPage: '/services/buyer-inspection/norcross',
    title: 'Norcross, GA Home Inspections — 2 Certified Inspectors & Same-Day Report',
    topic: 'GSC Page-1 Booster: Norcross Buyer Inspection',
    imageUrl: 'https://www.fhinspectionsatl.com/images/two-inspectors-electrical-panel-inspection.jpg',
    city: 'Norcross',
    serviceName: 'Buyer Home Inspection',
    priceHook: 'starting at $345 for single-family homes and $295 for condos'
  },
  {
    targetPage: '/services/commercial-property-inspection/cumming',
    title: 'Cumming, GA Commercial Property Inspections & PCA Evaluations',
    topic: 'GSC Page-1 Booster: Cumming Commercial Inspection',
    imageUrl: 'https://www.fhinspectionsatl.com/images/roof-1.webp',
    city: 'Cumming',
    serviceName: 'Commercial Property Inspection',
    priceHook: 'custom-quoted per square footage (Call 678-480-2110 for Quote) with 24–48 hour commercial digital report turnaround'
  },
  {
    targetPage: '/services/buyer-inspection/lilburn',
    title: 'Lilburn, GA Home Inspections — Two-Inspector Due Diligence',
    topic: 'GSC Page-1 Booster: Lilburn Buyer Inspection',
    imageUrl: 'https://www.fhinspectionsatl.com/images/crawlspace-inspection.webp',
    city: 'Lilburn',
    serviceName: 'Buyer Home Inspection',
    priceHook: 'starting From $345 with free thermal imaging and 4K aerial roof scans'
  },
  {
    targetPage: '/services/pre-drywall-inspection/dallas',
    title: 'Dallas, GA Pre-Drywall Framing Inspections (Starting at $275)',
    topic: 'GSC Page-1 Booster: Dallas Pre-Drywall Inspection',
    imageUrl: 'https://www.fhinspectionsatl.com/images/roof-1.webp',
    city: 'Dallas',
    serviceName: 'Pre-Drywall Framing Inspection',
    priceHook: 'starting at $275 (<=2,500 sq ft), $325 (2,501–4,000 sq ft), $375 (4,001–5,500 sq ft), and custom from $425 above'
  },
  {
    targetPage: '/services/buyer-inspection/snellville',
    title: 'Snellville, GA Home Inspections — 4.8★ CMI-Led 2-Inspector Team',
    topic: 'GSC Page-1 Booster: Snellville Buyer Inspection',
    imageUrl: 'https://www.fhinspectionsatl.com/images/thermal-ceiling.webp',
    city: 'Snellville',
    serviceName: 'Buyer Home Inspection',
    priceHook: 'starting at $345 with same-day interactive digital reporting'
  },
  {
    targetPage: '/services/buyer-inspection/acworth',
    title: 'Acworth, GA Home Inspections — Two Certified Inspectors on Every Home',
    topic: 'GSC Page-1 Booster: Acworth Buyer Inspection',
    imageUrl: 'https://www.fhinspectionsatl.com/images/hvac-inspection.webp',
    city: 'Acworth',
    serviceName: 'Buyer Home Inspection',
    priceHook: 'starting at $345 backed by up to $35,000 in warranty and guarantee protection'
  }
];

function syncForesightProfileReadme(truth) {
  const readmePath = path.join(PROFILE_DIR, 'README.md');
  if (!fs.existsSync(readmePath)) return;
  const ratingVal = String(truth.business?.rating?.ratingValue || '4.8');
  const reviewCount = String(truth.business?.rating?.reviewCount || '54');
  const raw = fs.readFileSync(readmePath, 'utf8');
  const updated = raw.replace(
    /rated \*\*\d+(?:\.\d+)?\s*\/\s*5\.0\s+stars\s+across\s+\d+\s+verified\s+Google\s+reviews\*\*/i,
    `rated **${ratingVal} / 5.0 stars across ${reviewCount} verified Google reviews**`
  );
  if (updated !== raw) {
    fs.writeFileSync(readmePath, updated, 'utf8');
    console.log(`  🔄 [PROFILE SYNC] Synced Foresightcmi-profile/README.md to ${ratingVal} / 5.0 stars across ${reviewCount} verified Google reviews`);
  }
}

export function auditAndSyncEcosystemHarmony() {
  const truth = JSON.parse(fs.readFileSync(TRUTH_FILE, 'utf8'));
  const ratingVal = String(truth.business?.rating?.ratingValue || '4.8');
  const reviewCount = String(truth.business?.rating?.reviewCount || '54');
  const acceptedReviewCounts = [...new Set(['53', reviewCount])];
  syncForesightProfileReadme(truth);
  const strikingQueuePath = path.join(WEBSITE_ROOT, 'data', 'striking-distance-queue.json');
  const strikingTargets = new Set(STRIKING_SOCIAL_POSTS.map(s => s.targetPage));
  if (fs.existsSync(strikingQueuePath)) {
    const strikingData = JSON.parse(fs.readFileSync(strikingQueuePath, 'utf8'));
    for (const opp of (strikingData.opportunities || [])) {
      if (opp.targetPage) strikingTargets.add(opp.targetPage);
    }
  }
  const socialQueuePath = path.join(WEBSITE_ROOT, 'data', 'social-queue.json');
  if (fs.existsSync(socialQueuePath)) {
    let rawQueue = fs.readFileSync(socialQueuePath, 'utf8');
    rawQueue = rawQueue.replace(/\}\s*,\s*\}\s*\]\s*$/, '}\n]');
    rawQueue = rawQueue.replace(/https:\/\/fhinspectionsatl\.com/g, 'https://www.fhinspectionsatl.com');
    rawQueue = rawQueue.replace(/\/services\/dekalb-low-flow-water-certificate/g, '/service-areas/dekalb-county-compliance');
    rawQueue = rawQueue.replace(/\/services\/mold-air-quality-testing/g, '/services/mold-testing');
    rawQueue = rawQueue.replace(/\/blog\/understanding-your-georgia-home-inspection-report-red-flags-vs-maintenance-2026-09-29/g, '/blog/understanding-your-georgia-home-inspection-report-red-flags-vs-maintenance');
    rawQueue = rawQueue.replace(/\/blog\/crawlspace-moisture-the-silent-threat-to-georgia-foundations/g, '/blog/crawlspace-moisture-silent-threat-georgia-foundations');
    const parsedQueue = JSON.parse(rawQueue);
    let maxId = parsedQueue.reduce((acc, item) => Math.max(acc, Number(item.id) || 0), 0);
    let addedStriking = 0;
    for (const sp of STRIKING_SOCIAL_POSTS) {
      if (!strikingTargets.has(sp.targetPage)) continue;
      const link = `https://www.fhinspectionsatl.com${sp.targetPage}`;
      const isCommercial = sp.targetPage.includes('commercial-property-inspection');
      const turnaroundBullet = isCommercial
        ? '• Full commercial PCA digital report delivered in 24 to 48 hours.'
        : '• Same-day digital report delivered after our thorough two-inspector on-site check.';
      const postPayload = {
        title: sp.title,
        topic: sp.topic,
        link,
        imageUrl: sp.imageUrl,
        gbp: `Buying or building in ${sp.city}, GA? Foresight Home Inspections sends Two Certified Inspectors on every ${sp.serviceName.toLowerCase()} in ${sp.city} (${sp.priceHook}).\n\n• Led by Certified Master Inspector® Christopher Boykin (4.8★ across 53 verified Google reviews).\n• Free thermal camera scans and 4K aerial roof photos included on full inspections.\n• Up to $35,000 in combined warranty and guarantee protection ($10,000 Elite Master Warranty + $25,000 InterNACHI Honor Guarantee).\n${turnaroundBullet}\n\nCall (678) 480-2110 or book online 24/7: ${link}`,
        facebook: `Buying or building in ${sp.city}, GA? 🏡🔍\n\nDon't rely on one solo inspector rushing through your due diligence window. Foresight Home Inspections puts Two Certified Inspectors on every ${sp.serviceName.toLowerCase()} in ${sp.city}, GA (${sp.priceHook})!\n\n✅ 4.8★ Across 53 Verified Google Reviews\n✅ Led by Certified Master Inspector® Christopher Boykin\n✅ Free Thermal Camera & 4K Aerial Roof Scans\n✅ Up to $35,000 in Combined Warranty & Guarantee Protection\n\n👉 Check instant pricing and book online 24/7:\n${link}\n📞 Direct CMI Hotline: (678) 480-2110\n\n#${sp.city}GA #AtlantaRealEstate #HomeInspection #CertifiedMasterInspector #ForesightHomeInspections`,
        linkedin: `${sp.city}, GA ${sp.serviceName}: Why ${sp.city} homebuyers, commercial investors, and realtors trust Foresight Home Inspections (${sp.priceHook}).\n\nLed by board-certified Certified Master Inspector® Christopher Boykin (4.8★ across 53 verified Google reviews), our Two-Inspector team completes cross-checked evaluations with free infrared thermal imaging, 4K aerial roof scans, and up to $35,000 in combined warranty and guarantee protection.\n\nSchedule your ${sp.city}, GA inspection online 24/7:\n${link}\n\n#${sp.city}RealEstate #AtlantaRealtors #DueDiligence #CertifiedMasterInspector #ForesightHomeInspections`
      };
      const existingIdx = parsedQueue.findIndex(item => item.link === link);
      if (existingIdx === -1) {
        maxId += 1;
        parsedQueue.push({ id: maxId, ...postPayload });
        addedStriking += 1;
      } else {
        parsedQueue[existingIdx] = { id: parsedQueue[existingIdx].id, ...postPayload };
      }
    }
    fs.writeFileSync(socialQueuePath, JSON.stringify(parsedQueue, null, 2) + '\n', 'utf8');
    if (addedStriking > 0) {
      console.log(`  📈 [GSC SOCIAL SYNC] Added ${addedStriking} Page-1 striking-distance city+service posts into data/social-queue.json`);
    }
  }
  console.log(`\n════════════════════════════════════════════════════════════════════`);
  console.log(`  FORESIGHT UNIFIED ECOSYSTEM HARMONY & TRUTH BRIDGE (v${truth.version})`);
  console.log(`════════════════════════════════════════════════════════════════════\n`);

  let issues = 0;

  for (const t of TARGET_FILES) {
    if (!fs.existsSync(t.file)) {
      console.log(`  ℹ️ [SKIP] ${t.project} not present on this runner (${path.basename(t.file)})`);
      continue;
    }
    const content = fs.readFileSync(t.file, 'utf8');
    const fileIssues = [];

    if (/foresighthomeinspections\.com/i.test(content)) {
      fileIssues.push('Legacy domain foresighthomeinspections.com detected (must be fhinspectionsatl.com)');
    }
    const isCredentialNormalizer = t.file.endsWith('social_post_generator.py') && content.includes('replace("#NACHI20061502", "#NACHI18051119")');
    if (/NACHI20061502/.test(content) && !isCredentialNormalizer) {
      fileIssues.push('Legacy InterNACHI ID NACHI20061502 detected (must be NACHI18051119)');
    }
    if (/CbGjW894Yg5pEAI/.test(content)) {
      fileIssues.push('Legacy Google review link CbGjW894Yg5pEAI detected (must be CaK5MZOz_FBtEBM)');
    }
    if (/ForesightHomeInspections-t6r/i.test(content)) {
      fileIssues.push('Legacy YouTube handle @ForesightHomeInspections-t6r detected (must be @fhinspectionsatl)');
    }
    if (/4\.9.{0,20}(48|49)\s*(verified|Google|client)?\s*reviews|48 verified/i.test(content)) {
      fileIssues.push(`Stale 4.9 / 48 review count detected (must be ${ratingVal} / 53 or ${reviewCount} verified Google reviews)`);
    }
    if (/New Construction[^0-9\n]{0,30}\$400|\$400[^a-zA-Z0-9\n]{0,20}New Construction/i.test(content)) {
      fileIssues.push('Stale $400 New Construction price detected (must be unified From $345)');
    }
    if (/Re-?Inspection[^0-9\n]{0,30}\$200|\$200[^a-zA-Z0-9\n]{0,20}Re-?Inspection/i.test(content)) {
      fileIssues.push('Stale $200 Re-Inspection price detected (must be $150)');
    }
    const contentForBannedCheck = t.file.endsWith('social-reply-copilot.mjs')
      ? content.replace(/^const BANNED_TOKEN_RX =.*$/m, '')
      : content;
    if (/\b(F404|F201|RSMeans|HomeGauge)\b/.test(contentForBannedCheck) && !t.file.endsWith('GEMINI.md') && !t.file.endsWith('AGENTS.md')) {
      fileIssues.push('Banned legal/trademark term detected (F404/F201/RSMeans/HomeGauge)');
    }
    if (t.file.endsWith('lightweight_realtor_templates.js') && content.includes('cpi_logo.png') && !content.includes('height="78" width="78" style="display:inline-block;height:78px;width:78px;border:0;vertical-align:middle;"')) {
      fileIssues.push('lightweight_realtor_templates.js CPI seal drifted from 78px 1:1 parity with CMI');
    }
    if (t.file.endsWith('governor_bridge.js') && !/HARD_CAP_CEILING\s*=\s*1700\b/.test(content)) {
      fileIssues.push('governor_bridge.js HARD_CAP_CEILING must be 1700');
    }
    if (t.file.endsWith('agency-staff-config.json')) {
      const cfg = JSON.parse(content);
      if (cfg.quotas?.foresightMaxEmails24h !== 1700 || cfg.governor?.dailyHardCeiling !== 1700 || cfg.quotas?.otherVenturesReserve24h !== 300 || cfg.governor?.otherVenturesReserve24h !== 300) {
        fileIssues.push('agency-staff-config.json quotas/governor must both be 1700 ceiling / 300 reserve');
      }
    }
    if (t.file.endsWith('venture_profile.json') && content.includes('"optical_cmi_gt_cpi": true')) {
      fileIssues.push('flow-cinema-studio venture_profile.json must set optical_cmi_gt_cpi: false (1:1 CMI==CPI parity)');
    }
    if (t.file.endsWith('cinema_v3_cards.py') && (content.includes('crop_and_fit_height(cmi, 154)') || content.includes('crop_and_fit_height(cmi, 148)'))) {
      fileIssues.push('cinema_v3_cards.py CMI/CPI seal heights are unequal');
    }
    if (t.project === 'foresight-inspector-apk' && /Mold \/ Air Quality Inspection:\s*\$450|Radon Test:\s*\$275|Sewer Scope Camera:\s*\$450|Pool & Spa Inspection:\s*\$300|DeKalb Low-Flow Certificate:\s*\$100/.test(content)) {
      fileIssues.push('foresight-inspector-apk gemini.ts contains stale ancillary flat prices');
    }
    if (/\/services\/(dekalb-low-flow-water-certificate|mold-air-quality-testing|str-compliance-inspection)\b/.test(content)) {
      fileIssues.push('Non-canonical service URL slug detected (must use /service-areas/dekalb-county-compliance, /services/mold-testing, or /blog/metro-atlanta-short-term-rental-str-compliance-guide)');
    }
    if ((t.file.endsWith('foresight_knowledge.py') || t.file.endsWith('social-queue.json') || t.file.endsWith('chris-brain-prompt.js') || t.file.endsWith('llms.txt') || t.file.endsWith('comparisons-pseo.json')) && !content.includes('$275')) {
      fileIssues.push('Missing $275 Pre-Drywall starting price');
    }
    const hasCanonicalRatingBanner = acceptedReviewCounts.some((cnt) => content.includes(`${ratingVal}★ Across ${cnt} Verified Google Reviews`));
    if ((t.file.endsWith('llms.txt') || t.file.endsWith('comparisons-pseo.json')) && (!hasCanonicalRatingBanner || !/Pre-Drywall\s+from\s+\$275/i.test(content))) {
      fileIssues.push(`Missing ${ratingVal}★ Across 53 (or ${reviewCount}) Verified Google Reviews or Pre-Drywall from $275 summary`);
    }
    if (t.file.endsWith('social-queue.json') && /(\(From \)|With ,000|\( Flat Rate\)|psychrometric moisture loads|parallel return paths on grounding conductors)/i.test(content)) {
      fileIssues.push('Corrupted $ regex token or banned academic jargon detected in social-queue.json');
    }
    if (t.file.endsWith('lightweight_realtor_templates.js') && !content.includes('MAX_DUE_DILIGENCE_AGE_DAYS = 2')) {
      fileIssues.push('Due diligence ceiling out of sync with 48-hour (2-day) standard');
    }
    if (t.file.endsWith('DashboardClient.js')) {
      const hasAcceptedReviewCount = acceptedReviewCounts.some((cnt) => content.includes(`${cnt} reviews`));
      if (!content.includes(`Rating: ${ratingVal}`) || !hasAcceptedReviewCount) {
        fileIssues.push(`DashboardClient.js drifted from ${ratingVal} rating / 53 (or ${reviewCount}) reviews`);
      }
      if (!content.includes('https://g.page/r/CaK5MZOz_FBtEBM/review') || content.includes('CbGjW894Yg5pEAI')) {
        fileIssues.push('DashboardClient.js drifted from canonical Google review link CaK5MZOz_FBtEBM');
      }
      if (/\bCRL\b/.test(content)) {
        fileIssues.push('Banned trademark term CRL detected in DashboardClient.js');
      }
    }
    if (t.file.endsWith('ReviewClient.js')) {
      if (!content.includes('https://g.page/r/CaK5MZOz_FBtEBM/review') || content.includes('CbGjW894Yg5pEAI')) {
        fileIssues.push('ReviewClient.js drifted from canonical Google review link CaK5MZOz_FBtEBM');
      }
      if (!content.includes('$35,000')) {
        fileIssues.push('ReviewClient.js missing $35,000 combined warranty protection');
      }
      if (!content.includes('message: activeSms')) {
        fileIssues.push('ReviewClient.js missing canonical message: activeSms key in /api/open-sms payload');
      }
      if (/\bCRL\b/.test(content)) {
        fileIssues.push('Banned trademark term CRL detected in ReviewClient.js');
      }
    }

    if (fileIssues.length === 0) {
      console.log(`  ✅ [HARMONIZED] ${t.project} -> ${path.basename(t.file)}`);
    } else {
      issues += fileIssues.length;
      console.error(`  ❌ [DRIFT] ${t.project} (${path.basename(t.file)}): ${fileIssues.join('; ')}`);
    }
  }

  // Export canonical truth snapshot into email-campaign-engine, omni-video-publisher & foresight-promotion-agency if present locally
  for (const destDir of [EMAIL_ENGINE_DIR, path.join(VIDEO_STUDIO_DIR, 'data'), path.join(AGENCY_DIR, 'data')]) {
    if (fs.existsSync(destDir)) {
      fs.writeFileSync(path.join(destDir, 'foresight_canonical_truth.json'), JSON.stringify(truth, null, 2), 'utf8');
    }
  }

  // Sync Foresight Video & Carousel Studio packets metadata into data/unified-studio-packets.json
  const outboxDir = path.join(VIDEO_STUDIO_DIR, 'brands', 'plsinspectnow-atl', 'outbox_ready');
  if (fs.existsSync(outboxDir)) {
    const jobs = fs.readdirSync(outboxDir).filter(d => fs.statSync(path.join(outboxDir, d)).isDirectory()).sort().reverse();
    const packets = jobs.map(jobId => {
      const jp = path.join(outboxDir, jobId);
      const files = fs.readdirSync(jp);
      let title = jobId;
      if (files.includes('companion_guide.html')) {
        const html = fs.readFileSync(path.join(jp, 'companion_guide.html'), 'utf8');
        const m = html.match(/<title>([^<]+)<\/title>/i) || html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
        if (m) {
          title = m[1].trim()
            .replace(/\b4K\s+drone\s+roof\s+scan\b/gi, '4K roof views')
            .replace(/\bdrone\b/gi, 'aerial')
            .replace(/\bDiagnostics\b/gi, 'Checks')
            .replace(/Hidden Stucco & Crawlspace Moisture (?:Checks|Diagnostics) in Metro A[a-z]*/gi, 'Stucco Buyer Education & Crawlspace Moisture Checks in Metro Atlanta');
        }
      }
      return {
        jobId,
        title,
        date: jobId.replace(/^job-(\d{4})(\d{2})(\d{2}).*$/, '$1-$2-$3'),
        hasMasterVideo: files.includes('master_9x16.mp4'),
        hasGbp30sVideo: files.includes('gbp_30s.mp4'),
        hasCarouselPdf: files.includes('linkedin_carousel_deck.pdf'),
        slideCount: files.filter(f => f.startsWith('slide_')).length,
        fieldPhotoCount: files.filter(f => f.startsWith('field_photo_')).length,
        localPath: jp
      };
    });
    fs.writeFileSync(path.join(WEBSITE_ROOT, 'data', 'unified-studio-packets.json'), JSON.stringify(packets, null, 2), 'utf8');
    console.log(`  🎬 [STUDIO SYNC] Indexed ${packets.length} Foresight Video & Carousel packets into data/unified-studio-packets.json`);
  }

  // Zero-Leak Secret & GitGuardian False-Positive Guard
  const ggConfigPath = path.join(WEBSITE_ROOT, '.gitguardian.yaml');
  const ucPath = path.join(WEBSITE_ROOT, 'data', 'under-contract-realtors.json');
  const ucRaw = fs.existsSync(ucPath) ? fs.readFileSync(ucPath, 'utf8') : '[]';
  const hasListingKey = ucRaw.includes('"listing_key"');
  const hasLowPriceRental = JSON.parse(ucRaw).some(r => (r.raw_price || 0) < 75000);
  if (!fs.existsSync(ggConfigPath) || hasListingKey || hasLowPriceRental) {
    issues += 1;
    console.error(`  ❌ [DRIFT] GitGuardian / Due Diligence Quality Gate failed (ggConfig=${fs.existsSync(ggConfigPath)}, listing_key=${hasListingKey}, lowPriceRental=${hasLowPriceRental})`);
  } else {
    console.log(`  ✅ [HARMONIZED] GitGuardian Zero-Leak & Purchase-Only Due Diligence Quality Gate (>= $75,000, listing_ref)`);
  }

  // Enforce 1,700/day Foresight Workspace Ceiling (owner-confirmed 2026-11-30) & HomeGauge Auto-Intake Wiring
  const watchdogPath = path.join(EMAIL_ENGINE_DIR, 'catchup_nurture_watchdog.js');
  const loopPath = path.join(EMAIL_ENGINE_DIR, 'run_master_nurture_loop.js');
  if (fs.existsSync(watchdogPath) && fs.existsSync(loopPath)) {
    const wRaw = fs.readFileSync(watchdogPath, 'utf8');
    const lRaw = fs.readFileSync(loopPath, 'utf8');
    const validWatchdogCap = /MAX_24H_GLOBAL_LIMIT = 1700\b/.test(wRaw) || wRaw.includes('capCfg.effective24hCeiling');
    const validLoopCap = /MAX_24H_GLOBAL_LIMIT = 1700\b/.test(lRaw) || lRaw.includes('capCfg.effective24hCeiling');
    if (!validWatchdogCap || !validLoopCap) {
      issues += 1;
      console.error('  ❌ [DRIFT] email-campaign-engine MAX_24H_GLOBAL_LIMIT drifted from the 1,700/day Foresight ceiling!');
    } else {
      console.log('  ✅ [HARMONIZED] Shared Google Workspace Quota Guard (1,700/day Foresight ceiling + 300/day cross-venture reserve, owner-confirmed 2026-11-30)');
    }
  }
  const websiteAgentsPath = path.join(WEBSITE_ROOT, 'AGENTS.md');
  const websiteGeminiPath = path.join(WEBSITE_ROOT, 'GEMINI.md');
  if (fs.existsSync(websiteAgentsPath) && fs.existsSync(websiteGeminiPath)) {
    const gBuf = fs.readFileSync(websiteGeminiPath);
    const aBuf = fs.readFileSync(websiteAgentsPath);
    if (!gBuf.equals(aBuf)) {
      issues += 1;
      console.error('  ❌ [DRIFT] foresight-website GEMINI.md and AGENTS.md are not byte-for-byte identical!');
    } else {
      console.log('  ✅ [HARMONIZED] foresight-website GEMINI.md == AGENTS.md parity');
    }
  }
  const hgIntakePath = path.join(WEBSITE_ROOT, 'scripts', 'lib', 'homegauge-intake.mjs');
  if (!fs.existsSync(hgIntakePath)) {
    issues += 1;
    console.error('  ❌ [DRIFT] HomeGauge Auto-Intake module missing!');
  } else {
    console.log('  ✅ [HARMONIZED] HomeGauge IMAP/CSV Auto-Intake -> 24h Google Review & 11-Month Warranty Engine');
  }

  console.log(`\n[SUMMARY] Ecosystem Harmony Check complete: ${issues} drift issues across connected engines.\n`);
  if (issues > 0) process.exitCode = 1;
  return { issues };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  auditAndSyncEcosystemHarmony();
}
