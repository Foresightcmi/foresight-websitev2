import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const SAFE_SLUG_RE = /^[a-zA-Z0-9._-]+$/;
const DOSSIER_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'public, max-age=60, s-maxage=300',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'self' 'unsafe-inline' https:; frame-ancestors 'self'",
};

export async function GET(request, context) {
  const resolvedParams = await context.params;
  const rawSlug = String(resolvedParams?.slug || '');
  let decoded = '';
  try {
    decoded = decodeURIComponent(rawSlug);
  } catch {
    return NextResponse.redirect(new URL('/quote', 'https://www.fhinspectionsatl.com'), 302);
  }
  const baseName = path.basename(decoded).trim();
  const normalizedBase = baseName.replace(/\s+/g, '-');
  if (!normalizedBase || normalizedBase.includes('..') || !SAFE_SLUG_RE.test(normalizedBase)) {
    return NextResponse.redirect(new URL('/quote', 'https://www.fhinspectionsatl.com'), 302);
  }

  const fileName = normalizedBase.endsWith('.html')
    ? normalizedBase
    : `${normalizedBase}.html`;

  // 1. Check local bundled public/dossiers directory with strict containment
  const dossiersDir = path.resolve(process.cwd(), 'public', 'dossiers');
  const localPath = path.resolve(dossiersDir, fileName);
  if (localPath.startsWith(`${dossiersDir}${path.sep}`) && fs.existsSync(localPath)) {
    const html = fs.readFileSync(localPath, 'utf8');
    return new NextResponse(html, {
      status: 200,
      headers: DOSSIER_HEADERS,
    });
  }

  // 2. Fallback: Fetch live from GitHub main branch (instant 0-second availability before Vercel rebuild finishes)
  const rawGithubUrl = `https://raw.githubusercontent.com/Foresightcmi/foresight-websitev2/main/public/dossiers/${encodeURIComponent(fileName)}`;
  try {
    const res = await fetch(rawGithubUrl, { cache: 'no-store' });
    if (res.ok) {
      const html = await res.text();
      return new NextResponse(html, {
        status: 200,
        headers: DOSSIER_HEADERS,
      });
    }
  } catch {
    // Fall through to redirect
  }

  return NextResponse.redirect(new URL('/quote', 'https://www.fhinspectionsatl.com'), 302);
}
