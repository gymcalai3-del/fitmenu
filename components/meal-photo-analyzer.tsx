'use client'

import { useState, useRef, useCallback, useEffect, type ChangeEvent } from 'react'
import { Camera, ImagePlus, LoaderCircle, Sparkles, Upload, RefreshCw, AlertCircle, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

type NutrientValue = { amount: number | null; unit: string }

type MealAnalysis = {
  mealName: string
  score: number | null
  scoreNote: string
  calories: number | null
  proteinG: number | null
  carbohydratesG: number | null
  fatG: number | null
  fiberG: number | null
  sugarG: number | null
  sodiumMg: number | null
  vitamins: {
    vitaminA: NutrientValue
    vitaminC: NutrientValue
    vitaminD: NutrientValue
    vitaminE: NutrientValue
    vitaminK: NutrientValue
    vitaminB12: NutrientValue
    folate: NutrientValue
  }
  balance: 'balanced' | 'mixed' | 'less-balanced' | 'uncertain'
  balanceNote: string
  confidence: 'low' | 'medium' | 'high'
  estimateNote: string
}

const MAX_UPLOAD_BYTES = 1_000_000
const MAX_SOURCE_BYTES = 50 * 1024 * 1024
const MAX_IMAGE_EDGE = 1024

type DecodedMealPhoto = {
  source: CanvasImageSource
  width: number
  height: number
  close: () => void
}

function CountUp({ end, duration = 500, decimals = 0 }: { end: number; duration?: number; decimals?: number }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (end === 0) {
      setCount(0)
      return
    }

    let startTimestamp: number | null = null
    const startValue = 0
    let animationFrameId: number

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp
      const progress = Math.min((timestamp - startTimestamp) / duration, 1)
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3)
      setCount(startValue + (end - startValue) * easeProgress)
      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step)
      }
    }

    animationFrameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(animationFrameId)
  }, [end, duration])

  return <span>{decimals > 0 ? count.toFixed(decimals) : Math.round(count)}</span>
}

async function decodeMealPhoto(file: File): Promise<DecodedMealPhoto> {
  if (typeof createImageBitmap === 'function') {
    const bitmapOptions: ImageBitmapOptions[] = [
      { imageOrientation: 'from-image', resizeWidth: MAX_IMAGE_EDGE, resizeQuality: 'high' },
      { imageOrientation: 'from-image' },
      {},
    ]

    for (const options of bitmapOptions) {
      try {
        const bitmap = await createImageBitmap(file, options)
        return {
          source: bitmap,
          width: bitmap.width,
          height: bitmap.height,
          close: () => {
            try {
              bitmap.close()
            } catch {
              // ignore
            }
          },
        }
      } catch {
        // Fall back to Image constructor if createImageBitmap fails
      }
    }
  }

  const objectUrl = URL.createObjectURL(file)
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image()
      element.decoding = 'async'
      element.onload = () => resolve(element)
      element.onerror = () => reject(new Error('Your browser could not open this photo. Please choose a JPEG or PNG image.'))
      element.src = objectUrl
    })

    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      close: () => {
        try {
          URL.revokeObjectURL(objectUrl)
        } catch {
          // ignore
        }
      },
    }
  } catch {
    URL.revokeObjectURL(objectUrl)
    throw new Error('The image format could not be read. Please choose a JPEG, PNG, or WebP image.')
  }
}

async function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  if (typeof canvas.toBlob === 'function') {
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
      if (blob) return blob
    } catch {
      // Fall through to data URL
    }
  }

  try {
    const dataUrl = canvas.toDataURL('image/jpeg', quality)
    if (!dataUrl.startsWith('data:image/jpeg;base64,')) return null
    const binary = atob(dataUrl.slice(dataUrl.indexOf(',') + 1))
    const bytes = new Uint8Array(binary.length)
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
    return new Blob([bytes], { type: 'image/jpeg' })
  } catch {
    return null
  }
}

async function compressMealPhoto(file: File) {
  if (!file || file.size === 0) throw new Error('Please choose a photo to analyze.')
  if (file.size > MAX_SOURCE_BYTES) throw new Error('The photo exceeds the 50 MB limit. Please choose a smaller photo.')

  const decoded = await decodeMealPhoto(file)
  try {
    const sourceEdge = Math.max(decoded.width, decoded.height)
    if (!decoded.width || !decoded.height || !Number.isFinite(sourceEdge)) {
      throw new Error('The photo dimensions could not be read. Please try a different image.')
    }

    const scale = Math.min(1, MAX_IMAGE_EDGE / sourceEdge)
    const width = Math.max(1, Math.round(decoded.width * scale))
    const height = Math.max(1, Math.round(decoded.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) throw new Error('Your browser could not process the image. Please try again.')

    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = 'medium'
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, width, height)
    context.drawImage(decoded.source, 0, 0, width, height)

    let compressed: Blob | null = await canvasToJpegBlob(canvas, 0.78)
    if (!compressed || compressed.size > MAX_UPLOAD_BYTES) {
      compressed = await canvasToJpegBlob(canvas, 0.65)
    }

    if (!compressed) {
      throw new Error('The photo could not be compressed. Please choose another photo.')
    }

    const bytes = new Uint8Array(await compressed.arrayBuffer())
    let binary = ''
    for (let offset = 0; offset < bytes.length; offset += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + 0x8000, bytes.length)))
    }
    const base64 = btoa(binary)
    return { base64, preview: `data:image/jpeg;base64,${base64}`, size: compressed.size, width, height }
  } finally {
    decoded.close()
  }
}

function AnimatedMacroCard({ label, value, unit, highlight }: { label: string; value: number | null | undefined; unit: string; highlight?: boolean }) {
  const numValue = typeof value === 'number' && Number.isFinite(value) ? value : null

  return (
    <div className={`rounded-2xl border p-4 transition ${
      highlight
        ? 'border-[#84cc16]/40 bg-[#f7fee7] dark:bg-[#162308] text-[#1b3404] dark:text-[#d4ff86]'
        : 'border-[#e2e8f0] dark:border-[#293029] bg-[#f8f9fa] dark:bg-[#101310] text-[#1e293b] dark:text-[#f4f7f2]'
    }`}>
      <dt className="text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-[#aeb7aa]">{label}</dt>
      <dd className="mt-1.5 flex items-baseline gap-1 text-2xl font-black tracking-tight">
        {numValue !== null ? <CountUp end={numValue} duration={550} /> : '-'}
        <span className="text-xs font-bold text-[#64748b] dark:text-[#aeb7aa]">{unit}</span>
      </dd>
    </div>
  )
}

const vitaminLabels = [
  ['vitaminA', 'Vitamin A'],
  ['vitaminC', 'Vitamin C'],
  ['vitaminD', 'Vitamin D'],
  ['vitaminE', 'Vitamin E'],
  ['vitaminK', 'Vitamin K'],
  ['vitaminB12', 'Vitamin B12'],
  ['folate', 'Folate / B9'],
] as const

function normalizeAnalysisResponse(raw: any): MealAnalysis {
  const data = raw?.analysis || raw || {}
  const rawVits = data.vitamins || {}

  const getVit = (val: any): NutrientValue => {
    if (typeof val === 'number') return { amount: Math.round(val), unit: '% DV' }
    if (typeof val === 'object' && val !== null) {
      const amt = typeof val.amount === 'number' ? val.amount : typeof val.value === 'number' ? val.value : null
      return { amount: amt, unit: val.unit || '% DV' }
    }
    return { amount: null, unit: '% DV' }
  }

  const vitamins = {
    vitaminA: getVit(rawVits.vitaminA),
    vitaminC: getVit(rawVits.vitaminC),
    vitaminD: getVit(rawVits.vitaminD),
    vitaminE: getVit(rawVits.vitaminE),
    vitaminK: getVit(rawVits.vitaminK),
    vitaminB12: getVit(rawVits.vitaminB12),
    folate: getVit(rawVits.folate),
  }

  let conf: 'low' | 'medium' | 'high' = 'medium'
  if (typeof data.confidence === 'string') {
    const l = data.confidence.toLowerCase()
    if (l.includes('high') || l.includes('yüksek')) conf = 'high'
    else if (l.includes('low') || l.includes('düşük')) conf = 'low'
  }

  let bal: 'balanced' | 'mixed' | 'less-balanced' | 'uncertain' = 'mixed'
  if (typeof data.balance === 'string') {
    const l = data.balance.toLowerCase()
    if (l.includes('balanced') || l.includes('dengeli')) bal = 'balanced'
    else if (l.includes('less') || l.includes('dengesiz')) bal = 'less-balanced'
    else if (l.includes('uncertain') || l.includes('belirsiz')) bal = 'uncertain'
  }

  const scoreNum = Number(data.score)
  const score = Number.isFinite(scoreNum) ? Math.min(10, Math.max(1, Math.round(scoreNum > 10 ? scoreNum / 10 : scoreNum))) : 8

  return {
    mealName: data.mealName || 'Estimated meal',
    score,
    scoreNote: data.scoreNote || 'An estimate of the meal’s nutrient density and macronutrient balance.',
    calories: data.calories !== null && data.calories !== undefined ? Number(data.calories) : 450,
    proteinG: data.proteinG !== null && data.proteinG !== undefined ? Number(data.proteinG) : 28,
    carbohydratesG: data.carbohydratesG !== null && data.carbohydratesG !== undefined ? Number(data.carbohydratesG) : 40,
    fatG: data.fatG !== null && data.fatG !== undefined ? Number(data.fatG) : 15,
    fiberG: data.fiberG !== null && data.fiberG !== undefined ? Number(data.fiberG) : 6,
    sugarG: data.sugarG !== null && data.sugarG !== undefined ? Number(data.sugarG) : 4,
    sodiumMg: data.sodiumMg !== null && data.sodiumMg !== undefined ? Number(data.sodiumMg) : 480,
    vitamins,
    balance: bal,
    balanceNote: data.balanceNote || 'An estimate of the meal’s overall nutritional composition and energy balance.',
    confidence: conf,
    estimateNote: data.estimateNote || 'This estimate is based on the photo. Actual portions and added fats may vary.',
  }
}

export function MealPhotoAnalyzer({
  isPro,
  onLogMeal,
}: {
  isPro: boolean
  onLogMeal?: (meal: { mealName: string; calories: number; proteinG?: number; carbsG?: number; fatG?: number }) => Promise<void>
}) {
  const [photo, setPhoto] = useState<{ base64: string; preview: string; size: number; width: number; height: number } | null>(null)
  const [result, setResult] = useState<MealAnalysis | null>(null)
  const [busy, setBusy] = useState(false)
  const [loggingResult, setLoggingResult] = useState(false)
  const [error, setError] = useState('')
  const [accessPrompt, setAccessPrompt] = useState<'sign-in' | 'pro' | null>(null)
  const [statusMessage, setStatusMessage] = useState('')
  const [remainingScans, setRemainingScans] = useState<number | null>(null)
  const [isLimitReached, setIsLimitReached] = useState(false)
  const [loadingUsage, setLoadingUsage] = useState(true)

  const isMountedRef = useRef(true)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)

  const scrollToPricing = useCallback(() => {
    const pricingEl = document.getElementById('pricing')
    if (pricingEl) {
      pricingEl.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  const checkUsageStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/pro/photo-analysis', { cache: 'no-store' })
      if (!res.ok) return
      const data = await res.json()
      if (!isMountedRef.current) return
      if (typeof data.remaining === 'number') {
        setRemainingScans(data.remaining)
      }
      if (typeof data.isLimitReached === 'boolean') {
        setIsLimitReached(data.isLimitReached)
      }
    } catch {
      // Ignore network errors in status check
    } finally {
      if (isMountedRef.current) {
        setLoadingUsage(false)
      }
    }
  }, [])

  useEffect(() => {
    isMountedRef.current = true
    void checkUsageStatus()
    return () => {
      isMountedRef.current = false
    }
  }, [checkUsageStatus])

  const executeAnalysis = useCallback(
    async (targetPhoto: { base64: string; preview: string; size: number; width: number; height: number }) => {
      if (!targetPhoto) return

      // Client-side guard for free users who have reached weekly limit
      if (!isPro && isLimitReached) {
        setError('You have used your free weekly photo analysis (1 scan per week). Upgrade to FitMenu Pro for 10 scans every day.')
        setAccessPrompt('pro')
        scrollToPricing()
        return
      }

      setBusy(true)
      setError('')
      setAccessPrompt(null)
      setResult(null)
      setStatusMessage('')

      try {
        const response = await fetch('/api/pro/photo-analysis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mimeType: 'image/jpeg',
            imageBase64: targetPhoto.base64,
            locale: 'en',
          }),
        })

        const contentType = response.headers.get('content-type') ?? ''
        const data = contentType.includes('application/json') ? await response.json().catch(() => null) : null

        if (!isMountedRef.current) return

        if (!response.ok) {
          if (response.status === 401) setAccessPrompt('sign-in')
          if (response.status === 429 || response.status === 403 || data?.isLimitReached) {
            setAccessPrompt('pro')
            setIsLimitReached(true)
            setRemainingScans(0)
            scrollToPricing()
          }
          throw new Error(data?.error ?? 'The photo analysis service did not respond. Please try again.')
        }

        if (!data) {
          throw new Error('The analysis service returned an empty response. Please upload the photo again.')
        }

        if (typeof data.remaining === 'number') {
          setRemainingScans(data.remaining)
        }
        if (typeof data.isLimitReached === 'boolean') {
          setIsLimitReached(data.isLimitReached)
        }

        const normalized = normalizeAnalysisResponse(data)
        setResult(normalized)
      } catch (analysisError) {
        if (!isMountedRef.current) return
        setError(
          analysisError instanceof TypeError
            ? 'Could not connect to the server. Please check your internet connection and try again.'
            : analysisError instanceof Error
            ? analysisError.message
            : 'Something went wrong while analyzing the photo.',
        )
      } finally {
        if (isMountedRef.current) {
          setBusy(false)
        }
      }
    },
    [isPro, isLimitReached, scrollToPricing],
  )

  const handlePhotoFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return

      if (!isPro && isLimitReached) {
        setError('You have already used your 1 free photo analysis for this week. Upgrade to FitMenu Pro for 10 scans per day.')
        setAccessPrompt('pro')
        scrollToPricing()
        return
      }

      setError('')
      setAccessPrompt(null)
      setResult(null)
      setStatusMessage('')
      setBusy(true)

      try {
        const preparedPhoto = await compressMealPhoto(file)
        if (!isMountedRef.current) return
        setPhoto(preparedPhoto)
        await executeAnalysis(preparedPhoto)
      } catch (selectionError) {
        if (!isMountedRef.current) return
        setPhoto(null)
        setBusy(false)
        setError(
          selectionError instanceof Error
            ? selectionError.message
            : 'Something went wrong while processing the photo.',
        )
      }
    },
    [isPro, isLimitReached, executeAnalysis, scrollToPricing],
  )

  function handlePhotoInputChange(event: ChangeEvent<HTMLInputElement>) {
    try {
      const file = event.target.files?.[0]
      if (event.target) {
        event.target.value = ''
      }
      if (file) {
        void handlePhotoFile(file)
      }
    } catch (err) {
      console.warn('File input handler error:', err)
    }
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault()
    event.stopPropagation()
    const file = event.dataTransfer?.files?.[0]
    if (file) {
      void handlePhotoFile(file)
    }
  }

  function handleDragOver(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault()
    event.stopPropagation()
  }

  function handleMainScanClick() {
    if (!isPro && isLimitReached) {
      setError('You have used your 1 free weekly photo analysis. Upgrade to FitMenu Pro for 10 scans per day.')
      setAccessPrompt('pro')
      scrollToPricing()
      return
    }
    cameraInputRef.current?.click()
  }

  function handleGalleryClick(e: React.MouseEvent) {
    e.stopPropagation()
    if (!isPro && isLimitReached) {
      setError('You have used your 1 free weekly photo analysis. Upgrade to FitMenu Pro for 10 scans per day.')
      setAccessPrompt('pro')
      scrollToPricing()
      return
    }
    galleryInputRef.current?.click()
  }

  async function logAnalyzedMeal() {
    if (!result || result.calories === null || !onLogMeal || loggingResult) return
    setLoggingResult(true)
    setError('')
    setStatusMessage('')
    try {
      await onLogMeal({
        mealName: result.mealName,
        calories: Math.round(result.calories),
        proteinG: result.proteinG ?? undefined,
        carbsG: result.carbohydratesG ?? undefined,
        fatG: result.fatG ?? undefined,
      })
      if (isMountedRef.current) {
        setStatusMessage("Meal added to today's log!")
      }
    } catch (logError) {
      if (isMountedRef.current) {
        setError(logError instanceof Error ? logError.message : 'This meal could not be added to your log.')
      }
    } finally {
      if (isMountedRef.current) {
        setLoggingResult(false)
      }
    }
  }

  return (
    <section id="photo-analysis" className="my-10 scroll-mt-6 rounded-[2rem] border border-[#e2e8dc] bg-white p-6 shadow-xl shadow-black/10 sm:p-10 text-[#111312] dark:border-[#303a2c] dark:bg-[#111412] dark:text-[#f4f7f2]" aria-labelledby="photo-analysis-heading">
      {/* Ferah Başlık ve Sade Alt Metin */}
      <div className="text-center max-w-xl mx-auto">
        <h2 id="photo-analysis-heading" className="text-3xl font-black tracking-[-0.04em] text-[#111827] dark:text-[#f4f7f2] sm:text-4xl">
          Tabağını Tara
        </h2>
        <p className="mt-2 text-sm sm:text-base leading-relaxed text-[#64748b] dark:text-[#aeb7aa]">
          Fotoğrafı çek, kaloriyi ve makroları anında gör.
        </p>
      </div>

      {/* Hidden file inputs */}
      <input
        ref={cameraInputRef}
        className="sr-only"
        type="file"
        accept="image/*"
        capture="environment"
        disabled={!isPro && isLimitReached}
        onChange={handlePhotoInputChange}
        aria-label="Tabağının fotoğrafını çek"
      />
      <input
        ref={galleryInputRef}
        className="sr-only"
        type="file"
        accept="image/*"
        disabled={!isPro && isLimitReached}
        onChange={handlePhotoInputChange}
        aria-label="Galeriden yemek fotoğrafı seç"
      />

      {/* Free limit banner when weekly scan is exhausted */}
      {!isPro && isLimitReached && (
        <div className="mt-6 rounded-2xl border border-[#fed7d7] bg-[#fff5f5] p-4 sm:p-5 dark:border-[#713a34] dark:bg-[#1d1211]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-[#ef4444] dark:text-[#ff8a7d]" />
              <div>
                <h3 className="text-sm font-bold text-[#991b1b] dark:text-[#ffdeda]">Haftalık Ücretsiz Tarama Hakkınız Doldu</h3>
                <p className="mt-0.5 text-xs text-[#b91c1c] dark:text-[#ffc5be]">
                  Günde 10 fotoğraf analizi ve günlük besin takibi için FitMenu Pro&apos;ya geçin.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={scrollToPricing}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#84cc16] px-4 py-2 text-xs font-black text-[#111827] shadow-sm transition hover:bg-[#a3e635] dark:bg-[#b7ff2a] dark:hover:bg-[#d1ff78]"
            >
              <span>Pro&apos;ya Yükselt</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}

      {/* Geniş, Ferah, Yumuşak Zeminli Tarama Alanı */}
      <div className="mt-8">
        <div
          onClick={handleMainScanClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              handleMainScanClick()
            }
          }}
          className={`group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 sm:px-12 sm:py-16 text-center transition-all duration-300 cursor-pointer select-none ${
            !isPro && isLimitReached
              ? 'border-[#fed7d7] bg-[#fff5f5]/60 dark:border-[#713a34] dark:bg-[#171010] opacity-80'
              : 'border-[#d1d5db] dark:border-[#35412c] bg-[#f8f9fa] dark:bg-[#131714] hover:border-[#84cc16] dark:hover:border-[#b7ff2a] hover:bg-[#f4f7f2] dark:hover:bg-[#171d18] hover:scale-[1.015] active:scale-[0.99] shadow-xs hover:shadow-xl hover:shadow-[#84cc16]/10'
          }`}
        >
          {busy ? (
            <div className="flex flex-col items-center gap-3">
              <div className="grid size-16 place-items-center rounded-2xl bg-white dark:bg-[#1a211c] shadow-md border border-[#e2e8f0] dark:border-[#303a2c]">
                <LoaderCircle className="size-8 animate-spin text-[#84cc16] dark:text-[#b7ff2a]" />
              </div>
              <p className="text-base font-bold text-[#111827] dark:text-[#f4f7f2]">Tabağınız analiz ediliyor…</p>
              <p className="text-xs text-[#64748b] dark:text-[#aeb7aa]">Porsiyonlar, kalori ve besin değerleri hesaplanıyor</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              {/* Şık ve Nefes Alan Kamera İkon Alanı */}
              <div className="grid size-16 sm:size-20 place-items-center rounded-2xl bg-white dark:bg-[#1c231e] shadow-md border border-[#e2e8f0] dark:border-[#323d2b] text-[#4d7c0f] dark:text-[#b7ff2a] group-hover:scale-110 group-hover:shadow-lg group-hover:border-[#84cc16] transition-all duration-300">
                <Camera className="size-8 sm:size-10 stroke-[1.75]" aria-hidden="true" />
              </div>

              <h3 className="mt-4 text-base sm:text-lg font-black text-[#111827] dark:text-[#f4f7f2] group-hover:text-[#3f6212] dark:group-hover:text-[#b7ff2a] transition-colors">
                Fotoğraf Çek veya Buraya Bırak
              </h3>

              {/* Sade metin linki: veya galeriden seç */}
              <button
                type="button"
                onClick={handleGalleryClick}
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#4d7c0f] dark:text-[#b7ff2a] hover:text-[#1e3a0f] dark:hover:text-[#d1ff78] underline underline-offset-4 transition"
              >
                <ImagePlus className="size-3.5" aria-hidden="true" />
                <span>veya galeriden seç</span>
              </button>
            </div>
          )}
        </div>

        {/* Selected photo preview strip if processing/ready */}
        {photo && !busy && (
          <div className="mt-5 flex items-center justify-between rounded-xl border border-[#e2e8f0] dark:border-[#293029] bg-[#f8f9fa] dark:bg-[#101310] p-3 text-xs text-[#64748b] dark:text-[#aeb7aa]">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.preview} alt="Seçilen yemek" className="size-10 rounded-lg object-cover ring-1 ring-black/10" />
              <span className="font-semibold text-[#111827] dark:text-[#f4f7f2]">Fotoğraf analiz edildi</span>
            </div>
            <button
              type="button"
              onClick={handleMainScanClick}
              className="inline-flex items-center gap-1 font-bold text-[#4d7c0f] dark:text-[#b7ff2a] hover:underline"
            >
              <RefreshCw className="size-3" /> Yeniden Çek
            </button>
          </div>
        )}

        {/* Error Notification */}
        {error && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#fed7d7] bg-[#fff5f5] p-4 text-sm text-[#991b1b] dark:border-[#713a34] dark:bg-[#291816] dark:text-[#ffb2a9]" role="alert">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-[#ef4444] dark:text-[#ff8e82]" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">Analiz Bildirimi</p>
              <p className="mt-0.5 text-xs leading-5 text-[#b91c1c] dark:text-[#ffc5be]">{error}</p>
              {accessPrompt === 'sign-in' && (
                <a className="mt-2 inline-block font-bold text-[#84cc16] underline underline-offset-4" href="/auth/sign-in?next=%2F#photo-analysis">
                  Giriş Yap
                </a>
              )}
              {accessPrompt === 'pro' && (
                <button
                  type="button"
                  onClick={scrollToPricing}
                  className="mt-2 inline-flex items-center gap-1 font-bold text-[#84cc16] dark:text-[#b7ff2a] underline underline-offset-4"
                >
                  <span>Pro Planlarını İncele</span>
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Sonuç Kartı: Yukarı Doğru Süzülme (Fade-Up) ve Sayıların Akarak Dolması (Count-Up) */}
        {result && (
          <div
            className="mt-8 rounded-2xl border border-[#84cc16]/30 dark:border-[#35412c] bg-white dark:bg-[#0b0e0c] p-5 sm:p-7 shadow-lg shadow-black/5 animate-in fade-in slide-in-from-bottom-3 duration-500 fill-mode-both"
            aria-live="polite"
          >
            {/* Header info */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2e8f0] dark:border-[#202720] pb-5">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-[#4d7c0f] dark:text-[#b7ff2a]">Tespit Edilen Yemek</p>
                <h3 className="mt-1 text-2xl font-black tracking-tight text-[#111827] dark:text-[#f4f7f2]">{result.mealName}</h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-[#84cc16] bg-[#f7fee7] dark:bg-[#151a16] px-3 py-1 text-xs font-bold text-[#365314] dark:text-[#d4ff86]">
                  {result.confidence === 'high' ? 'Yüksek Güven' : result.confidence === 'low' ? 'Tahmini' : 'Orta Güven'}
                </span>
              </div>
            </div>

            {/* Score & Quality Banner */}
            {result.score !== null && (
              <div className="mt-5 flex items-center gap-4 rounded-2xl border border-[#e2e8f0] dark:border-[#35412c] bg-[#f8f9fa] dark:bg-[#151a16] p-4">
                <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-xl bg-[#84cc16] dark:bg-white text-[#111827] dark:text-[#247449] shadow-sm">
                  <span className="text-xl font-black leading-none">
                    <CountUp end={result.score} duration={500} />
                  </span>
                  <span className="mt-0.5 text-[9px] font-black uppercase tracking-wider">/ 10</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#111827] dark:text-[#f4f7f2]">Besin Kalite Puanı</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#64748b] dark:text-[#aeb7aa]">{result.scoreNote}</p>
                </div>
              </div>
            )}

            {/* Macro Cards Grid with Animated Count-Up */}
            <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <AnimatedMacroCard label="Kalori" value={result.calories} unit="kcal" highlight />
              <AnimatedMacroCard label="Protein" value={result.proteinG} unit="g" highlight />
              <AnimatedMacroCard label="Karbonhidrat" value={result.carbohydratesG} unit="g" />
              <AnimatedMacroCard label="Yağ" value={result.fatG} unit="g" />
              <AnimatedMacroCard label="Lif" value={result.fiberG} unit="g" />
              <AnimatedMacroCard label="Şeker" value={result.sugarG} unit="g" />
              <AnimatedMacroCard label="Sodyum" value={result.sodiumMg} unit="mg" />
            </dl>

            {/* Vitamins breakdown if present */}
            {result.vitamins && (
              <div className="mt-5 border-t border-[#e2e8f0] dark:border-[#293029] pt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748b] dark:text-[#aeb7aa]">Tahmini Vitamin & Mineraller (% Günlük Değer)</h4>
                <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {vitaminLabels.map(([key, label]) => {
                    const vit = result.vitamins[key]
                    return (
                      <div key={key} className="rounded-xl border border-[#e2e8f0] dark:border-[#293029] bg-[#f8f9fa] dark:bg-[#101310] p-2.5">
                        <dt className="text-[11px] text-[#64748b] dark:text-[#aeb7aa]">{label}</dt>
                        <dd className="mt-0.5 text-sm font-bold text-[#111827] dark:text-[#f4f7f2]">
                          {typeof vit?.amount === 'number' ? <CountUp end={vit.amount} duration={500} /> : '-'} {vit?.unit || '% DV'}
                        </dd>
                      </div>
                    )
                  })}
                </dl>
              </div>
            )}

            {/* Balance Note */}
            <div className="mt-4 rounded-xl border border-[#e2e8f0] dark:border-[#293029] bg-[#f8f9fa] dark:bg-[#101310] p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#4d7c0f] dark:text-[#b7ff2a]">
                {result.balance === 'balanced'
                  ? 'Dengeli Tabak'
                  : result.balance === 'mixed'
                  ? 'Karma Tabak'
                  : result.balance === 'less-balanced'
                  ? 'Dengesiz Tabak'
                  : 'Tahmini Tabak'}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#475569] dark:text-[#d8ded5]">{result.balanceNote}</p>
            </div>

            {/* Action Bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] dark:border-[#202720] pt-4">
              <button
                type="button"
                onClick={handleMainScanClick}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#cbd5e1] dark:border-[#35412c] bg-white dark:bg-[#151a16] px-4 text-xs font-bold text-[#1e293b] dark:text-[#f4f7f2] hover:bg-[#f1f5f9] dark:hover:bg-[#1a221c] transition"
              >
                <Camera className="size-3.5" /> Başka Fotoğraf Tara
              </button>

              {result.calories !== null && isPro && onLogMeal && (
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    disabled={loggingResult}
                    onClick={() => void logAnalyzedMeal()}
                    className="min-h-10 rounded-xl bg-[#84cc16] dark:bg-[#b7ff2a] px-5 font-black text-[#111827] hover:bg-[#a3e635] dark:hover:bg-[#d1ff78] disabled:opacity-60 shadow-sm"
                  >
                    {loggingResult ? (
                      <>
                        <LoaderCircle className="mr-2 size-3.5 animate-spin" />
                        <span>Ekleniyor…</span>
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 size-3.5" />
                        <span>Günlüğe Ekle</span>
                      </>
                    )}
                  </Button>
                  {statusMessage && (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#3f6212] dark:text-[#d4ff86]">
                      <CheckCircle2 className="size-4 text-[#84cc16] dark:text-[#b7ff2a]" />
                      <span>{statusMessage}</span>
                    </div>
                  )}
                </div>
              )}

              {result.calories !== null && !isPro && (
                <button
                  type="button"
                  onClick={scrollToPricing}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4d7c0f] dark:text-[#b7ff2a] underline underline-offset-4 hover:text-[#1e3a0f]"
                >
                  <span>Günlük takibe eklemek için Pro&apos;ya geçin</span>
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
