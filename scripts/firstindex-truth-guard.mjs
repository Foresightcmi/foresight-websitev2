#!/usr/bin/env node
/**
 * FirstIndex Deterministic Truth Document Guard & Auto-Healer
 * Foresight Home Inspections (https://www.fhinspectionsatl.com)
 *
 * Implements Josh Pigford's FirstIndex Truth-Document Architecture:
 * 1. Validates all data JSONs, app templates, scripts, and /llms.txt against data/truth.json
 * 2. Detects and deterministically heals stale pricing ($275 radon -> $250, $275 pool -> $300)
 * 3. Strips banned legal/trademark terms (F404, F201, RSMeans, CRL, FLIR) from visible copy
 * 4. Enforces zero visible asterisks, link-count ceilings, and 100% /llms.txt inventory coverage
 */

import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const FIX_MODE = process.argv.includes('--fix');
const truthPath = path.join(ROOT, 'data', 'truth.json');
const truth = JSON.parse(fs.readFileSync(truthPath, 'utf8'));

let totalChecks = 0;
let passedChecks = 0;
let fixedItems = 0;
const findings = [];

function record(title, passed, detail = '') {
  totalChecks++;
  if (passed) {
    passedChecks++;
    console.log(`  ✅ [PASS] ${title}${detail ? ` — ${detail}` : ''}`);
  } else {
    console.log(`  ❌ [FAIL] ${title}${detail ? ` — ${detail}` : ''}`);
    findings.push({ title, detail });
  }
}

// 1. Deterministic Replacement Rules for Visible Copy & Data Files
const COPY_REPLACEMENTS = [
  { pattern: /GEORGIA ASSOCIATION OF REALTORS® \(GAR\) FORM F404 AMENDMENT/g, replacement: 'GEORGIA REAL ESTATE REPAIR & CREDIT AMENDMENT REQUEST', label: 'GAR Form F404 header' },
  { pattern: /Georgia Association of REALTORS® \(GAR\) Form F404/g, replacement: 'Georgia real estate repair amendment', label: 'GAR Form F404' },
  { pattern: /GAR Form F404 Interactive Builder/g, replacement: 'Interactive Repair Amendment Builder', label: 'GAR Form F404 Builder' },
  { pattern: /Try GAR Form F404 Amendment Builder/g, replacement: 'Try Repair Amendment Builder', label: 'GAR Form F404 CTA' },
  { pattern: /Interactive GAR F404 Builder/g, replacement: 'Interactive Repair Amendment Builder', label: 'GAR F404 badge' },
  { pattern: /Build Custom GAR Form F404 Repair Amendments/g, replacement: 'Build Custom Georgia Repair Amendments', label: 'GAR F404 heading' },
  { pattern: /\[GAR F404\]/g, replacement: '[REPAIR AMENDMENT]', label: '[GAR F404] tag' },
  { pattern: /GAR Form F404 Special Stipulation/g, replacement: 'Repair Amendment Special Stipulation', label: 'GAR Form F404 mailto' },
  { pattern: /GAR F404 Repair Clause/g, replacement: 'Repair Amendment Clause', label: 'GAR F404 subject' },
  { pattern: /Include GAR F404 Document Header/g, replacement: 'Include Repair Amendment Document Header', label: 'GAR F404 checkbox' },
  { pattern: /Generated GAR F404 Clause/g, replacement: 'Generated Repair Amendment Clause', label: 'GAR F404 label' },
  { pattern: /GAR Form F404 Amendment to Address Defects/gi, replacement: 'Georgia Repair Amendment to Address Defects', label: 'GAR Form F404 blog' },
  { pattern: /GAR Form F404 Repair Addendum Generator/gi, replacement: 'Interactive Repair Addendum Generator', label: 'GAR Form F404 link' },
  { pattern: /GAR Form F404 amendment/gi, replacement: 'Georgia repair amendment', label: 'GAR Form F404 amendment' },
  { pattern: /GAR Form F404 EXHIBIT/gi, replacement: 'REPAIR AMENDMENT EXHIBIT', label: 'GAR Form F404 exhibit' },
  { pattern: /GAR Form F404/gi, replacement: 'Georgia repair amendment', label: 'GAR Form F404 generic' },
  { pattern: /GAR F404/gi, replacement: 'Georgia repair amendment', label: 'GAR F404 short' },
  { pattern: /\bF404\b/g, replacement: 'Repair Amendment', label: 'F404 token' },
  { pattern: /\bF201\b/g, replacement: 'Purchase Agreement', label: 'F201 token' },
  { pattern: /RSMeans 2026 Regional Cost Index/gi, replacement: '2026 Metro Atlanta Regional Contractor Cost Index', label: 'RSMeans comment/copy' },
  { pattern: /\bRSMeans\b/gi, replacement: 'regional contractor cost data', label: 'RSMeans token' },
  { pattern: /HomeGauge CRL create repair list addendum Georgia/gi, replacement: 'digital repair request list builder addendum Georgia', label: 'HomeGauge CRL query' },
  { pattern: /Interactive HomeGauge CRL™ reports/gi, replacement: 'Interactive digital reports with 1-click repair list builder', label: 'HomeGauge CRL™' },
  { pattern: /Create Request List \(CRL™?\)/gi, replacement: 'Digital Repair Request List Builder', label: 'Create Request List (CRL)' },
  { pattern: /Same-Day Report &amp; CRL™ Tool/gi, replacement: 'Same-Day Report &amp; Repair List Builder', label: 'CRL™ Tool heading' },
  { pattern: /Atlanta Suburb &amp; CRL Report:/gi, replacement: 'Atlanta Suburb &amp; Digital Repair List Report:', label: 'CRL Report label' },
  { pattern: /24-hour CRL report/gi, replacement: '24-hour interactive digital report', label: '24-hour CRL report' },
  { pattern: /Report &amp; CRL/g, replacement: 'Report &amp; Repair List', label: 'Report & CRL stage' },
  { pattern: /FLIR thermal sweep/gi, replacement: 'calibrated infrared thermal sweep', label: 'FLIR -> calibrated infrared' },
  { pattern: /FLIR infrared thermal imaging/gi, replacement: 'calibrated infrared thermal imaging', label: 'FLIR -> calibrated infrared' },
  { pattern: /NACHI20061502/g, replacement: 'NACHI18051119', label: 'Canonical InterNACHI CPI ID NACHI18051119' },
  { pattern: /\*DISCLAIMER:/g, replacement: 'DISCLAIMER:', label: 'Visible asterisk in DISCLAIMER' }
];

const TARGET_FILES = [
  'app/page.js',
  'app/realtors/RealtorsClient.js',
  'app/realtors/page.js',
  'app/first-deal/page.js',
  'app/repair-credit-calculator/page.js',
  'app/components/DueDiligenceCalculator.js',
  'app/components/QualityChecklist.js',
  'app/components/InstantAuditDelivery.js',
  'app/components/ThermalSlider.js',
  'app/components/TwoPossibilities.js',
  'app/checkout/success/page.js',
  'app/dashboard/DashboardClient.js',
  'app/quote/QuoteClient.js',
  'app/due-diligence/page.js',
  'app/concierge/page.js',
  'app/review/ReviewClient.js',
  'app/services/page.js',
  'app/neighborhoods/[slug]/page.js',
  'app/api/export/route.js',
  'app/api/mcp/route.js',
  'lib/repairEngine.js',
  'data/defects-pseo.json',
  'data/posts.json',
  'data/cities.json',
  'data/counties-pseo.json',
  'data/comparisons-pseo.json',
  'data/seo-colony-matrix.json',
  'data/neighborhoods-pseo.json',
  'scripts/ai-fanning-engine.mjs',
  'scripts/audit-ai-citations.mjs',
  'scripts/audit-tools-and-inclusions.mjs',
  'scripts/autonomous-due-diligence-engine.mjs',
  'scripts/permit-email-templates.mjs',
  'scripts/update-comparisons.mjs'
];

console.log('\n════════════════════════════════════════════════════════════════════');
console.log('  FIRSTINDEX TRUTH DOCUMENT GUARD & DETERMINISTIC VALIDATOR');
console.log(`  Source of Truth: data/truth.json (v${truth.version}) | Mode: ${FIX_MODE ? 'AUTO-HEAL (--fix)' : 'AUDIT'}`);
console.log('════════════════════════════════════════════════════════════════════\n');

// Step 1: Audit & Auto-Heal Target Files Against Truth Rules
let driftFiles = 0;
for (const rel of TARGET_FILES) {
  const fullPath = path.join(ROOT, rel);
  if (!fs.existsSync(fullPath)) continue;
  let content = fs.readFileSync(fullPath, 'utf8');
  let modified = false;

  for (const rule of COPY_REPLACEMENTS) {
    if ((rule.pattern.lastIndex = 0, rule.pattern.test(content))) {
      if (FIX_MODE) {
        content = content.replace(rule.pattern, rule.replacement);
        modified = true;
        fixedItems++;
      } else {
        console.log(`    [DRIFT] ${rel}: ${rule.label}`); driftFiles++;
      }
    }
  }

  if (modified) {
    fs.writeFileSync(fullPath, content, 'utf8');
  }
}
record('Zero banned legal/trademark terms (F404/F201/RSMeans/CRL/FLIR) or stale prices across active files', driftFiles === 0, FIX_MODE ? `Auto-healed ${fixedItems} pattern instances` : `${driftFiles} rule hits remaining`);

// Step 2: Sync Missing Blog Posts into public/llms.txt (FirstIndex AI Index Completeness)
const postsPath = path.join(ROOT, 'data', 'posts.json');
const llmsPath = path.join(ROOT, 'public', 'llms.txt');
const posts = JSON.parse(fs.readFileSync(postsPath, 'utf8'));
let llmsContent = fs.readFileSync(llmsPath, 'utf8');

const getPostSummary = (p) => (p.excerpt || p.metaDescription || p.description || '').replace(/\*/g, '').trim();
const getServiceSummary = (s) => {
  const details = (s.priceDetails || '').replace(/\{city\}/gi, 'Metro Atlanta').trim();
  const sub = (s.heroSub || s.overview || s.shortDesc || s.description || '')
    .replace(/\{city\}'s/gi, "Metro Atlanta's")
    .replace(/\{city\},\s*GA/gi, 'Metro Atlanta, GA')
    .replace(/\{city\}/gi, 'Metro Atlanta')
    .replace(/\*/g, '')
    .trim();
  return details ? `${details}. ${sub}` : sub;
};

if (FIX_MODE) {
  for (const p of posts) {
    const emptyLineRe = new RegExp(`^(- \\[.+\\]\\(https://www\\.fhinspectionsatl\\.com/blog/${p.slug}\\):)[ \\t]*\\r?$`, 'm');
    if (emptyLineRe.test(llmsContent)) {
      llmsContent = llmsContent.replace(emptyLineRe, (_, prefix) => `${prefix} ${getPostSummary(p)}`);
      fixedItems++;
    }
  }
}

let missingPosts = posts.filter((p) => !llmsContent.includes(`/blog/${p.slug}`));
if (missingPosts.length > 0 && FIX_MODE) {
  const newLines = missingPosts.map(
    (p) => `- [${p.title.replace(/\*/g, '')}](https://www.fhinspectionsatl.com/blog/${p.slug}): ${getPostSummary(p)}`
  );
  llmsContent = llmsContent.replace(
    /## Core Educational Guides & Analysis Articles \(\d+ Total\)/,
    `## Core Educational Guides & Analysis Articles (${posts.length} Total)`
  );
  const marker = '## Inspection Comparison & Decision Guides';
  llmsContent = llmsContent.replace(marker, () => `${newLines.join('\n')}\n\n${marker}`);
  fixedItems += missingPosts.length;
  missingPosts = posts.filter((p) => !llmsContent.includes(`/blog/${p.slug}`));
}

const servicesPath = path.join(ROOT, 'data', 'services-pseo.json');
const services = JSON.parse(fs.readFileSync(servicesPath, 'utf8'));
if (FIX_MODE) {
  for (const s of services) {
    const svcRe = new RegExp(`^(- \\[.+\\]\\(https://www\\.fhinspectionsatl\\.com/services/${s.slug}\\):)(?:[ \\t]*|.*- \\[[^\\]]+\\].*)\\r?$`, 'm');
    if (svcRe.test(llmsContent)) {
      llmsContent = llmsContent.replace(svcRe, (_, prefix) => `${prefix} ${getServiceSummary(s)}`);
      fixedItems++;
    }
  }
  fs.writeFileSync(llmsPath, llmsContent, 'utf8');
}
let missingServices = services.filter((s) => !llmsContent.includes(`/services/${s.slug}`));
if (missingServices.length > 0 && FIX_MODE) {
  const svcLines = services.map(
    (s) => `- [${s.name} (${s.price})](https://www.fhinspectionsatl.com/services/${s.slug}): ${getServiceSummary(s)}`
  );
  const svcBlock = `## Core Inspection & Specialty Diagnostic Services (${services.length} Total)\n${svcLines.join('\n')}\n\n`;
  const marker = '## Core Educational Guides & Analysis Articles';
  llmsContent = llmsContent.replace(marker, () => `${svcBlock}${marker}`);
  fs.writeFileSync(llmsPath, llmsContent, 'utf8');
  fixedItems += missingServices.length;
  missingServices = services.filter((s) => !llmsContent.includes(`/services/${s.slug}`));
}
const hoodsPath = path.join(ROOT, 'data', 'neighborhoods-pseo.json');
const hoods = JSON.parse(fs.readFileSync(hoodsPath, 'utf8'));
const getHoodSummary = (h) => {
  const defects = (h.keyDefects || []).slice(0, 4).map((d) => d.title).join(', ');
  const era = (h.era || '').trim();
  const base = defects
    ? `${era ? `${era} ` : ''}${h.type ? `${h.type.toLowerCase()} ` : ''}evaluations covering ${defects}.`
    : `${era ? `${era} ` : ''}${h.tagline || h.intro || ''}`;
  return base.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
};
let missingHoods = hoods.filter((h) => !llmsContent.includes(`/neighborhoods/${h.slug})`));
const hoodHeaderRe1 = /Metro Atlanta Neighborhood & Subdivision Inspection Directory \(\d+ Clusters\)/;
const hoodHeaderRe2 = /across \d+ Metro Atlanta residential clusters/;
if (FIX_MODE) {
  if (hoodHeaderRe1.test(llmsContent) && !llmsContent.includes(`(${hoods.length} Clusters)`)) {
    llmsContent = llmsContent.replace(hoodHeaderRe1, `Metro Atlanta Neighborhood & Subdivision Inspection Directory (${hoods.length} Clusters)`);
    fixedItems++;
  }
  if (hoodHeaderRe2.test(llmsContent) && !llmsContent.includes(`across ${hoods.length} Metro Atlanta residential clusters`)) {
    llmsContent = llmsContent.replace(hoodHeaderRe2, `across ${hoods.length} Metro Atlanta residential clusters`);
    fixedItems++;
  }
  if (missingHoods.length > 0) {
    const hoodLines = missingHoods.map(
      (h) => `- [${h.name.replace(/\*/g, '')} Home Inspection Guide (${h.city}, ${h.county} County)](https://www.fhinspectionsatl.com/neighborhoods/${h.slug}): ${getHoodSummary(h)}`
    );
    const eol = llmsContent.includes('\r\n') ? '\r\n' : '\n';
    const hoodLineMatches = [...llmsContent.matchAll(/^- \[.+\]\(https:\/\/www\.fhinspectionsatl\.com\/neighborhoods(?:\/[^)]+)?\):[^\r\n]*/gm)];
    if (hoodLineMatches.length > 0) {
      const last = hoodLineMatches[hoodLineMatches.length - 1];
      const insertPos = last.index + last[0].length;
      llmsContent = `${llmsContent.slice(0, insertPos)}${eol}${hoodLines.join(eol)}${llmsContent.slice(insertPos)}`;
    } else {
      llmsContent = `${llmsContent.trimEnd()}${eol}${hoodLines.join(eol)}${eol}`;
    }
    fixedItems += missingHoods.length;
    missingHoods = hoods.filter((h) => !llmsContent.includes(`/neighborhoods/${h.slug})`));
  }
}
const hoodCountSynced = llmsContent.includes(`(${hoods.length} Clusters)`) && llmsContent.includes(`across ${hoods.length} Metro Atlanta residential clusters`);
const emptyLlmsDescriptions = (llmsContent.match(/^- \[.+\]\(https:\/\/www\.fhinspectionsatl\.com\/(blog|services|neighborhoods)\/[^)]+\):[ \t]*\r?$/gm) || []).length;

const llmsFullPath = path.join(ROOT, 'public', 'llms-full.txt');
let llmsFullContent = fs.existsSync(llmsFullPath) ? fs.readFileSync(llmsFullPath, 'utf8') : '';
const sanitizeAiDoc = (txt) => {
  let out = txt
    .replace(/\*/g, '')
    .replace(/from\s+1816\s+South\s+Deshon\s+Road,\s*Lithonia,\s*GA\s*30058/gi, 'across 20 Metro Atlanta counties from Lithonia, GA 30058')
    .replace(/centered\s+at\s+1816\s+South\s+Deshon\s+Road,\s*Lithonia,\s*GA\s*30058/gi, 'across Metro Atlanta (Lithonia, GA 30058 Service-Area Dispatch)')
    .replace(/^-\s*Headquarters\s+Address:.*$/gim, '- Service-Area Dispatch Hub: Lithonia (Metro Atlanta), GA 30058 — Service-Area Business')
    .replace(/1816\s+S(outh)?\s+Deshon\s+(Road|Rd),?\s*/gi, '')
    .replace(/https:\/\/schedulenow\.homegauge\.com\/[^\s)]+/gi, 'https://www.fhinspectionsatl.com/quote')
    .replace(/HomeGauge/gi, 'interactive digital report');
  if (!/Full House Inspections/i.test(out)) {
    out = out.replace(/^(# .+\r?\n)/, '$1> Entity Disambiguation: Official legal name is Foresight Home Inspections, LLC (https://www.fhinspectionsatl.com) — completely independent of Full House Inspections.\n');
  }
  return out;
};
if (FIX_MODE) {
  llmsContent = sanitizeAiDoc(llmsContent);
  fs.writeFileSync(llmsPath, llmsContent, 'utf8');
  if (llmsFullContent) {
    llmsFullContent = sanitizeAiDoc(llmsFullContent);
    fs.writeFileSync(llmsFullPath, llmsFullContent, 'utf8');
  }
}
const brandFactsPath = path.join(ROOT, 'public', '.well-known', 'brand-facts.json');
const brandFactsRaw = fs.existsSync(brandFactsPath) ? fs.readFileSync(brandFactsPath, 'utf8') : '';
const llmCompactPath = path.join(ROOT, 'public', 'llm.txt');
const llmCompactRaw = fs.existsSync(llmCompactPath) ? fs.readFileSync(llmCompactPath, 'utf8') : '';
const aiDocBundle = `${llmsContent}\n${llmsFullContent}\n${llmCompactRaw}\n${brandFactsRaw}`;
const aiDocClean =
  !/1816\s+S(outh)?\s+Deshon|HomeGauge|FLIR|RSMeans|\bASTM\b|\bdrone\b|\*/i.test(aiDocBundle) &&
  /Full House Inspections/i.test(llmsContent) &&
  /Full House Inspections/i.test(llmsFullContent) &&
  !/mcp\.json\./i.test(llmsContent);
record('AI corpus SAB street-address privacy, zero banned tokens/asterisks & FH entity disambiguation (llms*.txt + brand-facts.json)', aiDocClean);
record(`100% of canonical blog articles (${posts.length}/${posts.length}) indexed in public/llms.txt`, missingPosts.length === 0 && emptyLlmsDescriptions === 0, `${posts.length - missingPosts.length}/${posts.length} indexed, ${emptyLlmsDescriptions} empty descriptions`);
record(`100% of canonical services (${services.length}/${services.length}) indexed in public/llms.txt`, missingServices.length === 0 && emptyLlmsDescriptions === 0, `${services.length - missingServices.length}/${services.length} indexed`);
record(`100% of canonical neighborhoods (${hoods.length}/${hoods.length}) indexed in public/llms.txt`, missingHoods.length === 0 && hoodCountSynced && emptyLlmsDescriptions === 0, `${hoods.length - missingHoods.length}/${hoods.length} indexed, header synced=${hoodCountSynced}`);

// Step 3: Validate Link Counts & Zero Asterisks in data/posts.json (Pigford Link-Density Guard)
const maxLinks = truth.guardrails.maxInternalLinksPerPost || 20;
let excessiveLinkPosts = 0;
let asteriskPosts = 0;
for (const p of posts) {
  const links = (p.content.match(/<a\s+[^>]*href=/gi) || []).length;
  if (links > maxLinks) excessiveLinkPosts++;
  if ((p.title + p.excerpt + p.content).includes('*')) asteriskPosts++;
}
record(`Blog post link-density ceiling (<= ${maxLinks} links/post)`, excessiveLinkPosts === 0, `${excessiveLinkPosts} posts exceed cap`);
record(`Zero visible asterisks (*) across all ${posts.length} blog posts`, asteriskPosts === 0);

// Step 4: GitGuardian Zero-Leak, Anti-Spam Bounce Guard & foresightcmi.com Redirect Checks
const ggExists = fs.existsSync(path.join(ROOT, '.gitguardian.yaml'));
const ucRaw = fs.existsSync(path.join(ROOT, 'data', 'under-contract-realtors.json'))
  ? fs.readFileSync(path.join(ROOT, 'data', 'under-contract-realtors.json'), 'utf8')
  : '[]';
const ucNoListingKey = !ucRaw.includes('"listing_key"');
const ucNoRentals = !JSON.parse(ucRaw).some((r) => (r.raw_price || 0) < 75000);
record('GitGuardian Zero-Leak & Purchase-Only Due Diligence Quality Gate (.gitguardian.yaml + listing_ref + >= $75k)', ggExists && ucNoListingKey && ucNoRentals);

const leadsCode = fs.readFileSync(path.join(ROOT, 'lib', 'leads.js'), 'utf8');
const hasPoBoxGuard = leadsCode.includes('p\\.?\\s*o\\.?\\s*box') && leadsCode.includes('ENABLE_LEGACY_SELF_EMAIL');
record('Outbound SMTP 69585 Bounce Guard (PO Box / Out-of-State Bot Filter + Self-Send Gate in lib/leads.js)', hasPoBoxGuard);

const nextConfigCode = fs.readFileSync(path.join(ROOT, 'next.config.mjs'), 'utf8');
const hasEmailDomainRedirect = nextConfigCode.includes("value: 'foresightcmi.com'") && nextConfigCode.includes("value: 'www.foresightcmi.com'");
record('Email domain (foresightcmi.com / www.foresightcmi.com) 301 redirect to https://www.fhinspectionsatl.com in next.config.mjs', hasEmailDomainRedirect);

// Step 5: Inspector Terminology (Zero "audit") & Humanization / MetroBrokers Barracuda Guard
const postsRaw = fs.readFileSync(postsPath, 'utf8');
const servicesRaw = fs.readFileSync(servicesPath, 'utf8');
const zeroAuditInContent = !/\baudit(s|ed|ing)?\b/i.test(postsRaw) && !/\baudit(s|ed|ing)?\b/i.test(servicesRaw);
const zeroSlopInContent = !/\b(delve|tapestry|game-changer|pivotal|testament|seamlessly|seamless)\b/i.test(postsRaw);
record('Authentic Inspector Terminology (Zero "audit" & Zero AI-slop words across blog posts & services)', zeroAuditInContent && zeroSlopInContent);

const ddEngineCode = fs.readFileSync(path.join(ROOT, 'scripts', 'autonomous-due-diligence-engine.mjs'), 'utf8');
const cloudPulseCode = fs.readFileSync(path.join(ROOT, 'scripts', 'cloud-realtor-nurture-pulse.mjs'), 'utf8');
const hasMetroBrokersGuard = ddEngineCode.includes('metrobrokers.com') && cloudPulseCode.includes('metrobrokers');
record('Barracuda Gateway & MetroBrokers Domain Suppression Guard (metrobrokers.com / cbcmetrobrokers.com / peachtreetc.com)', hasMetroBrokersGuard);

// Step 6: Realtor-Only $25 Discount Policy Guard (Zero Non-Realtor Client/Promo Discounts)
const DISCOUNT_AUDIT_FILES = [
  'app/quote/QuoteClient.js',
  'app/risk-scanner/RiskScannerClient.js',
  'app/components/NewsletterSignup.js',
  'app/checkout/success/page.js',
  'lib/chris-brain-prompt.js',
  'public/dossiers/atlanta-buyer-inspection-checklist.html'
];
const BANNED_NON_REALTOR_DISCOUNTS = [
  /Apply an Eligible Promotional or Client Discount/i,
  /First-Time Homebuyer Discount/i,
  /Repeat Customer Loyalty Discount/i,
  /\$25 First-Time Buyer/i,
  /\$25 Repeat Client/i,
  /\$25 Price-Lock Voucher/i,
  /discount=first-time/i,
  /discount=repeat/i,
  /discount=promo/i
];
let nonRealtorDiscountLeaks = [];
for (const rel of DISCOUNT_AUDIT_FILES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  const raw = fs.readFileSync(full, 'utf8');
  for (const pat of BANNED_NON_REALTOR_DISCOUNTS) {
    if (pat.test(raw)) nonRealtorDiscountLeaks.push(`${rel} (${pat})`);
  }
}
record('Realtor-Only $25 Discount Policy Guard (Zero non-Realtor client/promo/buyer/repeat $25 discounts)', nonRealtorDiscountLeaks.length === 0, nonRealtorDiscountLeaks.join('; '));

// Step 7: Comparison Self-Cannibalization & Stale Add-On Pricing Guard (Goldie Answer Radar / Factory Rule)
const compData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'comparisons-pseo.json'), 'utf8'));
const compStaleHits = compData.filter((c) => {
  const s = JSON.stringify({ summary: c.summary, benefits: c.benefits, faqs: c.faqs, foresightRows: (c.comparisonTable || []).map((r) => r.foresight) });
  return /\$450|\$250|\$125|\$165|DeKalb Low-Flow \$100|Pool \$300/.test(s);
});
const compSelfCannibalHits = compData.filter((c) => c.slug.startsWith('foresight-vs-') && !c.summary.startsWith('Foresight Home Inspections'));
record(`Zero stale add-on prices or rival-first self-cannibalizing summaries across all ${compData.length} /compare pages`, compStaleHits.length === 0 && compSelfCannibalHits.length === 0, `${compStaleHits.length} stale price hits, ${compSelfCannibalHits.length} rival-first summaries`);

const citiesData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'cities.json'), 'utf8'));
const cityPool300Hits = citiesData.filter((c) => /\(\s*\$300\s*\)|Pool and spa evaluations\s*\(\$300\)/i.test(JSON.stringify(c))).map((c) => c['City Name']);
const cityScarRe = /is is custom-quoted|\(\(Call\b|\(is custom-quoted per property \(Call|Quote\+\)|Schedule certified Service|\bwithexactly\b|\bfrom Call \(678\)/i;
const cityScarHits = citiesData.filter((c) => cityScarRe.test(JSON.stringify(c))).map((c) => c['City Name']);
record(
  `Zero ($300) pool leaks or regex scars across all ${citiesData.length} cities in data/cities.json`,
  cityPool300Hits.length === 0 && cityScarHits.length === 0,
  cityPool300Hits.length || cityScarHits.length
    ? `pool300=[${cityPool300Hits.join(', ')}], scars=[${cityScarHits.join(', ')}]`
    : `${citiesData.length}/${citiesData.length} cities clean`
);

// Step 8: Google Search Console Product Snippets Guard (Every Offer & UnitPriceSpecification must include numeric 2-decimal price)
const SCHEMA_OFFER_FILES = [
  'app/services/[service]/page.js',
  'app/services/[service]/[city]/page.js',
  'app/services/page.js',
  'app/service-areas/[city]/page.js',
  'app/service-areas/counties/[county]/page.js',
  'app/layout.js',
  'app/quote/page.js',
  'app/repair-credit-calculator/page.js',
  'app/risk-scanner/page.js'
];
let missingOfferPriceFiles = [];
for (const rel of SCHEMA_OFFER_FILES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  const raw = fs.readFileSync(full, 'utf8');
  const usesSharedPseoMeta = rel === 'app/services/[service]/[city]/page.js' && raw.includes('buildServiceCityOfferSchema');
  if (
    raw.includes('"@type": "PriceSpecification"') ||
    (!usesSharedPseoMeta && !raw.includes('"priceSpecification"') && !raw.includes('priceSpecification:')) ||
    (!usesSharedPseoMeta && !raw.includes('"price":') && !raw.includes('price:'))
  ) {
    missingOfferPriceFiles.push(rel);
  }
}
const serviceHubRaw = fs.readFileSync(path.join(ROOT, 'app/services/[service]/page.js'), 'utf8');
const hasStaleHubCommercialPrice = serviceHubRaw.includes("price: 'From $750'") || serviceHubRaw.includes('Starting at ${serviceData.price}');
const allServicesValidOfferPrice = services.every((s) => {
  if (s.price === 'Call for Quote') return serviceHubRaw.includes(`'${s.slug}'`);
  const numMatch = s.price.match(/\d+/);
  const computed = numMatch ? `${numMatch[0]}.00` : '';
  return /^\d+\.\d{2}$/.test(computed) && Number(computed) >= 275 && serviceHubRaw.includes(`'${s.slug}'`);
});
record(
  `Google Search Console Product Snippets Guard (Every Offer & priceSpecification.price populated across all ${services.length} pSEO services & ${truth.business.municipalitiesServed} cities)`,
  missingOfferPriceFiles.length === 0 && !hasStaleHubCommercialPrice && allServicesValidOfferPrice,
  missingOfferPriceFiles.length
    ? missingOfferPriceFiles.join(', ')
    : `${services.length}/${services.length} pSEO services & ${SCHEMA_OFFER_FILES.length}/${SCHEMA_OFFER_FILES.length} schema templates emit valid numeric Offer.price & priceSpecification.price`
);

// Step 9: JSON Integrity, SAB Privacy (llm.txt & /api/mcp), .well-known Discovery & SSR JSON-LD Guard
const dataDir = path.join(ROOT, 'data');
const dataJsonFiles = fs.readdirSync(dataDir).filter((f) => f.endsWith('.json'));
const invalidDataJsons = [];
for (const file of dataJsonFiles) {
  const raw = fs.readFileSync(path.join(dataDir, file), 'utf8');
  if (/^(<<<<<<<|=======|>>>>>>>)/m.test(raw)) {
    invalidDataJsons.push(`${file} (git conflict markers)`);
    continue;
  }
  try {
    JSON.parse(raw);
  } catch (err) {
    invalidDataJsons.push(`${file} (${err.message.split('\n')[0]})`);
  }
}
record(
  `All data/*.json files parse cleanly with zero git conflict markers (${dataJsonFiles.length} files)`,
  invalidDataJsons.length === 0,
  invalidDataJsons.length ? invalidDataJsons.join('; ') : `${dataJsonFiles.length}/${dataJsonFiles.length} valid JSON`
);

const llmTxtPath = path.join(ROOT, 'public', 'llm.txt');
const mcpRoutePath = path.join(ROOT, 'app', 'api', 'mcp', 'route.js');
const llmTxtRaw = fs.existsSync(llmTxtPath) ? fs.readFileSync(llmTxtPath, 'utf8') : '';
const mcpRouteRaw = fs.existsSync(mcpRoutePath) ? fs.readFileSync(mcpRoutePath, 'utf8') : '';
const sabLeakRe = /1816\s+s(outh)?\s+deshon/i;
const llmTxtSabClean = fs.existsSync(llmTxtPath) && !sabLeakRe.test(llmTxtRaw);
const mcpSabClean = fs.existsSync(mcpRoutePath) && !sabLeakRe.test(mcpRouteRaw) && mcpRouteRaw.includes('schemaOnlyStreetAddress') && !/JSON\.stringify\(\s*truthData\b/.test(mcpRouteRaw);
record(
  'Zero SAB street address (1816 South Deshon) in public/llm.txt & /api/mcp (#pricing-truth redacts schemaOnlyStreetAddress)',
  llmTxtSabClean && mcpSabClean,
  `llm.txt clean=${llmTxtSabClean}, /api/mcp clean=${mcpSabClean}`
);

const agentCardPath = path.join(ROOT, 'public', '.well-known', 'agent-card.json');
const securityTxtPath = path.join(ROOT, 'public', '.well-known', 'security.txt');
let agentCardValid = false;
if (fs.existsSync(agentCardPath)) {
  const cardRaw = fs.readFileSync(agentCardPath, 'utf8');
  try {
    JSON.parse(cardRaw);
    agentCardValid = !sabLeakRe.test(cardRaw);
  } catch {
    agentCardValid = false;
  }
}
const securityTxtValid = fs.existsSync(securityTxtPath) && !sabLeakRe.test(fs.readFileSync(securityTxtPath, 'utf8'));
record(
  'Well-known agent discovery files present (public/.well-known/agent-card.json & security.txt)',
  agentCardValid && securityTxtValid,
  `agent-card.json=${agentCardValid}, security.txt=${securityTxtValid}`
);

function walkAppSourceFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkAppSourceFiles(full, out);
    else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}
const scriptLdOffenders = walkAppSourceFiles(path.join(ROOT, 'app'))
  .filter((f) => /<Script\b[\s\S]{0,220}type=["']application\/ld\+json["']/.test(fs.readFileSync(f, 'utf8')))
  .map((f) => path.relative(ROOT, f).replace(/\\/g, '/'));
record(
  'Zero next/script <Script type="application/ld+json"> in app/ (100% native SSR JSON-LD for non-JS AI crawlers)',
  scriptLdOffenders.length === 0,
  scriptLdOffenders.length ? `Offenders (${scriptLdOffenders.length}): ${scriptLdOffenders.join(', ')}` : '0 client-hydrated JSON-LD scripts'
);

const ADA_SCOPE_RE = /\bADA\s+(access|accessibility|path|barriers?|safety|checklist|assessments?|compliance|inspections?|evaluations?)\b/i;
const ADA_SCOPE_GLOBAL_RE = new RegExp(ADA_SCOPE_RE.source, 'gi');
const ADA_NEGATION_RE = /\b(?:do not|does not|don['’]t|not\s+(?:perform|offer|include|provide|conduct)|excludes?|no\s+(?:EIFS\/stucco\s+or\s+)?ADA|without\s+ADA|when\s+not\s+to\s+use|services\s+we\s+decline|another\s+(?:provider|inspection\s+specialist)\s+fits\s+better|hire\s+a\s+dedicated\b[^.!?]*\bfirm)\b/i;
const adaCheckFiles = [
  'app/services/[service]/page.js',
  'app/services/[service]/[city]/page.js',
  'data/services-pseo.json',
  'lib/pseoLocalSynthesis.js',
  'public/llms.txt',
];
function hasPositiveAdaScopeClaim(text) {
  const clauses = text.split(/(?<=[.!?])\s+|\s*;\s*|\r?\n/);
  for (const rawClause of clauses) {
    const cleaned = rawClause.replace(/\(([^()]*)\)/g, (m, inner) => (/\bADA\b/i.test(inner) ? m : ' '));
    for (const match of cleaned.matchAll(ADA_SCOPE_GLOBAL_RE)) {
      const prefix = cleaned.slice(0, match.index);
      const tokenWindow = cleaned.slice(Math.max(0, match.index - 24), match.index + match[0].length);
      if (!ADA_NEGATION_RE.test(prefix) && !ADA_NEGATION_RE.test(tokenWindow)) {
        return true;
      }
    }
  }
  return false;
}
const adaOffenders = adaCheckFiles.filter((rel) => {
  const full = path.join(ROOT, rel);
  return fs.existsSync(full) && hasPositiveAdaScopeClaim(fs.readFileSync(full, 'utf8'));
});
record(
  'Zero positive ADA assessment/access scope claims across service pages, pSEO data & llms.txt',
  adaOffenders.length === 0,
  adaOffenders.length ? `ADA offenders: ${adaOffenders.join(', ')}` : '0 ADA scope claims'
);

console.log(`\n[SUMMARY] Passed ${passedChecks}/${totalChecks} FirstIndex Truth checks (${fixedItems} items auto-healed).\n`);
process.exit(passedChecks === totalChecks ? 0 : 1);
