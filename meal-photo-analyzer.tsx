'use client'

import { useState, type ChangeEvent } from 'react'
import { Camera, ImagePlus, LoaderCircle, Sparkles, Upload } from 'lucide-react'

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

const MAX_UPLOAD_BYTES = 750_000
const MAX_SOURCE_BYTES = 50 * 1024 * 1024
const MAX_IMAGE_EDGE = 1600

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
          close: () => bitmap.close(),
        }
      } catch {
        // Some mobile browsers do not support all ImageBitmap options or formats.
      }
    }
  }

  const objectUrl = URL.createObjectURL(file)
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image()
      element.decoding = 'async'
      element.onload = () => resolve(element)
      element.onerror = () => reject(new Error('This browser could not decode the photo.'))
      element.src = objectUrl
    })

    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      close: () => URL.revokeObjectURL(objectUrl),
    }
  } catch {
    URL.revokeObjectURL(objectUrl)
    throw new Error('This photo format cannot be opened here. Try taking a new photo or choosing a JPEG or PNG from your gallery.')
  }
}

async function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number) {
  if (typeof canvas.toBlob === 'function') {
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
      if (blob) return blob
    } catch {
      // Fall through to the data URL path for browsers with incomplete canvas support.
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
  if (!file || file.size === 0) throw new Error('Choose a photo to continue.')
  if (file.size > MAX_SOURCE_BYTES) throw new Error('This photo is over 50 MB. Choose a smaller photo or take a new one.')

  const decoded = await decodeMealPhoto(file)
  try {
    const sourceEdge = Math.max(decoded.width, decoded.height)
    if (!decoded.width || !decoded.height || !Number.isFinite(sourceEdge)) {
      throw new Error('The photo dimensions could not be read. Choose another photo.')
    }

    let scale = Math.min(1, MAX_IMAGE_EDGE / sourceEdge)
    let compressed: Blob | null = null
    let width = 0
    let height = 0
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) throw new Error('Your browser could not prepare this photo. Try choosing it from your gallery.')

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

      for (const quality of [0.84, 0.74, 0.64, 0.54, 0.44, 0.34]) {
        compressed = await canvasToJpegBlob(canvas, quality)
        if (compressed && compressed.size <= MAX_UPLOAD_BYTES) break
      }
      if (compressed && compressed.size <= MAX_UPLOAD_BYTES) break
      scale *= 0.8
    }

    if (!compressed || compressed.size > MAX_UPLOAD_BYTES) {
      throw new Error('This photo could not be reduced enough. Choose another image or take a new photo.')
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

function amount(value: number | null, unit: string) {
  return value === null ? 'Not available' : `${Number.isInteger(value) ? value : value.toFixed(1)} ${unit}`
}

function MacroValue({ label, value, unit }: { label: string; value: number | null; unit: string }) {
  return <div className="rounded-xl border border-[#293029] bg-[#101310] p-3"><dt className="text-xs text-[#aeb7aa]">{label}</dt><dd className="mt-1 text-lg font-black">{amount(value, unit)}</dd></div>
}

const vitaminLabels = [
  ['vitaminA', 'Vitamin A'],
  ['vitaminC', 'Vitamin C'],
  ['vitaminD', 'Vitamin D'],
  ['vitaminE', 'Vitamin E'],
  ['vitaminK', 'Vitamin K'],
  ['vitaminB12', 'Vitamin B12'],
  ['folate', 'Folate'],
] as const

export function MealPhotoAnalyzer({ isPro, onLogMeal }: { isPro: boolean; onLogMeal?: (meal: { mealName: string; calories: number; proteinG?: number; carbsG?: number; fatG?: number }) => Promise<void> }) {
  const [photo, setPhoto] = useState<{ base64: string; preview: string; size: number; width: number; height: number } | null>(null)
  const [result, setResult] = useState<MealAnalysis | null>(null)
  const [busy, setBusy] = useState(false)
  const [loggingResult, setLoggingResult] = useState(false)
  const [error, setError] = useState('')
  const [accessPrompt, setAccessPrompt] = useState<'sign-in' | 'pro' | null>(null)
  const [statusMessage, setStatusMessage] = useState('')

  async function selectPhoto(file: File | undefined) {
    if (!file) return
    setError('')
    setAccessPrompt(null)
    setResult(null)
    try {
      const preparedPhoto = await compressMealPhoto(file)
      setPhoto(preparedPhoto)
      void analyzePhoto(preparedPhoto)
    } catch (selectionError) {
      setPhoto(null)
      setError(selectionError instanceof Error ? selectionError.message : 'Could not prepare this photo.')
    }
  }

  function handlePhotoInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    void selectPhoto(file)
  }

  async function analyzePhoto(selectedPhoto = photo) {
    if (!selectedPhoto || busy) return
    setBusy(true)
    setError('')
    setAccessPrompt(null)
    setResult(null)
    try {
      const response = await fetch('/api/pro/photo-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mimeType: 'image/jpeg', imageBase64: selectedPhoto.base64 }),
      })
      const contentType = response.headers.get('content-type') ?? ''
      const data = contentType.includes('application/json') ? await response.json().catch(() => null) : null
      if (!response.ok) {
        if (response.status === 401) setAccessPrompt('sign-in')
        if (response.status === 403) setAccessPrompt('pro')
        throw new Error(data?.error ?? 'The analysis service returned an unreadable response. Please try again or reload the page.')
      }
      if (!data?.analysis || typeof data.analysis !== 'object') {
        throw new Error('The analysis service could not read this photo. Please try again with a clear meal photo.')
      }
      setResult(data.analysis as MealAnalysis)
    } catch (analysisError) {
      setError(analysisError instanceof TypeError ? 'Could not reach the analysis service. Check your connection and try again.' : analysisError instanceof Error ? analysisError.message : 'We could not analyze this photo. Please try again.')
    } finally {
      setBusy(false)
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
      setStatusMessage('Meal added to today’s diary.')
    } catch (logError) {
      setError(logError instanceof Error ? logError.message : 'This meal could not be added to your diary.')
    } finally {
      setLoggingResult(false)
    }
  }

  return (
    <section id="photo-analysis" className="my-8 scroll-mt-6 rounded-[1.75rem] border border-[#303a2c] bg-[#111412] p-5 sm:p-7" aria-labelledby="photo-analysis-heading">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-[#247449]"><Sparkles aria-hidden="true" className="size-5" /></span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b7ff2a]">FitMenu Pro</p>
          <h2 id="photo-analysis-heading" className="mt-1 text-2xl font-black tracking-[-0.04em]">Analyze any meal photo</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#aeb7aa]">See a careful estimate of your meal&apos;s nutrition, based only on what is visible. Selecting a photo starts analysis and sends the compressed image to Google Gemini. Photos are resized to a maximum 1600 px edge and are not retained by FitMenu.</p>
        </div>
      </div>

      {!isPro ? (
        <div className="mt-5 rounded-2xl border border-[#35412c] bg-[#0b0e0c] p-4 text-sm text-[#c5cec0]">
          <p className="font-semibold text-[#f4f7f2]">Make more informed choices with FitMenu Pro.</p>
          <p className="mt-1 leading-6 text-[#aeb7aa]">Photo-based nutrition estimates are available to active Pro members.</p>
          <a href="#pricing" className="mt-3 inline-flex min-h-10 items-center gap-2 font-bold text-[#b7ff2a] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">Explore FitMenu Pro <span aria-hidden="true">→</span></a>
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#566d33] bg-[#0b0e0c] px-4 py-3 text-sm font-semibold transition hover:border-[#b7ff2a] focus-within:ring-2 focus-within:ring-[#b7ff2a]">
              <Camera aria-hidden="true" className="size-5 shrink-0 text-[#b7ff2a]" />
              <span className="min-w-0 flex-1">Take a photo</span>
              <input className="sr-only" type="file" accept="image/*" capture="environment" onChange={handlePhotoInputChange} aria-label="Take a meal photo with the camera" />
            </label>
            <label className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#566d33] bg-[#0b0e0c] px-4 py-3 text-sm font-semibold transition hover:border-[#b7ff2a] focus-within:ring-2 focus-within:ring-[#b7ff2a]">
              <ImagePlus aria-hidden="true" className="size-5 shrink-0 text-[#b7ff2a]" />
              <span className="min-w-0 flex-1">Choose from photos</span>
              <input className="sr-only" type="file" accept="image/*" onChange={handlePhotoInputChange} aria-label="Choose a meal photo from your phone or computer" />
            </label>
          </div>
          <p className="mt-2 text-xs leading-5 text-[#aeb7aa]" role={photo ? 'status' : undefined}>
            {photo ? `Photo ready · ${photo.width} × ${photo.height} · ${(photo.size / 1024).toFixed(0)} KB` : 'Large phone photos are resized automatically. If the camera does not open, choose a photo from your gallery.'}
          </p>
          {photo && <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,240px)_1fr] sm:items-start">
            <img src={photo.preview} alt="Meal photo selected for nutrition analysis" className="max-h-60 w-full rounded-2xl border border-[#293029] object-contain sm:max-w-60" />
            <div>
              {(busy || error) && <Button type="button" disabled={busy} onClick={() => void analyzePhoto()} className="min-h-11 rounded-xl bg-[#b7ff2a] px-5 font-bold text-[#111312] hover:bg-[#d1ff78] disabled:opacity-60">
                {busy ? <LoaderCircle className="animate-spin" data-icon="inline-start" /> : <Upload data-icon="inline-start" />}
                {busy ? 'Analyzing photo…' : 'Try again'}
              </Button>}
              <p className="mt-3 text-xs leading-5 text-[#aeb7aa]">Up to 10 analyses per day. Estimates are based on visible details only; hidden ingredients and exact portions cannot be verified. Values that cannot be estimated reliably are left unavailable.</p>
            </div>
          </div>}
          {error && <div className="mt-4 rounded-xl border border-[#713a34] bg-[#291816] px-4 py-3 text-sm text-[#ffb2a9]" role="alert">
            <p>{error}</p>
            {accessPrompt === 'sign-in' && <a className="mt-2 inline-block font-bold underline underline-offset-4" href="/auth/sign-in?next=%2F#photo-analysis">Sign in to continue</a>}
            {accessPrompt === 'pro' && <a className="mt-2 inline-block font-bold underline underline-offset-4" href="#pricing">View FitMenu Pro</a>}
          </div>}
          {result && <div className="mt-5 rounded-2xl border border-[#35412c] bg-[#0b0e0c] p-4 sm:p-5" aria-live="polite">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-[#91a45c]">Estimated meal</p><h3 className="mt-1 text-xl font-black">{result.mealName}</h3></div>
              <span className="rounded-full border border-[#566d33] px-3 py-1 text-xs font-semibold text-[#d4ff86]">{result.confidence} confidence</span>
            </div>
            {result.score !== null && <div className="mt-4 flex items-center gap-4 rounded-xl border border-[#566d33] bg-[#151a16] p-4" aria-label={`Estimated meal balance score: ${result.score} out of 10`}>
              <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-white text-[#247449]"><span className="text-2xl font-black leading-none">{result.score}</span><span className="mt-1 text-[10px] font-bold uppercase tracking-wide">/ 10</span></div>
              <div><p className="text-sm font-bold">Estimated meal score</p><p className="mt-1 text-sm leading-5 text-[#aeb7aa]">{result.scoreNote}</p></div>
            </div>}
            <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <MacroValue label="Calories" value={result.calories} unit="kcal" />
              <MacroValue label="Protein" value={result.proteinG} unit="g" />
              <MacroValue label="Carbohydrates" value={result.carbohydratesG} unit="g" />
              <MacroValue label="Fat" value={result.fatG} unit="g" />
              <MacroValue label="Fiber" value={result.fiberG} unit="g" />
              <MacroValue label="Sugar" value={result.sugarG} unit="g" />
              <MacroValue label="Sodium" value={result.sodiumMg} unit="mg" />
            </dl>
            <div className="mt-4 border-t border-[#293029] pt-4">
              <h4 className="text-sm font-bold">Estimated vitamins</h4>
              <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">{vitaminLabels.map(([key, label]) => <MacroValue key={key} label={label} value={result.vitamins[key].amount} unit={result.vitamins[key].unit} />)}</dl>
            </div>
            <div className="mt-4 rounded-xl border border-[#293029] bg-[#101310] p-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#b7ff2a]">{result.balance === 'balanced' ? 'Generally balanced' : result.balance === 'mixed' ? 'Some balance' : result.balance === 'less-balanced' ? 'Less balanced' : 'Hard to assess'}</p>
              <p className="mt-1 text-sm leading-6 text-[#d8ded5]">{result.balanceNote}</p>
            </div>
            <p className="mt-3 text-xs leading-5 text-[#778176]">{result.estimateNote}</p>
            {result.calories !== null && onLogMeal && <Button type="button" disabled={loggingResult} onClick={() => void logAnalyzedMeal()} className="mt-4 min-h-11 rounded-xl bg-[#b7ff2a] px-5 font-bold text-[#111312] hover:bg-[#d1ff78] disabled:opacity-60">{loggingResult ? 'Adding…' : 'Add to today’s diary'}</Button>}
            {statusMessage && <p className="mt-2 text-sm text-[#d4ff86]" role="status">{statusMessage}</p>}
          </div>}
        </>
      )}
    </section>
  )
}
