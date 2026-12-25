/**
 * /quote campaign attribution ($0, no packages).
 * Reads service / sub / zip / prop + utm_* from the landing URL so a booking can be traced back to
 * the permit, new-construction, warranty, VIP, postcard, or county campaign that sent it.
 * Pure helpers: shared by app/quote/QuoteClient.js (browser) and app/api/lead-capture/route.js (server re-sanitize).
 */

export const QUOTE_ATTRIBUTION_STORAGE_KEY = 'foresight_quote_campaign_v1';
export const CAMPAIGN_KEYS = ['service', 'sub', 'zip', 'prop', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

const token = (v, max = 80) => String(v ?? '').trim().toLowerCase().replace(/[^a-z0-9._~-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max);

function cleanValue(key, raw) {
  if (raw == null) return '';
  const s = String(raw).trim();
  if (!s) return '';
  if (key === 'zip') return (s.match(/^\d{5}/) || [''])[0];
  // Street address: keep readable, strip control chars / markup / URLs.
  if (key === 'prop') return Array.from(s, (c) => (c.charCodeAt(0) < 32 ? ' ' : c)).join('').replace(/<[^>]*>?/g, ' ').replace(/https?:\/\/\S+/gi, '').replace(/\s+/g, ' ').trim().slice(0, 200);
  return token(s, key === 'utm_campaign' || key === 'utm_content' ? 100 : 60);
}

/** Normalize any object (URL params, stored JSON, request body) into a clean campaign record. Empty keys are dropped. */
export function sanitizeQuoteAttribution(input) {
  const out = {};
  if (!input || typeof input !== 'object') return out;
  for (const k of CAMPAIGN_KEYS) {
    const v = cleanValue(k, input[k]);
    if (v) out[k] = v;
  }
  return out;
}

/** Parse a location.search string (or URLSearchParams). `address` is accepted as an alias for `prop`. */
export function parseQuoteAttribution(search = '') {
  const params = search instanceof URLSearchParams ? search : new URLSearchParams(String(search || '').replace(/^\?/, ''));
  const raw = {};
  for (const k of CAMPAIGN_KEYS) raw[k] = params.get(k);
  if (!raw.prop) raw.prop = params.get('address');
  return sanitizeQuoteAttribution(raw);
}

/**
 * URL wins over the stored session record. UTM fields travel as one set: if the URL carries any utm_*,
 * stored utm_* values are dropped so a new campaign click never inherits an old campaign's content tag.
 */
export function mergeQuoteAttribution(fromUrl = {}, stored = {}) {
  const url = sanitizeQuoteAttribution(fromUrl);
  const prev = sanitizeQuoteAttribution(stored);
  if (UTM_KEYS.some((k) => url[k])) for (const k of UTM_KEYS) delete prev[k];
  return { ...prev, ...url };
}

/**
 * GA4 event params. The street address (`prop`) is never sent: Google Analytics terms prohibit PII,
 * so GA4 only gets `quote_has_prop`. Custom `lead_utm_*` names avoid overriding GA4 session attribution.
 */
export function toGa4AttributionParams(attr = {}) {
  const a = sanitizeQuoteAttribution(attr);
  const p = {};
  if (a.service) p.quote_service = a.service;
  if (a.sub) p.quote_sub = a.sub;
  if (a.zip) p.quote_zip = a.zip;
  p.quote_has_prop = a.prop ? 'yes' : 'no';
  for (const k of UTM_KEYS) if (a[k]) p[`lead_${k}`] = a[k];
  return p;
}

/** Compact one-line tag for the lead `source` string (Sheets / ntfy / leads.json). Excludes the address. */
export function formatCampaignTag(attr = {}) {
  const a = sanitizeQuoteAttribution(attr);
  const parts = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'service', 'sub', 'zip']
    .filter((k) => a[k]).map((k) => `${k.replace(/^utm_/, '')}=${a[k]}`);
  return parts.length ? `[Campaign: ${parts.join(' ')}]` : '';
}

/** Browser only: read URL + sessionStorage, persist the merged record, return it. Never throws. */
export function captureQuoteAttribution(win = typeof window !== 'undefined' ? window : null) {
  if (!win) return {};
  let stored = {};
  try { stored = JSON.parse(win.sessionStorage?.getItem(QUOTE_ATTRIBUTION_STORAGE_KEY) || '{}'); } catch { stored = {}; }
  const merged = mergeQuoteAttribution(parseQuoteAttribution(win.location?.search || ''), stored);
  try { if (Object.keys(merged).length) win.sessionStorage?.setItem(QUOTE_ATTRIBUTION_STORAGE_KEY, JSON.stringify(merged)); } catch { /* private mode */ }
  return merged;
}
