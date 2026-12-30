import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TEXT_FALLBACK_MODELS,
  isGemini4OrHelium,
  buildGeminiGenerationConfig,
  resolveGeminiTextModels,
  clearGeminiModelCatalogCache,
} from '../lib/gemini-model-resolver.mjs';

test('DEFAULT_TEXT_FALLBACK_MODELS puts gemini-helium first in exact priority order', () => {
  assert.deepEqual(DEFAULT_TEXT_FALLBACK_MODELS, [
    'gemini-helium',
    'gemini-4-hydrogen',
    'gemini-3.8-flash',
    'gemini-3.6-flash',
    'gemini-3.5-flash-lite',
    'gemini-flash-latest',
  ]);
});

test('isGemini4OrHelium classifies Gemini 4 and Helium models accurately', () => {
  assert.equal(isGemini4OrHelium('gemini-helium'), true);
  assert.equal(isGemini4OrHelium('gemini-4-helium'), true);
  assert.equal(isGemini4OrHelium('gemini-4-hydrogen'), true);
  assert.equal(isGemini4OrHelium('gemini-4-neon'), true);
  assert.equal(isGemini4OrHelium('gemini-3.8-flash'), false);
  assert.equal(isGemini4OrHelium('gemini-3.5-flash-lite'), false);
  assert.equal(isGemini4OrHelium('gemini-flash-latest'), false);
});

test('buildGeminiGenerationConfig omits temperature and sets lowercase thinkingLevel for Gemini 4/Helium', () => {
  for (const modelId of ['gemini-helium', 'gemini-4-helium', 'gemini-4-hydrogen']) {
    const cfg = buildGeminiGenerationConfig(modelId, {
      maxOutputTokens: 512,
      temperature: 0.4,
      thinkingLevel: 'LOW',
    });
    assert.equal(cfg.maxOutputTokens, 512);
    assert.equal('temperature' in cfg, false, `temperature must be omitted for ${modelId}`);
    assert.deepEqual(cfg.thinkingConfig, { thinkingLevel: 'low' });
  }

  const olderCfg = buildGeminiGenerationConfig('gemini-3.8-flash', {
    maxOutputTokens: 512,
    temperature: 0.4,
    thinkingLevel: 'low',
  });
  assert.equal(olderCfg.maxOutputTokens, 512);
  assert.equal(olderCfg.temperature, 0.4);
  assert.equal('thinkingConfig' in olderCfg, false);

  const noTempCfg = buildGeminiGenerationConfig('gemini-3.5-flash-lite', {
    maxOutputTokens: 256,
  });
  assert.equal(noTempCfg.maxOutputTokens, 256);
  assert.equal('temperature' in noTempCfg, false);
  assert.equal('thinkingConfig' in noTempCfg, false);
});

test('resolveGeminiTextModels sends x-goog-api-key header, deduplicates gemini-4-helium, sorts by priority, and excludes metered models by default', async () => {
  const originalFetch = globalThis.fetch;
  let capturedUrl = '';
  let capturedHeaders = null;

  clearGeminiModelCatalogCache();
  globalThis.fetch = async (url, init = {}) => {
    capturedUrl = String(url);
    capturedHeaders = init.headers || null;
    return {
      ok: true,
      json: async () => ({
        models: [
          { name: 'models/gemini-4-neon', supportedGenerationMethods: ['generateContent'] },
          { name: 'models/gemini-4-carbon', supportedGenerationMethods: ['generateContent'] },
          { name: 'models/gemini-3.5-flash-lite', supportedGenerationMethods: ['generateContent'] },
          { name: 'models/gemini-3.6-flash', supportedGenerationMethods: ['generateContent'] },
          { name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] },
          { name: 'models/gemini-4-hydrogen', supportedGenerationMethods: ['generateContent'] },
          { name: 'models/gemini-4-helium', supportedGenerationMethods: ['generateContent'] },
          { name: 'models/gemini-helium', supportedGenerationMethods: ['generateContent'] },
          { name: 'models/gemini-3.8-flash-tts', supportedGenerationMethods: ['generateContent'] },
        ],
      }),
    };
  };

  try {
    const modelsDefault = await resolveGeminiTextModels('test-secret-key');
    assert.equal(capturedUrl, 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=100');
    assert.equal(capturedUrl.includes('key='), false);
    assert.equal(capturedHeaders?.['x-goog-api-key'], 'test-secret-key');

    assert.equal(modelsDefault[0], 'gemini-helium');
    assert.deepEqual(modelsDefault.slice(0, 6), [
      'gemini-helium',
      'gemini-4-hydrogen',
      'gemini-3.8-flash',
      'gemini-3.6-flash',
      'gemini-3.5-flash-lite',
      'gemini-flash-latest',
    ]);
    assert.equal(modelsDefault.includes('gemini-4-helium'), false);
    assert.equal(modelsDefault.includes('gemini-4-neon'), false);
    assert.equal(modelsDefault.includes('gemini-4-carbon'), false);

    const modelsMetered = await resolveGeminiTextModels('test-secret-key', { allowMetered: true });
    assert.equal(modelsMetered[0], 'gemini-helium');
    assert.equal(modelsMetered.includes('gemini-4-neon'), true);
    assert.equal(modelsMetered.includes('gemini-4-carbon'), true);
  } finally {
    globalThis.fetch = originalFetch;
    clearGeminiModelCatalogCache();
  }
});

test('resolveGeminiTextModels normalizes lone gemini-4-helium alias to gemini-helium', async () => {
  const originalFetch = globalThis.fetch;
  clearGeminiModelCatalogCache();
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({
      models: [
        { name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] },
        { name: 'models/gemini-4-helium', supportedGenerationMethods: ['generateContent'] },
      ],
    }),
  });

  try {
    const models = await resolveGeminiTextModels('test-secret-key');
    assert.equal(models[0], 'gemini-helium');
    assert.equal(models.includes('gemini-4-helium'), false);
    assert.equal(models.filter((m) => m === 'gemini-helium').length, 1);
  } finally {
    globalThis.fetch = originalFetch;
    clearGeminiModelCatalogCache();
  }
});
