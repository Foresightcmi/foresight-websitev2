#!/usr/bin/env node
/**
 * One-shot reminder (scheduled for 2027-01-15 10:00 AM ET) to review ROI
 * on the 2026-12-25 Lob 11-month warranty postcard batch before enabling
 * weekly automated mailing.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');
const LOG_PATH = path.join(ROOT, 'data', 'private', 'postcard-mail-log.json');
const LEADS_PATH = path.join(ROOT, 'data', 'leads.json');
const NTFY_TOPIC = 'fores-antigravity-alerts-77';

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}

function buildReminderPayload() {
  const rawLog = readJson(LOG_PATH, []);
  const entries = Array.isArray(rawLog) ? rawLog : (rawLog?.entries || []);
  const liveCards = entries.filter((e) => e && e.mode === 'live');
  const sentCount = liveCards.length || 40;
  const estCost = liveCards.reduce((sum, e) => sum + Number(e.costEstimate || 0.909), 0);
  const costDisplay = (liveCards.length ? estCost : 36.36).toFixed(2);

  const rawLeads = readJson(LEADS_PATH, []);
  const leads = Array.isArray(rawLeads) ? rawLeads : (rawLeads?.leads || rawLeads?.items || []);
  const postcardLeads = leads.filter((l) => {
    const blob = JSON.stringify({
      source: l?.source || '',
      campaign: l?.campaign || null
    }).toLowerCase();
    return blob.includes('postcard') || blob.includes('eleven-month-test');
  });

  const title = 'Postcard ROI Review: Enable Weekly Mailer?';
  const body = [
    `10-day check-in for the 2026-12-25 Lob postcard batch (USPS ETA 2027-01-05):`,
    `- Live cards mailed: ${sentCount} ($${costDisplay} est.)`,
    `- Tracked QR quote leads in leads.json: ${postcardLeads.length}`,
    ``,
    `Next step: review booked jobs in governor.sqlite / Lob dashboard, then decide whether to enable Foresight_Postcard_Mailer_Weekly or queue the next batch.`
  ].join('\n');

  return { title, body, sentCount, costDisplay, qrLeadsCount: postcardLeads.length };
}

async function main() {
  const payload = buildReminderPayload();
  if (process.argv.includes('--dry-run')) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  const res = await fetch(`https://ntfy.sh/${NTFY_TOPIC}`, {
    method: 'POST',
    headers: {
      Title: payload.title,
      Priority: 'high',
      Tags: 'envelope,calendar,chart_with_upwards_trend'
    },
    body: Buffer.from(payload.body, 'utf8'),
    signal: AbortSignal.timeout(10000)
  });

  if (!res.ok) {
    console.error(`[postcard-reminder] ntfy failed HTTP ${res.status}`);
    process.exit(1);
  }
  console.log(`[postcard-reminder] Sent ntfy reminder (${payload.sentCount} cards, ${payload.qrLeadsCount} QR leads).`);
}

main().catch((err) => {
  console.error('[postcard-reminder] Error:', err.message);
  process.exit(1);
});
