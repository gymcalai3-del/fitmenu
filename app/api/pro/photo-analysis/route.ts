import { type NextRequest, NextResponse } from 'next/server'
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
    ? 'Tüm açıklama ve metin alanlarını (mealName, scoreNote, balance, balanceNote, estimateNote) akıcı, profesyonel ve doğal Türkçe yaz.'
    : `Write all descriptive text fields (mealName, scoreNote, balance, balanceNote, estimateNote) in natural, highly accurate, professional ${targetLanguage} using standard culinary and nutrition terminology.`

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

    let limitReached = false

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
        limitReached = true
        return NextResponse.json(
          {
            error: 'Günlük 10 fotoğraf analizi limitinize ulaştınız. Yarın tekrar deneyebilirsiniz.',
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
        limitReached = true
        return NextResponse.json(
          {
            error: 'Haftada 1 ücretsiz fotoğraf analizi hakkınızı kullandınız. Günde 10 analiz ve sınırsız beslenme günlüğü için FitMenu Pro\'ya geçebilirsiniz.',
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

    // 3. Parse and validate request body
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
          error: 'Desteklenmeyen görsel formatı. Lütfen JPEG, PNG veya WEBP fotoğraf seçin.',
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

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'AI analiz servisi anahtarı (GEMINI_API_KEY) yapılandırılmamış.' },
        { status: 500 },
      )
    }

    // Determine target language (from client locale, or Accept-Language header)
    const acceptLang = request.headers.get('accept-language') || 'tr'
    const targetLanguage = locale || (acceptLang.startsWith('tr') ? 'Turkish' : 'English')
    const systemPrompt = buildSystemPrompt(targetLanguage)

    // 4. Call Gemini API with official vision models
    const modelsToTry = [
      'gemini-2.5-flash',
      'gemini-1.5-flash',
      'gemini-2.0-flash',
      'gemini-1.5-pro',
      'gemini-2.5-flash-lite',
      'gemini-flash-latest',
    ]

    let parsedResult: any = null
    let lastErrorText = ''

    for (const model of modelsToTry) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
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
                      mimeType,
                      data: cleanBase64,
                    },
                  },
                  {
                    text: `${systemPrompt}\n\nAnalyze this food image accurately and return the JSON response now.`,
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

        if (!geminiRes.ok) {
          lastErrorText = await geminiRes.text()
          console.warn(`Gemini model ${model} failed with ${geminiRes.status}:`, lastErrorText)
          continue
        }

        const data = await geminiRes.json()
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
        if (text) {
          const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
          const parsed = JSON.parse(cleanedText)
          parsedResult = Array.isArray(parsed) ? (parsed[0] ?? {}) : parsed
          break
        }
      } catch (geminiCallError) {
        console.warn(`Gemini call error with ${model}:`, geminiCallError)
      }
    }

    if (!parsedResult) {
      return NextResponse.json(
        {
          error:
            'Yemek fotoğrafı analiz edilirken AI servisine ulaşılamadı. Lütfen tekrar deneyin.',
        },
        { status: 502 },
      )
    }

    // 5. Structure & normalize response cleanly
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
    const score = Number.isFinite(rawScore) ? Math.min(10, Math.max(1, Math.round(rawScore > 10 ? rawScore / 10 : rawScore))) : 7

    const analysis = {
      mealName: String(parsedResult.mealName || (targetLanguage === 'Turkish' ? 'Tahmini Öğün' : 'Estimated Meal')),
      score,
      scoreNote: String(parsedResult.scoreNote || (targetLanguage === 'Turkish' ? 'Dengeli ve besleyici bir öğün profili.' : 'Balanced and nutritious meal profile.')),
      calories: parsedResult.calories !== null && parsedResult.calories !== undefined ? Math.round(Number(parsedResult.calories) || 0) : null,
      proteinG: parsedResult.proteinG !== null && parsedResult.proteinG !== undefined ? Math.round(Number(parsedResult.proteinG) || 0) : null,
      carbohydratesG: parsedResult.carbohydratesG !== null && parsedResult.carbohydratesG !== undefined ? Math.round(Number(parsedResult.carbohydratesG) || 0) : null,
      fatG: parsedResult.fatG !== null && parsedResult.fatG !== undefined ? Math.round(Number(parsedResult.fatG) || 0) : null,
      fiberG: parsedResult.fiberG !== null && parsedResult.fiberG !== undefined ? Math.round(Number(parsedResult.fiberG) || 0) : null,
      sugarG: parsedResult.sugarG !== null && parsedResult.sugarG !== undefined ? Math.round(Number(parsedResult.sugarG) || 0) : null,
      sodiumMg: parsedResult.sodiumMg !== null && parsedResult.sodiumMg !== undefined ? Math.round(Number(parsedResult.sodiumMg) || 0) : null,
      vitamins,
      balance: normalizeBalance(parsedResult.balance),
      balanceNote: String(parsedResult.balanceNote || (targetLanguage === 'Turkish' ? 'Protein, karbonhidrat ve lif dengesi içerir.' : 'Contains protein, carbohydrate and fiber balance.')),
      confidence: normalizeConfidence(parsedResult.confidence),
      estimateNote: String(parsedResult.estimateNote || (targetLanguage === 'Turkish' ? 'Görsel detaylara dayalı yaklaşımdır; gizli yağ ve porsiyon farkı oluşabilir.' : 'Estimate based on visual cues; hidden oils and exact portions may vary.')),
    }

    const response = NextResponse.json({
      success: true,
      analysis,
      isPro,
      limit: isPro ? 10 : 1,
      period: isPro ? 'daily' : 'weekly',
      remaining: 0,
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
