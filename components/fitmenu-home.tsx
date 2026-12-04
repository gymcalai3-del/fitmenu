'use client'

import { useDeferredValue, useMemo, useState } from 'react'
import useSWR from 'swr'
import { Flame, Heart, Search } from 'lucide-react'

import { AccountControls } from '@/components/account-controls'
import { Button } from '@/components/ui/button'
import { FitMenuFooter } from '@/components/fitmenu-footer'
import { FitMenuHero, FitMenuPricing, FitMenuFounderBanner } from '@/components/fitmenu-marketing-sections'
import { MealPhotoAnalyzer } from '@/components/meal-photo-analyzer'
import { ProDailyDiary, type DailyDiaryResponse, type DiaryEntryInput, type ProfileInput } from '@/components/pro-daily-diary'
import { archiveMenuItemCount, type ArchiveMenuItem } from '@/lib/archive-menu-data'

type ArchiveOption = { id: string; name: string }
type ArchiveResponse = { items: Array<ArchiveMenuItem & { macroPreview?: boolean }>; totalMatches: number; truncated: boolean }

type FitMenuHomeProps = {
  archiveRestaurants: ArchiveOption[]
  isPro: boolean
  isAdmin: boolean
  userEmail: string | null
}

function Macro({ label, value, unit = 'g' }: { label: string; value: number | null; unit?: string }) {
  return (
    <div className="flex items-center gap-2 text-xs sm:text-sm">
      <span className="size-2 rounded-full bg-[#b7ff2a]" aria-hidden="true" />
      <span className="text-[#9dafa0]">{label}</span>
      <strong className="text-white font-semibold">{value === null ? '—' : `${value}${unit}`}</strong>
    </div>
  )
}

async function fetchArchive(url: string): Promise<ArchiveResponse> {
  const response = await fetch(url)
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.error ?? 'The archive could not be loaded.')
  return data as ArchiveResponse
}

async function fetchDiary(url: string): Promise<DailyDiaryResponse> {
  const response = await fetch(url, { cache: 'no-store' })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.error ?? 'Your daily diary could not be loaded.')
  return data as DailyDiaryResponse
}

export function FitMenuHome({ archiveRestaurants, isPro, isAdmin, userEmail }: FitMenuHomeProps) {
  const [restaurant, setRestaurant] = useState('all')
  const [target, setTarget] = useState('600')
  const [savedItems, setSavedItems] = useState<ArchiveMenuItem[]>([])
  const [loggingItemId, setLoggingItemId] = useState<string | null>(null)
  const [diaryActionError, setDiaryActionError] = useState('')
  const [diarySaving, setDiarySaving] = useState(false)
  const { data: diary, error: diaryError, isLoading: diaryLoading, mutate: mutateDiary } = useSWR<DailyDiaryResponse>(
    isPro ? '/api/pro/diary' : null,
    fetchDiary,
    {
      refreshInterval: 60_000,
      revalidateOnFocus: true,
    },
  )
  const deferredTarget = useDeferredValue(target)
  const targetCalories = Number(target) || 0
  const archiveUrl = useMemo(() => {
    const calories = Number(deferredTarget)
    if (!Number.isInteger(calories) || calories < 1) return null
    const query = new URLSearchParams({ maxCalories: String(Math.min(3000, calories)) })
    if (restaurant !== 'all') query.set('restaurant', restaurant)
    return `/api/menu/archive?${query.toString()}`
  }, [deferredTarget, restaurant])
  const { data: archiveResult, error: archiveError, isLoading: archiveLoading } = useSWR(archiveUrl, fetchArchive, {
    keepPreviousData: true,
    revalidateOnFocus: false,
  })

  const matches = archiveResult?.items ?? []
  const favoriteItems = savedItems

  async function postDiary(body: DiaryEntryInput | ProfileInput) {
    setDiarySaving(true)
    setDiaryActionError('')
    try {
      const response = await fetch('/api/pro/diary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(data?.error ?? 'The diary could not be updated.')
      await mutateDiary()
    } finally {
      setDiarySaving(false)
    }
  }

  async function logArchiveItem(item: ArchiveMenuItem) {
    setLoggingItemId(item.id)
    try {
      await postDiary({ type: 'entry', source: 'archive', menuItemId: item.id })
    } catch (logError) {
      setDiaryActionError(logError instanceof Error ? logError.message : 'This meal could not be added.')
    } finally {
      setLoggingItemId(null)
    }
  }

  async function deleteDiaryEntry(id: string) {
    setDiarySaving(true)
    setDiaryActionError('')
    try {
      const response = await fetch(`/api/pro/diary?id=${id}`, { method: 'DELETE' })
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(data?.error ?? 'Could not delete entry.')
      await mutateDiary()
    } finally {
      setDiarySaving(false)
    }
  }

  function toggleSaved(item: ArchiveMenuItem) {
    setSavedItems((prev) => (prev.some((s) => s.id === item.id) ? prev.filter((s) => s.id !== item.id) : [...prev, item]))
  }

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-[#F8F9FA]">
      <div className="mx-auto min-h-screen max-w-6xl px-5 pb-14 sm:px-8">
        <header className="flex items-center justify-between gap-3 border-b border-white/[0.08] py-5 sm:py-6">
          <a href="#top" className="flex items-center gap-3" aria-label="FitMenu home">
            <img src="/fitmenu-logo.jpeg" alt="FitMenu logo" className="size-11 rounded-xl object-cover ring-1 ring-[#b7ff2a]/40 shadow-sm" />
            <span className="font-heading text-xl font-black tracking-[-0.03em] text-white">
              Fit<span className="text-[#b7ff2a]">Menu</span>
            </span>
          </a>
          <AccountControls email={userEmail} isPro={isPro} isAdmin={isAdmin} />
        </header>

        <FitMenuHero />

        <MealPhotoAnalyzer isPro={isPro} onLogMeal={(meal) => postDiary({ type: 'entry', source: 'photo', ...meal })} />

        {isPro && (
          <ProDailyDiary
            isPro={isPro}
            email={userEmail}
            data={diary}
            loading={diaryLoading}
            error={diaryError?.message ?? diaryActionError}
            saving={diarySaving}
            onSaveProfile={postDiary}
            onLogEntry={postDiary}
            onDeleteEntry={deleteDiaryEntry}
          />
        )}

        <section id="menu" className="scroll-mt-6 rounded-[2rem] border border-white/[0.08] bg-[#0F140E] p-6 shadow-xl sm:p-8 my-10" aria-labelledby="filter-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#b7ff2a]">Menü Arama</p>
              <h2 id="filter-heading" className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-white">
                Ne yemek istiyorsunuz?
              </h2>
            </div>
            <span className="rounded-full border border-[#2b3c25] bg-[#141d13] px-3.5 py-1.5 text-xs font-bold text-[#b7ff2a]">
              {archiveResult?.totalMatches ?? 0} eşleşen yemek
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_auto] lg:items-end">
            <label className="grid gap-2 text-xs font-bold uppercase tracking-wider text-[#9bb098]" htmlFor="restaurant">
              Restoran
              <select
                id="restaurant"
                value={restaurant}
                onChange={(event) => setRestaurant(event.target.value)}
                className="h-12 rounded-xl border border-white/[0.1] bg-[#141b13] px-4 text-sm font-medium text-white outline-none transition focus:border-[#b7ff2a] focus:ring-1 focus:ring-[#b7ff2a]"
              >
                <option value="all">Tüm Restoranlar</option>
                {archiveRestaurants.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-2 text-xs font-bold uppercase tracking-wider text-[#9bb098]" htmlFor="calories">
              Maksimum Kalori (kcal)
              <input
                id="calories"
                inputMode="numeric"
                type="number"
                min="1"
                max="3000"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                className="h-12 rounded-xl border border-white/[0.1] bg-[#141b13] px-4 text-sm font-medium text-white outline-none transition focus:border-[#b7ff2a] focus:ring-1 focus:ring-[#b7ff2a]"
              />
            </label>

            <Button
              className="h-12 rounded-xl bg-[#b7ff2a] px-6 font-heading font-bold text-[#0A0A0A] hover:bg-[#cbfb59] transition duration-300"
              onClick={() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <Search data-icon="inline-start" className="size-4" /> Yemekleri Listele
            </Button>
          </div>
        </section>

        <section id="results" className="pt-6" aria-labelledby="results-heading">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#8e9f89]">Sonuçlar</p>
              <h2 id="results-heading" className="mt-1 font-heading text-3xl font-extrabold tracking-[-0.03em] text-white">
                Uygun Menü Seçenekleri
              </h2>
            </div>
            <p className="text-sm text-[#8c9c89]">
              {targetCalories} kalori ve altındaki seçenekler
            </p>
          </div>

          {archiveLoading && (
            <p className="mb-4 text-sm text-[#aeb7aa]" role="status">
              {String(archiveMenuItemCount).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} menü taranıyor…
            </p>
          )}

          {archiveError && (
            <p className="mb-4 rounded-xl border border-[#713a34] bg-[#291816] px-4 py-3 text-sm text-[#ffb2a9]" role="alert">
              {archiveError.message}
            </p>
          )}

          {archiveResult?.truncated && (
            <p className="mb-4 text-sm text-[#aeb7aa]">
              İlk 60 sonuç listeleniyor. Restoran seçerek listenizi daraltabilirsiniz.
            </p>
          )}

          {matches.length === 0 && !archiveLoading ? (
            <div className="rounded-3xl border border-dashed border-white/[0.1] bg-[#121712] p-10 text-center">
              <Flame aria-hidden="true" className="mx-auto mb-3 text-[#b7ff2a] size-8" />
              <p className="font-bold text-white text-base">Bu kalori aralığında yemek bulunamadı.</p>
              <p className="mt-1 text-sm text-[#8c9c89]">Kalori limitinizi artırabilir veya restoran filtresini değiştirebilirsiniz.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {matches.map((item) => {
                const isSaved = savedItems.some((saved) => saved.id === item.id)
                return (
                  <article
                    key={item.id}
                    className="luxury-card group p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#b7ff2a]">
                            {item.restaurant}
                          </p>
                          <h3 className="font-heading text-base font-bold leading-snug tracking-tight text-white">
                            <a
                              href={`/restaurants/${item.restaurantSlug}/${item.seoSlug}`}
                              className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
                            >
                              {item.title}
                            </a>
                          </h3>
                        </div>
                        {isPro ? (
                          <button
                            type="button"
                            aria-label={`${isSaved ? 'Kaldır' : 'Kaydet'} ${item.title}`}
                            onClick={() => toggleSaved(item)}
                            className="rounded-full bg-[#182216] p-2 text-[#b7ff2a] border border-[#2b3a27] transition hover:bg-[#202f1d]"
                          >
                            <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} />
                          </button>
                        ) : (
                          <a
                            href="#pricing"
                            aria-label="FitMenu Pro ile favorilere ekle"
                            className="rounded-full bg-[#182216] p-2 text-[#b7ff2a] border border-[#2b3a27] hover:bg-[#202f1d]"
                          >
                            <Heart size={16} />
                          </a>
                        )}
                      </div>

                      <div className="mt-4 flex items-baseline gap-2">
                        <span className="font-heading text-2xl font-black text-white tracking-[-0.03em]">
                          {item.calories ?? '—'}
                        </span>
                        <span className="text-xs text-[#8c9c89]">kcal</span>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/[0.08] pt-3">
                        <Macro label="Protein" value={item.protein} />
                        <Macro label={item.carbsLabel ?? 'Karb'} value={item.carbs} />
                        <Macro label="Yağ" value={item.fat} />
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-2">
                      {isPro ? (
                        <>
                          <span className="text-[11px] text-[#8c9c89] truncate">
                            {item.servingSize || 'Porsiyon belirtilmemiş'}
                          </span>
                          <Button
                            type="button"
                            size="sm"
                            disabled={loggingItemId === item.id || item.calories === null}
                            onClick={() => void logArchiveItem(item)}
                            className="h-8 rounded-lg bg-[#b7ff2a] px-3 text-xs font-bold text-[#0A0A0A] hover:bg-[#cbfb59] disabled:opacity-50"
                          >
                            {loggingItemId === item.id ? 'Ekleniyor…' : 'Günlüğe Ekle'}
                          </Button>
                        </>
                      ) : (
                        <a href="#pricing" className="text-xs font-semibold text-[#b7ff2a] hover:underline">
                          Pro ile detaylar & günlük →
                        </a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* Founder Feature Banner */}
        <FitMenuFounderBanner />

        {!isPro && <FitMenuPricing />}

        <FitMenuFooter />
      </div>
    </main>
  )
}
