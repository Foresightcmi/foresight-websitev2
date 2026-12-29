/**
 * Competitor Ad-Hook Spy & Social-Engager Signal Extractor (Zero-Cost, Real-Data Only)
 * - Enforces Rule 6 (requires source_url + retrieved_on; drops unsourced rows)
 * - Enforces Rule 8 & outbound suppression firewall (Ansley, Chapman Group, Amy Fuchs, rival inspectors, unsubscribed)
 * - Generates neighbor-voice counter-hooks strictly aligned to data/truth.json
 */

const RIVAL_INSPECTOR_RE = /\b(amerispec|bpg\s+inspections|harmony\s+home\s+inspection|atlanta\s+city\s+home\s+inspections|ally\s+property\s+inspections|atlanta\s+premier\s+home|residential\s+inspector\s+of\s+america|protech\s+home|top\s+to\s+bottom\s+inspection|property\s+inspectors\s+of\s+atlanta|providence\s+inspections|atlanta\s*metro\s*home\s*inspectors|uptown\s+home\s+inspections|goodlook\s*home\s*inspection|pillar\s+to\s+post|win\s+home\s+inspection|housemaster|brickkicker)\b/i;

const SUPPRESSED_DOMAIN_RE = /(?:^|[@.\s])(ansleyre\.com|ansleyatlanta\.com|metrobrokers\.com|cbcmetrobrokers\.com|cgrealtyinc\.com|peachtreetc\.com)\b/i;
const SUPPRESSED_NAME_RE = /\b(ansley|chapman\s+group|amy\s*fuchs|joe\s*chapman)\b/i;
const OWN_BRAND_RE = /\b(foresight\s+home\s+inspections|fhinspectionsatl|christopher[- ]boykin)\b/i;

const HOOK_CATEGORIES = [
  {
    key: 'new_construction',
    re: /\b(new\s*(?:build|construction)|pre-?drywall|builder|punch\s*list|11[- ]?month|phase\s*1)\b/i,
    blindSpot: 'Many low-bid or municipal walkthroughs rush framing before insulation goes up and skip disconnected ducts, flashing, or hidden truss gaps.',
    counterTemplate: (p, w, slogan) =>
      `Building in Metro Atlanta? Municipal code checks take minutes and miss punch-list repairs. Foresight sends two certified inspectors for Phase 1 Pre-Drywall (From ${p.preDrywall}) and Final New Construction (From ${p.newConstruction}), with same-day photo lists and up to ${w.combinedProtection} in combined protection. ${slogan}`,
  },
  {
    key: 'crawlspace_moisture',
    re: /\b(crawl\s*space|basement|moisture|drainage|foundation|grading|mold|water\s+intrusion|fungal|damp)\b/i,
    blindSpot: 'Generic visual walk-throughs often avoid tight Georgia crawlspaces and skip calibrated infrared moisture checks.',
    counterTemplate: (p, w, slogan) =>
      `Georgia red clay pushes water straight toward crawlspaces and foundations. Foresight puts two certified inspectors on every home (Homes From ${p.singleFamily}, Condos From ${p.condo}) with full accessible crawlspace entry, infrared moisture scans, and up to ${w.combinedProtection} in combined protection. ${slogan}`,
  },
  {
    key: 'thermal_aerial',
    re: /\b(thermal|infrared|roof|aerial|drone|camera|moisture\s+scan|leak)\b/i,
    blindSpot: 'Many regional franchises charge extra upcharges for infrared thermal cameras or rely on binoculars from the driveway.',
    counterTemplate: (p, w, slogan) =>
      `Skipping roof flashings or charging extra for infrared scans leaves buyers guessing. Foresight includes calibrated infrared thermal imaging and 4K aerial roof views at no extra charge on full inspections (Homes From ${p.singleFamily}, Condos From ${p.condo}) with up to ${w.combinedProtection} in combined protection. ${slogan}`,
  },
  {
    key: 'turnaround',
    re: /\b(same[- ]?day|24[- ]?hour|fast\s+report|turnaround|quick|schedule|slot|weekend)\b/i,
    blindSpot: 'Fast promises from one rushed inspector create solo fatigue and missed mechanical or roof issues.',
    counterTemplate: (p, w, slogan) =>
      `Fast should never mean rushed. Foresight sends two certified inspectors working in parallel (Homes From ${p.singleFamily}, Condos From ${p.condo}) so your same-day report stays thorough without solo fatigue, backed by up to ${w.combinedProtection} in combined protection. ${slogan}`,
  },
  {
    key: 'warranty',
    re: /\b(warranty|guarantee|deductible|honor\s+guarantee|buyback|protection)\b/i,
    blindSpot: 'Solo operators frequently carry only basic E&O coverage with no $0-deductible buyer warranty or 11-month builder checkup path.',
    counterTemplate: (p, w, slogan) =>
      `Check the fine print before hiring on price alone. Foresight backs qualifying full inspections (Homes From ${p.singleFamily}, Condos From ${p.condo}) with up to ${w.combinedProtection} in combined zero-deductible Elite Master Warranty and InterNACHI Honor Guarantee protection. ${slogan}`,
  },
  {
    key: 'realtor_speed',
    re: /\b(realtor|agent|due\s+diligence|closing|amendment|repair\s+list|seller|pre-?listing)\b/i,
    blindSpot: 'Slow solo scheduling and messy PDFs squeeze Georgia due-diligence windows for buyers and agents.',
    counterTemplate: (p, w, slogan) =>
      `Tight Georgia due-diligence clocks need two sets of eyes and fast answers. Foresight deploys two certified inspectors per property (Homes From ${p.singleFamily}, Condos From ${p.condo}, Pre-Drywall From ${p.preDrywall}), delivers interactive digital reports the same day, and backs qualifying homes with up to ${w.combinedProtection} in protection. ${slogan}`,
  },
  {
    key: 'pricing',
    re: /\b(price|cost|cheap|fee|quote|rate|how\s+much|discount|affordable|budget|\$\d+)\b/i,
    blindSpot: 'Teaser base quotes often hide add-on charges for thermal imaging, aerial roof views, or weak single-inspector coverage.',
    counterTemplate: (p, w, slogan) =>
      `Watch for teaser quotes that tack on thermal and roof photo fees later. Foresight posts clear starting rates upfront: Homes From ${p.singleFamily}, Condos From ${p.condo}, Pre-Drywall From ${p.preDrywall}, with two certified inspectors, free thermal and 4K aerial roof views, and up to ${w.combinedProtection} in combined protection. ${slogan}`,
  },
];

const BANNED_CLEAN_RULES = [
  [/\b4K\s+aerial\s+drone\b/gi, '4K aerial roof views'],
  [/\bdrone\b/gi, '4K aerial roof view'],
  [/\bFLIR\b/gi, 'calibrated infrared'],
  [/\bRSMeans\b/gi, 'regional contractor cost data'],
  [/\bHomeGauge\b/gi, 'interactive digital report'],
  [/\bGAR\s+Form\s+F404\b|\bForm\s+F404\b|\bF404\b/gi, 'Georgia Repair Amendment'],
  [/\bF201\b/gi, 'Purchase Agreement'],
  [/\b(delve|tapestry|game-changer|pivotal|testament|seamlessly|seamless|alarmist|non-alarmist)\b/gi, ''],
  [/\baudit(s|ed|ing)?\b/gi, 'check'],
  [/\*/g, ''],
];

function cleanCopy(text = '') {
  let out = String(text || '');
  for (const [pat, rep] of BANNED_CLEAN_RULES) {
    out = out.replace(pat, rep);
  }
  return out.replace(/\s{2,}/g, ' ').trim();
}

function hasValidSource(rec) {
  const url = String(rec?.source_url || '').trim();
  const ret = String(rec?.retrieved_on || '').trim();
  return /^https?:\/\/\S+/i.test(url) && ret.length >= 8;
}

function resolveTruthAnchors(truth = {}) {
  const pricing = {
    singleFamily: truth?.pricing?.singleFamily || '$345',
    condo: truth?.pricing?.condo || '$295',
    preDrywall: truth?.pricing?.preDrywall || '$275',
    newConstruction: truth?.pricing?.newConstruction || '$345',
  };
  const warranties = {
    eliteMasterWarranty: truth?.business?.warranties?.eliteMasterWarranty || '$10,000',
    internachiHonorGuarantee: truth?.business?.warranties?.internachiHonorGuarantee || '$25,000',
    combinedProtection: truth?.business?.warranties?.combinedProtection || '$35,000',
  };
  const closingSlogan = truth?.brandStandards?.closingSlogan || 'Hindsight is expensive... call Foresight!';
  return { pricing, warranties, closingSlogan };
}

function classifyHookCategory(blob) {
  for (const cat of HOOK_CATEGORIES) {
    if (cat.re.test(blob)) return cat;
  }
  return HOOK_CATEGORIES.find((c) => c.key === 'pricing');
}

/**
 * Extracts competitor/market hook insights and writes truth-anchored counter-hooks.
 * Drops any record lacking source_url or retrieved_on (Rule 6).
 */
export function extractCompetitorAdHooks(records = [], truth = {}) {
  if (!Array.isArray(records) || records.length === 0) return [];
  const { pricing, warranties, closingSlogan } = resolveTruthAnchors(truth);
  const seen = new Set();
  const out = [];

  for (const rec of records) {
    if (!hasValidSource(rec)) continue;
    const sourceUrl = String(rec.source_url).trim();
    const retrievedOn = String(rec.retrieved_on).trim();
    const rawBlob = `${rec.title || ''} ${rec.excerpt || ''} ${rec.text || ''} ${rec.hook_headline || ''}`.trim();
    if (!rawBlob) continue;

    const category = classifyHookCategory(rawBlob);
    const dedupKey = `${sourceUrl}|${category.key}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);

    const isRival = RIVAL_INSPECTOR_RE.test(`${rec.author || ''} ${rawBlob}`);
    const counterHook = cleanCopy(category.counterTemplate(pricing, warranties, closingSlogan));

    out.push({
      id: `comp_hook_${category.key}_${out.length + 1}`,
      category: category.key,
      is_rival_mention: isRival,
      competitor_or_source: cleanCopy(rec.author || rec.platform || 'public_market_signal').slice(0, 80),
      source_headline: cleanCopy(rec.title || rawBlob).slice(0, 140),
      blind_spot: cleanCopy(category.blindSpot),
      counter_hook: counterHook,
      pricing_anchors: {
        singleFamily: `From ${pricing.singleFamily}`,
        condo: `From ${pricing.condo}`,
        preDrywall: `From ${pricing.preDrywall}`,
        combinedProtection: warranties.combinedProtection,
      },
      source_url: sourceUrl,
      retrieved_on: retrievedOn,
    });
  }

  return out;
}

function isSuppressedEngager(rec, suppressedSet) {
  const email = String(rec?.email || rec?.verified_contact?.email || '').trim().toLowerCase();
  const domain = email.includes('@') ? email.split('@')[1] : '';
  const author = String(rec?.author || rec?.channel_author || '').trim();
  const blob = `${email} ${author} ${rec?.company || ''} ${rec?.brokerage || ''} ${rec?.title || ''} ${rec?.excerpt || ''} ${rec?.text || ''}`.trim();

  if (email && suppressedSet.has(email)) return true;
  if (domain && suppressedSet.has(domain)) return true;
  if (author && suppressedSet.has(author.toLowerCase())) return true;
  if (SUPPRESSED_DOMAIN_RE.test(blob)) return true;
  if (SUPPRESSED_NAME_RE.test(blob)) return true;
  if (RIVAL_INSPECTOR_RE.test(blob)) return true;
  if (OWN_BRAND_RE.test(`${rec?.source_url || ''} ${author}`)) return true;

  for (const entry of suppressedSet) {
    const clean = String(entry || '').trim().toLowerCase();
    if (!clean) continue;
    if (clean.includes('@') && email === clean) return true;
    if (clean.startsWith('@') && email.endsWith(clean)) return true;
  }
  return false;
}

function scoreEngagerIntent(rec, blob) {
  let score = 20;
  const tags = [];
  if (/\b(recommend|looking\s+for|need\s+(?:a|an)|who\s+do\s+you\s+use)\b/i.test(blob)) {
    score += 25;
    tags.push('active_request');
  }
  if (/\b(due\s+diligence|under\s+contract|closing\s+soon|repair\s+amendment|option\s+period)\b/i.test(blob)) {
    score += 20;
    tags.push('due_diligence');
  }
  if (/\b(new\s*(?:build|construction)|pre-?drywall|11[- ]?month\s+warranty)\b/i.test(blob)) {
    score += 15;
    tags.push('new_construction');
  }
  if (/\b(crawl\s*space|sewer|radon|foundation|roof|thermal|pre-?listing)\b/i.test(blob)) {
    score += 10;
    tags.push('high_ticket_scope');
  }
  if (/\b(realtor|agent|broker|buyer\s+specialist|investor)\b/i.test(blob)) {
    score += 10;
    tags.push('referral_partner');
  }
  if (rec?.is_fresh_72h) {
    score += 10;
    tags.push('fresh_72h');
  }
  if (/\b(atlanta|marietta|decatur|alpharetta|gwinnett|cobb|dekalb|fulton|forsyth|cherokee|peachtree|roswell|dunwoody|mcdonough|norcross|snellville|lilburn|acworth|cumming|dallas)\b/i.test(blob)) {
    score += 10;
    tags.push('metro_atlanta');
  }
  return { score: Math.min(100, Math.max(0, score)), tags };
}

/**
 * Scores public social engagers 0-100 while strictly suppressing excluded brokerages,
 * named suppressed contacts, rival inspectors, and callers in suppressedSet.
 */
export function extractSocialEngagerSignals(records = [], { suppressedSet = new Set() } = {}) {
  if (!Array.isArray(records) || records.length === 0) return [];
  const normSuppressed = new Set(
    [...(suppressedSet || [])].map((v) => String(v || '').trim().toLowerCase()).filter(Boolean)
  );
  const seen = new Set();
  const out = [];

  for (const rec of records) {
    if (!hasValidSource(rec)) continue;
    if (isSuppressedEngager(rec, normSuppressed)) continue;
    const sourceUrl = String(rec.source_url).trim();
    if (seen.has(sourceUrl)) continue;
    seen.add(sourceUrl);

    const blob = `${rec.author || rec.channel_author || ''} ${rec.title || ''} ${rec.excerpt || ''} ${rec.text || ''}`.trim();
    const { score, tags } = scoreEngagerIntent(rec, blob);
    const platform = String(rec.platform || rec.medium || 'public_web').toLowerCase();

    out.push({
      platform,
      author: cleanCopy(rec.author || rec.channel_author || 'Public Thread Participant').slice(0, 80),
      title: cleanCopy(rec.title || 'Metro Atlanta Home Inspection Thread').slice(0, 140),
      score,
      intent_tags: tags,
      recommended_action: score >= 70 ? 'priority_cmi_reply_draft' : score >= 45 ? 'educational_reply_draft' : 'monitor',
      source_url: sourceUrl,
      retrieved_on: String(rec.retrieved_on).trim(),
    });
  }

  return out.sort((a, b) => b.score - a.score);
}
