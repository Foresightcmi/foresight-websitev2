const CACHE_TTL_MS = 5 * 60 * 1000;
let cachedCatalog = null;
let cachedAt = 0;

export const DEFAULT_TEXT_FALLBACK_MODELS = [
  'gemini-helium',
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest'
];

const TEXT_MODEL_PRIORITY = [
  'gemini-helium',
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite'
];

function rankTextModel(id) {
  const idx = TEXT_MODEL_PRIORITY.indexOf(String(id || '').toLowerCase());
  return idx === -1 ? TEXT_MODEL_PRIORITY.length : idx;
}

export function isGemini4OrHelium(modelId) {
  return /^(gemini-4|gemini-helium)/i.test(String(modelId || ''));
}

export function buildGeminiGenerationConfig(
  modelId,
  { maxOutputTokens, temperature, thinkingLevel = 'low' } = {}
) {
  const config = {};
  if (Number.isFinite(maxOutputTokens)) {
    config.maxOutputTokens = maxOutputTokens;
  }
  if (isGemini4OrHelium(modelId)) {
    config.thinkingConfig = {
      thinkingLevel: String(thinkingLevel || 'low').toLowerCase()
    };
  } else if (Number.isFinite(temperature)) {
    config.temperature = temperature;
  }
  return config;
}

export function clearGeminiModelCatalogCache() {
  cachedCatalog = null;
  cachedAt = 0;
}

export const DEFAULT_LIVE_FALLBACK_MODELS = [
  'gemini-4-live',
  'gemini-3.8-live',
  'gemini-3.8-live-extended-thinking'
];

async function fetchModelCatalog(apiKey) {
  if (!apiKey) return null;
  const now = Date.now();
  if (cachedCatalog && now - cachedAt < CACHE_TTL_MS) return cachedCatalog;
  try {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models?pageSize=100',
      {
        headers: { 'x-goog-api-key': apiKey },
        signal: AbortSignal.timeout(4000)
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (Array.isArray(data.models)) {
      cachedCatalog = data.models;
      cachedAt = now;
      return cachedCatalog;
    }
  } catch {
    return null;
  }
  return null;
}

export async function resolveGeminiTextModels(apiKey, { allowMetered = false } = {}) {
  const models = await fetchModelCatalog(apiKey);
  if (!models || models.length === 0) return [...DEFAULT_TEXT_FALLBACK_MODELS];
  const validIds = models
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => String(m.name || '').replace(/^models\//, ''))
    .filter((id) => id && !/(tts|image|embedding|robotics|computer-use|nano-banana|live)/i.test(id));
  const hasHelium = validIds.some((id) => /^gemini-helium$/i.test(id));
  const zeroCostModern = [...new Set(
    validIds
      .filter((id) => /^(gemini-helium|gemini-4-helium|gemini-4-hydrogen|gemini-(4|3\.[6-9])-flash|gemini-3\.5-flash-lite)$/i.test(id))
      .filter((id) => !(hasHelium && /^gemini-4-helium$/i.test(id)))
      .map((id) => (/^gemini-4-helium$/i.test(id) ? 'gemini-helium' : id))
  )].sort((a, b) => {
    const ra = rankTextModel(a);
    const rb = rankTextModel(b);
    if (ra !== rb) return ra - rb;
    return b.localeCompare(a);
  });
  const meteredFrontier = allowMetered
    ? validIds.filter((id) => /^gemini-4-(neon|carbon)$/i.test(id)).sort()
    : [];
  return [...new Set([...zeroCostModern, ...DEFAULT_TEXT_FALLBACK_MODELS, ...meteredFrontier])];
}

export async function resolveGeminiPrimaryTextModel(apiKey) {
  const list = await resolveGeminiTextModels(apiKey);
  return list[0] || DEFAULT_TEXT_FALLBACK_MODELS[0];
}

export async function resolveGeminiLiveModels(apiKey) {
  const models = await fetchModelCatalog(apiKey);
  if (!models || models.length === 0) return [...DEFAULT_LIVE_FALLBACK_MODELS];
  const liveIds = models
    .filter((m) => (m.supportedGenerationMethods || []).includes('bidiGenerateContent') || /live/i.test(m.name || ''))
    .map((m) => String(m.name || '').replace(/^models\//, ''))
    .filter((id) => /^gemini-(4|3\.[5-9]).*live/i.test(id) && !/3\.1-flash-live-preview/i.test(id))
    .sort((a, b) => {
      if (a === 'gemini-4-live') return -1;
      if (b === 'gemini-4-live') return 1;
      if (a === 'gemini-3.8-live') return -1;
      if (b === 'gemini-3.8-live') return 1;
      return b.localeCompare(a);
    });
  return [...new Set([...liveIds, ...DEFAULT_LIVE_FALLBACK_MODELS])];
}
