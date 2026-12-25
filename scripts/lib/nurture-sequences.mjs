/**
 * Multi-touch follow-up sequence scheduler, stop-signal loader, and gated batch sizing.
 * Pure functions stay side-effect-free for unit tests.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isHighBounceRisk } from './bounce-risk-filter.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT_DIR = path.resolve(__dirname, '..', '..');
const DEFAULT_GOVERNOR_DB = path.resolve(DEFAULT_ROOT_DIR, '..', 'foresight-promotion-agency', 'data', 'governor.sqlite');
const DAY_MS = 86400000;

export const STAGE_CADENCE = {
  PRE_DRYWALL: [0, 4, 10],
  FINAL_NEW_CONSTRUCTION: [0, 5, 14],
  ELEVEN_MONTH_WARRANTY: [0, 7, 21],
  VIP_AGENT: [0, 6, 16]
};

export const GLOBAL_FOLLOWUP_DAILY_CAP = 20;
export const MAX_TOUCH1_AGE_DAYS = 45;
export const WARRANTY_STOP_DAY = 350;

export const HOLIDAY_BLACKOUT_DATES = new Set([
  '2026-11-26',
  '2026-11-27',
  '2026-12-24',
  '2026-12-25',
  '2026-12-26',
  '2026-12-31',
  '2027-01-01'
]);

function normEmail(val) {
  const s = String(val || '').trim().toLowerCase();
  return s.includes('@') ? s : '';
}

function toEmailSet(input) {
  const out = new Set();
  if (!input) return out;
  if (input instanceof Set) {
    for (const v of input) {
      const em = typeof v === 'string' ? normEmail(v) : normEmail(v?.email || v?.recipient || v?.recipientEmail);
      if (em) out.add(em);
    }
    return out;
  }
  const items = Array.isArray(input) ? input : Object.values(input);
  for (const v of items) {
    const em = typeof v === 'string' ? normEmail(v) : normEmail(v?.email || v?.recipient || v?.recipientEmail);
    if (em) out.add(em);
  }
  return out;
}

/**
 * Returns true if the recipient email appears in any stop-signal bucket.
 */
export function isSequenceStopped(email, { replies, unsubscribes, bounces, bookings } = {}) {
  const em = normEmail(email);
  if (!em) return true;
  if (toEmailSet(replies).has(em)) return true;
  if (toEmailSet(unsubscribes).has(em)) return true;
  if (toEmailSet(bounces).has(em)) return true;
  if (toEmailSet(bookings).has(em)) return true;
  return false;
}

function extractEntryEmail(entry) {
  if (!entry || typeof entry !== 'object') return '';
  return normEmail(entry.recipient || entry.recipientEmail || entry.email || entry.to_email || '');
}

function extractEntryTimestampMs(entry) {
  if (!entry || typeof entry !== 'object') return NaN;
  const raw = entry.sentAt ?? entry.dispatchedAt ?? entry.timestamp ?? entry.ts_ms;
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  const parsed = Date.parse(String(raw || ''));
  return Number.isFinite(parsed) ? parsed : NaN;
}

function extractEntryTouch(entry) {
  const n = Number(entry?.touch);
  if (Number.isInteger(n) && n >= 1) return n;
  return 1; // Legacy rows without touch field count as Touch 1
}

function historyBelongsToLead(entry, leadEmail, leadId) {
  const entryEmail = extractEntryEmail(entry);
  const entryId = String(entry?.recordId || entry?.leadId || '').trim();
  if (!entryEmail && !entryId) return true; // Minimal unit-test fixture
  if (leadId && entryId && entryId === leadId) return true;
  if (leadEmail && entryEmail && entryEmail === leadEmail) return true;
  return false;
}

/**
 * Computes the next eligible follow-up touch (2 or 3) for a lead, or null if none is due / allowed.
 */
export function nextTouch(
  lead,
  sendHistory = [],
  nowMs = Date.now(),
  { stage, warrantyDay = null, stopSignals = null, maxTouch1AgeDays = MAX_TOUCH1_AGE_DAYS } = {}
) {
  const resolvedStage = String(stage || lead?.stage || 'PRE_DRYWALL').toUpperCase();
  const cadence = STAGE_CADENCE[resolvedStage];
  if (!cadence) return null;

  const leadEmail = normEmail(lead?.ownerEmail || lead?.email || lead?.buyerAgentEmail || '');
  const leadId = String(lead?.recordId || lead?.id || '').trim();

  if (stopSignals && isSequenceStopped(leadEmail, stopSignals)) {
    return null;
  }

  if (resolvedStage === 'ELEVEN_MONTH_WARRANTY' && warrantyDay !== null && warrantyDay !== undefined) {
    const wd = Number(warrantyDay);
    if (Number.isFinite(wd) && wd >= WARRANTY_STOP_DAY) return null;
  }

  const relevant = (Array.isArray(sendHistory) ? sendHistory : []).filter((entry) =>
    historyBelongsToLead(entry, leadEmail, leadId)
  );
  if (relevant.length === 0) return null;

  let touch1Ms = Infinity;
  let maxTouch = 0;

  for (const entry of relevant) {
    const ts = extractEntryTimestampMs(entry);
    if (!Number.isFinite(ts)) continue;
    const t = extractEntryTouch(entry);
    if (t === 1 && ts < touch1Ms) touch1Ms = ts;
    if (t > maxTouch) maxTouch = t;
  }

  // Fallback if only a non-1 touch exists with valid timestamp
  if (!Number.isFinite(touch1Ms)) {
    for (const entry of relevant) {
      const ts = extractEntryTimestampMs(entry);
      if (Number.isFinite(ts) && ts < touch1Ms) touch1Ms = ts;
    }
  }

  if (!Number.isFinite(touch1Ms) || maxTouch === 0) return null;
  if (maxTouch >= 3) return null;

  if (nowMs - touch1Ms > maxTouch1AgeDays * DAY_MS) {
    return null;
  }

  const targetTouch = maxTouch + 1;
  const offsetDays = cadence[targetTouch - 1];
  if (!Number.isFinite(offsetDays)) return null;

  const dueAtMs = touch1Ms + offsetDays * DAY_MS;
  if (nowMs < dueAtMs) return null;

  return {
    touch: targetTouch,
    dueAtMs,
    templateKey: `${resolvedStage.toLowerCase()}_t${targetTouch}`
  };
}

/**
 * Loads stop signals (replies, unsubscribes, hard bounces, bookings) read-only.
 * Fails open to empty sets for any missing file or unreadable DB.
 */
export async function loadSequenceStopSignals({
  rootDir = DEFAULT_ROOT_DIR,
  governorDbPath = DEFAULT_GOVERNOR_DB
} = {}) {
  const replies = new Set();
  const unsubscribes = new Set();
  const bounces = new Set();
  const bookings = new Set();

  // 1. Warm replies
  const repliesFile = path.join(rootDir, 'data', 'cloud-imap-warm-replies.json');
  if (fs.existsSync(repliesFile)) {
    try {
      const data = JSON.parse(fs.readFileSync(repliesFile, 'utf8'));
      for (const item of (Array.isArray(data?.recentReplies) ? data.recentReplies : [])) {
        const em = normEmail(item?.email);
        if (em) replies.add(em);
      }
      for (const key of (Array.isArray(data?.alertedKeys) ? data.alertedKeys : [])) {
        const em = normEmail(String(key || '').split('|')[0]);
        if (em) replies.add(em);
      }
    } catch {}
  }

  // 2. All 3 unsubscribe / suppression files
  const unsubFiles = [
    path.join(rootDir, 'data', 'unsubscribed_contacts.json'),
    path.resolve(rootDir, '..', 'email-campaign-engine', 'unsubscribed_contacts.json'),
    path.join(rootDir, 'data', 'permit-suppression.json')
  ];
  for (const file of unsubFiles) {
    if (!fs.existsSync(file)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      const items = Array.isArray(parsed) ? parsed : Object.values(parsed || {});
      for (const item of items) {
        if (typeof item === 'string') {
          const emailMatch = item.match(/email=([^;\s}]+)/i);
          const em = normEmail((emailMatch ? emailMatch[1] : item).replace(/^%20/, ''));
          if (em) unsubscribes.add(em);
        } else if (item && typeof item === 'object') {
          const em = normEmail(item.email || item.ownerEmail);
          if (em) unsubscribes.add(em);
        }
      }
    } catch {}
  }

  // 3. Read-only governor.sqlite (hard bounces + bookings)
  if (governorDbPath && fs.existsSync(governorDbPath)) {
    try {
      const { DatabaseSync } = await import('node:sqlite');
      const db = new DatabaseSync(governorDbPath, { readOnly: true });
      try {
        const bounceRows = db.prepare('SELECT recipient, hard, code FROM bounce_events').all();
        for (const r of bounceRows) {
          const isHard = Number(r?.hard) === 1 || /^5(?:\.\d+|\b)/.test(String(r?.code || '').trim());
          if (isHard) {
            const em = normEmail(r?.recipient);
            if (em) bounces.add(em);
          }
        }
      } catch {}
      try {
        const bookingRows = db.prepare('SELECT email FROM bookings WHERE email IS NOT NULL').all();
        for (const r of bookingRows) {
          const em = normEmail(r?.email);
          if (em) bookings.add(em);
        }
      } catch {}
      db.close();
    } catch {}
  }

  return { replies, unsubscribes, bounces, bookings };
}

function easternDateKey(tsMs) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/New_York',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(tsMs));
  } catch {
    return new Date(tsMs).toISOString().slice(0, 10);
  }
}

/**
 * Counts follow-up sends (touch >= 2) logged today (ET) across all outreach engines.
 */
export function countGlobalFollowUpsToday({
  rootDir = DEFAULT_ROOT_DIR,
  easternDateStr = easternDateKey(Date.now())
} = {}) {
  const logFiles = [
    path.join(rootDir, 'data', 'permit-outreach-log.json'),
    path.join(rootDir, 'data', 'new-construction-outreach-log.json'),
    path.join(rootDir, 'data', 'warranty-outreach-log.json'),
    path.join(rootDir, 'data', 'private', 'vip-nurture-log.json')
  ];
  let count = 0;
  for (const file of logFiles) {
    if (!fs.existsSync(file)) continue;
    try {
      const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (!Array.isArray(rows)) continue;
      for (const row of rows) {
        if (Number(row?.touch) < 2) continue;
        const ts = extractEntryTimestampMs(row);
        if (Number.isFinite(ts) && easternDateKey(ts) === easternDateStr) {
          count++;
        }
      }
    } catch {}
  }
  return count;
}

/**
 * Gated new-construction batch size: 15 when 7d bounce rate < 2% for 7 consecutive clean days, else 5.
 */
export function computeNcBatchSize({ bounceRate7d, cleanDays } = {}) {
  if (
    Number.isFinite(bounceRate7d) &&
    bounceRate7d < 0.02 &&
    Number.isFinite(cleanDays) &&
    cleanDays >= 7
  ) {
    return 15;
  }
  return 5;
}

/**
 * Reads 7-day bounce rate and consecutive clean days (<2% daily bounce rate) from governor.sqlite (read-only).
 * Excludes dispatches and bounce events to HIGH_BOUNCE_DOMAINS from the filtered gate metric so the gate
 * reflects sends that would actually pass isHighBounceRisk(). Reports both raw and filtered rates.
 * Fails closed to { available: false, bounceRate7d: null, rawBounceRate7d: null, filteredBounceRate7d: null, cleanDays: 0 }.
 */
export async function readBounceMetrics7d(governorDbPath = DEFAULT_GOVERNOR_DB, nowMs = Date.now()) {
  const empty = {
    available: false,
    bounceRate7d: null,
    rawBounceRate7d: null,
    filteredBounceRate7d: null,
    cleanDays: 0,
    dispatches7d: 0,
    bounces7d: 0,
    rawDispatches7d: 0,
    rawBounces7d: 0,
    excludedDispatches7d: 0,
    excludedBounces7d: 0
  };
  if (!governorDbPath || !fs.existsSync(governorDbPath)) {
    return empty;
  }
  try {
    const { DatabaseSync } = await import('node:sqlite');
    const db = new DatabaseSync(governorDbPath, { readOnly: true });
    const sinceMs = nowMs - 7 * DAY_MS;

    const dispRows = db.prepare('SELECT ts_ms, to_email FROM dispatches WHERE ts_ms >= ?').all(sinceMs);
    const bounceRows = db.prepare('SELECT ts_ms, recipient FROM bounce_events WHERE ts_ms >= ?').all(sinceMs);
    db.close();

    const rawDispatches7d = dispRows.length;
    const rawBounces7d = bounceRows.length;
    const rawBounceRate7d = rawDispatches7d > 0 ? rawBounces7d / rawDispatches7d : null;

    const filteredDispRows = dispRows.filter((r) => !isHighBounceRisk(r?.to_email, { source: 'cold' }));
    const filteredBounceRows = bounceRows.filter((r) => !isHighBounceRisk(r?.recipient, { source: 'cold' }));

    const dispatches7d = filteredDispRows.length;
    const bounces7d = filteredBounceRows.length;
    const filteredBounceRate7d = dispatches7d > 0 ? bounces7d / dispatches7d : null;
    const bounceRate7d = filteredBounceRate7d;

    const dispByDay = new Map();
    const bounceByDay = new Map();
    for (const r of filteredDispRows) {
      const k = easternDateKey(Number(r.ts_ms));
      dispByDay.set(k, (dispByDay.get(k) || 0) + 1);
    }
    for (const r of filteredBounceRows) {
      const k = easternDateKey(Number(r.ts_ms));
      bounceByDay.set(k, (bounceByDay.get(k) || 0) + 1);
    }

    let cleanDays = 0;
    for (let i = 0; i < 7; i++) {
      const dayKey = easternDateKey(nowMs - i * DAY_MS);
      const d = dispByDay.get(dayKey) || 0;
      const b = bounceByDay.get(dayKey) || 0;
      if (d === 0) break; // No verified dispatch activity for this day -> do not count as clean
      if (b / d < 0.02) {
        cleanDays++;
      } else {
        break;
      }
    }

    return {
      available: true,
      bounceRate7d,
      rawBounceRate7d,
      filteredBounceRate7d,
      cleanDays,
      dispatches7d,
      bounces7d,
      rawDispatches7d,
      rawBounces7d,
      excludedDispatches7d: rawDispatches7d - dispatches7d,
      excludedBounces7d: rawBounces7d - bounces7d
    };
  } catch {
    return empty;
  }
}
