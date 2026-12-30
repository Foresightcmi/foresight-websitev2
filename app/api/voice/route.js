import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { recordLead } from '../../../lib/leads';
import { CHRIS_SYSTEM_INSTRUCTION, JORDAN_SYSTEM_INSTRUCTION, getChrisKnowledgeFallback } from '../../../lib/chris-brain-prompt';
import {
  resolveGeminiTextModels,
  buildGeminiGenerationConfig
} from '../../../lib/gemini-model-resolver.mjs';
import { calculateQuoteDetails } from '../../../lib/pricing';
import { enforceApiSecurity, detectPromptInjection } from '../../../lib/apiSecurity.js';
import { emitAgentTrace } from '../../../lib/agentTraces.js';

// Lead & appointment persistence helper
async function persistBooking({ name, phone, email, address, preferredDate, addons = [], estimatedTotal, notes = '' }) {
  console.log('==========================================');
  console.log('[VOICE AGENT] NEW APPOINTMENT REQUESTED:');
  console.log(`Client:    ${name}`);
  console.log(`Phone:     ${phone}`);
  console.log(`Email:     ${email || 'Not provided'}`);
  console.log(`Address:   ${address || 'Address pending verification'}`);
  console.log(`Date:      ${preferredDate || 'Earliest available (Sunday appointment only)'}`);
  console.log(`Addons:    ${Array.isArray(addons) ? addons.join(', ') : JSON.stringify(addons)}`);
  console.log(`Est Total: $${estimatedTotal || 'TBD'}`);
  console.log('==========================================');

  return await recordLead({
    name,
    phone,
    email: email || '',
    address: address || '',
    preferredDate: preferredDate || 'Upcoming Window',
    addons: Array.isArray(addons) ? addons : [],
    estimatedTotal: estimatedTotal || '',
    message: notes || 'Voice booking via Chris (Certified Master Inspector)',
    source: 'Voice Assistant (Chris)'
  });
}

// 44-byte RIFF/WAVE header wrapper for Gemini TTS Linear PCM
function pcmToWavDataUri(base64Pcm, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const pcmBuffer = Buffer.from(base64Pcm, 'base64');
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // Linear PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  const wavBuffer = Buffer.concat([header, pcmBuffer]);
  return `data:audio/wav;base64,${wavBuffer.toString('base64')}`;
}

// Studio-Grade Voice Synthesis via Python EdgeTTS (en-US-JennyNeural) & Gemini Voice Parity
async function synthesizeHumanVoice(text, voice = 'en-US-JennyNeural', persona = 'receptionist') {
  try {
    const rawClean = (text || '')
      .replace(/[*#_~`\[\]()<>]/g, ' ')
      .replace(/[\u{1F300}-\u{1F9FF}]/gu, '')
      .replace(/\$([0-9,]+)/g, '$1 dollars')
      .replace(/\s+/g, ' ')
      .trim();

    if (!rawClean) return null;

    // Cap voice synthesis to the first 2 sentences for sub-second synthesis latency
    const sentences = rawClean.match(/[^.!?]+[.!?]+(\s+|$)/g) || [rawClean];
    const cleanText = sentences.slice(0, 2).join(' ').trim() || rawClean;

    // Pure Node.js/Serverless voice synthesis via edge-tts-universal (zero Python dependency on Vercel)
    const { EdgeTTS } = await import('edge-tts-universal');
    const tts = new EdgeTTS(cleanText, voice);
    const synthesized = await tts.synthesize();
    if (synthesized && synthesized.audio) {
      const ab = await synthesized.audio.arrayBuffer();
      if (ab && ab.byteLength > 0) {
        return `data:audio/mp3;base64,${Buffer.from(ab).toString('base64')}`;
      }
    }
  } catch (err) {
    console.error('[VOICE] Voice synthesis error:', err);
  }
  return null;
}

function extractPhoneNumber(rawText) {
  if (!rawText) return null;
  // Direct digit match (e.g. 678-480-2110, (678) 480 2110, 6784802110)
  const directMatch = rawText.match(/(\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/);
  if (directMatch) return directMatch[1];

  // Convert spoken word numbers (e.g. "six seven eight...")
  const words = rawText.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/);
  const wordMap = { zero: '0', oh: '0', one: '1', two: '2', to: '2', too: '2', three: '3', four: '4', for: '4', five: '5', six: '6', seven: '7', eight: '8', ate: '8', nine: '9' };
  let digits = '';
  for (const w of words) {
    if (wordMap[w] !== undefined) digits += wordMap[w];
    else if (/^\d+$/.test(w)) digits += w;
    else if (digits.length >= 10) break;
    else if (digits.length > 0) digits = '';
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return null;
}

// Dynamic LLM Brain Generation via Google Gemini (Real-Time Cognitive Listening with thinkingBudget: 0)
async function generateWithGeminiBrain(messages, lastUserMessage, apiKey, currentQuote, persona = 'chris') {
  if (!apiKey) return null;

  const recentMessages = (messages || []).slice(-6);
  const contents = recentMessages.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  let basePrompt = CHRIS_SYSTEM_INSTRUCTION;
  if (currentQuote && currentQuote.total) {
    basePrompt += `\n\nCRITICAL CONCIERGE PRICING CONTEXT:
The caller's quote is ALREADY CALCULATED in the live concierge box:
- Square footage: ${currentQuote.sqft || 'standard'} sq ft
- Property type: ${currentQuote.propertyType || 'single-family'}
- Foundation: ${currentQuote.foundation || 'slab'}
- Add-ons: ${currentQuote.addonBreakdown?.map(a => `${a.name} ($${a.price})`).join(', ') || 'None'}
- EXACT TOTAL: $${currentQuote.total}
- 50% Deposit to Solidify: $${Math.round(currentQuote.total / 2)}
INVIOLABLE PRICING LAW: NEVER quote ranges or brackets (like "$345 to $550" or listing square footage ranges). Always quote the EXACT dollar total ($${currentQuote.total}) with 100% confidence.`;
  }
  const spokenConstraint = "\n\nCRITICAL CONVERSATIONAL CONSTRAINT: You are speaking aloud over a voice call. Keep your answer direct, authoritative, and concise (1 to 2 short sentences max, under 35 words). Never use lists, bullet points, asterisks, or markdown.";

  const models = await resolveGeminiTextModels(apiKey);
  for (const model of models) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          contents,
          systemInstruction: { parts: [{ text: basePrompt + spokenConstraint }] },
          generationConfig: buildGeminiGenerationConfig(model, {
            maxOutputTokens: 256,
            temperature: 0.7,
            thinkingLevel: 'low'
          })
        })
      });
      if (res.ok) {
        const data = await res.json();
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply && reply.trim()) {
          return reply.replace(/[*#_~`]/g, '').trim();
        }
      }
    } catch (err) {
      console.warn(`[GEMINI VOICE] Model ${model} exception:`, err.message);
    }
  }
  return null;
}

// Chris (Christopher Boykin) CMI Knowledge & Dialogue Engine (Articulate, Confident, Deep & Proactively Encouraging)
function generateChrisDialogueTurn(messages, lastUserMessage, currentQuote = null) {
  const history = messages || [];
  const text = (lastUserMessage || '').toLowerCase().trim();
  const lastAssistant = history.filter(m => m.role === 'assistant').pop()?.content || '';
  const prev = lastAssistant.toLowerCase();

  const matchesAny = (keywords) => keywords.some(k => new RegExp(`\\b${k.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i').test(text));

  // 0. Farewell / Hang up detection
  if (matchesAny(['bye', 'goodbye', 'hang up', 'end call', 'that is all', "that's all", 'have a good day', 'see you', 'thanks bye', 'thank you bye'])) {
    return {
      text: "Thanks for visiting Foresight Home Inspections. Have a great day, and Christopher and our team look forward to helping with your home.",
      preAudio: '/audio/receptionist-goodbye.mp3',
      action: 'end_call'
    };
  }

  // 0a. Sunday Operating Hours & Schedule Check (Instant Priority)
  if (matchesAny(['sunday', 'sundays', 'open on sunday', 'open sunday', 'weekend', 'weekends', 'hours', 'operating hours', 'business hours', 'when are you open', 'what time are you open', 'are you open', 'what days are you open'])) {
    return {
      text: "We're open on Sunday By Appointment Only. Our regular hours run Monday through Saturday, and we're glad to book Sunday slots ahead of time. What's the address of the home?",
      preAudio: '/audio/receptionist-sunday.mp3'
    };
  }

  // 0b. Business Identity / Foresight AI Advisor Grounding
  if (matchesAny(['what business', 'which business', 'what company', 'who are you', 'who is this', 'what is this', 'what do you do', 'not connected', 'who is your boss'])) {
    return {
      text: "You've reached Foresight Home Inspections. I'm the virtual receptionist for Christopher Boykin, our Certified Master Inspector. Our two-inspector team serves Metro Atlanta with full home inspections and flat-rate quotes. What property can I help you check today?",
      preAudio: '/audio/receptionist-identity.mp3'
    };
  }

  // 0c. Price difference objection ($25 or $50 cheaper elsewhere)
  if (matchesAny(['25', '50', 'cheaper', 'difference', 'another company', 'other company', 'another inspector', 'other inspector', 'save money', 'lower price', 'better price'])) {
    return {
      text: "Picking a solo inspector to save 25 or 50 dollars can backfire fast. One inspector working alone for 4 hours gets tired, offers no warranty, and often charges extra for thermal cameras. Missing one 8,000 dollar roof leak or HVAC issue wipes out that small savings. We send two certified inspectors, include thermal and aerial scans, and back you with up to 35,000 dollars in combined protection. Want me to run your exact quote?",
      preAudio: '/audio/receptionist-competitors.mp3'
    };
  }

  // 0c-1. Direct Price / Quote Query (Exact Flat Rates Only — Zero Ranges)
  if (matchesAny(['price', 'prices', 'cost', 'costs', 'quote', 'quotes', 'fee', 'fees', 'pricing', 'how much', 'rate', 'rates'])) {
    if (currentQuote && currentQuote.total) {
      const deposit = Math.round(currentQuote.total / 2);
      const sqftStr = currentQuote.sqft ? `${Number(currentQuote.sqft).toLocaleString()} square foot ` : '';
      const propStr = currentQuote.propertyType === 'condo' ? 'condo' : 'home';
      const foundStr = currentQuote.foundation === 'crawlspace' ? ' with a crawlspace' : currentQuote.foundation === 'basement' ? ' with a basement' : '';
      const addonsStr = currentQuote.addonBreakdown && currentQuote.addonBreakdown.length > 0 
        ? ` including ${currentQuote.addonBreakdown.map(a => `${a.name} (${a.price})`).join(' and ')}` 
        : '';
      return {
        text: `For your ${sqftStr}${propStr}${foundStr}, your exact fee is ${currentQuote.total} dollars with our two-inspector CMI team${addonsStr}. That includes calibrated infrared thermal scans, 4K aerial roof photos, and up to 35,000 dollars in combined protection. The 50 percent deposit is ${deposit} dollars once we confirm. Would morning or afternoon work better?`,
        preAudio: null
      };
    }
    return {
      text: "Single-family inspections start From 345 dollars and condos From 295 dollars with two certified inspectors, free infrared thermal scans, and 4K aerial roofs included. What's the address or square footage so I can give you your exact flat rate?",
      preAudio: '/audio/receptionist-pricing.mp3'
    };
  }

  // 0d. Shared Knowledge Engine (100% Parity with Chatbot)
  const sharedTopicAnswer = getChrisKnowledgeFallback(lastUserMessage);
  if (sharedTopicAnswer && !sharedTopicAnswer.startsWith("Houses are complex systems")) {
    return {
      text: sharedTopicAnswer,
      preAudio: null
    };
  }

  // 1. Compliments, positive reactions, and gratitude
  if (matchesAny(['thank you', 'thanks', 'appreciate it', 'thank you so much', 'thanks for the info'])) {
    return {
      text: "You're very welcome. We love helping Atlanta buyers stay ahead during due diligence. What day or time works for your inspection?",
      preAudio: null
    };
  }

  if (matchesAny(['sounds great', 'that sounds good', 'that sounds great', 'awesome', 'cool', 'nice', 'i like that', 'makes sense', 'good to know', 'great point'])) {
    return {
      text: "Glad to hear it. Our two-inspector team gives you clear numbers before due diligence ends. Want me to check our open dates this week?",
      preAudio: null
    };
  }

  // 2. Comprehensive Home Evaluation Process (Top-to-Bottom InterNACHI SOP)
  if (matchesAny(['process', 'evaluate', 'evaluation', 'how do you inspect', 'how you inspect', 'what do you inspect', 'what is inspected', 'what do you check', 'sop', 'standard', 'steps', 'procedure', 'how does it work'])) {
    return {
      text: "We inspect the house top to bottom under InterNACHI standards. That covers the roof with 4K aerial scans, attics, electrical panels, plumbing lines, HVAC splits, and foundations. We also include free infrared thermal scans to spot hidden leaks. Two certified inspectors split the work in parallel and deliver your report within 24 hours. What home are you looking at?",
      preAudio: '/audio/receptionist-process.mp3'
    };
  }

  // Electrical & Panels
  if (matchesAny(['electrical', 'panel', 'breaker', 'breakers', 'wiring', 'fuse', 'fuses', 'aluminum', 'federal pacific', 'zinsco', 'gfci', 'afci'])) {
    return {
      text: "We open the main service panel and subpanels to check breakers and wire types. We look closely for Federal Pacific Stab-Lok or Zinsco panels, ungrounded outlets, and older aluminum wiring. Every full inspection also includes up to 35,000 dollars in combined protection. Would you like to check our schedule?",
      preAudio: null
    };
  }

  // Crawlspace, Foundation & Georgia Red Clay
  if (matchesAny(['crawlspace', 'crawl space', 'foundation', 'red clay', 'settling', 'settlement', 'crack', 'cracks', 'slab', 'pier', 'piers', 'joist', 'joists'])) {
    return {
      text: "Georgia red clay swells in wet weather and shrinks in dry summers, pushing hard against foundation walls. In crawlspaces, we crawl the full subfloor to check piers, joists, moisture levels, and vapor barriers. We also run infrared thermal scans for hidden leaks. Does the house you're looking at have a crawlspace?",
      preAudio: null
    };
  }

  // Plumbing, Pipes & Water Heaters
  if (matchesAny(['plumbing', 'pipe', 'pipes', 'leak', 'leaks', 'polybutylene', 'copper', 'cast iron', 'water heater', 'tpr', 'shutoff'])) {
    return {
      text: "We test water flow and drains across the house, check the main shutoff, and inspect water heater safety valves. We also check for grey polybutylene pipes and aging cast iron drains. Having two inspectors gives you double the scrutiny. Want to check our open slots this week?",
      preAudio: null
    };
  }

  // HVAC, Air Conditioning & Furnace
  if (matchesAny(['hvac', 'ac', 'air conditioning', 'furnace', 'heat', 'heating', 'duct', 'ducts', 'filter', 'filters', 'condensate', 'delta-t', 'split'])) {
    return {
      text: "We test heating and cooling with normal controls, check temperature splits, inspect ductwork, and check attic drain pans and float switches. You'll also get your interactive report within 24 hours so you can negotiate repairs right away. Want me to hold a time for you?",
      preAudio: null
    };
  }

  // Certified Mold & Indoor Air Quality Testing
  if (matchesAny(['mold', 'air quality', 'spore', 'black mold', 'fungus', 'mold test', 'mold testing', 'air sampling'])) {
    return {
      text: "Yes, we offer certified mold and indoor air quality testing across Metro Atlanta. We take calibrated spore-trap air samples inside and compare them against an outdoor baseline, with independent lab results in 24 to 48 hours. Call 678-480-2110 for a quote. Our included 10,000 dollar Elite Master Warranty also covers up to 2,250 dollars in mold remediation.",
      preAudio: null
    };
  }

  // Moisture & Infrared Thermal Imaging
  if (matchesAny(['moisture', 'humidity', 'damp', 'water intrusion', 'thermal', 'infrared'])) {
    return {
      text: "We include calibrated infrared thermal imaging free on every inspection. It helps spot hidden moisture behind drywall, active roof leaks, and missing attic insulation before damage spreads. What date are you hoping to book?",
      preAudio: null
    };
  }

  // Attending the Walkthrough
  if (matchesAny(['attend', 'come along', 'be there', 'walkthrough', 'show up', 'can i come', 'can we come', 'meet on site'])) {
    return {
      text: "Yes, we'd love for you and your agent to come. Christopher walks buyers through key findings in plain English, shows you main shutoffs, and answers every question on site. We deliver your full report within 24 hours. Would morning or afternoon work better?",
      preAudio: null
    };
  }

  // Christopher's Credentials & Certified Master Inspector (CMI)
  if (matchesAny(['cmi', 'credentials', 'certified master', 'certification', 'license', 'licensed', 'who is christopher', 'experience'])) {
    return {
      text: "Christopher Boykin is a Board-Certified Master Inspector, one of the highest inspection credentials in North America. We send two certified inspectors on every job and include up to 35,000 dollars in combined protection: our 10,000 dollar Elite Master Warranty and InterNACHI's 25,000 dollar Honor Guarantee. Want me to check our next open slot?",
      preAudio: null
    };
  }

  // 3. Time / Scheduling negotiation
  const hasTimeIndicator = 
    text.includes('10 o') || text.includes('10:00') || text.includes('10am') || text.includes('10 am') || text.includes('10 o\'clock') ||
    text.includes('9 o') || text.includes('9:00') || text.includes('9am') || text.includes('9 am') ||
    text.includes('11 o') || text.includes('11:00') || text.includes('11am') || text.includes('11 am') ||
    text.includes('1pm') || text.includes('1:00') || text.includes('2pm') || text.includes('2:00') ||
    text.includes('afternoon') || text.includes('morning') ||
    /(?:how about|can we do|what about|could we do|is|prefer|rather|instead of|at|do you have)\s*(?:a\s*)?(?:1[0-2]|[1-9]|morning|afternoon)/i.test(text);

  const isScheduleContext = 
    prev.includes('slot') || prev.includes('schedule') || prev.includes('time') || prev.includes('date') || prev.includes('reserve') || prev.includes('appointment') ||
    text.includes('schedule') || text.includes('book') || text.includes('appointment') || text.includes('reserve');

  if (hasTimeIndicator || (isScheduleContext && /\b(1[0-2]|[1-9])\b/.test(text))) {
    // Check for Sunday
    if (text.includes('sunday')) {
      return {
        text: "We can work with you on Sunday, which is By Appointment Only. What's the home's address and your name so our office can coordinate that?",
        preAudio: '/audio/receptionist-sunday.mp3'
      };
    }

    // 10 o'clock match
    if (text.includes('10')) {
      return {
        text: "10:00 AM works well for our two-inspector team. What's the property address and your name so I can pencil that in?",
        preAudio: '/audio/receptionist-10am.mp3'
      };
    }

    // 9 o'clock match
    if (text.includes('9')) {
      return {
        text: "9:00 AM works well for our two-inspector team. What's the property address and your name so I can pencil that in?",
        preAudio: '/audio/receptionist-9am.mp3'
      };
    }

    // Afternoon match
    if (text.includes('afternoon') || text.includes('1pm') || text.includes('1:') || text.includes('2pm') || text.includes('2:')) {
      return {
        text: "An afternoon slot around 1:30 PM works well for our two-inspector team. What's the property address and your name so I can pencil that in?",
        preAudio: '/audio/receptionist-afternoon.mp3'
      };
    }

    const timeMatch = text.match(/\b(1[0-2]|[1-9])(?::([0-5][0-9]))?\s*(am|pm)?\b/i);
    const parsedTime = timeMatch ? `${timeMatch[1]}${timeMatch[2] ? `:${timeMatch[2]}` : ':00'} ${timeMatch[3] ? timeMatch[3].toUpperCase() : 'AM'}` : 'That time';
    return {
      text: `${parsedTime} works well for our two-inspector team. What's the address of the home and your name so I can hold that slot?`,
      preAudio: null
    };
  }

  // 4. Affirmative responses ("yes", "sure", "sounds good", "perfect", "let's do it")
  if (matchesAny(['yes', 'sure', 'yeah', 'yep', 'lets do it', "let's do it", 'that works', 'ok', 'okay', 'please'])) {
    if (prev.includes('schedule') || prev.includes('reserve') || prev.includes('date') || prev.includes('slot') || prev.includes('availability')) {
      return {
        text: "Great. Does a morning slot around 9:00 or 10:00 AM work better, or afternoon? Share the address whenever you're ready.",
        preAudio: '/audio/receptionist-morning-afternoon.mp3'
      };
    }
  }

  // 5. Gracious decline handler (Accepting "NO" graciously without being pushy)
  if (matchesAny(['no', 'nope', 'no thanks', 'pass', 'not yet', 'just looking', 'just shopping', 'just checking', 'not right now', 'dont need it', "don't need", 'skip it', 'leave it off', 'no thank you', 'just the basic', 'just the inspection', 'no addon', 'no add on', 'keep it basic'])) {
    if (prev.includes('radon') || prev.includes('termite') || prev.includes('sewer') || prev.includes('pool') || prev.includes('add') || prev.includes('upsell') || prev.includes('bundle') || prev.includes('suggest') || prev.includes('recommend') || prev.includes('camera') || prev.includes('scope')) {
      return {
        text: "No problem at all. We'll keep it focused strictly on your main two-inspector home inspection. What day or time window works for you?",
        preAudio: '/audio/receptionist-decline-addon.mp3'
      };
    }
    return {
      text: "No problem at all. Ask me anything about our 35,000 dollar combined protection, pricing, or two-inspector process whenever you're ready.",
      preAudio: '/audio/receptionist-browsing.mp3'
    };
  }

  // 5b. Payment Policy & Deposit Query (50% Deposit to Solidify)
  if (matchesAny(['deposit', 'down payment', 'payment policy', 'payment terms', 'when do i pay', 'how do i pay', 'pay upfront', '50 percent', 'half down', 'half upfront'])) {
    return {
      text: "You pay the 50 percent deposit and sign the agreement after our office confirms your time. The other 50 percent is due at completion before we release your report. Want me to hold our next open window?",
      preAudio: '/audio/receptionist-payment-policy.mp3'
    };
  }

  // 6. Address detection
  const addressRegex = /\b(\d{1,5}\s+[A-Za-z0-9\s]+(?:road|rd|street|st|avenue|ave|drive|dr|lane|ln|way|blvd|circle|ct|court))\b/i;
  const cityRegex = /\b(?:in\s+)?(lithonia|atlanta|sandy springs|alpharetta|decatur|marietta|conyers|lawrenceville|duluth|roswell|smyrna|cumming|woodstock|kennesaw|buford|peachtree city|dunwoody|brookhaven|johns creek)\b/i;
  const addressFound = text.match(addressRegex) || text.match(cityRegex);

  if (addressFound && (prev.includes('address') || prev.includes('property') || text.includes('road') || text.includes('street') || text.includes('drive') || text.includes('ave'))) {
    return {
      text: "I've got that address noted. What's your name and direct phone number so our office can confirm your time?",
      preAudio: '/audio/receptionist-address-confirm.mp3'
    };
  }

  // 7. Name introduction
  const nameIntroMatch = text.match(/(?:my name is|name is|i am|this is|i'm|im)\s+([A-Za-z\s]+?)(?:,|\.|\s+and|\s+my|\s+phone|\s+at|$)/i);
  if (nameIntroMatch && !prev.includes('phone') && !text.includes('square')) {
    const clientName = nameIntroMatch[1].trim();
    return {
      text: `Good to meet you, ${clientName}. What's a good phone number for you, and what day works for the inspection?`,
      preAudio: '/audio/receptionist-morning-afternoon.mp3'
    };
  }

  // 8. Signature Value Questions
  if (matchesAny(['two', 'team', 'dual', 'inspectors', 'pair', 'solo', 'why two'])) {
    return {
      text: "One inspector working alone for four hours gets tired and can miss hidden problems. We send two certified inspectors led by Certified Master Inspector Christopher Boykin on every home. You get double the focus without solo fatigue, plus up to 35,000 dollars in combined protection. Want to check our open slots?",
      preAudio: '/audio/receptionist-why-two.mp3'
    };
  }

  // Warranty & Guarantee
  if (matchesAny(['warranty', '10000', '10,000', '25000', '25,000', '35000', '35,000', 'guarantee', 'honor', 'protection'])) {
    return {
      text: "Every full home inspection includes up to 35,000 dollars in combined protection. That pairs our free 10,000 dollar Elite Master Warranty ($0 deductible on mechanicals, structure, appliances, roofs, and mold) with InterNACHI's 25,000 dollar Honor Guarantee. Want to get your inspection on the calendar?",
      preAudio: '/audio/receptionist-warranty.mp3'
    };
  }

  // Competitor & Franchise Comparison
  if (matchesAny(['compare', 'competitor', 'competitors', 'franchise', 'franchises', 'bpg', 'home-probe', 'inspect-all', 'pillar to post', 'why foresight', 'why choose you'])) {
    return {
      text: "National franchises often charge 450 to 575 dollars and send whichever junior tech is next in line. Solo discount inspectors work 4 hours alone with zero warranty. Foresight sends two certified inspectors led by a Certified Master Inspector, free thermal and aerial scans, and 35,000 dollars in combined protection starting From 345 dollars. Want a quick quote or open dates?",
      preAudio: '/audio/receptionist-competitors.mp3'
    };
  }

  // Foresight vs Hindsight Due Diligence Checklist
  if (matchesAny(['checklist', 'hindsight checklist', 'foresight checklist', 'guide', 'free download', 'send checklist'])) {
    return {
      text: "We put together our Foresight vs. Hindsight Due Diligence Checklist to help buyers avoid costly surprises. What's your email address so our office can send it over?",
      preAudio: '/audio/receptionist-checklist.mp3',
      action: 'offer_checklist'
    };
  }

  // Older Homes Contextual Sewer Scope Recommendation
  if (matchesAny(['older home', 'historic home', 'pre-1990', '1960', '1970', '1980', 'cast iron pipe', 'clay pipe', 'tree roots', 'root intrusion'])) {
    return {
      text: "Older Metro Atlanta homes often have clay or cast iron sewer lines prone to tree roots or sags. We offer HD sewer scope camera inspections alongside your home inspection. Call 678-480-2110 for a custom quote.",
      preAudio: null
    };
  }

  // Radon (Contextual Upsell & Info)
  if (matchesAny(['radon'])) {
    return {
      text: "North Georgia sits on granite bedrock that releases radon gas. We offer 48-hour continuous electronic radon monitoring alongside your home inspection. Call 678-480-2110 for a quote.",
      preAudio: null
    };
  }

  // Termite (Contextual Upsell & Info)
  if (matchesAny(['termite', 'termites', 'bug', 'bugs', 'pest', 'wdo', 'infestation', 'wood destroying'])) {
    return {
      text: "Georgia is active termite territory, and many lenders ask for an Official Wood Infestation Report. Our office coordinates that alongside your inspection. Call 678-480-2110 for a quote.",
      preAudio: null
    };
  }

  // Sewer Scope
  if (matchesAny(['sewer', 'sewer scope', 'drain line', 'pipe camera'])) {
    return {
      text: "Replacing a collapsed sewer line can cost eight to fifteen thousand dollars. We run an HD camera all the way to the city main during due diligence. Call 678-480-2110 for a quote.",
      preAudio: null
    };
  }

  if (matchesAny(['pool', 'pools', 'spa', 'spas', 'swimming'])) {
    return {
      text: "Our Pool and Spa inspection checks pumps, heaters, shell condition, filtration, and GFCI electrical safety. Call 678-480-2110 for a quote alongside your main inspection.",
      preAudio: null
    };
  }

  if (matchesAny(['thermal', 'infrared', 'drone', 'drones', 'camera'])) {
    return {
      text: "Yes. We include calibrated infrared thermal imaging and 4K aerial roof scans free on every full inspection. Would you like to check our upcoming schedule?",
      preAudio: '/audio/receptionist-drone-thermal.mp3'
    };
  }

  if (matchesAny(['how long', 'duration', 'time take', 'hours'])) {
    return {
      text: "Time on site depends on your home's size, age, and foundation so nothing gets rushed. Sending two certified inspectors splits structure and mechanicals in parallel with zero solo fatigue. Would morning or afternoon work better?",
      preAudio: '/audio/receptionist-why-two.mp3'
    };
  }

  if (matchesAny(['when report', 'report delivered', 'sample report'])) {
    return {
      text: "You'll get your interactive digital report with HD photos, videos, and our Digital Repair Request Builder within 24 hours, often the same evening. That keeps extra days on your Georgia due-diligence clock. Want to hold a date?",
      preAudio: null
    };
  }

  if (matchesAny(['str', 'airbnb', 'vrbo', 'dekalb', 'compliance', 'short term', 'short-term'])) {
    return {
      text: "We handle Short-Term Rental safety compliance inspections across Metro Atlanta. Call our office at 678-480-2110 for a quote based on your city and layout.",
      preAudio: null
    };
  }

  if (matchesAny(['realtor', 'realtors', 'agent', 'agents', 'supra', 'utility', 'utilities', 'concierge'])) {
    return {
      text: "We make inspections easy for Georgia Realtors. We carry active SUPRA eKEY access so you don't have to drive over, and every buyer gets free Utilities Plus Concierge setup. Would you like to book for your client?",
      preAudio: null
    };
  }

  // Roof & Attic Diagnostic Advice (InterNACHI SOP)
  if (matchesAny(['roof', 'roofs', 'shingle', 'shingles', 'chimney', 'gutter', 'gutters', 'attic', 'soffit', 'fascia'])) {
    return {
      text: "Your roof is your home's main shield. We check shingles, flashings, pipe boots, and chimneys, using 4K aerial imaging on steep roofs at zero extra cost. We also check attic insulation, ventilation, and roof decking. Want to check our open dates?",
      preAudio: null
    };
  }

  // 11-Month Builder Warranty & New Construction
  if (matchesAny(['new home', 'new homes', 'new construction', 'new build', 'builder', 'pre-drywall', '11-month', '11 month'])) {
    return {
      text: "Don't skip an inspection on a new build. County code checks only take a few minutes. Our Pre-Drywall (From 275 dollars), Final New Construction (From 400 dollars), and 11-Month Warranty (From 345 dollars) inspections give your builder a clear punch list. Want to hold a time?",
      preAudio: null
    };
  }

  // Payment Policy & 50% Deposit Solidification Intent
  if (matchesAny(['deposit', 'down payment', 'pay', 'payment', 'solidify', 'agreement', 'agreements', 'terms of payment', 'when do i pay', 'how do i pay', 'upfront'])) {
    return {
      text: "You submit the 50 percent deposit and signed agreement after our office confirms your time. The remaining 50 percent is due at completion before report release. Want me to hold our next open window?",
      preAudio: '/audio/receptionist-payment-policy.mp3'
    };
  }

  // Gracious Acceptance of "No" / Declining Add-ons (Zero Pushiness)
  if (matchesAny(['no thanks', 'no thank you', 'pass', 'just the basic', 'don\'t need it', 'do not need it', 'not right now', 'skip it', 'just the inspection', 'no addon', 'no add-on', 'decline', 'without that', 'leave that off'])) {
    return {
      text: "No problem at all. We'll keep your inspection focused strictly on your core two-inspector evaluation. What day or time works for you?",
      preAudio: '/audio/receptionist-decline-addon.mp3'
    };
  }

  // Conversational Fallback: Genuinely acknowledging with active encouragement
  return {
    text: "Whether it's checking structure, electrical safety, or crawlspace moisture, our Certified Master Inspector team gives you straight answers before closing. What's the square footage or address so I can run your exact flat rate?",
    preAudio: '/audio/receptionist-browsing.mp3'
  };
}

export async function POST(request) {
  const sec = enforceApiSecurity(request, { routeKey: 'api-voice', maxRequests: 25, windowMs: 60_000 });
  if (!sec.ok) return sec.response;

  try {
    const { messages = [], currentQuote = null, persona = 'receptionist' } = await request.json();
    const voiceName = 'en-US-JennyNeural';
    const lastUserMessage = String(messages.filter(m => m.role === 'user').pop()?.content || '').slice(0, 2000);
    const lastUserTextLower = lastUserMessage.toLowerCase();

    const injection = detectPromptInjection(lastUserMessage);
    if (injection.blocked) {
      emitAgentTrace({ channel: 'voice', sanitizedTopic: lastUserMessage, blockedReason: 'prompt_injection' });
      return NextResponse.json({ response: injection.safeReply, audio: '/audio/receptionist-pricing.mp3', action: 'message' });
    }

    // 1. Direct quote calculation intent (e.g., user mentions square footage)
    const sqftMatch = lastUserMessage.match(/(\b\d{3,5}\b)\s*(?:sq|square|sqft|ft)/i) || lastUserMessage.match(/(?:sqft|size|footage)\s*(?:is|of)?\s*(\b\d{3,5}\b)/i);
    if (sqftMatch && !lastUserTextLower.includes('schedule') && !lastUserTextLower.includes('book')) {
      const parsedSqft = parseInt(sqftMatch[1], 10);
      if (parsedSqft >= 400 && parsedSqft <= 20000) {
        const isCondo = lastUserTextLower.includes('condo');
        const isCrawl = lastUserTextLower.includes('crawl');
        const isBasement = lastUserTextLower.includes('basement');
        const isOlder = lastUserTextLower.includes('old') || lastUserTextLower.includes('historic') || lastUserTextLower.includes('197') || lastUserTextLower.includes('196');

        const quoteArgs = {
          propertyType: isCondo ? 'condo' : 'single-family',
          sqft: parsedSqft,
          foundation: isCrawl ? 'crawlspace' : isBasement ? 'basement' : 'slab',
          ageTier: isOlder ? 'over-50' : 'under-50',
          addons: {
            radon: lastUserTextLower.includes('radon'),
            termite: lastUserTextLower.includes('termite') || lastUserTextLower.includes('wdo'),
            pool: lastUserTextLower.includes('pool'),
            sewer: lastUserTextLower.includes('sewer')
          }
        };

        const quoteResult = calculateQuoteDetails(quoteArgs);
        const deposit = Math.round(quoteResult.total / 2);
        emitAgentTrace({
          channel: 'voice',
          toolCalled: 'calculate_quote',
          sqft: parsedSqft,
          serviceType: quoteArgs.propertyType,
          addonsRequested: quoteResult.addonBreakdown.map((a) => a.name),
          sanitizedTopic: lastUserMessage,
        });
        const speechResponse = `For a ${quoteResult.sqft.toLocaleString()} square foot ${quoteResult.propertyType === 'condo' ? 'condo' : 'home'}${quoteResult.foundation === 'crawlspace' ? ' with a crawlspace' : quoteResult.foundation === 'basement' ? ' with a basement' : ''}, your base fee is ${quoteResult.total} dollars with our two-inspector CMI team.${quoteResult.addonBreakdown.length > 0 ? ` Auxiliary ${quoteResult.addonBreakdown.map(a => a.name).join(' and ')} services are quoted directly at 678-480-2110.` : ''} Aerial roof scans and calibrated infrared thermal imaging come free. You'll pay the 50 percent deposit of ${deposit} dollars and sign after our office confirms your time. Would morning or afternoon work better?`;

        const audio = (await synthesizeHumanVoice(speechResponse, voiceName, 'receptionist')) || '/audio/receptionist-pricing.mp3';
        return NextResponse.json({
          response: speechResponse,
          audio,
          action: 'quote_calculated',
          quote: quoteResult
        });
      }
    }

    // 2. Direct email / checklist capture intent
    const emailMatch = lastUserMessage.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
    if (emailMatch) {
      const email = emailMatch[1];
      const nameMatch = lastUserMessage.match(/(?:my name is|name is|i am|this is|call me)\s+([A-Za-z\s]+?)(?:,|\.|\s+and|\s+my|\s+email|\s+at|$)/i);
      const clientName = nameMatch ? nameMatch[1].trim() : 'Valued Client';
      const clientPhone = extractPhoneNumber(lastUserMessage) || '';

      await recordLead({
        name: clientName,
        email,
        phone: clientPhone,
        message: 'Requested Foresight vs. Hindsight Due Diligence Checklist via Receptionist Voice Concierge',
        source: 'Voice Assistant (Checklist)'
      });

      const speechResponse = `Thanks, ${clientName}. I've got your email down as ${email}, and our Foresight vs. Hindsight due-diligence checklist is on the way. What other questions can I help with?`;
      const audio = (await synthesizeHumanVoice(speechResponse, voiceName, 'receptionist')) || '/audio/receptionist-checklist.mp3';
      return NextResponse.json({
        response: speechResponse,
        audio,
        action: 'checklist_sent',
        checklist: { name: clientName, email }
      });
    }

    // 3. Direct schedule appointment intent (when caller provides phone number)
    const clientPhone = extractPhoneNumber(lastUserMessage);
    if (clientPhone) {
      const nameMatch = lastUserMessage.match(/(?:my name is|name is|i am|this is|call me)\s+([A-Za-z\s]+?)(?:,|\.|\s+and|\s+my|\s+phone|\s+at|$)/i);
      const clientName = nameMatch ? nameMatch[1].trim() : 'Valued Client';

      const bookingArgs = {
        name: clientName,
        phone: clientPhone,
        email: '',
        address: lastUserMessage.replace(clientPhone, '').replace(clientName, '').trim(),
        preferredDate: 'Upcoming Window',
        addons: [],
        estimatedTotal: currentQuote?.total || null
      };

      await persistBooking(bookingArgs);
      const speechResponse = `Got it, your inspection request is logged. Christopher's office will reach out at ${clientPhone} within 20 minutes to confirm your time and send the agreement. You'll submit the 50 percent deposit and signed agreement after confirmation, with the other 50 percent due at completion before report release.`;

      const audio = (await synthesizeHumanVoice(speechResponse, voiceName, 'receptionist')) || '/audio/receptionist-booked.mp3';
      return NextResponse.json({
        response: speechResponse,
        audio,
        action: 'scheduled',
        booking: bookingArgs
      });
    }

    // 4. Fast-Path Receptionist Dialogue Engine (0ms latency for all standard domain queries)
    const turnResult = generateChrisDialogueTurn(messages, lastUserMessage, currentQuote);

    // 4a. If pre-recorded studio audio exists, return right away (0ms synthesis)
    if (turnResult.preAudio) {
      return NextResponse.json({
        response: turnResult.text,
        audio: turnResult.preAudio,
        action: turnResult.action || 'message'
      });
    }

    // 4b. If this matched a specific domain rule (not generic fallback), synthesize and return immediately
    const isGenericFallback = turnResult.text.startsWith("Whether it's checking structure");
    if (!isGenericFallback) {
      const cleanReply = turnResult.text.replace(/[*#_~`]/g, '').trim();
      const audio = (await synthesizeHumanVoice(cleanReply, voiceName, 'receptionist')) || turnResult.preAudio || '/audio/receptionist-browsing.mp3';
      return NextResponse.json({
        response: cleanReply,
        audio,
        action: turnResult.action || 'message'
      });
    }

    // 5. If query is novel/unmatched, call real-time Gemini Brain with thinkingBudget: 0
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const dynamicReply = await generateWithGeminiBrain(messages, lastUserMessage, apiKey, currentQuote, 'receptionist');
        if (dynamicReply) {
          const audio = (await synthesizeHumanVoice(dynamicReply, voiceName, 'receptionist')) || '/audio/receptionist-browsing.mp3';
          return NextResponse.json({
            response: dynamicReply,
            audio,
            action: 'message'
          });
        }
      } catch (geminiErr) {
        console.warn('[VOICE] Gemini brain error, using rich dialogue engine fallback:', geminiErr.message);
      }
    }

    // 6. Intelligent Fallback
    const cleanReply = turnResult.text.replace(/[*#_~`]/g, '').trim();
    const audio = (await synthesizeHumanVoice(cleanReply, voiceName, 'receptionist')) || turnResult.preAudio || '/audio/receptionist-browsing.mp3';

    return NextResponse.json({
      response: cleanReply,
      audio,
      action: turnResult.action || 'message'
    });

  } catch (error) {
    console.error('Voice API Route Exception:', error);
    const fallbackText = "Welcome to Foresight Home Inspections. I'm the virtual receptionist for Christopher Boykin and our Metro Atlanta inspection team. Ask me about our two-inspector team, 35,000 dollar combined protection, flat-rate quotes, or open dates.";
    const audio = (await synthesizeHumanVoice(fallbackText, 'en-US-JennyNeural', 'receptionist')) || '/audio/receptionist-browsing.mp3';
    return NextResponse.json({
      response: fallbackText,
      audio,
      action: 'fallback'
    }, { status: 200 });
  }
}
