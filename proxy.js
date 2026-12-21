import { NextResponse } from 'next/server';

// Next.js 16 proxy: append `Vary: Accept` (content negotiation for markdown/HTML consumers)
// while preserving any existing Vary values.
export function proxy(request) {
  const response = NextResponse.next();
  const existing = response.headers.get('Vary');
  const values = existing ? existing.split(',').map((v) => v.trim()).filter(Boolean) : [];
  if (!values.some((v) => v === '*' || v.toLowerCase() === 'accept')) {
    values.push('Accept');
  }
  response.headers.set('Vary', values.join(', '));
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|images/|videos/|audio/).*)'],
};
