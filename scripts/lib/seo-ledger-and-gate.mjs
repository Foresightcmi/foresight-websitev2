import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

export function loadAnalyticsConfig(rootDir) {
  const cfgPath = path.join(rootDir, '.analytics', 'config.json');
  if (!fs.existsSync(cfgPath)) return {};
  try {
    return JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
  } catch {
    return {};
  }
}

export function loadGovernorBrief(rootDir) {
  const briefPath = path.join(rootDir, '.analytics', 'governor_brief.json');
  if (!fs.existsSync(briefPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(briefPath, 'utf8'));
  } catch {
    return null;
  }
}

const PREANNOUNCE_RE = /\b(pre-?announc\w*|upcoming\s+(?:core|spam|ranking)\s+update|scheduled\s+to\s+(?:be\s+released|roll\s*out|begin|start)|will\s+roll\s*out)\b/i;
const ACTIVE_ROLLOUT_RE = /(?:^\s*released\b|\bwe(?:'ve|\s+have)?\s+released\b|\brollout\s+(?:has\s+(?:begun|started)|is\s+(?:now\s+)?(?:in\s+progress|underway)|may\s+take)\b|\brolling\s+out\s+now\b|\bnow\s+rolling\s+out\b)/i;

function getLatestIncidentText(inc) {
  if (inc?.most_recent_update?.text) return String(inc.most_recent_update.text).trim();
  const updates = Array.isArray(inc?.updates) ? inc.updates.filter((u) => u?.text) : [];
  if (updates.length > 0) {
    const newest = [...updates].sort((a, b) => String(b.when || b.created || '').localeCompare(String(a.when || a.created || '')))[0];
    return String(newest.text).trim();
  }
  return String(inc?.external_desc || '').trim();
}

export async function evaluateLiveCoreUpdateGate(rootDir, cooldownDays) {
  const brief = loadGovernorBrief(rootDir);
  const cfg = loadAnalyticsConfig(rootDir);
  const resolvedCooldownDays = Number.isFinite(Number(cooldownDays))
    ? Number(cooldownDays)
    : Number.isFinite(Number(cfg.core_update_cooldown_days))
      ? Number(cfg.core_update_cooldown_days)
      : 7;
  try {
    const res = await fetch('https://status.search.google.com/incidents.json', {
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const incidents = await res.json();
      const nowMs = Date.now();
      const cooldownMs = resolvedCooldownDays * 86400 * 1000;
      const preannounced = [];
      const blocking = incidents.filter((inc) => {
        if (String(inc.service_name || '').toLowerCase() !== 'ranking') return false;
        const latestText = getLatestIncidentText(inc);
        if (!inc.end) {
          if (latestText && PREANNOUNCE_RE.test(latestText) && !ACTIVE_ROLLOUT_RE.test(latestText)) {
            preannounced.push(inc.external_desc || inc.id);
            return false;
          }
          return true;
        }
        if (/\bcancell?ed\b/i.test(latestText)) return false;
        const endMs = Date.parse(inc.end);
        return !Number.isNaN(endMs) && nowMs - endMs < cooldownMs;
      });
      const editMode = blocking.length > 0 ? 'FREEZE' : 'NORMAL';
      const readinessMode = blocking.length > 0 ? 'FREEZE_LOCKED' : (preannounced.length > 0 ? 'PRE_ROLLOUT_PREP_WINDOW' : 'STEADY_STATE');
      return { editMode, readinessMode, blockingCount: blocking.length, preannounced, brief, source: 'live-status' };
    }
  } catch {}
  const fallbackMode = brief?.core_update_gate?.edit_mode || 'NORMAL';
  return { editMode: fallbackMode, readinessMode: brief?.core_update_gate?.readiness_mode || 'STEADY_STATE', blockingCount: fallbackMode === 'FREEZE' ? 1 : 0, preannounced: [], brief, source: 'cached-brief' };
}

export function extractTemplateCohort(urlPath) {
  const clean = String(urlPath || '/').split('?')[0].replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);
  if (parts.length <= 1) return clean;
  return `/${parts[0]}/*`;
}

export function appendExperimentLedger(rootDir, { url, deployedAt, hypothesis, template }) {
  const normUrl = String(url || '').startsWith('/') ? String(url) : `/${String(url || '')}`;
  const depDate = String(deployedAt || new Date().toISOString().slice(0, 10)).slice(0, 10);
  if (!normUrl || normUrl === '/' || !hypothesis) return false;
  const ledgerPath = path.join(rootDir, '.analytics', 'experiments_ledger.jsonl');
  fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });

  const existingLines = fs.existsSync(ledgerPath)
    ? fs.readFileSync(ledgerPath, 'utf8').split(/\r?\n/).filter(Boolean)
    : [];
  for (const line of existingLines) {
    try {
      const item = JSON.parse(line);
      if (item.url === normUrl && String(item.deployed_at || '').slice(0, 10) === depDate) {
        return false; // Idempotent deduplication by (url, deployed_at)
      }
    } catch {}
  }

  let gitSha = '';
  try {
    gitSha = execSync('git rev-parse --short HEAD', { cwd: rootDir, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {}

  const record = {
    url: normUrl,
    template: template || extractTemplateCohort(normUrl),
    deployed_at: depDate,
    hypothesis: String(hypothesis).slice(0, 280),
    git_sha: gitSha,
    created_at: new Date().toISOString(),
  };
  fs.appendFileSync(ledgerPath, `${JSON.stringify(record)}\n`, 'utf8');
  return true;
}
