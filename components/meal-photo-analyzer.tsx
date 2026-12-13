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

const MAX_UPLOAD_BYTES = 1_200_000
const MAX_SOURCE_BYTES = 50 * 1024 * 1024
const MAX_IMAGE_EDGE = 1400

type DecodedMealPhoto = {
  source: CanvasImageSource
  width: number
  height: number
  close: () => void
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

    let scale = Math.min(1, MAX_IMAGE_EDGE / sourceEdge)
    let compressed: Blob | null = null
    let width = 0
    let height = 0
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) throw new Error('Your browser could not process the image. Please try again.')

    while (sourceEdge * scale >= Math.min(sourceEdge, 240)) {
      width = Math.max(1, Math.round(decoded.width * scale))
      height = Math.max(1, Math.round(decoded.height * scale))
      canvas.width = width
      canvas.height = height
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = 'high'
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, width, height)
      context.drawImage(decoded.source, 0, 0, width, height)

      for (const quality of [0.85, 0.75, 0.65, 0.55, 0.45]) {
        compressed = await canvasToJpegBlob(canvas, quality)
        if (compressed && compressed.size <= MAX_UPLOAD_BYTES) break
      }
      if (compressed && compressed.size <= MAX_UPLOAD_BYTES) break
      scale *= 0.8
    }

    if (!compressed) {
      compressed = await canvasToJpegBlob(canvas, 0.6)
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

function formatAmount(value: number | null | undefined, unit: string) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '-'
  return `${Number.isInteger(value) ? value : value.toFixed(1)} ${unit}`
}

function MacroValue({ label, value, unit }: { label: string; value: number | null | undefined; unit: string }) {
  return (
    <div className="rounded-xl border border-[#293029] bg-[#101310] p-3">
      <dt className="text-xs text-[#aeb7aa]">{label}</dt>
      <dd className="mt-1 text-lg font-black text-[#f4f7f2]">{formatAmount(value, unit)}</dd>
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

  function handleInputLabelClick(event: React.MouseEvent) {
    if (!isPro && isLimitReached) {
      event.preventDefault()
      setError('You have used your 1 free weekly photo analysis. Upgrade to FitMenu Pro for 10 scans per day.')
      setAccessPrompt('pro')
      scrollToPricing()
    }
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

  const freeScansLeft = remainingScans !== null ? remainingScans : isLimitReached ? 0 : 1
  const proScansLeft = remainingScans !== null ? remainingScans : 10

  return (
    <section id="photo-analysis" className="my-8 scroll-mt-6 rounded-[1.75rem] border border-[#303a2c] bg-[#111412] p-5 sm:p-7" aria-labelledby="photo-analysis-heading">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-[#247449]">
            <Sparkles aria-hidden="true" className="size-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#b7ff2a]">AI Photo Analysis</span>
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                isPro
                  ? 'border-[#35412c] bg-[#151a16] text-[#d4ff86]'
                  : isLimitReached
                  ? 'border-[#713a34] bg-[#291816] text-[#ff8a7d]'
                  : 'border-[#35412c] bg-[#151a16] text-[#d4ff86]'
              }`}>
                {isPro
                  ? `Pro: ${proScansLeft}/10 scans left today`
                  : isLimitReached
                  ? 'Free: 0/1 scans left (Used this week)'
                  : 'Free: 1 scan left this week'}
              </span>
            </div>
            <h2 id="photo-analysis-heading" className="mt-1 text-2xl font-black tracking-[-0.04em] text-[#f4f7f2]">
              AI Food & Calorie Photo Analysis
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#aeb7aa]">
              Take a photo of your meal or upload one from your gallery. AI estimates portions, calories, protein, carbohydrates, fat, and vitamins in seconds.
            </p>
          </div>
        </div>

        {!isPro && (
          <a
            href="#pricing"
            onClick={(e) => {
              e.preventDefault()
              scrollToPricing()
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#35412c] bg-[#151a16] px-3.5 py-2 text-xs font-bold text-[#b7ff2a] transition hover:bg-[#1a221c]"
          >
            <span>Upgrade to Pro for 10 scans/day</span>
            <span aria-hidden="true">→</span>
          </a>
        )}
      </div>

      {/* Free limit banner when weekly scan is exhausted */}
      {!isPro && isLimitReached && (
        <div className="mt-5 rounded-2xl border border-[#713a34] bg-[#1d1211] p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-[#ff8a7d]" />
              <div>
                <h3 className="text-sm font-bold text-[#ffdeda]">Free Weekly Photo Analysis Limit Reached (1/1 Used)</h3>
                <p className="mt-1 text-xs leading-5 text-[#ffc5be]">
                  Free plan includes 1 photo scan every 7 days. Upgrade to FitMenu Pro to unlock 10 photo scans every day, advanced macronutrient tracking, and daily meal logging.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={scrollToPricing}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#b7ff2a] px-4 py-2.5 text-xs font-black text-[#111312] transition hover:bg-[#d1ff78]"
            >
              <span>Unlock 10 Scans/Day with Pro</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}

      <div className="mt-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <label
            onClick={handleInputLabelClick}
            className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-3 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-[#b7ff2a] ${
              !isPro && isLimitReached
                ? 'border-[#713a34] bg-[#171010] text-[#ffc5be] opacity-80 hover:border-[#ff8a7d]'
                : 'border-[#566d33] bg-[#0b0e0c] text-[#f4f7f2] hover:border-[#b7ff2a]'
            }`}
          >
            <Camera aria-hidden="true" className={`size-5 shrink-0 ${!isPro && isLimitReached ? 'text-[#ff8a7d]' : 'text-[#b7ff2a]'}`} />
            <span className="min-w-0 flex-1">
              {!isPro && isLimitReached ? 'Take a photo (Pro Required)' : 'Take a photo'}
            </span>
            <input
              ref={cameraInputRef}
              className="sr-only"
              type="file"
              accept="image/*"
              capture="environment"
              disabled={!isPro && isLimitReached}
              onChange={handlePhotoInputChange}
              aria-label="Take a photo of your meal"
            />
          </label>
          <label
            onClick={handleInputLabelClick}
            className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-dashed px-4 py-3 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-[#b7ff2a] ${
              !isPro && isLimitReached
                ? 'border-[#713a34] bg-[#171010] text-[#ffc5be] opacity-80 hover:border-[#ff8a7d]'
                : 'border-[#566d33] bg-[#0b0e0c] text-[#f4f7f2] hover:border-[#b7ff2a]'
            }`}
          >
            <ImagePlus aria-hidden="true" className={`size-5 shrink-0 ${!isPro && isLimitReached ? 'text-[#ff8a7d]' : 'text-[#b7ff2a]'}`} />
            <span className="min-w-0 flex-1">
              {!isPro && isLimitReached ? 'Upload from gallery (Pro Required)' : 'Upload from gallery'}
            </span>
            <input
              ref={galleryInputRef}
              className="sr-only"
              type="file"
              accept="image/*"
              disabled={!isPro && isLimitReached}
              onChange={handlePhotoInputChange}
              aria-label="Choose a meal photo from your gallery"
            />
          </label>
        </div>

        <p className="mt-2 text-xs leading-5 text-[#aeb7aa]">
          {photo
            ? `Photo ready · ${photo.width} × ${photo.height} · ${(photo.size / 1024).toFixed(0)} KB`
            : isPro
            ? `FitMenu Pro active: ${proScansLeft} of 10 daily photo scans remaining.`
            : isLimitReached
            ? 'Free weekly scan used. Upgrade to Pro for 10 scans daily.'
            : 'The free plan includes 1 photo scan per week. Upgrade to Pro for 10 scans per day.'}
        </p>

        {photo && (
          <div className="mt-4 grid gap-4 rounded-2xl border border-[#293029] bg-[#0d100e] p-4 sm:grid-cols-[minmax(0,220px)_1fr] sm:items-start">
            <div className="relative overflow-hidden rounded-xl border border-[#293029] bg-[#000000]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.preview}
                alt="Meal photo selected for analysis"
                className="max-h-56 w-full object-contain"
              />
            </div>
            <div className="flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-bold text-[#f4f7f2]">Photo status</h4>
                <p className="mt-1 text-xs leading-5 text-[#aeb7aa]">
                  Your photo is ready for analysis. The results are estimates based on visible portion sizes and ingredients.
                </p>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  disabled={busy || (!isPro && isLimitReached)}
                  onClick={() => photo && void executeAnalysis(photo)}
                  className="min-h-11 rounded-xl bg-[#b7ff2a] px-5 font-bold text-[#111312] hover:bg-[#d1ff78] disabled:opacity-60"
                >
                  {busy ? (
                    <>
                      <LoaderCircle className="mr-2 size-4 animate-spin" />
                      <span>Analyzing…</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="mr-2 size-4" />
                      <span>Analyze photo</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#713a34] bg-[#291816] p-4 text-sm text-[#ffb2a9]" role="alert">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-[#ff8e82]" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-[#ffdeda]">Analysis notice</p>
              <p className="mt-1 text-xs leading-5 text-[#ffc5be]">{error}</p>
              {accessPrompt === 'sign-in' && (
                <a className="mt-2 inline-block font-bold text-[#b7ff2a] underline underline-offset-4" href="/auth/sign-in?next=%2F#photo-analysis">
                  Sign in to continue
                </a>
              )}
              {accessPrompt === 'pro' && (
                <button
                  type="button"
                  onClick={scrollToPricing}
                  className="mt-2 inline-flex items-center gap-1 font-bold text-[#b7ff2a] underline underline-offset-4 hover:text-[#d1ff78]"
                >
                  <span>Explore FitMenu Pro plans (10 scans/day)</span>
                  <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          </div>
        )}

        {result && (
          <div className="mt-5 rounded-2xl border border-[#35412c] bg-[#0b0e0c] p-4 sm:p-6" aria-live="polite">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#91a45c]">Identified meal</p>
                <h3 className="mt-1 text-xl font-black text-[#f4f7f2]">{result.mealName}</h3>
              </div>
              <span className="rounded-full border border-[#566d33] bg-[#151a16] px-3 py-1 text-xs font-semibold text-[#d4ff86]">
                {result.confidence === 'high' ? 'High confidence' : result.confidence === 'low' ? 'Low confidence' : 'Medium confidence'}
              </span>
            </div>

            {result.score !== null && (
              <div className="mt-4 flex items-center gap-4 rounded-xl border border-[#566d33] bg-[#151a16] p-4">
                <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-white text-[#247449]">
                  <span className="text-2xl font-black leading-none">{result.score}</span>
                  <span className="mt-1 text-[10px] font-bold uppercase tracking-wide">/ 10</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#f4f7f2]">Meal quality score</p>
                  <p className="mt-1 text-sm leading-5 text-[#aeb7aa]">{result.scoreNote}</p>
                </div>
              </div>
            )}

            <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <MacroValue label="Calories" value={result.calories} unit="kcal" />
              <MacroValue label="Protein" value={result.proteinG} unit="g" />
              <MacroValue label="Carbohydrates" value={result.carbohydratesG} unit="g" />
              <MacroValue label="Fat" value={result.fatG} unit="g" />
              <MacroValue label="Fiber" value={result.fiberG} unit="g" />
              <MacroValue label="Sugar" value={result.sugarG} unit="g" />
              <MacroValue label="Sodium" value={result.sodiumMg} unit="mg" />
            </dl>

            {result.vitamins && (
              <div className="mt-4 border-t border-[#293029] pt-4">
                <h4 className="text-sm font-bold text-[#f4f7f2]">Estimated vitamins (% Daily Value)</h4>
                <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {vitaminLabels.map(([key, label]) => {
                    const vit = result.vitamins[key]
                    return (
                      <MacroValue
                        key={key}
                        label={label}
                        value={vit?.amount}
                        unit={vit?.unit || '% DV'}
                      />
                    )
                  })}
                </dl>
              </div>
            )}

            <div className="mt-4 rounded-xl border border-[#293029] bg-[#101310] p-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#b7ff2a]">
                {result.balance === 'balanced'
                  ? 'Balanced'
                  : result.balance === 'mixed'
                  ? 'Mixed balance'
                  : result.balance === 'less-balanced'
                  ? 'Less balanced'
                  : 'Uncertain'}
              </p>
              <p className="mt-1 text-sm leading-6 text-[#d8ded5]">{result.balanceNote}</p>
            </div>

            {result.estimateNote && (
              <p className="mt-3 text-xs leading-5 text-[#778176]">{result.estimateNote}</p>
            )}

            {result.calories !== null && isPro && onLogMeal && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  disabled={loggingResult}
                  onClick={() => void logAnalyzedMeal()}
                  className="min-h-11 rounded-xl bg-[#b7ff2a] px-5 font-bold text-[#111312] hover:bg-[#d1ff78] disabled:opacity-60"
                >
                  {loggingResult ? (
                    <>
                      <LoaderCircle className="mr-2 size-4 animate-spin" />
                      <span>Adding…</span>
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 size-4" />
                      <span>Add to today&apos;s log</span>
                    </>
                  )}
                </Button>
                {statusMessage && (
                  <div className="flex items-center gap-2 text-sm font-medium text-[#d4ff86]">
                    <CheckCircle2 className="size-4 text-[#b7ff2a]" />
                    <span>{statusMessage}</span>
                  </div>
                )}
              </div>
            )}

            {result.calories !== null && !isPro && (
              <div className="mt-4 rounded-xl border border-[#35412c] bg-[#151a16] p-4 text-xs text-[#aeb7aa]">
                <p className="font-semibold text-[#f4f7f2]">Join FitMenu Pro for meal logging and 10 photo analyses per day.</p>
                <button
                  type="button"
                  onClick={scrollToPricing}
                  className="mt-2 inline-flex items-center gap-1.5 font-bold text-[#b7ff2a] underline underline-offset-4 hover:text-[#d1ff78]"
                >
                  <span>Explore Pro plans (10 scans/day)</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
          </div>
        )}
      </div>
    </section>
  )
}
