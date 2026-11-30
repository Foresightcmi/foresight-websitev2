import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_PROBES = [
  'https://www.google.com',
  'https://cloudflare.com',
  'http://www.google.com',
  'http://cloudflare.com'
];

const WEEKDAY_MAP = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

function computeEasternParts(nowMs) {
  const nowDate = new Date(nowMs);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: 'numeric',
    minute: '2-digit',
    hour12: false
  }).formatToParts(nowDate);
  const get = (t) => parts.find((p) => p.type === t)?.value || '';
  const easternHour = Number(get('hour')) % 24;
  const easternMinute = Number(get('minute'));
  const easternMinutes = easternHour * 60 + easternMinute;
  const easternWeekdayNum = WEEKDAY_MAP[get('weekday')] ?? nowDate.getUTCDay();
  const easternDateStr = `${get('year')}-${get('month')}-${get('day')}`;
  return {
    nowDate,
    easternHour,
    easternMinute,
    easternMinutes,
    easternWeekdayNum,
    easternDateStr,
    isDaytimeWindow: easternHour >= 9 && easternHour < 18
  };
}

/** Sync wall-clock time from external HTTP Date headers; fails closed when unreachable. */
export async function syncNetworkClock({
  probes = DEFAULT_PROBES,
  timeoutMs = 4000,
  fetchImpl = globalThis.fetch
} = {}) {
  for (const url of probes) {
    try {
      const res = await fetchImpl(url, { method: 'HEAD', signal: AbortSignal.timeout(timeoutMs) });
      const dateHdr = res?.headers?.get?.('date');
      const nowMs = dateHdr ? Date.parse(dateHdr) : NaN;
      if (Number.isFinite(nowMs)) {
        return { ok: true, nowMs, isoNow: new Date(nowMs).toISOString(), sourceUrl: url, ...computeEasternParts(nowMs) };
      }
    } catch {}
  }
  return {
    ok: false,
    nowMs: null,
    isoNow: null,
    nowDate: null,
    easternHour: null,
    easternMinute: null,
    easternMinutes: null,
    easternWeekdayNum: null,
    easternDateStr: null,
    isDaytimeWindow: false,
    error: 'network_clock_unavailable'
  };
}

/** Owner-confirmed 2026-11-30: Foresight may send up to 1,700/24h of the 2,000/24h Workspace limit (300/day reserve for other ventures). */
export const WORKSPACE_DAILY_LIMIT = 2000;
export const FORESIGHT_DAILY_EMAIL_CEILING = 1700;

/** Read Governor dispatch ceiling and safety allowSend flag if present; fallback standalone. Never exceeds FORESIGHT_DAILY_EMAIL_CEILING. */
export function readGovernorCeiling(rootDir, fallbackCap = FORESIGHT_DAILY_EMAIL_CEILING) {
  const planPath = path.resolve(rootDir, '..', 'email-campaign-engine', 'governor_dispatch_plan.json');
  const clamp = (n) => Math.min(Number(n), FORESIGHT_DAILY_EMAIL_CEILING);
  try {
    if (!fs.existsSync(planPath)) return { max24h: clamp(fallbackCap), allowSend: true, reason: 'STANDALONE_DEFAULT' };
    const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
    const max24h = Number.isFinite(Number(plan?.effective24hCeiling)) ? Number(plan.effective24hCeiling) : fallbackCap;
    const allowSend = plan?.safety?.allowColdSend !== false;
    return { max24h: clamp(max24h), allowSend, reason: plan?.safety?.reason || 'OK' };
  } catch {
    return { max24h: clamp(fallbackCap), allowSend: true, reason: 'PLAN_READ_FALLBACK' };
  }
}
