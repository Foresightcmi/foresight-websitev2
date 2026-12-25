/**
 * Narrow pre-send bounce-risk filter grounded in verified governor.sqlite bounce data
 * retrieved 2026-12-25 (156 total bounce events / 5,349 dispatches; 30d: 116 hard / 4,909;
 * 7d: 18 hard + 1 soft / 316 = 6.01%).
 *
 * Root cause: Corporate brokerage/team domains with active MX records reject deactivated
 * agent aliases via 5.4.1 / 5.1.1 (30d non-personal: 6.17% vs personal webmail: 0.31%;
 * 7d non-personal: 10.53% vs personal webmail: 0.00%).
 *
 * Every domain listed here recorded >= 2 hard bounces and >= 5.0% hard-bounce rate
 * (or bounced outside governor dispatches).
 */

export const HIGH_BOUNCE_DOMAINS = new Set([
  'kw.com',                    // 18/161 (11.2% all-time, 12/149 30d, 1/12 7d)
  'harrynorman.com',           // 8/50   (16.0% all-time, 8/49 30d, 3/4 7d)
  'bhhsgeorgia.com',           // 8/153  (5.2% all-time, 6/145 30d, 3/13 7d)
  'fathomrealty.com',          // 8/143  (5.6% all-time, 8/140 30d, 2/12 7d)
  'coldwellbankeratlanta.com', // 6/38   (15.8% all-time, 6/36 30d)
  'evatlanta.com',             // 6/7    (85.7% all-time)
  'atlantafinehomes.com',      // 5/54   (9.3% all-time, 3/53 30d, 1/8 7d)
  'compass.com',               // 4/30   (13.3% all-time, 4/27 30d, 1/3 7d)
  'hestergrouprealtors.com',   // 3/24   (12.5% all-time, 2/22 30d)
  'mckinleyhomes.com',         // 3/2    (150.0% all-time, repeat alias bounces)
  'remax.net',                 // 3/16   (18.8% all-time, 3/13 30d)
  'reliantverified.com',       // 2/0    (2 hard bounces in 7d outside governor)
  'ptcpeople.com',             // 2/0    (2 hard bounces in 7d outside governor)
  'wrcgwinnett.com',           // 2/2    (100.0% all-time)
  'markspain.com',             // 2/3    (66.7% all-time)
  'atlantaintown.com',         // 2/4    (50.0% all-time)
  'bhhsga.com',                // 2/9    (22.2% all-time)
  'joinsanders.com'            // 2/18   (11.1% all-time)
]);

export const WARM_EXEMPT_SOURCES = new Set([
  'warm_client',
  'repeat_agent',
  'reply',
  'inbound'
]);

export const FRESH_ACTIVITY_WINDOW_MS = 90 * 24 * 60 * 60 * 1000;

function isRecentlyActive(lastActiveAt, nowMs) {
  if (lastActiveAt === null || lastActiveAt === undefined || lastActiveAt === '') return false;
  const activeMs = typeof lastActiveAt === 'number' ? lastActiveAt : Date.parse(String(lastActiveAt));
  if (!Number.isFinite(activeMs)) return false;
  const refMs = Number.isFinite(nowMs) ? nowMs : Date.now();
  return activeMs <= refMs + 86400000 && (refMs - activeMs) <= FRESH_ACTIVITY_WINDOW_MS;
}

function extractDomain(email) {
  const clean = String(email || '').trim().toLowerCase();
  const at = clean.lastIndexOf('@');
  if (at === -1) return '';
  return clean.slice(at + 1).replace(/[>\s]+$/, '');
}

function matchHighBounceDomain(domain) {
  if (!domain) return null;
  for (const blocked of HIGH_BOUNCE_DOMAINS) {
    if (domain === blocked || domain.endsWith(`.${blocked}`)) return blocked;
  }
  return null;
}

/**
 * Return a reason string if sending cold outreach to `email` carries elevated
 * hard-bounce risk, or null if safe to send.
 *
 * When `lastActiveAt` (active FMLS listing, contract, or closing date) is within
 * 90 days of `nowMs`, the address is exempted because the agent is recently active.
 */
export function getBounceRiskReason(email, { source = 'cold', lastActiveAt = null, nowMs = Date.now() } = {}) {
  const src = String(source || 'cold').trim().toLowerCase();
  if (WARM_EXEMPT_SOURCES.has(src)) return null;
  if (isRecentlyActive(lastActiveAt, nowMs)) return null;
  const domain = extractDomain(email);
  const matched = matchHighBounceDomain(domain);
  if (!matched) return null;
  return `high_bounce_corporate_domain:${matched}`;
}

/**
 * Pure pre-send filter: returns true when `email` should be skipped for cold outreach
 * due to verified >= 5% corporate domain hard-bounce rate without recent activity.
 */
export function isHighBounceRisk(email, options = {}) {
  return getBounceRiskReason(email, options) !== null;
}
