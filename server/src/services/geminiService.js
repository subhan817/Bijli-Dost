import { GoogleGenAI, Type } from '@google/genai';
import { env, isGeminiConfigured } from '../config/env.js';
import { findPreviousBill } from '../utils/billOrder.js';

const GEMINI_TIMEOUT_MS = 45_000;

let aiClient = null;
function getGeminiClient() {
  if (!isGeminiConfigured()) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return aiClient;
}

function withTimeout(promise, ms = GEMINI_TIMEOUT_MS) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), ms)
    ),
  ]);
}

const billAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    billingMonth: { type: Type.STRING, nullable: true, description: 'e.g. December 2026' },
    billingPeriod: { type: Type.STRING, nullable: true, description: 'e.g. 01 Dec – 31 Dec 2026 (31 days)' },
    dueDate: { type: Type.STRING, nullable: true, description: 'e.g. 15 January 2027' },
    provider: { type: Type.STRING, description: 'Pakistani DISCO e.g. LESCO, FESCO, IESCO, MEPCO, GEPCO, K-Electric' },
    consumerRef: { type: Type.STRING, nullable: true, description: 'Consumer reference number or meter ID' },
    previousReading: { type: Type.INTEGER, nullable: true, description: 'Previous meter reading in kWh, or null if not visible' },
    currentReading: { type: Type.INTEGER, nullable: true, description: 'Current meter reading in kWh, or null if not visible' },
    unitsConsumed: { type: Type.INTEGER, nullable: true, description: 'Total kWh units consumed, or null if unreadable' },
    totalPayable: { type: Type.INTEGER, nullable: true, description: 'Total payable amount in PKR, or null if unreadable' },
    status: { type: Type.STRING, description: 'Either Analyzed or Attention' },
    slabTransition: { type: Type.STRING, description: 'Tariff slab description e.g. 301–400 kWh slab' },
    uncertainFields: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Names of any fields that were blurry, missing, or uncertain',
    },
    charges: {
      type: Type.OBJECT,
      properties: {
        electricityCharges: { type: Type.INTEGER, nullable: true },
        fuelPriceAdjustment: { type: Type.INTEGER, nullable: true },
        taxes: { type: Type.INTEGER, nullable: true },
        governmentLevies: { type: Type.INTEGER, nullable: true },
        otherCharges: { type: Type.INTEGER, nullable: true },
      },
      required: [
        'electricityCharges',
        'fuelPriceAdjustment',
        'taxes',
        'governmentLevies',
        'otherCharges',
      ],
    },
    aiInsights: {
      type: Type.OBJECT,
      properties: {
        en: {
          type: Type.OBJECT,
          properties: {
            consumptionSummary: { type: Type.STRING },
            consumptionFootnote: { type: Type.STRING },
            billingObservation: { type: Type.STRING },
            billingFootnote: { type: Type.STRING },
            savingRecommendation: { type: Type.STRING },
            dashboardBanner: { type: Type.STRING },
          },
          required: [
            'consumptionSummary',
            'consumptionFootnote',
            'billingObservation',
            'billingFootnote',
            'savingRecommendation',
            'dashboardBanner',
          ],
        },
        ur: {
          type: Type.OBJECT,
          properties: {
            consumptionSummary: { type: Type.STRING },
            consumptionFootnote: { type: Type.STRING },
            billingObservation: { type: Type.STRING },
            billingFootnote: { type: Type.STRING },
            savingRecommendation: { type: Type.STRING },
            dashboardBanner: { type: Type.STRING },
          },
          required: [
            'consumptionSummary',
            'consumptionFootnote',
            'billingObservation',
            'billingFootnote',
            'savingRecommendation',
            'dashboardBanner',
          ],
        },
      },
      required: ['en', 'ur'],
    },
  },
  required: [
    'provider',
    'status',
    'slabTransition',
    'uncertainFields',
    'charges',
    'aiInsights',
  ],
};

function buildFallbackSampleAnalysis({ provider = 'LESCO', fileName = 'Sample_Bill.pdf', recentBills }) {
  const previousBill = findPreviousBill(recentBills, { billingMonth: 'December 2026' });
  const prevUnits = previousBill?.unitsConsumed || 286;
  const prevTotal = previousBill?.totalPayable || 16400;
  const prevReading = previousBill?.currentReading || 18762;
  const unitsConsumed = 358;
  const currentReading = prevReading + unitsConsumed;
  const electricityCharges = 13680;
  const fuelPriceAdjustment = 1520;
  const taxes = 2810;
  const governmentLevies = 990;
  const otherCharges = 580;
  const totalPayable =
    electricityCharges + fuelPriceAdjustment + taxes + governmentLevies + otherCharges;
  const unitDelta = unitsConsumed - prevUnits;
  const pctDelta = prevUnits > 0 ? Math.round((unitDelta / prevUnits) * 1000) / 10 : 0;

  return {
    billingMonth: 'December 2026',
    shortMonth: 'Dec',
    billingPeriod: '01 Dec – 31 Dec 2026 (31 days)',
    dueDate: '15 January 2027',
    daysRemaining: 17,
    provider,
    consumerRef: previousBill?.consumerRef || '14-11234-0892104',
    previousReading: prevReading,
    currentReading,
    unitsConsumed,
    totalPayable,
    status: unitDelta > 30 ? 'Attention' : 'Analyzed',
    sourceFileName: fileName,
    slabTransition: '301–400 kWh slab',
    uncertainFields: [],
    isDemoSample: true,
    charges: {
      electricityCharges,
      fuelPriceAdjustment,
      taxes,
      governmentLevies,
      otherCharges,
    },
    aiInsights: {
      en: {
        consumptionSummary: `Sample illustration: ${unitsConsumed} kWh (${pctDelta >= 0 ? '+' : ''}${pctDelta}% vs ${previousBill?.billingMonth || 'previous month'}).`,
        consumptionFootnote: `${unitDelta >= 0 ? '+' : ''}${unitDelta} kWh vs ${previousBill?.billingMonth || 'last bill'} (${prevUnits} → ${unitsConsumed} kWh)`,
        billingObservation:
          'Sample breakdown: Fuel Price Adjustment (FPA) and GST contribute 22.1% of total payable. Compare meter snapshot with your physical meter.',
        billingFootnote: `Bill changed by Rs. ${(totalPayable - prevTotal).toLocaleString('en-US')}`,
        savingRecommendation:
          'Limit electric heater / geyser & AC peak usage between 6 PM and 10 PM to stay under the next tariff slab.',
        dashboardBanner: `Illustrative ${provider} sample (${unitsConsumed} kWh, Rs. ${totalPayable.toLocaleString('en-US')}).`,
      },
      ur: {
        consumptionSummary: `نمونہ بل: اس ماہ بجلی کا استعمال ${unitsConsumed} یونٹس رہا جو گزشتہ ماہ کے مقابلے میں ${pctDelta >= 0 ? '+' : ''}${pctDelta}% ہے`,
        consumptionFootnote: `پچھلے بل سے ${unitDelta >= 0 ? '+' : ''}${unitDelta} یونٹس فرق`,
        billingObservation:
          'نمونہ تجزیہ: فیول پرائس ایڈجسٹمنٹ اور جی ایس ٹی کل بل کا 22.1 فیصد ہیں۔ میٹر ریڈنگ کی تصویر سے تصدیق کریں۔',
        billingFootnote: `کل بل میں ${(totalPayable - prevTotal).toLocaleString('en-US')} روپے کا فرق`,
        savingRecommendation:
          'شام 6 سے رات 10 بجے تک ہیٹر اور زیادہ واٹ والے آلات کا استعمال کم کر کے اگلے مہنگے سلیب سے بچیں۔',
        dashboardBanner: `${provider} نمونہ بل: ${unitsConsumed} یونٹس، کل بل Rs. ${totalPayable.toLocaleString('en-US')}۔`,
      },
    },
    analysisSource: 'demo',
  };
}

export async function analyzeBillWithGemini({
  fileBuffer,
  mimeType,
  fileName,
  provider = 'LESCO',
  recentBills = [],
  useSample = false,
}) {
  const client = getGeminiClient();
  if (useSample) {
    return buildFallbackSampleAnalysis({ provider, fileName, recentBills });
  }
  if (!client) {
    throw new Error('GEMINI_NOT_CONFIGURED');
  }

  // The uploaded bill's month is unknown until it is read, so let the model pick the match
  const prevContext =
    recentBills.length > 0
      ? `Earlier records for this household:
${recentBills
  .map(
    (b) =>
      `- ${b.billingMonth}: ${b.unitsConsumed ?? 'unknown'} kWh, Rs. ${b.totalPayable ?? 'unknown'}, FPA Rs. ${b.charges?.fuelPriceAdjustment ?? 'unknown'}`
  )
  .join('\n')}
Compare the uploaded bill ONLY with the closest month BEFORE its own billing month. If none is listed, say there is no earlier bill to compare.`
      : 'No previous bill available for comparison.';

  const systemPrompt = `You are Bijli Dost, an expert Pakistani household electricity bill analyzer familiar with LESCO, FESCO, IESCO, MEPCO, GEPCO, HESCO, SEPCO, PESCO, QESCO, and K-Electric bills.
STRICT ACCURACY RULES:
1. Extract ONLY what is actually visible in the provided document. Never fabricate or invent missing numbers, readings, tariffs, or taxes.
2. If any field (such as previousReading, currentReading, consumerRef, fuelPriceAdjustment, etc.) is unreadable or absent, return null for that field and add its name to uncertainFields.
3. Do NOT claim a bill is fraudulent or incorrect without clear numeric evidence (e.g., an arithmetic mismatch or reading discrepancy); instead, suggest calm verification.
4. Generate clear, plain-spoken household explanations in BOTH English (en) and natural Pakistani Urdu (ur).
Selected provider hint: ${provider}. ${prevContext}`;

  const parts = [{ text: systemPrompt }];
  if (fileBuffer && mimeType) {
    parts.push({
      inlineData: {
        data: fileBuffer.toString('base64'),
        mimeType,
      },
    });
  }

  try {
    const response = await withTimeout(
      client.models.generateContent({
        model: env.geminiModel,
        contents: [{ role: 'user', parts }],
        config: {
          responseMimeType: 'application/json',
          responseSchema: billAnalysisSchema,
          temperature: 0.1,
        },
      })
    );

    const parsed = JSON.parse(response.text || '{}');
    if (!parsed || typeof parsed !== 'object' || !parsed.charges || !parsed.aiInsights) {
      throw new Error('MALFORMED_AI_RESPONSE');
    }

    const billingMonth = parsed.billingMonth || 'Uploaded Bill';

    return {
      ...parsed,
      billingMonth,
      shortMonth: billingMonth.split(' ')[0].slice(0, 3) || 'Bill',
      billingPeriod: parsed.billingPeriod || 'Extracted from uploaded bill',
      dueDate: parsed.dueDate || 'Not detected',
      consumerRef: parsed.consumerRef || 'Not detected',
      previousReading: parsed.previousReading ?? null,
      currentReading: parsed.currentReading ?? null,
      unitsConsumed: parsed.unitsConsumed ?? null,
      totalPayable: parsed.totalPayable ?? null,
      daysRemaining: 15,
      sourceFileName: fileName || 'Uploaded_Bill.pdf',
      status: parsed.status === 'Attention' ? 'Attention' : 'Analyzed',
      uncertainFields: Array.isArray(parsed.uncertainFields) ? parsed.uncertainFields : [],
      isDemoSample: false,
      analysisSource: 'gemini',
    };
  } catch (err) {
    const rawMsg = String(err?.message || err || '');
    console.error('Gemini bill analysis failed:', rawMsg);
    if (rawMsg === 'GEMINI_TIMEOUT') {
      throw new Error('Gemini analysis timed out. Please try again with a smaller or clearer bill.');
    }
    if (rawMsg.includes('429') || rawMsg.includes('RESOURCE_EXHAUSTED')) {
      throw new Error('Gemini API rate limit reached. Please wait a minute and try again.');
    }
    if (rawMsg.includes('SERVICE_DISABLED') || rawMsg.includes('PERMISSION_DENIED')) {
      throw new Error(
        'Gemini API is disabled on the Google Cloud project for your API key. Enable Generative Language API in Google Cloud Console, or use "Try Sample Bill" for Demo Mode.'
      );
    }
    if (rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('401')) {
      throw new Error(
        'The configured GEMINI_API_KEY was rejected. Please verify the key on the server.'
      );
    }
    throw new Error(
      'Unable to extract this document via Gemini Vision right now. You can try a clearer image/PDF or click "Try Sample Bill" to test Demo Mode.'
    );
  }
}

export async function refreshInsightsWithGemini({ bill, previousBill }) {
  const client = getGeminiClient();
  if (!client) {
    return { aiInsights: bill.aiInsights, source: 'demo' };
  }

  const prompt = `You are Bijli Dost, a Pakistani household electricity advisor.
Current Bill: ${bill.provider}, ${bill.billingMonth}, ${bill.unitsConsumed ?? 'unknown'} kWh, Total Rs. ${bill.totalPayable ?? 'unknown'}.
Breakdown: Electricity Rs. ${bill.charges.electricityCharges ?? 'N/A'}, FPA Rs. ${bill.charges.fuelPriceAdjustment ?? 'N/A'}, Taxes Rs. ${bill.charges.taxes ?? 'N/A'}, Gov Levies Rs. ${bill.charges.governmentLevies ?? 'N/A'}, Other Rs. ${bill.charges.otherCharges ?? 'N/A'}.
Previous Bill: ${previousBill ? `${previousBill.billingMonth}, ${previousBill.unitsConsumed ?? 'unknown'} kWh, Rs. ${previousBill.totalPayable ?? 'unknown'}` : 'N/A'}.
Do not invent tariffs or claim fraud without evidence. Generate concise, actionable, plain-language insights in both English (en) and natural Urdu (ur).`;

  try {
    const response = await withTimeout(
      client.models.generateContent({
        model: env.geminiModel,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: billAnalysisSchema.properties.aiInsights,
          temperature: 0.3,
        },
      })
    );

    const aiInsights = JSON.parse(response.text || '{}');
    if (!aiInsights?.en || !aiInsights?.ur) {
      return { aiInsights: bill.aiInsights, source: 'fallback' };
    }
    return { aiInsights, source: 'gemini' };
  } catch (err) {
    console.error('Gemini insight refresh failed:', err?.message || err);
    return { aiInsights: bill.aiInsights, source: 'fallback' };
  }
}

export async function generateCalculatorTipsWithGemini({ appliances, totalKwh, estimatedCost }) {
  const client = getGeminiClient();
  if (!client) {
    return {
      source: 'demo',
      tips: [
        'Your Air Conditioner accounts for the largest share of consumption. Setting it to 26°C instead of 22°C can reduce AC draw by 20–25%.',
        'Avoid running the Water Pump and Iron during peak hours (6 PM – 10 PM) to reduce high-tariff load.',
        'Keep total monthly usage near or below 300 kWh to avoid steep Pakistani residential slab rate jumps.',
      ],
    };
  }

  const summary = appliances
    .slice(0, 20)
    .map((a) => `${a.name}: qty ${a.qty}, ${a.watts}W, ${a.hours}h/day, ${a.days} days/month`)
    .join('\n');

  const prompt = `You are Bijli Dost, an electricity savings advisor for Pakistani households.
Total estimated monthly usage: ${Math.round(totalKwh)} kWh, estimated energy cost: Rs. ${Math.round(estimatedCost)}.
Appliances:
${summary}
Return 3 concise, practical, bullet-ready energy-saving recommendations tailored specifically to this household's appliance mix without inventing tariff figures.`;

  try {
    const response = await withTimeout(
      client.models.generateContent({
        model: env.geminiModel,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['tips'],
          },
          temperature: 0.3,
        },
      })
    );

    const parsed = JSON.parse(response.text || '{}');
    return {
      source: 'gemini',
      tips: Array.isArray(parsed.tips) ? parsed.tips.slice(0, 4) : [],
    };
  } catch (err) {
    console.error('Gemini calculator tips failed:', err?.message || err);
    return {
      source: 'fallback',
      tips: [
        'Prioritize reducing runtime on your highest-wattage cooling appliance by 1–2 hours daily.',
        'Switch legacy ceiling fans to 35W inverter BLDC fans to cut fan consumption by more than half.',
        'Run heavy appliances (washing machine, iron, water pump) during off-peak daytime hours.',
      ],
    };
  }
}
