import { NextRequest, NextResponse } from "next/server";

interface PhotoAnalysisRequest {
  mimeType: string;
  imageBase64: string;
}

interface PhotoAnalysisResponse {
  mealName: string;
  score: number;
  scoreNote: string;
  calories: number;
  proteinG: number;
  carbohydratesG: number;
  fatG: number;
  fiberG: number;
  sugarG: number;
  sodiumMg: number;
  vitamins: {
    vitaminA: number;
    vitaminC: number;
    vitaminD: number;
    vitaminE: number;
    vitaminK: number;
    vitaminB12: number;
    folate: number;
  };
  balance: string;
  balanceNote: string;
  confidence: number;
  estimateNote: string;
}

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

const RESPONSE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "mealName",
    "score",
    "scoreNote",
    "calories",
    "proteinG",
    "carbohydratesG",
    "fatG",
    "fiberG",
    "sugarG",
    "sodiumMg",
    "vitamins",
    "balance",
    "balanceNote",
    "confidence",
    "estimateNote",
  ],
  properties: {
    mealName: {
      type: "string",
      description: "Yemeğin kısa ve açıklayıcı adı (Türkçe).",
    },
    score: {
      type: "number",
      description: "0 ile 100 arasında genel besin değeri ve sağlık puanı.",
    },
    scoreNote: {
      type: "string",
      description: "Verilen puanın kısa gerekçesi (Türkçe).",
    },
    calories: {
      type: "number",
      description: "Tahmini toplam kalori (kcal).",
    },
    proteinG: {
      type: "number",
      description: "Tahmini protein miktarı (gram).",
    },
    carbohydratesG: {
      type: "number",
      description: "Tahmini karbonhidrat miktarı (gram).",
    },
    fatG: {
      type: "number",
      description: "Tahmini yağ miktarı (gram).",
    },
    fiberG: {
      type: "number",
      description: "Tahmini lif miktarı (gram).",
    },
    sugarG: {
      type: "number",
      description: "Tahmini şeker miktarı (gram).",
    },
    sodiumMg: {
      type: "number",
      description: "Tahmini sodyum miktarı (miligram).",
    },
    vitamins: {
      type: "object",
      additionalProperties: false,
      required: [
        "vitaminA",
        "vitaminC",
        "vitaminD",
        "vitaminE",
        "vitaminK",
        "vitaminB12",
        "folate",
      ],
      properties: {
        vitaminA: {
          type: "number",
          description: "Günlük A vitamini ihtiyacını karşılama yüzdesi (% DV).",
        },
        vitaminC: {
          type: "number",
          description: "Günlük C vitamini ihtiyacını karşılama yüzdesi (% DV).",
        },
        vitaminD: {
          type: "number",
          description: "Günlük D vitamini ihtiyacını karşılama yüzdesi (% DV).",
        },
        vitaminE: {
          type: "number",
          description: "Günlük E vitamini ihtiyacını karşılama yüzdesi (% DV).",
        },
        vitaminK: {
          type: "number",
          description: "Günlük K vitamini ihtiyacını karşılama yüzdesi (% DV).",
        },
        vitaminB12: {
          type: "number",
          description: "Günlük B12 vitamini ihtiyacını karşılama yüzdesi (% DV).",
        },
        folate: {
          type: "number",
          description: "Günlük folat (B9) ihtiyacını karşılama yüzdesi (% DV).",
        },
      },
    },
    balance: {
      type: "string",
      description:
        "Makro besin dengesi etiketi (ör. 'Dengeli', 'Protein Ağırlıklı', 'Karbonhidrat Ağırlıklı', 'Yağ Ağırlıklı', 'Dengesiz').",
    },
    balanceNote: {
      type: "string",
      description: "Makro besin dağılımı ve öğün dengesi hakkında kısa yorum (Türkçe).",
    },
    confidence: {
      type: "number",
      description: "Tahminin güven skoru (0 ile 100 arasında).",
    },
    estimateNote: {
      type: "string",
      description:
        "Porsiyon boyutu, gizli yağ/sos varsayımları veya görsel netliği hakkında tahmin notu (Türkçe).",
    },
  },
} as const;

const SYSTEM_PROMPT = `Sen uzman bir diyetisyen ve besin analizi asistanısın.
Kullanıcının gönderdiği yemek fotoğrafını inceleyerek porsiyon miktarını ve içerikleri tahmin et.
Yanıtını yalnızca istenen JSON şemasına birebir uyacak şekilde üret.
Tüm metin alanlarını (mealName, scoreNote, balance, balanceNote, estimateNote) Türkçe yaz.
Görseldeki yemek net değilse veya yemek içermiyorsa bunu estimateNote içinde belirt ve confidence değerini düşük tut.`;

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY ortam değişkeni tanımlı değil." },
        { status: 500 }
      );
    }

    let body: Partial<PhotoAnalysisRequest>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Geçersiz JSON gövdesi." },
        { status: 400 }
      );
    }

    const { mimeType, imageBase64 } = body;

    if (!mimeType || !ALLOWED_MIME_TYPES.has(mimeType)) {
      return NextResponse.json(
        {
          error:
            "Geçersiz veya desteklenmeyen mimeType. Desteklenenler: image/jpeg, image/png, image/webp, image/heic, image/heif.",
        },
        { status: 400 }
      );
    }

    if (!imageBase64 || typeof imageBase64 !== "string") {
      return NextResponse.json(
        { error: "imageBase64 alanı zorunludur." },
        { status: 400 }
      );
    }

    // Eğer istemci "data:image/jpeg;base64,..." formatında gönderirse ön eki temizle
    const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, "").trim();
    if (!cleanBase64) {
      return NextResponse.json(
        { error: "imageBase64 verisi boş." },
        { status: 400 }
      );
    }

    const model = process.env.GEMINI_MODEL ?? "gemini-4-hydrogen";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    const geminiResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: cleanBase64,
                },
              },
              {
                text: "Bu yemek fotoğrafını analiz et ve besin değerlerini belirtilen JSON formatında döndür.",
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: "application/json",
          responseJsonSchema: RESPONSE_JSON_SCHEMA,
        },
      }),
    });

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error("Gemini API hatası:", geminiResponse.status, errorText);
      return NextResponse.json(
        { error: "Görsel analizi sırasında Gemini API hatası oluştu." },
        { status: geminiResponse.status }
      );
    }

    const geminiData = await geminiResponse.json();
    const parts: Array<{ text?: string; thought?: boolean }> =
      geminiData?.candidates?.[0]?.content?.parts ?? [];

    // Düşünme (thought) parçalarını atlayıp asıl JSON metin çıktısını al
    const rawJsonText = parts.find(
      (part) => !part.thought && typeof part.text === "string"
    )?.text;

    if (!rawJsonText) {
      return NextResponse.json(
        { error: "Gemini API geçerli bir içerik döndürmedi." },
        { status: 502 }
      );
    }

    const parsed: PhotoAnalysisResponse = JSON.parse(rawJsonText);

    // Yanıtı tam olarak istenen alan yapısıyla normalize ederek döndür
    const result: PhotoAnalysisResponse = {
      mealName: parsed.mealName,
      score: parsed.score,
      scoreNote: parsed.scoreNote,
      calories: parsed.calories,
      proteinG: parsed.proteinG,
      carbohydratesG: parsed.carbohydratesG,
      fatG: parsed.fatG,
      fiberG: parsed.fiberG,
      sugarG: parsed.sugarG,
      sodiumMg: parsed.sodiumMg,
      vitamins: {
        vitaminA: parsed.vitamins.vitaminA,
        vitaminC: parsed.vitamins.vitaminC,
        vitaminD: parsed.vitamins.vitaminD,
        vitaminE: parsed.vitamins.vitaminE,
        vitaminK: parsed.vitamins.vitaminK,
        vitaminB12: parsed.vitamins.vitaminB12,
        folate: parsed.vitamins.folate,
      },
      balance: parsed.balance,
      balanceNote: parsed.balanceNote,
      confidence: parsed.confidence,
      estimateNote: parsed.estimateNote,
    };

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("photo-analysis route hatası:", error);
    return NextResponse.json(
      { error: "Fotoğraf analizi işlenirken beklenmeyen bir hata oluştu." },
      { status: 500 }
    );
  }
}
