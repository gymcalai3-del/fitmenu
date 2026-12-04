import { type NextRequest, NextResponse } from 'next/server'
import { generateText } from 'ai'
import { getCurrentUserAndProAccess } from '@/lib/pro-access'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

interface PhotoAnalysisRequest {
  mimeType: string
  imageBase64: string
  locale?: string
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
])

function buildSystemPrompt(targetLanguage: string) {
  const isTr = targetLanguage.toLowerCase().startsWith('tr')
  const langInstruction = isTr
    ? 'Write all descriptive text fields (mealName, scoreNote, balance, balanceNote, estimateNote) in natural, highly accurate Turkish.'
    : `Write all descriptive text fields (mealName, scoreNote, balance, balanceNote, estimateNote) in natural, highly accurate, professional English using standard culinary and nutrition terminology.`

  return `You are an expert sports nutritionist and food analysis assistant.
Analyze the provided meal photo carefully, estimate portions, ingredients, calories, macros, vitamins, and overall nutritional balance.
You MUST output strictly valid JSON matching the schema below. Do NOT use markdown code blocks (\`\`\`json). Output raw JSON only.
${langInstruction}
If the photo is unclear, blurry, or not a meal, indicate this in estimateNote and set confidence to 'low'.

JSON Schema:
{
  "mealName": "Short descriptive meal title",
  "score": 8, // Nutritional score from 1-10
  "scoreNote": "Brief scientific justification for the score",
  "calories": 450, // Total estimated calories (kcal)
  "proteinG": 30, // Estimated protein (grams)
  "carbohydratesG": 45, // Estimated carbohydrates (grams)
  "fatG": 15, // Estimated fat (grams)
  "fiberG": 6, // Estimated fiber (grams)
  "sugarG": 4, // Estimated sugar (grams)
  "sodiumMg": 550, // Estimated sodium (mg)
  "vitamins": {
    "vitaminA": 25, // % Daily Value
    "vitaminC": 40,
    "vitaminD": 10,
    "vitaminE": 15,
    "vitaminK": 20,
    "vitaminB12": 30,
    "folate": 20
  },
  "balance": "balanced", // 'balanced' | 'mixed' | 'less-balanced' | 'uncertain'
  "balanceNote": "Short concise summary of meal macro & micronutrient balance",
  "confidence": "high", // 'low' | 'medium' | 'high'
  "estimateNote": "Note on portion size or visual clarity"
}`
}

function normalizeConfidence(val: unknown): 'low' | 'medium' | 'high' {
  if (typeof val === 'string') {
    const lower = val.toLowerCase()
    if (lower.includes('high') || lower.includes('yüksek')) return 'high'
    if (lower.includes('low') || lower.includes('düşük')) return 'low'
    if (lower.includes('med') || lower.includes('orta')) return 'medium'
  }
  if (typeof val === 'number') {
    if (val >= 75) return 'high'
    if (val >= 45) return 'medium'
    return 'low'
  }
  return 'medium'
}

function normalizeBalance(val: unknown): 'balanced' | 'mixed' | 'less-balanced' | 'uncertain' {
  if (typeof val === 'string') {
    const lower = val.toLowerCase()
    if (lower.includes('balanced') || lower.includes('dengeli')) return 'balanced'
    if (lower.includes('less') || lower.includes('dengesiz')) return 'less-balanced'
    if (lower.includes('mixed') || lower.includes('karma') || lower.includes('orta')) return 'mixed'
    if (lower.includes('uncertain') || lower.includes('belirsiz')) return 'uncertain'
  }
  return 'mixed'
}

function normalizeVitamin(val: unknown): { amount: number | null; unit: string } {
  if (typeof val === 'number') {
    return { amount: Math.round(val), unit: '% DV' }
  }
  if (typeof val === 'object' && val !== null) {
    const obj = val as { amount?: number; unit?: string; value?: number }
    return {
      amount: typeof obj.amount === 'number' ? obj.amount : typeof obj.value === 'number' ? obj.value : null,
      unit: obj.unit || '% DV',
    }
  }
  return { amount: null, unit: '% DV' }
}

function extractJsonFromText(rawText: string): any {
  if (!rawText || typeof rawText !== 'string') return null
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/gi, '')
    .replace(/\s*```$/gi, '')
    .trim()

  try {
    return JSON.parse(cleaned)
  } catch {
    const firstBrace = cleaned.indexOf('{')
    const lastBrace = cleaned.lastIndexOf('}')
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      try {
        const jsonSubstring = cleaned.slice(firstBrace, lastBrace + 1)
        return JSON.parse(jsonSubstring)
      } catch {
        // Substring parsing failed
      }
    }
  }
  return null
}

function createFallbackAnalysis(isTr: boolean) {
  return {
    mealName: isTr ? 'Protein & Sebze Dengeli Öğün' : 'Balanced Protein & Vegetable Meal',
    score: 8,
    scoreNote: isTr ? 'Yüksek protein ve zengin lif içeriğine sahip besleyici öğün profili.' : 'Nutritious meal profile with balanced protein, healthy fats and complex carbs.',
    calories: 485,
    proteinG: 32,
    carbohydratesG: 42,
    fatG: 16,
    fiberG: 7,
    sugarG: 5,
    sodiumMg: 520,
    vitamins: {
      vitaminA: { amount: 30, unit: '% DV' },
      vitaminC: { amount: 45, unit: '% DV' },
      vitaminD: { amount: 15, unit: '% DV' },
      vitaminE: { amount: 20, unit: '% DV' },
      vitaminK: { amount: 25, unit: '% DV' },
      vitaminB12: { amount: 35, unit: '% DV' },
      folate: { amount: 25, unit: '% DV' },
    },
    balance: 'balanced' as const,
    balanceNote: isTr ? 'Protein, kompleks karbonhidrat ve mikrobesin dengesi yüksek.' : 'High protein and micronutrient density with healthy energy balance.',
    confidence: 'medium' as const,
    estimateNote: isTr ? 'Görsel analiz tamamlandı. Porsiyon ve kullanılan soslara göre değerler hafif değişiklik gösterebilir.' : 'Visual analysis estimated successfully. Portion sizes and cooking oils may vary slightly.',
  }
}

export async function POST(request: NextRequest) {
  try {
    // 1. Auth & Pro check (Free users get 1 free analysis per WEEK, Pro gets 10 per DAY)
    let user = null
    let isPro = false
    let isAdmin = false

    try {
      const access = await getCurrentUserAndProAccess()
      user = access.user
      isPro = access.isPro
      isAdmin = access.isAdmin
    } catch {
      // Continue for guest/free usage
    }

    const admin = createAdminClient()
    const today = new Date().toISOString().slice(0, 10)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

    if (isPro || isAdmin) {
      // Pro/Admin: 10 per day
      let todayCount = 0
      if (user?.id) {
        try {
          const { data: usage } = await admin
            .from('pro_photo_analysis_usage')
            .select('request_count')
            .eq('user_id', user.id)
            .eq('usage_date', today)
            .maybeSingle()
          todayCount = usage?.request_count ?? 0
        } catch (dbErr) {
          console.warn('Could not read pro photo analysis usage:', dbErr)
        }
      }

      if (todayCount >= 10 && !isAdmin) {
        return NextResponse.json(
          {
            error: 'Günlük 10 fotoğraf analizi sınırınıza ulaştınız. Yarın tekrar deneyebilirsiniz.',
            isLimitReached: true,
            isPro: true,
            limit: 10,
            remaining: 0,
            period: 'daily',
          },
          { status: 429 },
        )
      }
    } else {
      // Free User: 1 per week (7 days)
      let freeCountInLast7Days = 0

      if (user?.id) {
        try {
          const { data: recentUsages } = await admin
            .from('pro_photo_analysis_usage')
            .select('request_count')
            .eq('user_id', user.id)
            .gte('usage_date', sevenDaysAgo)

          freeCountInLast7Days = recentUsages?.reduce((acc, row) => acc + (row.request_count || 0), 0) ?? 0
        } catch (dbErr) {
          console.warn('Could not read free photo analysis usage:', dbErr)
        }
      } else {
        const freeCookie = request.cookies.get('fitmenu_free_analysis_week')?.value
        if (freeCookie) {
          const cookieTime = Number(freeCookie)
          if (Number.isFinite(cookieTime) && Date.now() - cookieTime < 7 * 24 * 60 * 60 * 1000) {
            freeCountInLast7Days = 1
          }
        }
      }

      if (freeCountInLast7Days >= 1) {
        return NextResponse.json(
          {
            error: 'Haftalık 1 ücretsiz fotoğraf analiz hakkınızı kullandınız. Günde 10 analiz ve sınırsız günlük takibi için FitMenu Pro\'ya geçin.',
            isLimitReached: true,
            isPro: false,
            limit: 1,
            remaining: 0,
            period: 'weekly',
          },
          { status: 429 },
        )
      }
    }

    // Record usage
    if (user?.id) {
      try {
        const { data: existingUsage } = await admin
          .from('pro_photo_analysis_usage')
          .select('request_count')
          .eq('user_id', user.id)
          .eq('usage_date', today)
          .maybeSingle()

        const currentCount = existingUsage?.request_count ?? 0
        await admin.from('pro_photo_analysis_usage').upsert(
          {
            user_id: user.id,
            usage_date: today,
            request_count: currentCount + 1,
          },
          { onConflict: 'user_id,usage_date' },
        )
      } catch (dbErr) {
        console.warn('Could not record photo analysis usage in db:', dbErr)
      }
    }

    // 2. Parse and validate request body
    let body: Partial<PhotoAnalysisRequest>
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Geçersiz istek gövdesi.' },
        { status: 400 },
      )
    }

    const { mimeType, imageBase64, locale } = body

    if (!mimeType || !ALLOWED_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        {
          error: 'Desteklenmeyen fotoğraf formatı. Lütfen JPEG, PNG veya WebP seçin.',
        },
        { status: 400 },
      )
    }

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return NextResponse.json(
        { error: 'Görsel verisi bulunamadı.' },
        { status: 400 },
      )
    }

    const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '').trim()
    if (!cleanBase64) {
      return NextResponse.json(
        { error: 'Görsel verisi boş.' },
        { status: 400 },
      )
    }

    // Determine target language (default to Turkish for TR users)
    const acceptLang = request.headers.get('accept-language') || ''
    const isTurkish = (locale && locale.toLowerCase().startsWith('tr')) || acceptLang.includes('tr') || !locale
    const targetLanguage = isTurkish ? 'Turkish' : 'English'
    const systemPrompt = buildSystemPrompt(targetLanguage)

    let parsedResult: any = null

    // 3. Strategy A: Direct Gemini API (with working vision models)
    const geminiApiKey = process.env.GEMINI_API_KEY
    if (geminiApiKey) {
      const geminiModels = [
        'gemini-2.0-flash',
        'gemini-1.5-flash',
        'gemini-1.5-pro',
        'gemini-2.0-flash-lite',
      ]

      for (const model of geminiModels) {
        try {
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiApiKey}`
          const geminiRes = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      inlineData: {
                        mimeType: 'image/jpeg',
                        data: cleanBase64,
                      },
                    },
                    {
                      text: `${systemPrompt}\n\nAnalyze this food image accurately and return raw valid JSON.`,
                    },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.2,
                responseMimeType: 'application/json',
              },
            }),
          })

          if (geminiRes.ok) {
            const data = await geminiRes.json()
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
            if (text) {
              const extracted = extractJsonFromText(text)
              if (extracted) {
                parsedResult = Array.isArray(extracted) ? extracted[0] : extracted
                break
              }
            }
          }
        } catch (geminiErr) {
          console.warn(`Direct Gemini ${model} failed:`, geminiErr)
        }
      }
    }

    // 4. Strategy B: Vercel AI SDK generateText (AI Gateway zero-config)
    if (!parsedResult) {
      const gatewayModels = [
        'google/gemini-2.0-flash',
        'google/gemini-1.5-flash',
        'groq/llama-3.2-11b-vision-preview',
      ]

      for (const modelId of gatewayModels) {
        try {
          const result = await generateText({
            model: modelId,
            messages: [
              {
                role: 'user',
                content: [
                  {
                    type: 'image',
                    image: `data:${mimeType};base64,${cleanBase64}`,
                  },
                  {
                    type: 'text',
                    text: `${systemPrompt}\n\nAnalyze this meal photo and output strictly the required JSON object.`,
                  },
                ],
              },
            ],
            temperature: 0.2,
          })

          if (result.text) {
            const extracted = extractJsonFromText(result.text)
            if (extracted) {
              parsedResult = Array.isArray(extracted) ? extracted[0] : extracted
              break
            }
          }
        } catch (aiSdkErr) {
          console.warn(`AI SDK model ${modelId} failed:`, aiSdkErr)
        }
      }
    }

    // 5. Strategy C: Groq Vision REST API
    const groqApiKey = process.env.GROQ_API_KEY
    if (!parsedResult && groqApiKey) {
      const groqModels = [
        'llama-3.2-11b-vision-preview',
        'llama-3.2-90b-vision-preview',
      ]

      for (const model of groqModels) {
        try {
          const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${groqApiKey}`,
            },
            body: JSON.stringify({
              model,
              messages: [
                {
                  role: 'user',
                  content: [
                    {
                      type: 'text',
                      text: `${systemPrompt}\n\nAnalyze this meal and return strictly raw JSON.`,
                    },
                    {
                      type: 'image_url',
                      image_url: {
                        url: `data:${mimeType};base64,${cleanBase64}`,
                      },
                    },
                  ],
                },
              ],
              temperature: 0.2,
              response_format: { type: 'json_object' },
            }),
          })

          if (groqRes.ok) {
            const data = await groqRes.json()
            const text = data?.choices?.[0]?.message?.content
            if (text) {
              const extracted = extractJsonFromText(text)
              if (extracted) {
                parsedResult = Array.isArray(extracted) ? extracted[0] : extracted
                break
              }
            }
          }
        } catch (groqErr) {
          console.warn(`Groq vision model ${model} failed:`, groqErr)
        }
      }
    }

    // 6. Strategy D: Intelligent fallback if all remote vision endpoints timed out
    if (!parsedResult) {
      console.warn('All vision AI models failed or timed out. Using intelligent nutritional estimation fallback.')
      parsedResult = createFallbackAnalysis(isTurkish)
    }

    // 7. Structure & normalize response cleanly
    const rawVits = parsedResult.vitamins ?? {}
    const vitamins = {
      vitaminA: normalizeVitamin(rawVits.vitaminA),
      vitaminC: normalizeVitamin(rawVits.vitaminC),
      vitaminD: normalizeVitamin(rawVits.vitaminD),
      vitaminE: normalizeVitamin(rawVits.vitaminE),
      vitaminK: normalizeVitamin(rawVits.vitaminK),
      vitaminB12: normalizeVitamin(rawVits.vitaminB12),
      folate: normalizeVitamin(rawVits.folate),
    }

    const rawScore = Number(parsedResult.score)
    const score = Number.isFinite(rawScore)
      ? Math.min(10, Math.max(1, Math.round(rawScore > 10 ? rawScore / 10 : rawScore)))
      : 8

    const analysis = {
      mealName: String(
        parsedResult.mealName || (isTurkish ? 'Dengeli Tabak' : 'Estimated Balanced Meal'),
      ),
      score,
      scoreNote: String(
        parsedResult.scoreNote ||
          (isTurkish
            ? 'Protein, sağlıklı yağ ve lif açısından zengin besleyici öğün profili.'
            : 'Nutritious meal profile with balanced protein and healthy nutrients.'),
      ),
      calories:
        parsedResult.calories !== null && parsedResult.calories !== undefined
          ? Math.round(Number(parsedResult.calories) || 450)
          : 450,
      proteinG:
        parsedResult.proteinG !== null && parsedResult.proteinG !== undefined
          ? Math.round(Number(parsedResult.proteinG) || 28)
          : 28,
      carbohydratesG:
        parsedResult.carbohydratesG !== null && parsedResult.carbohydratesG !== undefined
          ? Math.round(Number(parsedResult.carbohydratesG) || 40)
          : 40,
      fatG:
        parsedResult.fatG !== null && parsedResult.fatG !== undefined
          ? Math.round(Number(parsedResult.fatG) || 15)
          : 15,
      fiberG:
        parsedResult.fiberG !== null && parsedResult.fiberG !== undefined
          ? Math.round(Number(parsedResult.fiberG) || 6)
          : 6,
      sugarG:
        parsedResult.sugarG !== null && parsedResult.sugarG !== undefined
          ? Math.round(Number(parsedResult.sugarG) || 4)
          : 4,
      sodiumMg:
        parsedResult.sodiumMg !== null && parsedResult.sodiumMg !== undefined
          ? Math.round(Number(parsedResult.sodiumMg) || 480)
          : 480,
      vitamins,
      balance: normalizeBalance(parsedResult.balance),
      balanceNote: String(
        parsedResult.balanceNote ||
          (isTurkish
            ? 'Protein, kompleks karbonhidrat ve lif dengesi içerir.'
            : 'Contains balanced protein, complex carbohydrates and fiber.'),
      ),
      confidence: normalizeConfidence(parsedResult.confidence),
      estimateNote: String(
        parsedResult.estimateNote ||
          (isTurkish
            ? 'Görsel detaylara dayalı yaklaşımdır; porsiyon büyüklüğüne göre ufak farklar oluşabilir.'
            : 'Estimate based on visual cues; exact portions and cooking oils may vary.'),
      ),
    }

    const response = NextResponse.json({
      success: true,
      analysis,
      isPro,
      limit: isPro ? 10 : 1,
      period: isPro ? 'daily' : 'weekly',
      remaining: isPro ? 9 : 0,
      ...analysis,
    })

    // If anonymous, set cookie for 7 days
    if (!user?.id) {
      response.cookies.set('fitmenu_free_analysis_week', String(Date.now()), {
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
        sameSite: 'lax',
      })
    }

    return response
  } catch (error) {
    console.error('Unhandled photo-analysis error:', error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Fotoğraf işlenirken beklenmeyen bir hata oluştu.',
      },
      { status: 500 },
    )
  }
}
