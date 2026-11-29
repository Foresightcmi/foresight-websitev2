#!/usr/bin/env node
/**
 * Lossless Bidirectional Git & JSON Ledger Reconciler (`sync-cloud-ledgers.mjs`)
 * Prevents split-brain divergence between Local PC and GitHub Actions (`origin/main`)
 * even when local working-tree analytics/data files have uncommitted edits.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ECE_UNSUB = path.resolve(ROOT_DIR, '..', 'email-campaign-engine', 'unsubscribed_contacts.json');
const git = (...args) => execFileSync('git', args, { cwd: ROOT_DIR, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const readJson = (p, fb = []) => { try { return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : fb; } catch { return fb; } };
const remoteJson = (rel, fb = []) => { try { return JSON.parse(git('show', `origin/main:${rel}`)); } catch { return fb; } };

function unionBy(a, b, keyFn, sortFn) {
  const m = new Map();
  for (const x of [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]) {
    if (!x) continue;
    const k = keyFn(x);
    if (k && !m.has(k)) m.set(k, x);
  }
  const out = [...m.values()];
  return sortFn ? out.sort(sortFn) : out;
}

function cleanEmail(item) {
  const raw = typeof item === 'string' ? (item.match(/email=([^;\s}]+)/i)?.[1] || item) : item?.email;
  const em = String(raw || '').trim().toLowerCase();
  return /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(em) ? em : '';
}

try { git('fetch', 'origin', 'main', '--quiet'); } catch (e) {
  console.warn('[Ledger Sync] Offline or fetch warning:', e.message);
  process.exit(0);
}

// 1. Always union-merge outreach ledgers & unsubscribes against origin/main (works even if git pull is blocked)
const ddPath = path.join(ROOT_DIR, 'data/due-diligence-outreach-log.json');
const mergedDD = unionBy(readJson(ddPath), remoteJson('data/due-diligence-outreach-log.json'), (r) => r.key || `${r.type}_${r.email}_${r.timestamp}`, (a, b) => String(a.timestamp || '').localeCompare(String(b.timestamp || '')));
fs.writeFileSync(ddPath, JSON.stringify(mergedDD, null, 2) + '\n');

const ncPath = path.join(ROOT_DIR, 'data/new-construction-outreach-log.json');
const mergedNC = unionBy(remoteJson('data/new-construction-outreach-log.json'), readJson(ncPath), (r) => r.recordId || `${r.recipientEmail}_${r.sentAt}`);
fs.writeFileSync(ncPath, JSON.stringify(mergedNC, null, 2) + '\n');

const pmPath = path.join(ROOT_DIR, 'data/permit-outreach-log.json');
const mergedPM = unionBy(readJson(pmPath), remoteJson('data/permit-outreach-log.json'), (r) => r.messageId || `${r.recordId}_${r.dispatchedAt}`);
fs.writeFileSync(pmPath, JSON.stringify(mergedPM, null, 2) + '\n');

const wrPath = path.join(ROOT_DIR, 'data/warranty-outreach-log.json');
const mergedWR = unionBy(readJson(wrPath), remoteJson('data/warranty-outreach-log.json'), (r) => `${r.leadId || ''}_${(r.email || '').toLowerCase()}`);
fs.writeFileSync(wrPath, JSON.stringify(mergedWR, null, 2) + '\n');

const unsubPath = path.join(ROOT_DIR, 'data/unsubscribed_contacts.json');
const unsubSet = new Set();
for (const src of [readJson(unsubPath), remoteJson('data/unsubscribed_contacts.json'), readJson(ECE_UNSUB)]) {
  for (const x of (Array.isArray(src) ? src : [])) { const e = cleanEmail(x); if (e) unsubSet.add(e); }
}
const cleanUnsub = [...unsubSet].sort();
fs.writeFileSync(unsubPath, JSON.stringify(cleanUnsub, null, 2) + '\n');
if (fs.existsSync(path.dirname(ECE_UNSUB))) fs.writeFileSync(ECE_UNSUB, JSON.stringify(cleanUnsub, null, 2) + '\n');

// 2. Fast-forward or autostash rebase onto origin/main, re-assert union ledgers, and optionally push
try {
  git('pull', '--rebase', '--autostash', '-X', 'theirs', 'origin', 'main');
  fs.writeFileSync(ddPath, JSON.stringify(mergedDD, null, 2) + '\n');
  fs.writeFileSync(ncPath, JSON.stringify(mergedNC, null, 2) + '\n');
  fs.writeFileSync(pmPath, JSON.stringify(mergedPM, null, 2) + '\n');
  fs.writeFileSync(wrPath, JSON.stringify(mergedWR, null, 2) + '\n');
  fs.writeFileSync(unsubPath, JSON.stringify(cleanUnsub, null, 2) + '\n');
  if (process.argv.includes('--push')) {
    git('add', 'public/vip-dispatch.html', 'data/due-diligence-outreach-log.json', 'data/new-construction-outreach-log.json', 'data/permit-outreach-log.json', 'data/warranty-outreach-log.json', 'data/unsubscribed_contacts.json', 'data/under-contract-realtors.json', 'data/archive-under-contract-realtors.json');
    if (git('diff', '--cached', '--name-only').trim()) {
      git('commit', '-m', `chore(dispatch): lossless ledger & vip-dispatch sync [skip ci]`);
      git('push', 'origin', 'main');
    }
  }
} catch (err) { console.warn('[Ledger Sync] Git rebase/push note:', err.message); }
