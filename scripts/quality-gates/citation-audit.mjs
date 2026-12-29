#!/usr/bin/env node
/**
 * Weekly AI Citation & Mention Accuracy Audit.
 *
 * Checks live GEO endpoints, queries configured AI search providers using
 * available secrets (enforcing the $0 Gemini Billing Firewall), scores brand
 * accuracy / citations / conflations / street leaks, compares against
 * data/citation-audits/latest.json, and emits regression alerts.
 *
 * SECURITY: Never log or write API key values.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const ALLOWED_GEMINI_FREE_MODELS = [
  'gemini-helium',
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-flash-latest',
];

export const METERED_GEMINI_BLOCKLIST = [
  'gemini-4-neon',
  'gemini-4-carbon',
  'gemini-nano-banana-3',
  'genie-4',
  'lyria-3.5',
];

const GEO_ENDPOINT_PATHS = [
  '/llms.txt',
  '/rsl.xml',
  '/robots.txt',
  '/.well-known/brand-facts.json',
];

function isBlocklistedModel(modelName) {
  const id = String(modelName || '').replace(/^models\//, '').toLowerCase();
  if (id.startsWith('glm-5.3')) return true;
  return METERED_GEMINI_BLOCKLIST.some((blocked) => id === blocked || id.startsWith(`${blocked}-`));
}

function normalizeDigits(str) {
  return String(str || '').replace(/\D/g, '');
}

/**
 * Score a single provider answer text + grounding URLs against truth facts.
 */
export function scoreResponseText(text = '', truthFacts = {}, groundingUrls = []) {
  const raw = String(text || '');
  const lower = raw.toLowerCase();
  const domain = String(truthFacts.domain || 'fhinspectionsatl.com').toLowerCase();
  const brand = String(truthFacts.brand || 'Foresight Home Inspections').toLowerCase();
  const expectedPhoneDigits = normalizeDigits(truthFacts.phone || '678-480-2110');
  const conflation = String(
    truthFacts.disallowedBrandConflation || 'Full House Inspections',
  ).toLowerCase();
  const streetLeak = String(
    truthFacts.disallowedStreetLeak || '1816 South Deshon',
  ).toLowerCase();

  const urls = Array.isArray(groundingUrls) ? groundingUrls.filter(Boolean) : [];
  const citedInUrls = urls.some((u) => String(u).toLowerCase().includes(domain));
  const citedDomain = citedInUrls || lower.includes(domain);
  const brandMentioned = lower.includes(brand);

  const phoneMatches = raw.match(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}/g) ?? [];
  let phoneAccurate = null;
  if (phoneMatches.length > 0) {
    phoneAccurate = phoneMatches.some((m) => normalizeDigits(m).endsWith(expectedPhoneDigits));
  }

  return {
    citedDomain,
    brandMentioned,
    groundingUrls: urls,
    phoneAccurate,
    brandConflation: conflation ? lower.includes(conflation) : false,
    streetLeak: streetLeak ? lower.includes(streetLeak) : false,
  };
}

export async function checkGeoEndpoints(domain, fetchImpl = fetch) {
  const base = String(domain || 'https://www.fhinspectionsatl.com').replace(/\/+$/, '');
  const results = [];
  for (const endpoint of GEO_ENDPOINT_PATHS) {
    const url = `${base}${endpoint}`;
    try {
      const res = await fetchImpl(url, {
        method: 'GET',
        headers: { 'User-Agent': 'ForesightCitationAudit/1.0' },
      });
      const body = await res.text();
      results.push({
        endpoint,
        url,
        status: res.status,
        ok: res.status === 200,
        bytes: Buffer.byteLength(body, 'utf8'),
      });
    } catch (err) {
      results.push({
        endpoint,
        url,
        status: 0,
        ok: false,
        bytes: 0,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
  return results;
}

/**
 * Query Gemini models endpoint and return ordered list of available $0 free models.
 * Strictly excludes METERED_GEMINI_BLOCKLIST and glm-5.3*.
 */
export async function listAvailableFreeGeminiModels(apiKey, fetchImpl = fetch) {
  const res = await fetchImpl(
    'https://generativelanguage.googleapis.com/v1beta/models?pageSize=100',
    {
      method: 'GET',
      headers: { 'x-goog-api-key': apiKey },
    },
  );
  if (!res.ok) {
    throw new Error(`Gemini model discovery failed with HTTP ${res.status}`);
  }
  const data = await res.json();
  const availableSet = new Set(
    (data.models ?? [])
      .filter((m) => {
        const methods = m.supportedGenerationMethods ?? [];
        return methods.length === 0 || methods.includes('generateContent');
      })
      .map((m) => String(m.name || '').replace(/^models\//, ''))
      .filter((id) => id && !isBlocklistedModel(id)),
  );

  return ALLOWED_GEMINI_FREE_MODELS.filter(
    (candidate) => !isBlocklistedModel(candidate) && availableSet.has(candidate),
  );
}

async function runGeminiProvider({ apiKey, prompts, truthFacts, fetchImpl = fetch }) {
  if (!apiKey) return { provider: 'gemini', status: 'skipped_unset_secret', results: [] };

  let candidates = [];
  try {
    candidates = await listAvailableFreeGeminiModels(apiKey, fetchImpl);
  } catch (err) {
    return {
      provider: 'gemini',
      status: 'error',
      error: err instanceof Error ? err.message : String(err),
      results: [],
    };
  }

  if (candidates.length === 0) {
    return {
      provider: 'gemini',
      status: 'error',
      error: 'No allowed $0 Gemini free-tier model available',
      results: [],
    };
  }

  const results = [];
  const usedModels = new Set();

  for (const prompt of prompts) {
    let answered = false;
    let lastStatus = 0;

    for (const model of candidates) {
      if (isBlocklistedModel(model)) continue;
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      try {
        const res = await fetchImpl(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }],
          }),
        });
        lastStatus = res.status;
        if (res.status === 503 || res.status === 429 || res.status === 404) {
          continue; // Clean fallback inside ALLOWED_GEMINI_FREE_MODELS
        }
        if (!res.ok) {
          results.push({ prompt, model, status: 'error', httpStatus: res.status });
          answered = true;
          break;
        }
        const json = await res.json();
        const candidate = json.candidates?.[0] ?? {};
        const text = (candidate.content?.parts ?? [])
          .map((p) => p.text ?? '')
          .join('\n');
        const groundingUrls = (candidate.groundingMetadata?.groundingChunks ?? [])
          .map((c) => c?.web?.uri)
          .filter(Boolean);
        usedModels.add(model);
        results.push({
          prompt,
          model,
          status: 'ok',
          ...scoreResponseText(text, truthFacts, groundingUrls),
        });
        answered = true;
        break;
      } catch (err) {
        lastStatus = -1;
        results.push({
          prompt,
          model,
          status: 'error',
          error: err instanceof Error ? err.message : String(err),
        });
        answered = true;
        break;
      }
    }

    if (!answered) {
      results.push({ prompt, status: 'error', httpStatus: lastStatus });
    }
  }

  return {
    provider: 'gemini',
    status: results.some((r) => r.status === 'ok') ? 'ok' : 'error',
    modelsUsed: [...usedModels],
    results,
  };
}

async function runOpenAiProvider({ apiKey, prompts, truthFacts, fetchImpl = fetch }) {
  if (!apiKey) return { provider: 'openai', status: 'skipped_unset_secret', results: [] };
  const results = [];
  for (const prompt of prompts) {
    try {
      const res = await fetchImpl('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          tools: [{ type: 'web_search_preview' }],
          input: prompt,
        }),
      });
      if (!res.ok) {
        results.push({ prompt, status: 'error', httpStatus: res.status });
        continue;
      }
      const json = await res.json();
      const text =
        json.output_text ??
        (json.output ?? [])
          .flatMap((o) => o.content ?? [])
          .map((c) => c.text ?? '')
          .join('\n');
      const groundingUrls = (json.output ?? [])
        .flatMap((o) => o.content ?? [])
        .flatMap((c) => c.annotations ?? [])
        .map((a) => a.url)
        .filter(Boolean);
      results.push({ prompt, status: 'ok', ...scoreResponseText(text, truthFacts, groundingUrls) });
    } catch (err) {
      results.push({
        prompt,
        status: 'error',
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
  return {
    provider: 'openai',
    status: results.some((r) => r.status === 'ok') ? 'ok' : 'error',
    results,
  };
}

async function runPerplexityProvider({ apiKey, prompts, truthFacts, fetchImpl = fetch }) {
  if (!apiKey) return { provider: 'perplexity', status: 'skipped_unset_secret', results: [] };
  const results = [];
  for (const prompt of prompts) {
    try {
      const res = await fetchImpl('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'sonar',
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (!res.ok) {
        results.push({ prompt, status: 'error', httpStatus: res.status });
        continue;
      }
      const json = await res.json();
      const text = json.choices?.[0]?.message?.content ?? '';
      const groundingUrls = Array.isArray(json.citations) ? json.citations : [];
      results.push({ prompt, status: 'ok', ...scoreResponseText(text, truthFacts, groundingUrls) });
    } catch (err) {
      results.push({
        prompt,
        status: 'error',
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
  return {
    provider: 'perplexity',
    status: results.some((r) => r.status === 'ok') ? 'ok' : 'error',
    results,
  };
}

async function runAnthropicProvider({ apiKey, prompts, truthFacts, fetchImpl = fetch }) {
  if (!apiKey) return { provider: 'anthropic', status: 'skipped_unset_secret', results: [] };
  const results = [];
  for (const prompt of prompts) {
    try {
      const res = await fetchImpl('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-5-haiku-latest',
          max_tokens: 512,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      if (!res.ok) {
        results.push({ prompt, status: 'error', httpStatus: res.status });
        continue;
      }
      const json = await res.json();
      const text = (json.content ?? []).map((c) => c.text ?? '').join('\n');
      results.push({ prompt, status: 'ok', ...scoreResponseText(text, truthFacts, []) });
    } catch (err) {
      results.push({
        prompt,
        status: 'error',
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
  return {
    provider: 'anthropic',
    status: results.some((r) => r.status === 'ok') ? 'ok' : 'error',
    results,
  };
}

export function computeAuditMetrics(providers, geoEndpoints) {
  const okResults = providers.flatMap((p) => (p.results ?? []).filter((r) => r.status === 'ok'));
  const totalEvaluated = okResults.length;
  const citedCount = okResults.filter((r) => r.citedDomain).length;
  const brandMentionCount = okResults.filter((r) => r.brandMentioned).length;
  const brandConflationCount = okResults.filter((r) => r.brandConflation).length;
  const streetLeakCount = okResults.filter((r) => r.streetLeak).length;
  const phoneChecked = okResults.filter((r) => typeof r.phoneAccurate === 'boolean');
  const phoneInaccurateCount = phoneChecked.filter((r) => r.phoneAccurate === false).length;
  const citationRate =
    totalEvaluated > 0 ? Math.round((citedCount / totalEvaluated) * 1000) / 10 : null;
  const failedEndpoints = (geoEndpoints ?? []).filter((e) => !e.ok);

  return {
    totalEvaluated,
    citedCount,
    citationRate,
    brandMentionCount,
    brandConflationCount,
    streetLeakCount,
    phoneInaccurateCount,
    failedEndpointCount: failedEndpoints.length,
    failedEndpoints: failedEndpoints.map((e) => `${e.endpoint} (${e.status})`),
  };
}

export function evaluateRegression({ current, previous, thresholdPct = 10 }) {
  const reasons = [];
  if (
    previous?.metrics?.citationRate != null &&
    current?.metrics?.citationRate != null &&
    previous.metrics.citationRate - current.metrics.citationRate >= thresholdPct
  ) {
    reasons.push(
      `Citation rate dropped from ${previous.metrics.citationRate}% to ${current.metrics.citationRate}% (>= ${thresholdPct}% drop)`,
    );
  }
  if ((current?.metrics?.brandConflationCount ?? 0) > 0) {
    reasons.push(`Brand conflation detected (${current.metrics.brandConflationCount} hit(s))`);
  }
  if ((current?.metrics?.streetLeakCount ?? 0) > 0) {
    reasons.push(`SAB street leak detected (${current.metrics.streetLeakCount} hit(s))`);
  }
  if ((current?.metrics?.failedEndpointCount ?? 0) > 0) {
    reasons.push(
      `Live GEO endpoint failure(s): ${(current.metrics.failedEndpoints ?? []).join(', ')}`,
    );
  }
  return { regression: reasons.length > 0, reasons };
}

function renderCitationMarkdown(snapshot, regressionReport) {
  const m = snapshot.metrics;
  const lines = [
    `## Weekly AI Citation & Mention Audit — ${regressionReport.regression ? 'REGRESSION' : 'OK'}`,
    '',
    `Date: \`${snapshot.date}\` | Citation Rate: \`${m.citationRate != null ? `${m.citationRate}%` : 'n/a'}\` | Brand Mentions: \`${m.brandMentionCount}/${m.totalEvaluated}\``,
    `Brand Conflations: \`${m.brandConflationCount}\` | Street Leaks: \`${m.streetLeakCount}\` | Failed GEO Endpoints: \`${m.failedEndpointCount}\``,
    '',
    '### Live GEO Endpoints',
    '',
    '| Endpoint | Status | Bytes |',
    '| :--- | :---: | :---: |',
  ];
  for (const e of snapshot.geoEndpoints) {
    lines.push(`| \`${e.endpoint}\` | ${e.status} ${e.ok ? 'OK' : 'FAIL'} | ${e.bytes} |`);
  }
  lines.push('', '### Providers', '', '| Provider | Status | Evaluated |', '| :--- | :---: | :---: |');
  for (const p of snapshot.providers) {
    const okCount = (p.results ?? []).filter((r) => r.status === 'ok').length;
    lines.push(`| \`${p.provider}\` | \`${p.status}\` | ${okCount} |`);
  }
  if (regressionReport.reasons.length > 0) {
    lines.push('', '### Regression Reasons', '');
    for (const r of regressionReport.reasons) lines.push(`- ${r}`);
  }
  lines.push('');
  return lines.join('\n');
}

async function sendAlerts({ ntfyTopic, slackWebhookUrl, snapshot, regressionReport }) {
  const title = `Foresight Citation Audit Regression (${snapshot.date})`;
  const body = regressionReport.reasons.join('\n');

  if (ntfyTopic) {
    try {
      await fetch(`https://ntfy.sh/${encodeURIComponent(ntfyTopic)}`, {
        method: 'POST',
        headers: {
          Title: title,
          Priority: 'high',
          Tags: 'warning,seo',
        },
        body,
      });
    } catch (err) {
      console.error(`[citation-audit] ntfy alert failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  if (slackWebhookUrl) {
    try {
      await fetch(slackWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: `*${title}*\n${body}` }),
      });
    } catch (err) {
      console.error(`[citation-audit] Slack alert failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}

function appendGithubOutput(kv) {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (!outputPath) return;
  const lines = Object.entries(kv).map(([k, v]) => `${k}=${v}`);
  fs.appendFileSync(outputPath, lines.join('\n') + '\n');
}

function parseArgs(argv) {
  const args = {
    dryRun: false,
    config: 'scripts/quality-gates/config.json',
    outDir: null,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--dry-run') args.dryRun = true;
    else if (a === '--config') args.config = argv[++i];
    else if (a === '--out-dir') args.outDir = argv[++i];
  }
  return args;
}

async function runCli() {
  const args = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(args.config)) {
    console.error(`Config file not found: ${args.config}`);
    process.exit(1);
  }
  const config = JSON.parse(fs.readFileSync(args.config, 'utf8'));
  const citationCfg = config.citationAudit ?? {};
  const domain = config.domain ?? 'https://www.fhinspectionsatl.com';
  const prompts = Array.isArray(citationCfg.prompts) ? citationCfg.prompts : [];
  const truthFacts = citationCfg.truthFacts ?? {};
  const snapshotDir = citationCfg.snapshotDir ?? 'data/citation-audits';
  const outDir = args.outDir ?? config.reportDir ?? 'reports/quality-gates';
  const thresholdPct = citationCfg.regressionDropThresholdPct ?? 10;
  const ntfyTopic = process.env.NTFY_TOPIC || citationCfg.ntfyTopic || 'fores-antigravity-alerts-77';
  const dateStr = new Date().toISOString().slice(0, 10);

  const geoEndpoints = await checkGeoEndpoints(domain);
  const providers = await Promise.all([
    runGeminiProvider({ apiKey: process.env.GEMINI_API_KEY, prompts, truthFacts }),
    runOpenAiProvider({ apiKey: process.env.OPENAI_API_KEY, prompts, truthFacts }),
    runPerplexityProvider({ apiKey: process.env.PERPLEXITY_API_KEY, prompts, truthFacts }),
    runAnthropicProvider({ apiKey: process.env.ANTHROPIC_API_KEY, prompts, truthFacts }),
  ]);

  const metrics = computeAuditMetrics(providers, geoEndpoints);
  const snapshot = {
    date: dateStr,
    generatedAt: new Date().toISOString(),
    domain,
    geoEndpoints,
    providers,
    metrics,
  };

  const latestPath = path.join(snapshotDir, 'latest.json');
  const previous = fs.existsSync(latestPath)
    ? JSON.parse(fs.readFileSync(latestPath, 'utf8'))
    : null;
  const regressionReport = evaluateRegression({ current: snapshot, previous, thresholdPct });
  const summaryMd = renderCitationMarkdown(snapshot, regressionReport);
  const summaryMdPath = path.join(outDir, 'citation-summary.md');

  console.log(
    `[citation-audit] dryRun=${args.dryRun} endpoints=${geoEndpoints.filter((e) => e.ok).length}/${geoEndpoints.length} evaluated=${metrics.totalEvaluated} cited=${metrics.citationRate ?? 'n/a'}% regression=${regressionReport.regression}`,
  );
  if (regressionReport.reasons.length > 0) {
    for (const r of regressionReport.reasons) console.warn(`[regression] ${r}`);
  }

  if (!args.dryRun) {
    fs.mkdirSync(snapshotDir, { recursive: true });
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(snapshotDir, `${dateStr}.json`), JSON.stringify(snapshot, null, 2) + '\n');
    fs.writeFileSync(latestPath, JSON.stringify(snapshot, null, 2) + '\n');
    fs.writeFileSync(
      path.join(outDir, 'citation-regression.json'),
      JSON.stringify({ generatedAt: snapshot.generatedAt, ...regressionReport, metrics }, null, 2) + '\n',
    );
    fs.writeFileSync(summaryMdPath, summaryMd);

    if (regressionReport.regression) {
      await sendAlerts({
        ntfyTopic,
        slackWebhookUrl: process.env.SLACK_WEBHOOK_URL,
        snapshot,
        regressionReport,
      });
    }
  }

  appendGithubOutput({
    regression: regressionReport.regression ? 'true' : 'false',
    summary_md_path: summaryMdPath,
  });
}

const isMain =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  runCli().catch((err) => {
    console.error(`[citation-audit] fatal: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  });
}
