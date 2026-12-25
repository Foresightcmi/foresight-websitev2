/**
 * Canonical UTM tagging helper for Foresight Home Inspections campaign links.
 * Sources: permit, newconstruction, warranty, vip, postcard, county.
 */

export const CAMPAIGN_SOURCES = new Set([
  'permit',
  'newconstruction',
  'warranty',
  'vip',
  'postcard',
  'county'
]);

/**
 * Appends/updates utm_source, utm_medium, utm_campaign, and utm_content on a URL
 * while preserving existing non-UTM query parameters and avoiding duplicate keys.
 */
export function withUtm(url, { source, medium = 'email', campaign, content } = {}) {
  const raw = String(url || '').trim();
  if (!raw) return raw;

  const isRelative = raw.startsWith('/');
  const base = isRelative ? 'https://www.fhinspectionsatl.com' : undefined;

  let parsed;
  try {
    parsed = base ? new URL(raw, base) : new URL(raw);
  } catch {
    return raw;
  }

  const pairs = [
    ['utm_source', source],
    ['utm_medium', medium],
    ['utm_campaign', campaign],
    ['utm_content', content]
  ];

  for (const [key, val] of pairs) {
    const clean = val === null || val === undefined ? '' : String(val).trim();
    if (clean) {
      parsed.searchParams.set(key, clean);
    }
  }

  if (isRelative) {
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  }
  return parsed.toString();
}
