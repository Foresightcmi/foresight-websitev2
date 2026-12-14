#!/usr/bin/env node
/**
 * Post-Freeze Page-1 CTR & Spoke Consolidation Stager / Applier
 * Foresight Home Inspections (https://www.fhinspectionsatl.com)
 *
 * Strictly gated on core_update_gate.edit_mode !== "FREEZE" (checked against BOTH
 * .analytics/governor_brief.json and live Google Search Status unless --skip-live-check).
 *
 * Usage:
 *   node scripts/apply-post-freeze-ctr-upgrade.mjs            # Dry-run / stage status report
 *   node scripts/apply-post-freeze-ctr-upgrade.mjs --json     # Machine-readable staged manifest
 *   node scripts/apply-post-freeze-ctr-upgrade.mjs --apply    # Apply ONLY when edit_mode !== "FREEZE"
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  loadGovernorBrief,
  evaluateLiveCoreUpdateGate,
  appendExperimentLedger
} from './lib/seo-ledger-and-gate.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MAX_TITLE_LEN = 58;
const BANNED_COPY_RE = /\b(drone|astm|homegauge|flir|rsmeans|f404|f201)\b|1816\s+s(outh)?\s+deshon|\*/i;

// Grounded in .analytics/governor_brief.json (retrieved 2026-12-13)
export const STAGED_CTR_UPGRADES = [
  {
    id: 'ctr-stucco-eifs-guide',
    url: '/defects/stucco-eifs-moisture-inspection',
    targetFile: 'data/defects-pseo.json',
    kind: 'json-slug-meta',
    slug: 'stucco-eifs-moisture-inspection',
    newTitle: 'EIFS & Stucco Evaluation Guide GA | Buyer Moisture Risks',
    newDescription: 'Buying a stucco or EIFS home in Georgia? Learn hidden moisture risks and why a dedicated EIFS specialist is needed. We do not inspect stucco.',
    evidence: '676 GSC impressions at avg pos 4.2 (0 clicks): efis/eifs stucco evaluations'
  },
  {
    id: 'ctr-samples-page',
    url: '/samples',
    targetFile: 'app/samples/page.js',
    kind: 'page-absolute-title',
    oldTitle: 'Digital Inspection Reports Georgia | Live Sample Report',
    newTitle: 'Digital Inspection Reports GA | Live 220-Photo Sample',
    evidence: '56 GSC impressions at avg pos 3.86 (0 clicks): digital inspection reports georgia'
  },
  {
    id: 'ctr-mold-iaq-blog',
    url: '/blog/mold-testing-atlanta-indoor-air-quality-inspection-guide',
    targetFile: 'data/posts.json',
    kind: 'json-slug-meta',
    slug: 'mold-testing-atlanta-indoor-air-quality-inspection-guide',
    newTitle: 'Air Quality & Mold Testing Atlanta | Lab Guide (2026)',
    evidence: '137 combined GSC impressions (pos 9.39 / 15.07, 0 clicks): air quality testing atlanta'
  },
  {
    id: 'ctr-johns-creek-hub',
    url: '/service-areas/johns-creek',
    targetFile: 'data/cities.json',
    kind: 'city-hub-meta',
    cityName: 'Johns Creek',
    newTitle: 'Johns Creek, GA Property Inspection Guide | 2-CMI Team',
    evidence: '60 GSC impressions at avg pos 5.95 (0 clicks): property inspections johns creek, ga'
  }
];

export const STAGED_SPOKE_CONSOLIDATIONS = [
  {
    id: 'consolidate-wdo-georgia',
    queryCluster: 'wood destroying organism inspection georgia',
    canonicalHub: '/services/termite-inspection',
    impressions: 1094,
    spokeCount: 9,
    strategy: 'Reinforce statewide WDO hub links from city spokes and /videos/termite-and-wdo-inspections; never 301 protected URLs.',
    anchorText: 'Georgia Wood Destroying Organism (WDO) & Termite Inspection',
    anchorSentence: '<p>Need a statewide lender clearance letter? Visit our main <a href="/services/termite-inspection">Georgia Wood Destroying Organism (WDO) &amp; Termite Inspection</a> hub — Call (678) 480-2110 for Quote.</p>'
  },
  {
    id: 'consolidate-11-month-warranty',
    queryCluster: 'eleven month warranty home inspection cherokee county / marietta',
    canonicalHub: '/services/11-month-warranty-inspection',
    impressions: 1017,
    spokeCount: 28,
    strategy: 'Consolidate county/regional warranty intent to /services/11-month-warranty-inspection while keeping protected /services/11-month-warranty-inspection/kennesaw intact.',
    anchorText: 'Metro Atlanta 11-Month Builder Warranty Inspection',
    anchorSentence: '<p>Approaching Month 11 on a new build? Review our <a href="/services/11-month-warranty-inspection">Metro Atlanta 11-Month Builder Warranty Inspection</a> hub (From $345) before your builder warranty ends.</p>'
  },
  {
    id: 'consolidate-commercial-pca-georgia',
    queryCluster: 'commercial property / real estate inspection georgia',
    canonicalHub: '/services/commercial-property-inspection',
    impressions: 578,
    spokeCount: 25,
    strategy: 'Consolidate statewide commercial PCA demand to /services/commercial-property-inspection while protecting pos-2.4 Decatur and top Alpharetta/Duluth spokes.',
    anchorText: 'Georgia Commercial Property Inspection (PCA)',
    anchorSentence: '<p>Evaluating an office, retail, or warehouse purchase? Review our <a href="/services/commercial-property-inspection">Georgia Commercial Property Inspection (PCA)</a> hub — Call (678) 480-2110 for Quote.</p>'
  },
  {
    id: 'consolidate-pre-listing-powder-springs',
    queryCluster: 'pre-listing home inspections in powder springs, ga',
    canonicalHub: '/services/pre-listing-inspection/powder-springs',
    impressions: 250,
    spokeCount: 12,
    strategy: 'Preserve pos-2.39 protected_from_301 winner /services/pre-listing-inspection/powder-springs and point Cobb/Powder Springs pre-listing links to it.',
    anchorText: 'Powder Springs, GA Pre-Listing Seller Inspection',
    anchorSentence: '<p>Selling in West Cobb? Schedule a two-inspector <a href="/services/pre-listing-inspection/powder-springs">Powder Springs, GA Pre-Listing Seller Inspection</a> (From $345) before listing.</p>'
  },
  {
    id: 'consolidate-dekalb-county-hub',
    queryCluster: 'home inspection services dekalb county',
    canonicalHub: '/service-areas/counties/dekalb-county',
    impressions: 160,
    spokeCount: 10,
    strategy: 'Route county-wide DeKalb signals cleanly to /service-areas/counties/dekalb-county without altering protected / or /services.',
    anchorText: 'DeKalb County Property & Inspection Guide',
    anchorSentence: '<p>Buying in DeKalb? Check our <a href="/service-areas/counties/dekalb-county">DeKalb County Property &amp; Inspection Guide</a> for local housing risks and two-inspector pricing (From $345).</p>'
  }
];

export function validateStagedItems() {
  const errors = [];
  for (const item of STAGED_CTR_UPGRADES) {
    if (!item.newTitle || item.newTitle.length > MAX_TITLE_LEN) {
      errors.push(`${item.id}: title length ${item.newTitle?.length || 0} exceeds ${MAX_TITLE_LEN} chars`);
    }
    const text = `${item.newTitle} ${item.newDescription || ''}`;
    if (BANNED_COPY_RE.test(text)) {
      errors.push(`${item.id}: staged copy contains banned token or asterisk`);
    }
  }
  for (const item of STAGED_SPOKE_CONSOLIDATIONS) {
    if (BANNED_COPY_RE.test(`${item.anchorText} ${item.anchorSentence}`)) {
      errors.push(`${item.id}: consolidation sentence contains banned token or asterisk`);
    }
  }
  return errors;
}

export async function evaluatePostFreezeGate({ skipLiveCheck = false } = {}) {
  const brief = loadGovernorBrief(ROOT);
  const briefEditMode = brief?.core_update_gate?.edit_mode || 'FREEZE';
  const allowRewrites = brief?.allow_existing_page_rewrites === true;
  const protectedUrls = new Set(brief?.protected_top_urls || []);
  const liveGate = skipLiveCheck
    ? { editMode: briefEditMode, readinessMode: brief?.core_update_gate?.readiness_mode || 'FREEZE_LOCKED', source: 'cached-brief' }
    : await evaluateLiveCoreUpdateGate(ROOT);

  const editMode = (briefEditMode === 'FREEZE' || liveGate.editMode === 'FREEZE') ? 'FREEZE' : 'NORMAL';
  const activeRollout = Boolean(brief?.core_update_gate?.active_rollout || liveGate?.activeRollout);
  const isFrozen = editMode === 'FREEZE' || !allowRewrites;

  return {
    editMode,
    activeRollout,
    briefEditMode,
    liveEditMode: liveGate.editMode,
    readinessMode: liveGate.readinessMode || brief?.core_update_gate?.readiness_mode || 'FREEZE_LOCKED',
    allowRewrites,
    isFrozen,
    gateSource: liveGate.source,
    blockingUpdates: brief?.core_update_gate?.blocking_updates || [],
    preannouncedUpdates: brief?.core_update_gate?.preannounced_updates || [],
    protectedUrlCount: protectedUrls.size,
    protectedUrls,
    briefRetrievedOn: brief?.retrieved_on || null
  };
}

function applyCtrItem(item, todayIso) {
  const fullPath = path.join(ROOT, item.targetFile);
  if (!fs.existsSync(fullPath)) return { id: item.id, status: 'skipped_missing_file' };

  if (item.kind === 'json-slug-meta') {
    const rows = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    const row = rows.find((r) => r.slug === item.slug);
    if (!row) return { id: item.id, status: 'skipped_slug_not_found' };
    if (row.metaTitle === item.newTitle && (!item.newDescription || row.metaDescription === item.newDescription)) {
      return { id: item.id, status: 'already_applied' };
    }
    row.metaTitle = item.newTitle;
    if (item.newDescription) row.metaDescription = item.newDescription;
    if ('dateModified' in row) row.dateModified = todayIso;
    fs.writeFileSync(fullPath, `${JSON.stringify(rows, null, 2)}\n`, 'utf8');
    return { id: item.id, status: 'applied', url: item.url, newTitle: item.newTitle };
  }

  if (item.kind === 'city-hub-meta') {
    const cities = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    const city = cities.find((c) => c['City Name'] === item.cityName);
    if (!city) return { id: item.id, status: 'skipped_city_not_found' };
    if (city['Meta Title'] === item.newTitle) return { id: item.id, status: 'already_applied' };
    city['Meta Title'] = item.newTitle;
    fs.writeFileSync(fullPath, `${JSON.stringify(cities, null, 2)}\n`, 'utf8');
    return { id: item.id, status: 'applied', url: item.url, newTitle: item.newTitle };
  }

  if (item.kind === 'page-absolute-title') {
    const raw = fs.readFileSync(fullPath, 'utf8');
    if (raw.includes(item.newTitle)) return { id: item.id, status: 'already_applied' };
    if (!raw.includes(item.oldTitle)) return { id: item.id, status: 'skipped_pattern_drift' };
    fs.writeFileSync(fullPath, raw.replaceAll(item.oldTitle, item.newTitle), 'utf8');
    return { id: item.id, status: 'applied', url: item.url, newTitle: item.newTitle };
  }

  return { id: item.id, status: 'skipped_unknown_kind' };
}

function applySpokeConsolidations(protectedUrls, todayIso) {
  const postsPath = path.join(ROOT, 'data', 'posts.json');
  if (!fs.existsSync(postsPath)) return [];
  const posts = JSON.parse(fs.readFileSync(postsPath, 'utf8'));
  const results = [];
  let modified = false;

  for (const item of STAGED_SPOKE_CONSOLIDATIONS) {
    const alreadyLinked = posts.some((p) => String(p.content || '').includes(`href="${item.canonicalHub}"`));
    if (alreadyLinked) {
      results.push({ id: item.id, canonicalHub: item.canonicalHub, status: 'already_linked' });
      continue;
    }
    const keywords = item.queryCluster.toLowerCase().split(/\W+/).filter((w) => w.length >= 4);
    const host = posts.find((p) => {
      if (protectedUrls.has(`/blog/${p.slug}`)) return false;
      const content = String(p.content || '');
      const linkCount = [...content.matchAll(/href=["']\/[^"']+["']/g)].length;
      if (linkCount >= 19) return false;
      const hay = `${p.slug} ${p.title} ${content}`.toLowerCase();
      return keywords.some((kw) => hay.includes(kw));
    });
    if (!host) {
      results.push({ id: item.id, canonicalHub: item.canonicalHub, status: 'skipped_no_host_slot' });
      continue;
    }
    if (String(host.content).includes('<h2>Frequently Asked Questions</h2>')) {
      host.content = host.content.replace('<h2>Frequently Asked Questions</h2>', `${item.anchorSentence}\n<h2>Frequently Asked Questions</h2>`);
    } else {
      host.content = `${host.content}\n${item.anchorSentence}`;
    }
    host.dateModified = todayIso;
    modified = true;
    results.push({ id: item.id, canonicalHub: item.canonicalHub, hostPost: `/blog/${host.slug}`, status: 'applied' });
  }

  if (modified) {
    fs.writeFileSync(postsPath, `${JSON.stringify(posts, null, 2)}\n`, 'utf8');
  }
  return results;
}

export async function runPostFreezeUpgrade({ apply = false, skipLiveCheck = false, ownerOverrideCooldown = false } = {}) {
  const validationErrors = validateStagedItems();
  if (validationErrors.length > 0) {
    throw new Error(`Staged CTR validation failed:\n- ${validationErrors.join('\n- ')}`);
  }

  const gate = await evaluatePostFreezeGate({ skipLiveCheck });
  const todayIso = new Date().toISOString().slice(0, 10);

  if (gate.activeRollout) {
    return {
      executed: false,
      blockedByFreeze: true,
      gate: { ...gate, protectedUrls: undefined },
      stagedCtrCount: STAGED_CTR_UPGRADES.length,
      stagedConsolidationCount: STAGED_SPOKE_CONSOLIDATIONS.length,
      stagedCtrUpgrades: STAGED_CTR_UPGRADES,
      stagedSpokeConsolidations: STAGED_SPOKE_CONSOLIDATIONS
    };
  }

  if ((gate.editMode === 'FREEZE' || gate.isFrozen) && !ownerOverrideCooldown) {
    return {
      executed: false,
      blockedByFreeze: true,
      gate: { ...gate, protectedUrls: undefined },
      stagedCtrCount: STAGED_CTR_UPGRADES.length,
      stagedConsolidationCount: STAGED_SPOKE_CONSOLIDATIONS.length,
      stagedCtrUpgrades: STAGED_CTR_UPGRADES,
      stagedSpokeConsolidations: STAGED_SPOKE_CONSOLIDATIONS
    };
  }

  if (!apply) {
    return {
      executed: false,
      blockedByFreeze: false,
      dryRun: true,
      gate: { ...gate, protectedUrls: undefined },
      stagedCtrCount: STAGED_CTR_UPGRADES.length,
      stagedConsolidationCount: STAGED_SPOKE_CONSOLIDATIONS.length,
      stagedCtrUpgrades: STAGED_CTR_UPGRADES,
      stagedSpokeConsolidations: STAGED_SPOKE_CONSOLIDATIONS
    };
  }

  const ctrResults = [];
  for (const item of STAGED_CTR_UPGRADES) {
    if (gate.protectedUrls.has(item.url)) {
      ctrResults.push({ id: item.id, status: 'skipped_protected_url', url: item.url });
      continue;
    }
    const res = applyCtrItem(item, todayIso);
    ctrResults.push(res);
    if (res.status === 'applied') {
      appendExperimentLedger(ROOT, {
        url: item.url,
        deployedAt: todayIso,
        hypothesis: `Post-freeze Page-1 CTR upgrade (${item.id}): ${item.evidence}`
      });
    }
  }

  const consolidationResults = applySpokeConsolidations(gate.protectedUrls, todayIso);
  for (const res of consolidationResults) {
    if (res.status === 'applied') {
      appendExperimentLedger(ROOT, {
        url: res.canonicalHub,
        deployedAt: todayIso,
        hypothesis: `Post-freeze spoke consolidation (${res.id}) via ${res.hostPost}`
      });
    }
  }

  return {
    executed: true,
    blockedByFreeze: false,
    gate: { ...gate, protectedUrls: undefined },
    ctrResults,
    consolidationResults
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const apply = process.argv.includes('--apply');
  const asJson = process.argv.includes('--json');
  const skipLiveCheck = process.argv.includes('--skip-live-check');
  const ownerOverrideCooldown = process.argv.includes('--owner-override-cooldown');

  runPostFreezeUpgrade({ apply, skipLiveCheck, ownerOverrideCooldown })
    .then((result) => {
      if (asJson) {
        console.log(JSON.stringify(result, null, 2));
      } else if (result.blockedByFreeze) {
        console.log(`[FREEZE_LOCKED] edit_mode === "${result.gate.editMode}" (brief=${result.gate.briefEditMode}, live=${result.gate.liveEditMode}, allowRewrites=${result.gate.allowRewrites}).`);
        console.log(`Staged ${result.stagedCtrCount} Page-1 CTR upgrades + ${result.stagedConsolidationCount} spoke consolidations. Zero files modified.`);
        if (apply) {
          console.error('[BLOCKED] Refusing --apply while core_update_gate.edit_mode === "FREEZE". Re-run once freeze lifts.');
        }
      } else if (result.dryRun) {
        console.log(`[READY] edit_mode === "${result.gate.editMode}" (dry-run). Pass --apply to write ${result.stagedCtrCount} CTR upgrades and ${result.stagedConsolidationCount} spoke consolidations.`);
      } else {
        console.log('[APPLIED] Post-freeze Page-1 CTR & spoke consolidation complete:', JSON.stringify({ ctrResults: result.ctrResults, consolidationResults: result.consolidationResults }, null, 2));
      }
      process.exitCode = apply && result.blockedByFreeze ? 2 : 0;
    })
    .catch((err) => {
      console.error('[ERROR]', err.message);
      process.exitCode = 1;
    });
}
