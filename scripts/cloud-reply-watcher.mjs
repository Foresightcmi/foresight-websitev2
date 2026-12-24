#!/usr/bin/env node
/**
 * 24/7 Cloud-Native Warm-Reply & Opt-Out Watcher (`cloud-reply-watcher.mjs`)
 * Foresight Home Inspections (https://www.fhinspectionsatl.com)
 *
 * Pure zero-dependency Node 22 ESM script running inside GitHub Actions every 20 minutes
 * so hot realtor/buyer replies page your phone and opt-outs/bounces suppress even when
 * the Windows PC is powered off. Uses read-only EXAMINE INBOX + BODY.PEEK so it never
 * marks emails as read.
 */
import fs from 'node:fs';
import path from 'node:path';
import tls from 'node:tls';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
export const DEFAULT_UNSUB_PATH = path.join(ROOT, 'data', 'unsubscribed_contacts.json');
export const DEFAULT_STATE_PATH = path.join(ROOT, 'data', 'cloud-reply-watcher-state.json');
const ENV_LOCAL = path.join(ROOT, '.env.local');
const NTFY_URL = 'https://ntfy.sh/fores-antigravity-alerts-77';

const OPT_OUT_RX = /\b(stop|unsubscribe|remove me|opt[\s-]?out|take me off|do not email|never email)\b/i;
const DIRECT_OPTOUT_SUBJECT_RX = /^\s*(?:(?:re|fwd?):\s*)*(?:unsubscribe|opt[\s-]?out|stop|remove(?:\s+me)?|take\s+me\s+off(?:\s+your\s+list)?|do\s+not\s+email)\s*[.!]*$/i;
const APPLE_MAIL_UNSUB_RX = /apple mail sent this email to unsubscribe/i;
const AUTO_REPLY_RX = /\b(out of office|automatic reply|auto-reply|autoreply|vacation reply)\b/i;
const DMARC_RX = /(?:report domain:|dmarc(?:\s+aggregate)?\s+report)/i;
const NDR_RX = /(delivery status notification|undeliverable|mail delivery (?:subsystem|failed)|returned mail|failure notice|\(failure\))/i;
const OPERATIONAL_RX = /\bhomegauge\b|@homegauge\.com|home inspector credentials:|home\s+inspection:\s+.+\bfrom\s+foresight\b|inspection\s+report\b.*\bforesight\b|your client'?s inspection has been scheduled|inspection (?:scheduled|canceled|cancelled|changed|agreement)|payment received|plsinspectnow@gmail\.com|\[NEW[_ ](?:LEAD|TENTATIVE[_ ]REQUEST)\]/i;
const OPERATIONAL_BODY_RX = /home inspector credentials:|your client'?s inspection has been scheduled|view your inspection report/i;
const COLD_PITCH_SPAM_RX = /\b(n2co\.com|fieldpixapp\.com|stroll\s+\w+|adboost|themediacorp|clickprotech|sponsorship|neighborhood magazine|open to growing in|rank your website|seo agency|google ads management|virtual assistant|lead generation agency)\b|(?:reach(?:ing)?\s+more\s+homebuyers\s+directly|bookings\s+currently\s+come\s+through\s+agent\s+referrals|reaching\s+buyers\s+on\s+zillow|suggest\s+a\s+starting\s+approach\s+for\s+your\s+area)/i;
const REAL_TRANSACTION_GUARD_RX = /\b(under contract|due diligence|pre-?drywall|radon|sewer scope|termite|crawlspace|have availability|30[0-5]\d{2})\b|\b\d{2,5}\s+[A-Z][a-z]+\s+(?:Way|Dr|Drive|Rd|Road|St|Street|Ln|Lane|Ct|Court|Cir|Circle|Pkwy|Blvd|Ave)\b/;
const AUTOMATED_SENDER_RX = /^(?:no-?reply|noreply|newsletters?|notifications?|updates|marketing|do-?not-?reply|billing|alerts?|support|firebase-noreply|platformnotifications-noreply)@|@(?:danads\.se|updates\.email\.nextdoor\.com|is\.email\.nextdoor\.com|nextdoor\.com|amazon\.com|github\.com|google\.com|vercel\.com|stripe\.com|link\.com|cloudflare\.com|zohoaccounts\.com|zohomail\.com|beaconfireleads\.com)$/i;
const WARM_INTENT_RX = /\b(interested|available|availability|schedule|quote|price|pricing|cost|how much|book|booking|appointment|coffee|connect|call me|phone|let'?s chat|let'?s connect|vendor list|preferred vendor|buyer|inspection|under contract|due diligence|pre-?drywall|warranty|closing|thursday|friday|monday|tuesday|wednesday|this week|next week|sounds good|yes please|send over|thank you|thanks)\b/i;

export function decodeRfc2047(s = '') {
  return String(s || '').replace(/=\?([^?]+)\?([QqBb])\?([^?]*)\?=/g, (_, _cs, enc, text) => {
    try {
      if (enc.toUpperCase() === 'B') return Buffer.from(text, 'base64').toString('utf8');
      const raw = text.replace(/_/g, ' ');
      const bytes = [];
      for (let i = 0; i < raw.length; i++) {
        if (raw[i] === '=' && /^[0-9A-Fa-f]{2}$/.test(raw.slice(i + 1, i + 3))) {
          bytes.push(parseInt(raw.slice(i + 1, i + 3), 16));
          i += 2;
        } else {
          bytes.push(raw.charCodeAt(i));
        }
      }
      return Buffer.from(bytes).toString('utf8');
    } catch {
      return text;
    }
  });
}

export function decodeQuotedPrintableSoft(s = '') {
  return String(s || '')
    .replace(/=\r?\n/g, '')
    .replace(/=([0-9A-Fa-f]{2})/g, (_, h) => {
      const code = parseInt(h, 16);
      return code >= 0x20 && code <= 0x7e ? String.fromCharCode(code) : ' ';
    });
}

export function stripQuotedReplyHistory(text = '') {
  return String(text || '')
    .split(/\r?\nOn\s[\s\S]+?wrote:\s*\r?\n|\r?\n-{2,}\s*Original Message\s*-{2,}/i)[0]
    .split(/\r?\n/)
    .filter((line) => !/^\s*>/.test(line))
    .join('\n')
    .trim();
}

export function extractEmailAddress(header = '') {
  const s = String(header || '');
  const m = s.match(/<([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>/)
    || s.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  return m ? m[1].trim().toLowerCase() : '';
}

export function classifyCloudInbound({
  from = '',
  subject = '',
  snippet = '',
  hasListUnsubscribe = false,
  failedRecipientsHeader = ''
} = {}) {
  const decodedSubject = decodeRfc2047(subject).trim();
  const cleanSnippet = decodeQuotedPrintableSoft(snippet)
    .replace(/Reply\s+["']?stop["']?\s+(?:anytime\s+)?to\s+opt[\s-]?out\.?/gi, '')
    .replace(/mailto:inspect@foresightcmi\.com\?subject=unsubscribe/gi, '');
  const unquoted = stripQuotedReplyHistory(cleanSnippet);
  const senderEmail = extractEmailAddress(from);
  const fromLower = String(from || '').toLowerCase();
  const combined = `${from}\n${decodedSubject}\n${cleanSnippet}`;

  if (senderEmail.includes('foresightcmi.com') || senderEmail.includes('fhinspectionsatl.com')) {
    return { category: 'SELF_IGNORE', urgentAlert: false, senderEmail };
  }
  if (DMARC_RX.test(decodedSubject)) {
    return { category: 'DMARC_IGNORE', urgentAlert: false, senderEmail };
  }
  if (fromLower.includes('mailer-daemon') || fromLower.includes('postmaster@') || NDR_RX.test(decodedSubject)) {
    const failedEmail = extractEmailAddress(failedRecipientsHeader)
      || extractEmailAddress(
        (cleanSnippet.match(/(?:address not found|couldn't be delivered to|failed recipient|recipient:)\s*<?([^\s<>"']+@[^\s<>"']+\.[a-z]{2,})/i) || [])[1] || ''
      );
    return { category: 'BOUNCE_NDR', urgentAlert: false, senderEmail, suppressEmail: failedEmail || '' };
  }
  if (AUTO_REPLY_RX.test(combined)) {
    return { category: 'AUTO_REPLY_IGNORE', urgentAlert: false, senderEmail };
  }
  if (OPERATIONAL_RX.test(`${from}\n${decodedSubject}`) || OPERATIONAL_BODY_RX.test(cleanSnippet)) {
    return { category: 'OPERATIONAL_IGNORE', urgentAlert: false, senderEmail };
  }
  if (
    DIRECT_OPTOUT_SUBJECT_RX.test(decodedSubject)
    || APPLE_MAIL_UNSUB_RX.test(cleanSnippet)
  ) {
    return { category: 'OPT_OUT', urgentAlert: false, senderEmail, suppressEmail: senderEmail };
  }
  if (AUTOMATED_SENDER_RX.test(senderEmail) && !REAL_TRANSACTION_GUARD_RX.test(combined)) {
    return { category: 'GENERAL_IGNORE', urgentAlert: false, senderEmail };
  }
  if (!hasListUnsubscribe && OPT_OUT_RX.test(unquoted)) {
    // Only treat body "unsubscribe" as an opt-out on genuine short human replies (not HTML footers).
    const looksLikeHtmlOrNewsletter = /<!doctype|<html|<table|background-color|font-family|manage\s+(?:email\s+)?preferences|view\s+in\s+browser|email\s+settings|unsubscribe\s+from\s+(?:this|these)\s+(?:email|notification|alert)/i.test(cleanSnippet);
    if (!looksLikeHtmlOrNewsletter) {
      return { category: 'OPT_OUT', urgentAlert: false, senderEmail, suppressEmail: senderEmail };
    }
  }
  if (COLD_PITCH_SPAM_RX.test(combined) && !REAL_TRANSACTION_GUARD_RX.test(combined)) {
    return { category: 'COLD_PITCH_IGNORE', urgentAlert: false, senderEmail };
  }
  if (
    !hasListUnsubscribe
    && (WARM_INTENT_RX.test(`${decodedSubject}\n${unquoted}`) || REAL_TRANSACTION_GUARD_RX.test(`${decodedSubject}\n${unquoted}`))
  ) {
    return {
      category: 'WARM_REPLY',
      urgentAlert: true,
      senderEmail,
      subject: decodedSubject,
      preview: unquoted.replace(/\s+/g, ' ').trim().slice(0, 180)
    };
  }
  return { category: 'GENERAL_IGNORE', urgentAlert: false, senderEmail };
}

function getCredentials() {
  let user = process.env.EMAIL_USER || 'inspect@foresightcmi.com';
  let pass = process.env.EMAIL_PASSWORD || '';
  if (!pass && fs.existsSync(ENV_LOCAL)) {
    const raw = fs.readFileSync(ENV_LOCAL, 'utf8');
    const pm = raw.match(/EMAIL_PASSWORD=(.+)/);
    const um = raw.match(/EMAIL_USER=(.+)/);
    if (pm) pass = pm[1].trim().replace(/^["']|["']$/g, '');
    if (um) user = um[1].trim().replace(/^["']|["']$/g, '');
  }
  return { user, pass };
}

function formatImapDate(dateObj) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dd = String(dateObj.getUTCDate()).padStart(2, '0');
  return `${dd}-${months[dateObj.getUTCMonth()]}-${dateObj.getUTCFullYear()}`;
}

export function parseImapFetchBlocks(raw = '') {
  const messages = [];
  const blocks = String(raw || '').split(/\* \d+ FETCH /);
  for (const blk of blocks.slice(1)) {
    const uidM = blk.match(/\bUID (\d+)/i);
    const fromM = blk.match(/^From:\s*(.+)$/im);
    const subjM = blk.match(/^Subject:\s*(.+)$/im);
    const msgIdM = blk.match(/^Message-ID:\s*(.+)$/im);
    const failedM = blk.match(/^X-Failed-Recipients:\s*(.+)$/im);
    const hasListUnsub = /^List-Unsubscribe:/im.test(blk);
    const bodyIdx = blk.indexOf('BODY[TEXT]');
    const snippet = bodyIdx >= 0 ? blk.slice(bodyIdx).replace(/^BODY\[TEXT\][^\r\n]*\r?\n/i, '') : '';
    const from = fromM ? fromM[1].trim() : '';
    const subject = subjM ? subjM[1].trim() : '';
    const messageId = msgIdM ? msgIdM[1].trim() : '';
    const uid = uidM ? uidM[1] : '';
    if (!from && !subject) continue;
    const dedupKey = messageId || `${extractEmailAddress(from)}|${decodeRfc2047(subject).toLowerCase().trim()}`;
    messages.push({
      uid,
      dedupKey,
      from,
      subject,
      snippet: snippet.slice(0, 700),
      hasListUnsubscribe: hasListUnsub,
      failedRecipientsHeader: failedM ? failedM[1].trim() : ''
    });
  }
  return messages;
}

export async function scanRecentInbox({ user, pass, lookbackDays = 2, maxFetch = 40 } = {}) {
  return new Promise((resolve, reject) => {
    let buffer = '';
    let step = 0;
    let settled = false;
    const sock = tls.connect(993, 'imap.gmail.com', { servername: 'imap.gmail.com', timeout: 20_000 });
    const done = (val, err) => {
      if (settled) return;
      settled = true;
      try { sock.destroy(); } catch {}
      if (err) reject(err);
      else resolve(val);
    };
    sock.on('timeout', () => done([], new Error('IMAP connection timed out')));
    sock.on('error', (err) => done([], err));
    sock.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      if (step === 0 && /\* OK/i.test(buffer)) {
        step = 1; buffer = '';
        const safeUser = user.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
        const safePass = pass.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
        sock.write(`A1 LOGIN "${safeUser}" "${safePass}"\r\n`);
      } else if (step === 1 && /A1 (?:NO|BAD)/i.test(buffer)) {
        done([], new Error('IMAP LOGIN rejected'));
      } else if (step === 1 && /A1 OK/i.test(buffer)) {
        step = 2; buffer = '';
        // Read-only EXAMINE so messages stay unread for the owner.
        sock.write('A2 EXAMINE INBOX\r\n');
      } else if (step === 2 && /A2 OK/i.test(buffer)) {
        step = 3; buffer = '';
        const since = new Date(Date.now() - Math.max(1, lookbackDays) * 86_400_000);
        sock.write(`A3 UID SEARCH SINCE ${formatImapDate(since)}\r\n`);
      } else if (step === 3 && /A3 OK/i.test(buffer)) {
        const m = buffer.match(/\* SEARCH([0-9 ]*)/);
        const uids = m && m[1].trim() ? m[1].trim().split(/\s+/).filter(Boolean).slice(-maxFetch) : [];
        if (uids.length === 0) {
          sock.write('A5 LOGOUT\r\n');
          return done([], null);
        }
        step = 4; buffer = '';
        sock.write(`A4 UID FETCH ${uids.join(',')} (UID BODY.PEEK[HEADER.FIELDS (FROM SUBJECT MESSAGE-ID LIST-UNSUBSCRIBE X-FAILED-RECIPIENTS)] BODY.PEEK[TEXT]<0.600>)\r\n`);
      } else if (step === 4 && /A4 OK/i.test(buffer)) {
        const msgs = parseImapFetchBlocks(buffer);
        sock.write('A5 LOGOUT\r\n');
        done(msgs, null);
      } else if (/(?:A2|A3|A4) (?:NO|BAD)/i.test(buffer)) {
        done([], new Error(`IMAP step ${step} failed`));
      }
    });
  });
}

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

export async function runWatcher({
  dryRun = false,
  statePath = DEFAULT_STATE_PATH,
  unsubPath = DEFAULT_UNSUB_PATH,
  messages = null,
  fetchFn = globalThis.fetch
} = {}) {
  let fetched = messages;
  if (!fetched) {
    const { user, pass } = getCredentials();
    if (!pass) {
      return { ok: false, skipped: true, reason: 'EMAIL_PASSWORD missing' };
    }
    fetched = await scanRecentInbox({ user, pass });
  }

  const state = readJson(statePath, { seenIds: [], lastRunUtc: null, totalWarmAlerts: 0, totalOptOuts: 0 });
  const seenSet = new Set(Array.isArray(state.seenIds) ? state.seenIds : []);
  const existingUnsub = readJson(unsubPath, []);
  const unsubSet = new Set(
    (Array.isArray(existingUnsub) ? existingUnsub : [])
      .map((x) => (typeof x === 'string' ? x : x?.email))
      .filter(Boolean)
      .map((e) => String(e).trim().toLowerCase())
  );

  const counts = {};
  const warmAlerts = [];
  const newSuppressions = [];
  const newlySeen = [];

  for (const msg of fetched) {
    const key = msg.dedupKey || `${extractEmailAddress(msg.from)}|${msg.subject}`;
    if (seenSet.has(key)) continue;
    const res = classifyCloudInbound(msg);
    counts[res.category] = (counts[res.category] || 0) + 1;
    newlySeen.push(key);
    seenSet.add(key);

    if ((res.category === 'OPT_OUT' || res.category === 'BOUNCE_NDR') && res.suppressEmail) {
      if (!unsubSet.has(res.suppressEmail)) {
        unsubSet.add(res.suppressEmail);
        newSuppressions.push(res.suppressEmail);
      }
    }

    if (res.urgentAlert && res.category === 'WARM_REPLY') {
      warmAlerts.push({
        from: msg.from,
        senderEmail: res.senderEmail,
        subject: res.subject,
        preview: res.preview
      });
    }
  }

  let alertsSent = 0;
  if (!dryRun) {
    for (const alert of warmAlerts.slice(0, 5)) {
      try {
        await fetchFn(NTFY_URL, {
          method: 'POST',
          headers: {
            Title: `HOT Foresight Reply: ${alert.senderEmail || 'Lead'}`.slice(0, 100),
            Priority: 'high',
            Tags: 'telephone_receiver,fire'
          },
          body: `From: ${alert.from}\nSubject: ${alert.subject}\n\n${alert.preview}`
        });
        alertsSent++;
      } catch {}
    }

    if (newSuppressions.length > 0) {
      const merged = [...unsubSet].sort();
      fs.mkdirSync(path.dirname(unsubPath), { recursive: true });
      fs.writeFileSync(unsubPath, JSON.stringify(merged, null, 2) + '\n', 'utf8');
    }

    const updatedState = {
      seenIds: [...seenSet].slice(-500),
      lastRunUtc: new Date().toISOString(),
      totalWarmAlerts: (Number(state.totalWarmAlerts) || 0) + alertsSent,
      totalOptOuts: (Number(state.totalOptOuts) || 0) + newSuppressions.length
    };
    fs.mkdirSync(path.dirname(statePath), { recursive: true });
    fs.writeFileSync(statePath, JSON.stringify(updatedState, null, 2) + '\n', 'utf8');
  }

  return {
    ok: true,
    dryRun,
    scanned: fetched.length,
    newMessages: newlySeen.length,
    counts,
    warmAlertsFound: warmAlerts.length,
    alertsSent,
    newSuppressions
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dryRun = process.argv.includes('--dry-run');
  runWatcher({ dryRun })
    .then((r) => {
      console.log(JSON.stringify(r, null, 2));
      process.exit(r.ok || r.skipped ? 0 : 1);
    })
    .catch((err) => {
      console.error('[cloud-reply-watcher] failed:', err.message);
      process.exit(1);
    });
}
