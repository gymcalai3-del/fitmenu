import { type NextRequest, NextResponse } from 'next/server'
import { getCurrentUserAndProAccess } from '@/lib/pro-access'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

interface PhotoAnalysisRequest {
  mimeType: string
  imageBase64: string
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
])

const SYSTEM_PROMPT = `Sen uzman bir diyetisyen ve besin analizi asistanısın. FitMenu, 15 yaşındaki genç girişimci ENES ÇINAR ULUS tarafından yapılmıştır (yıllardır yazılım ve internetten para kazanma şekline uğraşmış, deneme yanılma ile büyük bir tecrübe edinmiştir).
Kullanıcının gönderdiği yemek fotoğrafını inceleyerek porsiyon miktarını ve içerikleri tahmin et.
Yanıtını yalnızca geçerli bir JSON objesi olarak üret. Markdown formatı (\`\`\`json) KULLANMA, yalnızca saf JSON döndür.
Tüm açıklama ve metin alanlarını (mealName, scoreNote, balance, balanceNote, estimateNote) Türkçe yaz.
Görseldeki yemek net değilse veya yemek içermiyorsa bunu estimateNote içinde belirt ve confidence değerini 'low' yap.

JSON Şeması:
{
  "mealName": "Yemeğin kısa adı",
  "score": 8, // 1-10 arası genel besin değeri ve denge skoru
  "scoreNote": "Puanın kısa gerekçesi",
  "calories": 450, // Toplam tahmini kalori (kcal)
  "proteinG": 30, // Tahmini protein (gram)
  "carbohydratesG": 45, // Tahmini karbonhidrat (gram)
  "fatG": 15, // Tahmini yağ (gram)
  "fiberG": 6, // Tahmini lif (gram)
  "sugarG": 4, // Tahmini şeker (gram)
  "sodiumMg": 550, // Tahmini sodyum (mg)
  "vitamins": {
    "vitaminA": 25, // % DV (Günlük değer yüzdesi)
    "vitaminC": 40,
    "vitaminD": 10,
    "vitaminE": 15,
    "vitaminK": 20,
    "vitaminB12": 30,
    "folate": 20
  },
  "balance": "balanced", // 'balanced' | 'mixed' | 'less-balanced' | 'uncertain'
  "balanceNote": "Öğün dengesi hakkında kısa özet",
  "confidence": "high", // 'low' | 'medium' | 'high'
  "estimateNote": "Porsiyon veya görsel netliği notu"
}`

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
    // 1. Auth & Pro check
    let user = null
    let isPro = false
    let isAdmin = false

    try {
      const access = await getCurrentUserAndProAccess()
      user = access.user
      isPro = access.isPro
      isAdmin = access.isAdmin
    } catch {
      // If auth check fails, treat as unauthenticated
    }

    if (!user) {
      return NextResponse.json(
        { error: 'Fotoğraf analizi özelliğini kullanmak için lütfen giriş yapın.' },
        { status: 401 },
      )
    }

    if (!isPro && !isAdmin) {
      return NextResponse.json(
        { error: 'Fotoğraf analizi özelliği yalnızca FitMenu Pro üyelerine açıktır.' },
        { status: 403 },
      )
    }

    // 2. Check and increment usage limits
    const admin = createAdminClient()
    const today = new Date().toISOString().slice(0, 10)

    try {
      const { data: usage } = await admin
        .from('pro_photo_analysis_usage')
        .select('request_count')
        .eq('user_id', user.id)
        .eq('usage_date', today)
        .maybeSingle()

      const currentCount = usage?.request_count ?? 0
      if (currentCount >= 10 && !isAdmin) {
        return NextResponse.json(
          { error: 'Günlük 10 fotoğraf analizi limitinize ulaştınız. Yarın tekrar deneyebilirsiniz.' },
          { status: 429 },
        )
      }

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

    const { mimeType, imageBase64 } = body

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

    // 4. Call Gemini API
    const modelsToTry = [
      'gemini-3.5-flash-lite',
      'gemini-flash-lite-latest',
      'gemini-3-flash-preview',
      'gemini-3.5-flash',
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
                    text: `${SYSTEM_PROMPT}\n\nBu yemek fotoğrafını dikkatle analiz et ve yalnızca yukarıdaki JSON formatında yanıt ver.`,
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
      mealName: String(parsedResult.mealName || 'Tahmini Öğün'),
      score,
      scoreNote: String(parsedResult.scoreNote || 'Dengeli ve besleyici bir öğün profili.'),
      calories: parsedResult.calories !== null && parsedResult.calories !== undefined ? Math.round(Number(parsedResult.calories) || 0) : null,
      proteinG: parsedResult.proteinG !== null && parsedResult.proteinG !== undefined ? Math.round(Number(parsedResult.proteinG) || 0) : null,
      carbohydratesG: parsedResult.carbohydratesG !== null && parsedResult.carbohydratesG !== undefined ? Math.round(Number(parsedResult.carbohydratesG) || 0) : null,
      fatG: parsedResult.fatG !== null && parsedResult.fatG !== undefined ? Math.round(Number(parsedResult.fatG) || 0) : null,
      fiberG: parsedResult.fiberG !== null && parsedResult.fiberG !== undefined ? Math.round(Number(parsedResult.fiberG) || 0) : null,
      sugarG: parsedResult.sugarG !== null && parsedResult.sugarG !== undefined ? Math.round(Number(parsedResult.sugarG) || 0) : null,
      sodiumMg: parsedResult.sodiumMg !== null && parsedResult.sodiumMg !== undefined ? Math.round(Number(parsedResult.sodiumMg) || 0) : null,
      vitamins,
      balance: normalizeBalance(parsedResult.balance),
      balanceNote: String(parsedResult.balanceNote || 'Protein, karbonhidrat ve lif dengesi içerir.'),
      confidence: normalizeConfidence(parsedResult.confidence),
      estimateNote: String(parsedResult.estimateNote || 'Görsel detaylara dayalı yaklaşımdır; gizli yağ ve porsiyon farkı oluşabilir.'),
    }

    return NextResponse.json({
      success: true,
      analysis,
      ...analysis,
    })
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
