import dns from 'node:dns';

const DOH_FALLBACK_DNS_CODES = new Set([
  'EREFUSED',
  'ETIMEOUT',
  'ETIMEDOUT',
  'ECONNREFUSED',
  'ESERVFAIL',
  'MX_TIMEOUT'
]);

function hasRealMx(records) {
  return (
    Array.isArray(records) &&
    records.some(
      (r) =>
        r &&
        typeof r.exchange === 'string' &&
        r.exchange.trim() !== '' &&
        r.exchange.trim() !== '.' &&
        r.exchange.includes('.')
    )
  );
}

function hasRealDohMx(answer) {
  return (
    Array.isArray(answer) &&
    answer.some((a) => {
      if (!a || a.type !== 15 || typeof a.data !== 'string') return false;
      const trimmed = a.data.trim();
      if (!trimmed) return false;
      const parts = trimmed.split(/\s+/);
      const exchange = parts.length >= 2 ? parts[1] : parts[0];
      return Boolean(exchange && exchange !== '.' && exchange.includes('.'));
    })
  );
}

async function withTimeout(promise, timeoutMs) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          const err = new Error('MX_TIMEOUT');
          err.code = 'MX_TIMEOUT';
          reject(err);
        }, timeoutMs);
      })
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function resolveMxViaDoH(domain, timeoutMs, fetchImpl) {
  if (typeof fetchImpl !== 'function') {
    return { status: 'TRANSIENT', valid: false, via: null };
  }

  const endpoints = [
    {
      via: 'doh-cloudflare',
      url: `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`
    },
    {
      via: 'doh-google',
      url: `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`
    }
  ];

  for (const { via, url } of endpoints) {
    try {
      const res = await fetchImpl(url, {
        headers: { Accept: 'application/dns-json' },
        signal: AbortSignal.timeout(timeoutMs)
      });
      if (!res || !res.ok) continue;
      const data = await res.json();
      if (data?.Status === 3) {
        return { status: 'NXDOMAIN', valid: false, via };
      }
      if (data?.Status === 0) {
        const valid = hasRealDohMx(data.Answer);
        return { status: valid ? 'OK' : 'NO_MX', valid, via };
      }
    } catch {
      // Fall through to next DoH endpoint.
    }
  }

  return { status: 'TRANSIENT', valid: false, via: null };
}

/**
 * Resolve MX records with local DNS timeout followed by Cloudflare/Google DoH fallback.
 * Policy for callers: TRANSIENT should fail-open (keep email); only NXDOMAIN / NO_MX drops it.
 */
export async function resolveMxWithFallback(
  domain,
  {
    timeoutMs = 3000,
    fetchImpl = globalThis.fetch,
    resolveMx = dns.promises.resolveMx
  } = {}
) {
  const cleanDomain = String(domain || '').trim().toLowerCase();
  if (!cleanDomain || !cleanDomain.includes('.')) {
    return { status: 'NO_MX', valid: false, via: null };
  }

  try {
    const records = await withTimeout(resolveMx(cleanDomain), timeoutMs);
    const valid = hasRealMx(records);
    return { status: valid ? 'OK' : 'NO_MX', valid, via: 'dns' };
  } catch (err) {
    const code = String(err?.code || '');
    const isTimeout =
      code === 'MX_TIMEOUT' ||
      err?.message === 'MX_TIMEOUT' ||
      err?.name === 'TimeoutError' ||
      err?.name === 'AbortError';

    if (code === 'ENOTFOUND' || code === 'NXDOMAIN') {
      return { status: 'NXDOMAIN', valid: false, via: 'dns' };
    }
    if (code === 'ENODATA') {
      return { status: 'NO_MX', valid: false, via: 'dns' };
    }
    if (DOH_FALLBACK_DNS_CODES.has(code) || isTimeout) {
      return await resolveMxViaDoH(cleanDomain, timeoutMs, fetchImpl);
    }
    return { status: 'TRANSIENT', valid: false, via: null };
  }
}
