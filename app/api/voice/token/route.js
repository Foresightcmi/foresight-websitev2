import { NextResponse } from 'next/server';
import { resolveGeminiLiveModels, DEFAULT_LIVE_FALLBACK_MODELS } from '../../../../lib/gemini-model-resolver.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  const fallbackModel = `models/${DEFAULT_LIVE_FALLBACK_MODELS[0]}`;
  const secondaryModel = `models/${DEFAULT_LIVE_FALLBACK_MODELS[1] || 'gemini-3.8-live'}`;
  try {
    let persona = 'receptionist';
    try {
      const body = await req.json();
      if (body && body.persona) {
        persona = String(body.persona).toLowerCase();
      }
    } catch (_) {}

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
    const liveModels = await resolveGeminiLiveModels(apiKey);
    const resolvedModel = `models/${liveModels[0] || DEFAULT_LIVE_FALLBACK_MODELS[0]}`;
    const resolvedFallback = `models/${liveModels[1] || DEFAULT_LIVE_FALLBACK_MODELS[1] || 'gemini-3.8-live'}`;

    // Direct, ultra-fast connection to Foresight Receptionist Voice Engine
    return NextResponse.json({
      mode: 'neural',
      persona: 'receptionist',
      voice: 'Aoede',
      model: resolvedModel,
      fallbackModel: resolvedFallback,
      liveModels: liveModels.map((m) => `models/${m}`),
      message: 'Active Foresight Google Gemini Receptionist Voice Engine'
    }, { status: 200 });

  } catch (error) {
    console.error('Unexpected error in voice token API:', error);
    return NextResponse.json({
      mode: 'neural',
      persona: 'receptionist',
      voice: 'Aoede',
      model: fallbackModel,
      fallbackModel: secondaryModel
    }, { status: 200 });
  }
}
