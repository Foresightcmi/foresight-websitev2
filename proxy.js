import { NextResponse } from 'next/server';

// Next.js 16 proxy: ensure `Accept` is always present in `Vary` (content negotiation for
// markdown/HTML consumers) alongside Next.js App Router RSC vary tokens.
const REQUIRED_VARY_TOKENS = [
  'Accept',
  'rsc',
  'next-router-state-tree',
  'next-router-prefetch',
  'next-router-segment-prefetch',
];

export function proxy(request) {
  const response = NextResponse.next();
  const existing = response.headers.get('Vary');
  const values = existing ? existing.split(',').map((v) => v.trim()).filter(Boolean) : [];
  if (!values.includes('*')) {
    for (const tok of REQUIRED_VARY_TOKENS) {
      if (!values.some((v) => v.toLowerCase() === tok.toLowerCase())) {
        values.push(tok);
      }
    }
  }
  response.headers.set('Vary', values.join(', '));
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|images/|videos/|audio/).*)'],
};
