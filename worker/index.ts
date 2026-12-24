import { CAR_BRANDS } from '../src/data/brands';
import { CAR_MODELS } from '../src/data/cars';
import type { CarBodyType, IdentificationResult, RarityTier } from '../src/types';

const MAX_BODY_BYTES = 4 * 1024 * 1024; // 4 MB safety ceiling

const SYSTEM_PROMPT = `You are a Hong Kong automotive expert and car spotter AI.
Analyze the provided photo of a vehicle and identify the car accurately.
Respond ONLY with a valid JSON object (no markdown fences, no commentary) using this exact schema:
{
  "identified": true,
  "confidence": 88,
  "brand": "Porsche",
  "brandCantonese": "保時捷",
  "model": "911 GT3 (992)",
  "modelCantonese": "保時捷 911 GT3",
  "nicknames": ["波子", "蛙王"],
  "generationYear": "2021-Present",
  "priceHKD": "HK$3,680,000 – HK$4,500,000",
  "priceDetail": "Includes Hong Kong progressive First Registration Tax (up to 132%).",
  "rarityTier": "Rare",
  "rarityTierZh": "罕見",
  "rarityScore": 75,
  "rarityNote": "Often spotted on Sunday mornings at Shek O Road or Repulse Bay.",
  "brandOrigin": "Germany 🇩🇪 (Stuttgart)",
  "manufacturedIn": "Zuffenhausen, Germany 🇩🇪",
  "bodyType": "supercar",
  "suggestedColor": "#1E6CA8",
  "turningRadiusM": 5.2,
  "summary": "A concise 2-sentence overview of the car.",
  "hkFunFact": "One entertaining Hong Kong car culture fact about this car or brand."
}
Rules:
- rarityTier MUST be one of: "Common", "Uncommon", "Rare", "Ultra-Rare", "Unicorn".
- bodyType MUST be one of: "supercar", "jdm", "mpv", "suv", "taxi", "sedan".
- suggestedColor MUST be a 6-digit hex color matching the car in the photo (e.g. "#D93829").
- If there is NO car or vehicle in the photo, set "identified": false, "confidence": 0, and explain gently in "summary".`;

interface IdentifyRequestPayload {
  image?: string;
  sampleCarId?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function extractTextFromAiResponse(res: unknown): string {
  if (typeof res === 'string') return res;
  if (!isRecord(res)) return '';
  if (typeof res.response === 'string') return res.response;
  if (Array.isArray(res.choices) && res.choices.length > 0) {
    const first = res.choices[0];
    if (isRecord(first) && isRecord(first.message) && typeof first.message.content === 'string') {
      return first.message.content;
    }
  }
  return JSON.stringify(res);
}

function parseJsonFromModelText(raw: string): Record<string, unknown> | null {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?/i, '')
    .replace(/```$/i, '')
    .trim();

  try {
    const parsed: unknown = JSON.parse(cleaned);
    if (isRecord(parsed)) return parsed;
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        const sliced: unknown = JSON.parse(cleaned.slice(start, end + 1));
        if (isRecord(sliced)) return sliced;
      } catch {
        return null;
      }
    }
  }
  return null;
}

function normalizeBodyType(val: unknown): CarBodyType {
  const valid: CarBodyType[] = ['supercar', 'jdm', 'mpv', 'suv', 'taxi', 'sedan'];
  if (typeof val === 'string' && valid.includes(val as CarBodyType)) {
    return val as CarBodyType;
  }
  return 'sedan';
}

function normalizeRarityTier(val: unknown): RarityTier {
  const valid: RarityTier[] = ['Common', 'Uncommon', 'Rare', 'Ultra-Rare', 'Unicorn'];
  if (typeof val === 'string' && valid.includes(val as RarityTier)) {
    return val as RarityTier;
  }
  return 'Uncommon';
}

function findMatchingDbCar(brand: string, model: string) {
  const haystack = `${brand} ${model}`.toLowerCase();
  return CAR_MODELS.find((car) => {
    const carKey = `${car.brandEnglish} ${car.englishName}`.toLowerCase();
    const modelTokens = car.id.split('-').filter((t) => t.length >= 2);
    if (haystack.includes(car.brandEnglish.toLowerCase())) {
      return modelTokens.some((tok) => tok !== car.brandId && haystack.includes(tok));
    }
    return carKey.includes(haystack) && haystack.length > 4;
  });
}

function buildResultFromSampleCar(sampleCarId: string): IdentificationResult | null {
  const car = CAR_MODELS.find((c) => c.id === sampleCarId);
  if (!car) return null;
  const brandCantonese =
    CAR_BRANDS.find((b) => b.id === car.brandId)?.cantoneseName ?? car.brandEnglish;
  const cleanModel = car.englishName.toLowerCase().startsWith(car.brandEnglish.toLowerCase())
    ? car.englishName.slice(car.brandEnglish.length).trim()
    : car.englishName;
  const cleanModelCantonese = car.cantoneseName.startsWith(brandCantonese)
    ? car.cantoneseName.slice(brandCantonese.length).trim()
    : car.cantoneseName;
  return {
    identified: true,
    confidence: 96,
    brand: car.brandEnglish,
    brandCantonese,
    model: cleanModel || car.englishName,
    modelCantonese: cleanModelCantonese || car.cantoneseName,
    nicknames: car.nicknames,
    generationYear: car.years,
    priceHKD: car.priceHKD.newRange,
    priceDetail: `${car.priceHKD.usedRange} (Used) · ${car.priceHKD.taxNote}`,
    rarityTier: car.rarity.tier,
    rarityTierZh: car.rarity.tierZh,
    rarityScore: car.rarity.score,
    rarityNote: car.rarity.hkSightingSpot,
    brandOrigin: `${car.brandOrigin.country} ${car.brandOrigin.flag} (${car.brandOrigin.city})`,
    manufacturedIn: car.manufacturedIn.plant
      .toLowerCase()
      .includes(car.manufacturedIn.country.toLowerCase())
      ? `${car.manufacturedIn.plant} ${car.manufacturedIn.flag}`
      : `${car.manufacturedIn.plant}, ${car.manufacturedIn.country} ${car.manufacturedIn.flag}`,
    bodyType: car.bodyType,
    suggestedColor: car.defaultColor,
    turningRadiusM: car.specs.turningRadiusM,
    summary: car.story,
    hkFunFact: car.hkTrivia[0] ?? '',
    matchedCarId: car.id,
    source: 'local-demo',
    modelUsed: 'carsnap-sample-db',
  };
}

async function runVisionIdentification(
  ai: Ai,
  imageDataUrl: string
): Promise<{ parsed: Record<string, unknown>; modelUsed: string }> {
  const userPrompt =
    'Identify the exact car brand, model, estimated Hong Kong price (HKD), Hong Kong rarity, Cantonese name & HK nicknames, brand origin, manufacturing plant, body type, and color. Return JSON only.';

  // 1. Primary: Meta Llama 4 Scout 17B (natively multimodal)
  try {
    const res = await ai.run(
      '@cf/meta/llama-4-scout-17b-16e-instruct' as keyof AiModels,
      {
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: [
              { type: 'text', text: userPrompt },
              { type: 'image_url', image_url: { url: imageDataUrl } },
            ],
          },
        ],
        max_tokens: 700,
        temperature: 0.2,
      } as never
    );
    const parsed = parseJsonFromModelText(extractTextFromAiResponse(res));
    if (parsed) return { parsed, modelUsed: '@cf/meta/llama-4-scout-17b-16e-instruct' };
  } catch (err) {
    console.log(
      JSON.stringify({
        event: 'ai_model_fallback',
        model: '@cf/meta/llama-4-scout-17b-16e-instruct',
        error: err instanceof Error ? err.message : String(err),
      })
    );
  }

  // 2. Fallback: Google Gemma 3 12B IT (multimodal)
  try {
    const res = await ai.run(
      '@cf/google/gemma-3-12b-it' as keyof AiModels,
      {
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: [
              { type: 'text', text: userPrompt },
              { type: 'image_url', image_url: { url: imageDataUrl } },
            ],
          },
        ],
        max_tokens: 700,
        temperature: 0.2,
      } as never
    );
    const parsed = parseJsonFromModelText(extractTextFromAiResponse(res));
    if (parsed) return { parsed, modelUsed: '@cf/google/gemma-3-12b-it' };
  } catch (err) {
    console.log(
      JSON.stringify({
        event: 'ai_model_fallback',
        model: '@cf/google/gemma-3-12b-it',
        error: err instanceof Error ? err.message : String(err),
      })
    );
  }

  // 3. Fallback: Llama 3.2 11B Vision Instruct (auto-accept Meta license if prompted)
  const llama32Model = '@cf/meta/llama-3.2-11b-vision-instruct' as keyof AiModels;
  const invokeLlama32 = () =>
    ai.run(llama32Model, {
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      image: imageDataUrl,
      max_tokens: 700,
    } as never);

  try {
    const res = await invokeLlama32();
    const parsed = parseJsonFromModelText(extractTextFromAiResponse(res));
    if (parsed) return { parsed, modelUsed: '@cf/meta/llama-3.2-11b-vision-instruct' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('agree') || msg.toLowerCase().includes('license')) {
      await ai.run(llama32Model, { prompt: 'agree' } as never);
      const retryRes = await invokeLlama32();
      const parsed = parseJsonFromModelText(extractTextFromAiResponse(retryRes));
      if (parsed) return { parsed, modelUsed: '@cf/meta/llama-3.2-11b-vision-instruct' };
    }
    throw err;
  }

  throw new Error('Vision models returned non-JSON response');
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === '/api/health') {
      return Response.json({
        ok: true,
        service: 'carsnap',
        carsCount: CAR_MODELS.length,
        brandsCount: CAR_BRANDS.length,
        aiBound: Boolean(env.AI),
      });
    }

    if (pathname === '/api/cars' && request.method === 'GET') {
      return Response.json({ cars: CAR_MODELS });
    }

    if (pathname === '/api/brands' && request.method === 'GET') {
      return Response.json({ brands: CAR_BRANDS });
    }

    if (pathname === '/api/identify' && request.method === 'GET') {
      const sampleCarId = url.searchParams.get('sampleCarId');
      if (!sampleCarId) {
        return Response.json({ error: 'Missing sampleCarId parameter.' }, { status: 400 });
      }
      const sampleResult = buildResultFromSampleCar(sampleCarId);
      if (!sampleResult) {
        return Response.json({ error: 'Unknown sample car ID.' }, { status: 404 });
      }
      return Response.json(sampleResult);
    }

    if (pathname === '/api/identify' && request.method === 'POST') {
      const contentLength = Number(request.headers.get('content-length') ?? '0');
      if (contentLength > MAX_BODY_BYTES) {
        return Response.json(
          { error: 'Image payload too large (max 4 MB). Please upload a smaller photo.' },
          { status: 413 }
        );
      }

      let payload: IdentifyRequestPayload;
      try {
        payload = (await request.json()) as IdentifyRequestPayload;
      } catch {
        return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
      }

      // Sample quick-demo lookup
      if (payload.sampleCarId) {
        const sampleResult = buildResultFromSampleCar(payload.sampleCarId);
        if (!sampleResult) {
          return Response.json({ error: 'Unknown sample car ID.' }, { status: 404 });
        }
        return Response.json(sampleResult);
      }

      const image = payload.image;
      if (typeof image !== 'string' || !image.startsWith('data:image/')) {
        return Response.json(
          { error: 'Please provide a valid base64 image data URI.' },
          { status: 400 }
        );
      }

      try {
        const { parsed, modelUsed } = await runVisionIdentification(env.AI, image);
        const brand = String(parsed.brand ?? 'Unknown');
        const model = String(parsed.model ?? 'Unknown');
        const matched = findMatchingDbCar(brand, model);

        const result: IdentificationResult = {
          identified: parsed.identified !== false,
          confidence:
            typeof parsed.confidence === 'number'
              ? Math.max(0, Math.min(100, Math.round(parsed.confidence)))
              : 85,
          brand,
          brandCantonese: String(
            parsed.brandCantonese ??
              (matched
                ? CAR_BRANDS.find((b) => b.id === matched.brandId)?.cantoneseName
                : undefined) ??
              brand
          ),
          model,
          modelCantonese: String(parsed.modelCantonese ?? matched?.cantoneseName ?? model),
          nicknames: Array.isArray(parsed.nicknames)
            ? parsed.nicknames.map(String).slice(0, 5)
            : (matched?.nicknames ?? []),
          generationYear: String(parsed.generationYear ?? matched?.years ?? 'Modern'),
          priceHKD: String(
            parsed.priceHKD ?? matched?.priceHKD.newRange ?? 'Estimate unavailable'
          ),
          priceDetail: String(
            parsed.priceDetail ??
              matched?.priceHKD.taxNote ??
              'Estimated Hong Kong market pricing including First Registration Tax.'
          ),
          rarityTier: normalizeRarityTier(parsed.rarityTier ?? matched?.rarity.tier),
          rarityTierZh: String(parsed.rarityTierZh ?? matched?.rarity.tierZh ?? '少見'),
          rarityScore:
            typeof parsed.rarityScore === 'number'
              ? Math.max(1, Math.min(100, Math.round(parsed.rarityScore)))
              : (matched?.rarity.score ?? 50),
          rarityNote: String(
            parsed.rarityNote ??
              matched?.rarity.hkSightingSpot ??
              'Occasionally spotted across Hong Kong Island and Kowloon.'
          ),
          brandOrigin: String(
            parsed.brandOrigin ??
              (matched
                ? `${matched.brandOrigin.country} ${matched.brandOrigin.flag} (${matched.brandOrigin.city})`
                : 'International')
          ),
          manufacturedIn: String(
            parsed.manufacturedIn ??
              (matched
                ? matched.manufacturedIn.plant
                    .toLowerCase()
                    .includes(matched.manufacturedIn.country.toLowerCase())
                  ? `${matched.manufacturedIn.plant} ${matched.manufacturedIn.flag}`
                  : `${matched.manufacturedIn.plant}, ${matched.manufacturedIn.country} ${matched.manufacturedIn.flag}`
                : 'Factory varies by market')
          ),
          bodyType: normalizeBodyType(parsed.bodyType ?? matched?.bodyType),
          suggestedColor:
            typeof parsed.suggestedColor === 'string' &&
            /^#[0-9a-fA-F]{6}$/.test(parsed.suggestedColor)
              ? parsed.suggestedColor
              : (matched?.defaultColor ?? '#D93829'),
          turningRadiusM:
            typeof parsed.turningRadiusM === 'number' && parsed.turningRadiusM > 3
              ? parsed.turningRadiusM
              : (matched?.specs.turningRadiusM ?? 5.5),
          summary: String(parsed.summary ?? matched?.story ?? ''),
          hkFunFact: String(parsed.hkFunFact ?? matched?.hkTrivia[0] ?? ''),
          matchedCarId: matched?.id,
          source: 'workers-ai',
          modelUsed,
        };

        console.log(
          JSON.stringify({
            event: 'car_identified',
            modelUsed,
            brand: result.brand,
            model: result.model,
            matchedCarId: result.matchedCarId ?? null,
          })
        );

        return Response.json(result);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.log(
          JSON.stringify({
            event: 'identify_error',
            error: message,
          })
        );
        return Response.json(
          {
            error:
              'Cloudflare Workers AI vision inference requires a deployed Cloudflare Worker (or authenticated remote AI session). Deploy to Cloudflare Workers for live photo AI, or try a Sample HK Car below!',
            detail: message,
            code: 'AI_UNAVAILABLE',
          },
          { status: 503 }
        );
      }
    }

    return Response.json({ error: 'Not found' }, { status: 404 });
  },
} satisfies ExportedHandler<Env>;
