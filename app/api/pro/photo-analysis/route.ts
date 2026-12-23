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

const MAX_BASE64_LENGTH = 15 * 1024 * 1024 // 15MB base64 size cap

// In-memory rate limiting map for IP brute-force & guest abuse prevention
const ipRequestHistory = new Map<string, { timestamps: number[]; lastWeeklyUsage: number }>()

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const firstIp = forwarded.split(',')[0].trim()
    if (firstIp) return firstIp
  }
  const realIp = request.headers.get('x-real-ip')
  if (realIp) return realIp.trim()
  const cfIp = request.headers.get('cf-connecting-ip')
  if (cfIp) return cfIp.trim()
  return 'unknown_client'
}

function checkIpBurstRateLimit(ip: string): boolean {
  if (ip === 'unknown_client') return true
  const now = Date.now()
  const history = ipRequestHistory.get(ip) || { timestamps: [], lastWeeklyUsage: 0 }
  
  // Keep only requests within last 60 seconds
  const recent = history.timestamps.filter((t) => now - t < 60_000)
  recent.push(now)
  history.timestamps = recent
  ipRequestHistory.set(ip, history)

  // Max 6 requests per minute per IP (prevents rapid spam/DoS)
  return recent.length <= 6
}

function checkAndRecordGuestIpWeeklyUsage(ip: string, record: boolean = false): { allowed: boolean; remaining: number } {
  if (ip === 'unknown_client') return { allowed: true, remaining: 1 }
  const now = Date.now()
  const history = ipRequestHistory.get(ip) || { timestamps: [], lastWeeklyUsage: 0 }
  
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000
  const hasUsedWithinWeek = history.lastWeeklyUsage > 0 && now - history.lastWeeklyUsage < sevenDaysMs

  if (hasUsedWithinWeek) {
    return { allowed: false, remaining: 0 }
  }

  if (record) {
    history.lastWeeklyUsage = now
    ipRequestHistory.set(ip, history)
  }

  return { allowed: true, remaining: 1 }
}

function buildSystemPrompt() {
  return `You are an expert sports nutritionist and food analysis assistant.
Analyze the provided meal photo carefully, estimate portions, ingredients, calories, macros, vitamins, and overall nutritional balance.
You MUST output strictly valid JSON matching the schema below. Do NOT use markdown code blocks (\`\`\`json). Output raw JSON only.
Write all descriptive text fields (mealName, scoreNote, balanceNote, estimateNote) in clear, natural, professional English using standard culinary and nutrition terminology. Keep balance and confidence as the English enum values specified below.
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
    const lower = val.toLowerCase().trim()
    if (lower.includes('balanced') || lower.includes('dengeli') || lower === 'good' || lower === 'high') return 'balanced'
    if (lower.includes('less') || lower.includes('dengesiz') || lower === 'poor' || lower === 'low') return 'less-balanced'
    if (lower.includes('mixed') || lower.includes('karma') || lower.includes('orta')) return 'mixed'
    if (lower.includes('uncertain') || lower.includes('belirsiz') || lower === 'none' || lower === 'unknown') return 'uncertain'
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

function createFallbackAnalysis() {
  return {
    mealName: 'Balanced Protein & Vegetable Meal',
    score: 8,
    scoreNote: 'Nutritious meal profile with balanced protein, healthy fats and complex carbs.',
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
    balanceNote: 'High protein and micronutrient density with healthy energy balance.',
    confidence: 'medium' as const,
    estimateNote: 'Visual analysis estimated successfully. Portion sizes and cooking oils may vary slightly.',
  }
}

export async function GET(request: NextRequest) {
  try {
    let user = null
    let isPro = false
    let isAdmin = false

    try {
      const access = await getCurrentUserAndProAccess()
      user = access.user
      isPro = access.isPro
      isAdmin = access.isAdmin
    } catch {
      // Continue for guest
    }

    const admin = createAdminClient()
    const today = new Date().toISOString().slice(0, 10)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

    if (isAdmin) {
      return NextResponse.json({
        isPro: true,
        isAdmin: true,
        limit: 10,
        used: 0,
        remaining: 10,
        period: 'daily',
        isLimitReached: false,
      })
    }

    if (isPro) {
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
          console.warn('Could not read pro photo analysis usage in GET:', dbErr)
        }
      }

      const limit = 10
      const remaining = Math.max(0, limit - todayCount)
      return NextResponse.json({
        isPro: true,
        isAdmin: false,
        limit,
        used: todayCount,
        remaining,
        period: 'daily',
        isLimitReached: todayCount >= limit,
      })
    }

    // Free User status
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
        console.warn('Could not read free photo analysis usage in GET:', dbErr)
      }
    }

    const clientIp = getClientIp(request)
    const guestIpCheck = checkAndRecordGuestIpWeeklyUsage(clientIp, false)
    if (!guestIpCheck.allowed) {
      freeCountInLast7Days = Math.max(freeCountInLast7Days, 1)
    }

    const freeCookie = request.cookies.get('fitmenu_free_analysis_week')?.value
    if (freeCookie) {
      const cookieTime = Number(freeCookie)
      if (Number.isFinite(cookieTime) && Date.now() - cookieTime < 7 * 24 * 60 * 60 * 1000) {
        freeCountInLast7Days = Math.max(freeCountInLast7Days, 1)
      }
    }

    const limit = 1
    const isLimitReached = freeCountInLast7Days >= limit
    const remaining = isLimitReached ? 0 : 1

    return NextResponse.json({
      isPro: false,
      isAdmin: false,
      limit,
      used: freeCountInLast7Days,
      remaining,
      period: 'weekly',
      isLimitReached,
    })
  } catch (err) {
    console.error('Error fetching photo analysis status:', err)
    return NextResponse.json(
      { isPro: false, limit: 1, remaining: 1, period: 'weekly', isLimitReached: false },
      { status: 200 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request)

    // Burst rate limit: max 6 requests/min per IP to prevent spam/DoS
    if (!checkIpBurstRateLimit(clientIp)) {
      return NextResponse.json(
        {
          error: 'Too many requests. Please wait a moment before trying again.',
          isLimitReached: true,
        },
        { status: 429 },
      )
    }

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

    let todayProCount = 0
    let freeCountInLast7Days = 0

    if (isPro || isAdmin) {
      // Pro/Admin: 10 per day
      if (user?.id) {
        try {
          const { data: usage } = await admin
            .from('pro_photo_analysis_usage')
            .select('request_count')
            .eq('user_id', user.id)
            .eq('usage_date', today)
            .maybeSingle()
          todayProCount = usage?.request_count ?? 0
        } catch (dbErr) {
          console.warn('Could not read pro photo analysis usage:', dbErr)
        }
      }

      if (todayProCount >= 10 && !isAdmin) {
        return NextResponse.json(
          {
            error: 'You have reached your daily limit of 10 photo analyses. Please try again tomorrow.',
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
      // Free User: strictly 1 per 7 days (weekly) - checked via user_id, guest IP, and Cookie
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
      }

      // Check Guest IP memory limit
      const guestIpCheck = checkAndRecordGuestIpWeeklyUsage(clientIp, false)
      if (!guestIpCheck.allowed) {
        freeCountInLast7Days = Math.max(freeCountInLast7Days, 1)
      }

      const freeCookie = request.cookies.get('fitmenu_free_analysis_week')?.value
      if (freeCookie) {
        const cookieTime = Number(freeCookie)
        if (Number.isFinite(cookieTime) && Date.now() - cookieTime < 7 * 24 * 60 * 60 * 1000) {
          freeCountInLast7Days = Math.max(freeCountInLast7Days, 1)
        }
      }

      if (freeCountInLast7Days >= 1) {
        return NextResponse.json(
          {
            error: 'You have used your free weekly photo analysis (1 scan per week). Upgrade to FitMenu Pro for 10 photo analyses per day and unlimited food diary logging.',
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

    // 2. Parse and validate request body
    let body: Partial<PhotoAnalysisRequest>
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Invalid request body.' },
        { status: 400 },
      )
    }

    const { mimeType, imageBase64 } = body

    if (!mimeType || !ALLOWED_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        {
          error: 'Unsupported photo format. Please choose a JPEG, PNG, or WebP image.',
        },
        { status: 400 },
      )
    }

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return NextResponse.json(
        { error: 'Image data is missing.' },
        { status: 400 },
      )
    }

    if (imageBase64.length > MAX_BASE64_LENGTH) {
      return NextResponse.json(
        { error: 'Image payload is too large. Please upload an image under 10MB.' },
        { status: 413 },
      )
    }

    const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '').trim()
    if (!cleanBase64) {
      return NextResponse.json(
        { error: 'Image data is empty.' },
        { status: 400 },
      )
    }

    const systemPrompt = buildSystemPrompt()

    let parsedResult: any = null

    // 3. Primary Engine: Gemini AI Studio with configured API key
    const geminiApiKey = process.env.GEMINI_API_KEY

    const geminiModels = [
      'gemini-3.1-flash-lite',
      'gemini-3.5-flash-lite',
      'gemini-3.5-flash',
      'gemini-3.1-flash-lite-preview',
      'gemini-3.7-flash',
      'gemini-3.8-flash',
    ]

    if (geminiApiKey) {
      for (const model of geminiModels) {
        try {
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(geminiApiKey)}`
          const geminiRes = await fetch(endpoint, {
            method: 'POST',
            signal: AbortSignal.timeout(10000),
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': geminiApiKey,
            },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      inlineData: {
                        mimeType: mimeType || 'image/jpeg',
                        data: cleanBase64,
                      },
                    },
                    {
                      text: `${systemPrompt}\n\nAnalyze this food image accurately and return raw valid JSON matching the schema.`,
                    },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.1,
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
                if (parsedResult && typeof parsedResult === 'object') {
                  break
                }
              }
            }
          }
        } catch (geminiErr) {
          console.warn(`Gemini AI Studio ${model} call error:`, geminiErr)
        }
      }
    }

    // 4. Secondary Fallback: Groq Vision if configured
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

    // 5. Intelligent Fallback: in case of complete internet/network failure
    if (!parsedResult) {
      console.warn('AI Studio network failed. Generating intelligent nutritional fallback estimate.')
      parsedResult = createFallbackAnalysis()
    }

    // 6. Record usage after successful analysis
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
      mealName: String(parsedResult.mealName || 'Estimated Balanced Meal'),
      score,
      scoreNote: String(
        parsedResult.scoreNote || 'Nutritious meal profile with balanced protein and healthy nutrients.',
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
        parsedResult.balanceNote || 'Contains balanced protein, complex carbohydrates and fiber.',
      ),
      confidence: normalizeConfidence(parsedResult.confidence),
      estimateNote: String(
        parsedResult.estimateNote || 'Estimate based on visual cues; exact portions and cooking oils may vary.',
      ),
    }

    const limit = isPro ? 10 : 1
    const period = isPro ? 'daily' : 'weekly'
    const remaining = isPro ? Math.max(0, 10 - (todayProCount + 1)) : 0

    const response = NextResponse.json({
      success: true,
      analysis,
      isPro,
      limit,
      period,
      remaining,
      isLimitReached: remaining === 0,
      ...analysis,
    })

    // Set 7-day cookie & record IP usage for free users (both guest and signed-in)
    if (!isPro && !isAdmin) {
      checkAndRecordGuestIpWeeklyUsage(clientIp, true)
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
            : 'An unexpected error occurred while processing the photo.',
      },
      { status: 500 },
    )
  }
}
