import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import {
  parseInspectionText,
  extractTextFromPdfBuffer,
  getRegionalMultiplier,
  computeConcession,
} from '../../../lib/repairEngine';
import { resolveGeminiTextModels } from '../../../lib/gemini-model-resolver.mjs';
import { enforceApiSecurity } from '../../../lib/apiSecurity.js';

export const maxDuration = 60;

const DEFECT_EXTRACTION_PROMPT = `You are a Georgia Certified Master Inspector (CMI) and residential construction estimator for Metro Atlanta, Georgia.
Analyze the provided home inspection report (PDF or text) and extract ONLY actionable defects, safety hazards, active leaks, end-of-life major systems, or code-safety concerns. Ignore satisfactory, functional, or routine cosmetic comments.

Return ONLY a valid JSON array (no markdown fences, no commentary) of up to 25 defects. Each object MUST have:
- "category": one of "Roofing", "HVAC", "Electrical", "Plumbing", "Foundation & Structural", "Exterior & Drainage", "Windows & Doors", "Interior & Insulation", "Appliances", "Safety"
- "severity": one of "Safety Hazard", "Major Defect", "Functional Defect", "Maintenance"
- "title": concise, specific defect title (max 90 chars)
- "tradeType": licensed trade specialist (e.g. "Licensed Electrician", "Licensed Roofer", "Licensed HVAC Contractor")
- "codeRef": relevant IRC/NEC/Georgia building reference or "Standard Trade Practice"
- "laborHours": realistic numeric hours (0.5 to 60)
- "laborRate": realistic Metro Atlanta trade hourly rate (85 to 165)
- "materialCost": realistic materials cost in USD (numeric, >= 0)
- "permitCost": realistic local permit cost in USD (numeric, 0 if no permit needed)
- "justification": 1 concise sentence explaining the repair scope and risk

If no actionable defects exist, return [].`;

function normalizeGeminiDefects(rawList, regional) {
  if (!Array.isArray(rawList)) return [];
  const mult = Number(regional?.multiplier) || 1.0;

  return rawList
    .filter((item) => item && typeof item === 'object' && item.title)
    .slice(0, 25)
    .map((item, idx) => {
      const laborHours = Math.max(0.5, Math.min(80, Number(item.laborHours) || 2));
      const laborRate = Math.max(75, Math.min(200, Math.round((Number(item.laborRate) || 125) * mult)));
      const materialCost = Math.max(0, Math.min(60000, Math.round((Number(item.materialCost) || 150) * mult)));
      const permitCost = Math.max(0, Math.min(2500, Math.round(Number(item.permitCost) || 0)));
      const costMedian = Math.round(laborHours * laborRate + materialCost + permitCost);
      const costLow = Math.max(75, Math.round(costMedian * 0.82));
      const costHigh = Math.round(costMedian * 1.24);

      return {
        id: `ai_defect_${idx + 1}`,
        category: String(item.category || 'General').slice(0, 40),
        severity: String(item.severity || 'Functional Defect').slice(0, 30),
        title: String(item.title).trim().slice(0, 100),
        tradeType: String(item.tradeType || 'Licensed General Contractor').slice(0, 60),
        codeRef: String(item.codeRef || 'Georgia Residential Code / IRC').slice(0, 60),
        laborHours: Math.round(laborHours * 10) / 10,
        laborRate,
        materialCost,
        permitCost,
        costLow,
        costMedian,
        costHigh,
        justification: String(item.justification || 'Recommended evaluation and repair by a licensed Georgia trade contractor.').slice(0, 260),
        included: true,
      };
    });
}

async function analyzeWithGemini({ pdfBuffer, rawText, zipCode, regional }) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) return null;

  const models = await resolveGeminiTextModels(apiKey, { allowMetered: false });
  const ai = new GoogleGenAI({ apiKey });

  const parts = [];
  if (pdfBuffer) {
    parts.push({
      inlineData: {
        mimeType: 'application/pdf',
        data: pdfBuffer.toString('base64'),
      },
    });
    parts.push({
      text: `${DEFECT_EXTRACTION_PROMPT}\n\nProperty ZIP: ${zipCode} (${regional.region}). Analyze the attached home inspection PDF.`,
    });
  } else {
    parts.push({
      text: `${DEFECT_EXTRACTION_PROMPT}\n\nProperty ZIP: ${zipCode} (${regional.region}).\n\nINSPECTION FINDINGS:\n${rawText.slice(0, 60000)}`,
    });
  }

  for (const model of models.slice(0, 3)) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts }],
        config: {
          responseMimeType: 'application/json',
        },
      });

      const text = (response?.text || '').trim();
      if (!text) continue;
      const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
      const parsed = JSON.parse(cleaned);
      const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.defects) ? parsed.defects : [];
      const normalized = normalizeGeminiDefects(list, regional);
      if (normalized.length > 0) {
        return { defects: normalized, engine: `gemini:${model}` };
      }
    } catch (err) {
      console.warn(`[ANALYZE] Gemini model ${model} failed:`, err?.message || err);
    }
  }

  return null;
}

export async function POST(req) {
  const sec = enforceApiSecurity(req, { routeKey: 'api-analyze', maxRequests: 8, windowMs: 60_000 });
  if (!sec.ok) return sec.response;
  try {
    const contentType = req.headers.get('content-type') || '';
    let rawText = '';
    let pdfBuffer = null;
    let purchasePrice = 450000;
    let zipCode = '30005';
    let loanType = 'conventional';
    let downPaymentPercent = 10;
    let strategy = 'balanced';

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      const file = formData.get('file');
      const textParam = formData.get('rawText');

      purchasePrice = Number(formData.get('purchasePrice')) || purchasePrice;
      zipCode = String(formData.get('zipCode') || zipCode);
      loanType = String(formData.get('loanType') || loanType);
      downPaymentPercent = Number(formData.get('downPaymentPercent')) || downPaymentPercent;
      strategy = String(formData.get('strategy') || strategy);

      if (file && typeof file === 'object' && 'arrayBuffer' in file) {
        if (file.size && file.size > 10 * 1024 * 1024) {
          return NextResponse.json({ error: 'File exceeds 10 MB maximum upload limit.' }, { status: 413 });
        }
        const buffer = Buffer.from(await file.arrayBuffer());
        const fileName = (file.name || '').toLowerCase();

        if (fileName.endsWith('.pdf')) {
          if (buffer.length < 5 || buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
            return NextResponse.json({ error: 'Invalid PDF file.' }, { status: 400 });
          }
          pdfBuffer = buffer;
          rawText = extractTextFromPdfBuffer(buffer) || '';
        } else {
          rawText = buffer.toString('utf-8');
        }
      } else if (typeof textParam === 'string') {
        rawText = textParam;
      }
    } else {
      const body = await req.json();
      rawText = body.rawText || '';
      purchasePrice = Number(body.purchasePrice) || purchasePrice;
      zipCode = String(body.zipCode || zipCode);
      loanType = String(body.loanType || loanType);
      downPaymentPercent = Number(body.downPaymentPercent) || downPaymentPercent;
      strategy = String(body.strategy || strategy);
    }

    if (!pdfBuffer && (!rawText || !rawText.trim())) {
      return NextResponse.json(
        { error: 'No inspection findings provided. Paste your findings or upload a PDF.', code: 'EMPTY_INPUT' },
        { status: 400 }
      );
    }

    const regional = getRegionalMultiplier(zipCode);
    let defects = [];
    let engine = 'deterministic_regex';

    // 1. Primary: Gemini multimodal PDF / text extraction
    const aiResult = await analyzeWithGemini({
      pdfBuffer,
      rawText: String(rawText || '').slice(0, 120000),
      zipCode,
      regional,
    });

    if (aiResult && aiResult.defects.length > 0) {
      defects = aiResult.defects;
      engine = aiResult.engine;
    } else if (rawText && rawText.trim().length >= 20) {
      // 2. Fallback: deterministic keyword engine
      defects = parseInspectionText(String(rawText).slice(0, 250000), zipCode);
    } else if (pdfBuffer) {
      return NextResponse.json(
        {
          error: 'Could not extract readable defects from this PDF. Please paste the summary findings or try another PDF.',
          code: 'UNREADABLE_PDF',
        },
        { status: 422 }
      );
    }

    if (defects.length === 0) {
      return NextResponse.json(
        {
          error: 'No actionable defects or hazards found in the provided report. Findings may reflect routine maintenance only.',
          code: 'NO_DEFECTS_FOUND',
          pricingIndex: regional,
          defects: [],
        },
        { status: 422 }
      );
    }

    const calc = computeConcession(defects, strategy, {
      purchasePrice,
      loanType,
      downPaymentPercent,
    });

    return NextResponse.json({
      success: true,
      engine,
      defectsCount: defects.length,
      pricingIndex: regional,
      defects,
      calculations: calc,
    });
  } catch (error) {
    console.error('Inspection analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to process inspection report' },
      { status: 500 }
    );
  }
}
