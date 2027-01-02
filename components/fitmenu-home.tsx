'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Flame, Heart, Lock, RotateCcw, Search, Sparkles } from 'lucide-react'

import { AccountControls } from '@/components/account-controls'
import { Button } from '@/components/ui/button'
import { FitMenuFooter } from '@/components/fitmenu-footer'
import { FitMenuHero, FitMenuPricing } from '@/components/fitmenu-marketing-sections'
import { MealPhotoAnalyzer } from '@/components/meal-photo-analyzer'
import { ProDailyDiary, type DailyDiaryResponse, type DiaryEntryInput, type ProfileInput } from '@/components/pro-daily-diary'
import { useClientMenuArchive, searchClientMenuItems } from '@/lib/client-menu-cache'
import { ARCHIVE_MENU_ITEM_COUNT, type ArchiveMenuItem, type ArchiveRestaurantOption } from '@/lib/menu-types'

type FitMenuHomeProps = {
  archiveRestaurants: ArchiveRestaurantOption[]
  isPro: boolean
  isAdmin: boolean
  userEmail: string | null
}

function Macro({ label, value, unit = 'g', highlight }: { label: string; value: number | null; unit?: string; highlight?: boolean }) {
  return (
    <div className={`flex items-center gap-2 text-sm ${highlight ? 'text-[#244b35]' : ''}`}>
      <span className={`size-2 rounded-full ${highlight ? 'bg-[#244b35] shadow-[0_0_6px_rgba(36,75,53,0.4)]' : 'bg-[#708b76]'}`} aria-hidden="true" />
      <span className={highlight ? 'font-bold text-[#244b35]' : 'text-[#465b4c]'}>{label}</span>
      <strong>{value === null ? 'Not reported' : `${value}${unit}`}</strong>
    </div>
  )
}

async function fetchDiary(url: string): Promise<DailyDiaryResponse | null> {
  try {
    const response = await fetch(url, { cache: 'no-store' })
    if (!response.ok) return null
    const data = await response.json().catch(() => null)
    return data as DailyDiaryResponse
  } catch {
    return null
  }
}

export function FitMenuHome({ archiveRestaurants, isPro, isAdmin, userEmail }: FitMenuHomeProps) {
  const [restaurant, setRestaurant] = useState('all')
  const [target, setTarget] = useState('600')
  const [minProtein, setMinProtein] = useState('')
  const [maxCarbs, setMaxCarbs] = useState('')
  const [maxFat, setMaxFat] = useState('')
  const [proNotice, setProNotice] = useState<string | null>(null)
  const [savedItems, setSavedItems] = useState<ArchiveMenuItem[]>([])
  const [loggingItemId, setLoggingItemId] = useState<string | null>(null)
  const [diaryActionError, setDiaryActionError] = useState('')
  const [diarySaving, setDiarySaving] = useState(false)

  // Fast offline-first, client-cached 21,618 menu items (IndexedDB + static CDN)
  const { items: allArchiveItems, isLoading: archiveLoading, error: archiveError } = useClientMenuArchive()

  const { data: diary, error: diaryError, isLoading: diaryLoading, mutate: mutateDiary } = useSWR<DailyDiaryResponse | null>(
    isPro ? '/api/pro/diary' : null,
    fetchDiary,
    {
      refreshInterval: 60_000,
      revalidateOnFocus: true,
    },
  )

  const targetCalories = Number(target) || 0
  const minProteinTarget = isPro && minProtein !== '' ? Number(minProtein) || 0 : 0
  const maxCarbsTarget = isPro && maxCarbs !== '' ? Number(maxCarbs) : undefined
  const maxFatTarget = isPro && maxFat !== '' ? Number(maxFat) : undefined

  // 100% Instant Client-Side Search: 0 server executions, 0 network bandwidth on filtering
  const archiveResult = useMemo(() => {
    const calories = targetCalories
    if (!Number.isInteger(calories) || calories < 1) {
      return { totalMatches: 0, truncated: false, items: [] }
    }
    const safeProtein = minProteinTarget > 0 ? Math.min(300, minProteinTarget) : 0
    const safeMaxCalories = Math.min(3000, calories)

    return searchClientMenuItems(allArchiveItems, restaurant, safeMaxCalories, {
      minProtein: safeProtein,
      maxCarbs: maxCarbsTarget !== undefined && !Number.isNaN(maxCarbsTarget) ? Math.min(400, Math.max(0, maxCarbsTarget)) : undefined,
      maxFat: maxFatTarget !== undefined && !Number.isNaN(maxFatTarget) ? Math.min(200, Math.max(0, maxFatTarget)) : undefined,
    }, 60)
  }, [allArchiveItems, targetCalories, minProteinTarget, maxCarbsTarget, maxFatTarget, restaurant])

  const matches = archiveResult.items
  const favoriteItems = savedItems

  const hasActiveFilters = restaurant !== 'all' || target !== '600' || Boolean(minProtein) || Boolean(maxCarbs) || Boolean(maxFat)

  function resetFilters() {
    setRestaurant('all')
    setTarget('600')
    setMinProtein('')
    setMaxCarbs('')
    setMaxFat('')
    setProNotice(null)
  }

  function handleProLockedFeatureClick(featureLabel: string) {
    if (isPro) return
    setProNotice(`${featureLabel} filtresi FitMenu Pro özelliğidir. Pro pakete yönlendiriliyorsunuz...`)
    const pricingEl = document.getElementById('pricing')
    if (pricingEl) {
      pricingEl.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.location.href = '#pricing'
    }
  }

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
      await postDiary({
        type: 'entry',
        source: 'archive',
        menuItemId: item.id,
      })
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
      const response = await fetch(`/api/pro/diary?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(data?.error ?? 'This meal could not be removed.')
      await mutateDiary()
    } finally {
      setDiarySaving(false)
    }
  }

  function toggleSaved(item: ArchiveMenuItem) {
    setSavedItems((current) =>
      current.some((saved) => saved.id === item.id)
        ? current.filter((saved) => saved.id !== item.id)
        : [...current, item],
    )
  }

  return (
    <main className="fitmenu-shell min-h-screen bg-[#f7f8f4] text-[#17251c]">
      <div className="mx-auto min-h-screen max-w-6xl px-4 pb-12 sm:px-8">
        <header className="flex items-center justify-between gap-3 py-3 sm:py-6">
          <motion.a
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            href="#top"
            className="flex items-center gap-2.5 sm:gap-3"
            aria-label="FitMenu home"
          >
            <img src="/fitmenu-logo.jpeg" alt="FitMenu Logo" className="size-9 rounded-xl object-cover ring-1 ring-[#244b35]/20 sm:size-11" />
            <span className="text-lg font-black tracking-[-0.04em] sm:text-xl">Fit<span className="text-[#244b35]">Menu</span></span>
          </motion.a>
          <AccountControls email={userEmail} isPro={isPro} isAdmin={isAdmin} />
        </header>

        <FitMenuHero />

        <div className="transition-all duration-500">
          <MealPhotoAnalyzer isPro={isPro} onLogMeal={(meal) => postDiary({ type: 'entry', source: 'photo', ...meal })} />
        </div>

        {isPro && (
          <div className="transition-all duration-500">
            <ProDailyDiary
              isPro={isPro}
              email={userEmail}
              data={diary ?? undefined}
              loading={diaryLoading}
              error={diaryError?.message ?? diaryActionError}
              saving={diarySaving}
              onSaveProfile={postDiary}
              onLogEntry={postDiary}
              onDeleteEntry={deleteDiaryEntry}
            />
          </div>
        )}

        <section
          id="menu"
          className="scroll-mt-6 rounded-[1.75rem] border border-[#d5ded4] bg-white p-5 shadow-xs sm:p-7"
          aria-labelledby="filter-heading"
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#465b4c]">Build your plate</p>
                {isPro ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#eef7f0] border border-[#cbe0d0] px-2.5 py-0.5 text-[11px] font-black text-[#244b35]">
                    <Sparkles className="size-3" /> PRO Macro Filters
                  </span>
                ) : (
                  <a
                    href="#pricing"
                    onClick={(e) => {
                      e.preventDefault()
                      handleProLockedFeatureClick('Makro')
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[#f4f7f2] border border-[#d5ded4] px-2.5 py-0.5 text-[11px] font-bold text-[#465b4c] transition hover:border-[#244b35] hover:text-[#244b35]"
                  >
                    <Lock className="size-3 text-[#244b35]" /> Unlock Pro Macros
                  </a>
                )}
              </div>
              <h2 id="filter-heading" className="mt-1 text-2xl font-black tracking-[-0.04em]">What are you craving?</h2>
            </div>
            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d5ded4] bg-[#fbfcf9] px-3 py-1.5 text-xs font-semibold text-[#465b4c] transition hover:bg-[#f2f5ef] hover:text-[#17251c]"
                >
                  <RotateCcw className="size-3.5" /> Reset
                </button>
              )}
              <span className="rounded-full bg-[#eef2eb] px-3 py-1.5 text-xs font-bold text-[#244b35]">
                {archiveResult.totalMatches} matches
              </span>
            </div>
          </div>

          <AnimatePresence>
            {proNotice && !isPro && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 overflow-hidden"
              >
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#244b35]/20 bg-[#eef7f0] p-4 text-xs text-[#244b35]">
                  <div className="flex items-center gap-2.5 font-bold">
                    <Lock className="size-4 shrink-0" />
                    <span>{proNotice}</span>
                  </div>
                  <a
                    href="#pricing"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#244b35] px-3.5 py-2 font-black text-white shadow-xs transition hover:bg-[#1a3726]"
                  >
                    <span>Pro Pakete Geç</span>
                    <ArrowRight className="size-3.5" />
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
            {/* 1. Restaurant (Free & Pro) */}
            <label className="grid gap-1.5 text-sm font-bold" htmlFor="restaurant">
              Restaurant
              <select
                id="restaurant"
                value={restaurant}
                onChange={(event) => setRestaurant(event.target.value)}
                className="h-12 rounded-xl border border-[#d5ded4] bg-[#fbfcf9] px-3.5 text-sm font-medium outline-none transition focus:border-[#244b35] focus:ring-4 focus:ring-[#244b35]/15"
              >
                <option value="all">All restaurants</option>
                {archiveRestaurants.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>

            {/* 2. Max calories (Free & Pro) */}
            <label className="grid gap-1.5 text-sm font-bold" htmlFor="calories">
              Max calories (kcal)
              <input
                id="calories"
                inputMode="numeric"
                type="number"
                min="1"
                max="3000"
                placeholder="e.g. 600"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                className="h-12 rounded-xl border border-[#d5ded4] bg-[#fbfcf9] px-3.5 text-sm font-medium outline-none transition focus:border-[#244b35] focus:ring-4 focus:ring-[#244b35]/15"
              />
            </label>

            {/* 3. Min protein (PRO ONLY) */}
            <div className="grid gap-1.5 text-sm font-bold">
              <div className="flex items-center justify-between">
                <label htmlFor="protein" className="cursor-pointer">Min protein (g)</label>
                {isPro ? (
                  <span className="rounded bg-[#eef7f0] px-1.5 py-0.5 text-[10px] font-black text-[#244b35]">PRO</span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-[#f0f3ed] px-1.5 py-0.5 text-[10px] font-bold text-[#465b4c]">
                    <Lock className="size-2.5 text-[#244b35]" /> PRO
                  </span>
                )}
              </div>
              {isPro ? (
                <input
                  id="protein"
                  inputMode="numeric"
                  type="number"
                  min="0"
                  max="300"
                  placeholder="e.g. 25"
                  value={minProtein}
                  onChange={(event) => setMinProtein(event.target.value)}
                  className="h-12 rounded-xl border border-[#d5ded4] bg-[#fbfcf9] px-3.5 text-sm font-medium outline-none transition focus:border-[#244b35] focus:ring-4 focus:ring-[#244b35]/15"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => handleProLockedFeatureClick('Protein')}
                  className="group relative flex h-12 w-full items-center justify-between rounded-xl border border-dashed border-[#d5ded4] bg-[#fbfcf9] px-3.5 text-left text-sm font-medium text-[#708072] transition hover:border-[#244b35] hover:bg-[#f4f7f2]"
                >
                  <span className="text-xs">Kilidi Aç (Pro)</span>
                  <Lock className="size-4 text-[#244b35] transition-transform group-hover:scale-110" />
                </button>
              )}
            </div>

            {/* 4. Max carbs (PRO ONLY) */}
            <div className="grid gap-1.5 text-sm font-bold">
              <div className="flex items-center justify-between">
                <label htmlFor="carbs" className="cursor-pointer">Max carbs (g)</label>
                {isPro ? (
                  <span className="rounded bg-[#eef7f0] px-1.5 py-0.5 text-[10px] font-black text-[#244b35]">PRO</span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-[#f0f3ed] px-1.5 py-0.5 text-[10px] font-bold text-[#465b4c]">
                    <Lock className="size-2.5 text-[#244b35]" /> PRO
                  </span>
                )}
              </div>
              {isPro ? (
                <input
                  id="carbs"
                  inputMode="numeric"
                  type="number"
                  min="0"
                  max="400"
                  placeholder="e.g. 40"
                  value={maxCarbs}
                  onChange={(event) => setMaxCarbs(event.target.value)}
                  className="h-12 rounded-xl border border-[#d5ded4] bg-[#fbfcf9] px-3.5 text-sm font-medium outline-none transition focus:border-[#244b35] focus:ring-4 focus:ring-[#244b35]/15"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => handleProLockedFeatureClick('Karbonhidrat')}
                  className="group relative flex h-12 w-full items-center justify-between rounded-xl border border-dashed border-[#d5ded4] bg-[#fbfcf9] px-3.5 text-left text-sm font-medium text-[#708072] transition hover:border-[#244b35] hover:bg-[#f4f7f2]"
                >
                  <span className="text-xs">Kilidi Aç (Pro)</span>
                  <Lock className="size-4 text-[#244b35] transition-transform group-hover:scale-110" />
                </button>
              )}
            </div>

            {/* 5. Max fat (PRO ONLY) */}
            <div className="grid gap-1.5 text-sm font-bold">
              <div className="flex items-center justify-between">
                <label htmlFor="fat" className="cursor-pointer">Max fat (g)</label>
                {isPro ? (
                  <span className="rounded bg-[#eef7f0] px-1.5 py-0.5 text-[10px] font-black text-[#244b35]">PRO</span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-[#f0f3ed] px-1.5 py-0.5 text-[10px] font-bold text-[#465b4c]">
                    <Lock className="size-2.5 text-[#244b35]" /> PRO
                  </span>
                )}
              </div>
              {isPro ? (
                <input
                  id="fat"
                  inputMode="numeric"
                  type="number"
                  min="0"
                  max="200"
                  placeholder="e.g. 15"
                  value={maxFat}
                  onChange={(event) => setMaxFat(event.target.value)}
                  className="h-12 rounded-xl border border-[#d5ded4] bg-[#fbfcf9] px-3.5 text-sm font-medium outline-none transition focus:border-[#244b35] focus:ring-4 focus:ring-[#244b35]/15"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => handleProLockedFeatureClick('Yağ')}
                  className="group relative flex h-12 w-full items-center justify-between rounded-xl border border-dashed border-[#d5ded4] bg-[#fbfcf9] px-3.5 text-left text-sm font-medium text-[#708072] transition hover:border-[#244b35] hover:bg-[#f4f7f2]"
                >
                  <span className="text-xs">Kilidi Aç (Pro)</span>
                  <Lock className="size-4 text-[#244b35] transition-transform group-hover:scale-110" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#eef2eb] pt-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#465b4c]">Quick macros:</span>
              {[
                { label: 'Any', protein: '', carbs: '', fat: '' },
                { label: 'High Protein (30g+)', protein: '30', carbs: '', fat: '' },
                { label: 'Low Carb (<20g)', protein: '', carbs: '20', fat: '' },
                { label: 'Low Fat (<12g)', protein: '', carbs: '', fat: '12' },
                { label: 'Keto (<10g C, 25g+ P)', protein: '25', carbs: '10', fat: '' },
                { label: 'Athlete (40g+ P, <15g F)', protein: '40', carbs: '', fat: '15' },
              ].map((preset) => {
                const active = isPro && (
                  (preset.label === 'Any' && !minProtein && !maxCarbs && !maxFat) ||
                  (preset.protein === minProtein && preset.carbs === maxCarbs && preset.fat === maxFat && (minProtein || maxCarbs || maxFat))
                )

                if (!isPro) {
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => handleProLockedFeatureClick(preset.label)}
                      className="group inline-flex items-center gap-1.5 rounded-full border border-[#d5ded4] bg-[#fbfcf9] px-3 py-1 font-semibold text-[#465b4c] transition hover:border-[#244b35] hover:text-[#17251c]"
                    >
                      <span>{preset.label}</span>
                      <Lock className="size-3 text-[#244b35]" />
                    </button>
                  )
                }

                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setMinProtein(preset.protein)
                      setMaxCarbs(preset.carbs)
                      setMaxFat(preset.fat)
                    }}
                    className={`relative rounded-full px-3 py-1 font-bold transition-all ${
                      active
                        ? 'bg-[#244b35] text-white shadow-xs'
                        : 'border border-[#d5ded4] bg-[#fbfcf9] text-[#465b4c] hover:border-[#244b35] hover:text-[#17251c]'
                    }`}
                  >
                    <span>{preset.label}</span>
                  </button>
                )
              })}
            </div>

            <Button
              className="h-10 rounded-xl bg-[#244b35] px-5 text-xs font-bold text-white shadow-xs transition hover:bg-[#1a3726]"
              onClick={() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <Search data-icon="inline-start" className="size-3.5" /> Find meals
            </Button>
          </div>
        </section>

        <section id="results" className="pt-10" aria-labelledby="results-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#465b4c]">Your shortlist</p>
              <h2 id="results-heading" className="mt-1 text-3xl font-black tracking-[-0.05em]">Meals that fit</h2>
            </div>
            <p className="text-sm font-medium text-[#465b4c]">
              Under {targetCalories} calories
              {isPro && minProteinTarget > 0 ? ` · At least ${minProteinTarget}g protein` : ''}
              {isPro && maxCarbsTarget !== undefined ? ` · Max ${maxCarbsTarget}g carbs` : ''}
              {isPro && maxFatTarget !== undefined ? ` · Max ${maxFatTarget}g fat` : ''}
            </p>
          </div>
          {archiveLoading && (
            <p className="mb-4 text-sm text-[#465b4c]" role="status">
              Loading {String(ARCHIVE_MENU_ITEM_COUNT).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} menu items into fast browser cache…
            </p>
          )}
          {archiveError && (
            <p className="mb-4 rounded-xl border border-[#fed7d7] bg-[#fff5f5] px-4 py-3 text-sm text-[#8b302b]" role="alert">
              {archiveError}
            </p>
          )}
          {archiveResult.truncated && (
            <p className="mb-4 text-sm text-[#465b4c]">
              Showing top 60 results. Choose a restaurant or adjust your filters to narrow the list.
            </p>
          )}
          {matches.length === 0 && !archiveLoading ? (
            <div className="rounded-3xl border border-dashed border-[#d5ded4] bg-white p-10 text-center">
              <Flame aria-hidden="true" className="mx-auto mb-3 text-[#465b4c]" />
              <p className="font-bold">No meals in that range yet.</p>
              <p className="mt-1 text-sm text-[#465b4c]">
                Try increasing your calorie target{minProteinTarget > 0 ? ', lowering min protein,' : ''} or choosing all restaurants.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {matches.map((item) => {
                const isSaved = savedItems.some((saved) => saved.id === item.id)
                return (
                  <motion.article
                    key={item.id}
                    layout
                    whileHover={{ y: -3, transition: { duration: 0.2 } }}
                    className="group rounded-2xl border border-[#d5ded4] bg-white p-5 transition-all hover:border-[#244b35] hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#465b4c]">{item.restaurant}</p>
                        <h3 className="text-lg font-black leading-tight tracking-[-0.03em]">
                          <a
                            href={`/restaurants/${item.restaurantSlug}/${item.seoSlug}`}
                            className="rounded-sm underline decoration-transparent underline-offset-4 transition hover:decoration-[#244b35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]"
                          >
                            {item.title}
                          </a>
                        </h3>
                      </div>
                      {isPro ? (
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          type="button"
                          aria-label={`${isSaved ? 'Remove' : 'Save'} ${item.title}`}
                          onClick={() => toggleSaved(item)}
                          className="rounded-full bg-[#f7f8f4] p-2 text-[#244b35] transition hover:bg-[#eef2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]"
                        >
                          <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
                        </motion.button>
                      ) : (
                        <a
                          href="#pricing"
                          aria-label="Save favorites with FitMenu Pro"
                          className="rounded-full bg-[#f7f8f4] p-2 text-[#465b4c] transition hover:bg-[#eef2eb] hover:text-[#244b35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]"
                        >
                          <Heart size={18} />
                        </a>
                      )}
                    </div>
                    <div className="mt-5 flex items-center gap-2">
                      <span className="grid size-9 place-items-center rounded-full bg-[#eef7f0] text-[#244b35]">
                        <Flame size={16} />
                      </span>
                      <span className="text-2xl font-black tracking-[-0.05em] text-[#17251c]">{item.calories ?? '—'}</span>
                      <span className="text-sm text-[#465b4c]">kcal</span>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#eef2eb] pt-4">
                      <Macro
                        label="Protein"
                        value={item.protein}
                        highlight={minProteinTarget > 0 && item.protein !== null && item.protein >= minProteinTarget}
                      />
                      <Macro
                        label={item.carbsLabel ?? 'Carbs'}
                        value={item.carbs}
                        highlight={maxCarbsTarget !== undefined && item.carbs !== null && item.carbs <= maxCarbsTarget}
                      />
                      <Macro
                        label="Fat"
                        value={item.fat}
                        highlight={maxFatTarget !== undefined && item.fat !== null && item.fat <= maxFatTarget}
                      />
                    </div>
                    {isPro ? (
                      <details open className="mt-3 border-t border-[#eef2eb] pt-3">
                        <summary className="cursor-pointer text-xs font-semibold text-[#244b35]">More nutrition details</summary>
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                          <Macro label="Fiber" value={item.fiber} />
                          <Macro label="Sugar" value={item.sugar} />
                          <Macro label="Sat. fat" value={item.saturatedFat} />
                          <Macro label="Sodium" value={item.sodium} unit="mg" />
                        </div>
                        <p className="mt-3 text-[11px] leading-5 text-[#465b4c]">
                          Values are published menu data when available. Vitamin values are not included in this restaurant dataset.
                        </p>
                      </details>
                    ) : (
                      <p className="mt-3 border-t border-[#eef2eb] pt-3 text-xs font-semibold text-[#465b4c]">
                        Advanced nutrition and serving details are available with Pro.
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      {isPro && (
                        <span className="rounded-full bg-[#eef2eb] px-3 py-1.5 text-[11px] font-bold text-[#244b35]">
                          {item.servingSize || 'Serving not listed'}
                        </span>
                      )}
                      {isPro ? (
                        <Button
                          type="button"
                          disabled={loggingItemId === item.id || item.calories === null}
                          onClick={() => void logArchiveItem(item)}
                          className="h-9 rounded-lg bg-[#244b35] px-3 text-xs font-bold text-white transition hover:bg-[#1a3726] disabled:opacity-50"
                        >
                          {loggingItemId === item.id ? 'Adding…' : 'Add to today'}
                        </Button>
                      ) : (
                        <a href="#pricing" className="text-xs font-bold text-[#244b35] underline underline-offset-4">
                          Pro · daily diary
                        </a>
                      )}
                    </div>
                  </motion.article>
                )
              })}
            </div>
          )}
        </section>

        {isPro && (
          <section className="mt-12" aria-labelledby="favorites-heading">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#465b4c]">Your collection</p>
                <h2 id="favorites-heading" className="mt-1 text-3xl font-black tracking-[-0.05em]">Favorite meals</h2>
              </div>
              <span className="rounded-full border border-[#d5ded4] bg-white px-3 py-1.5 text-xs font-bold text-[#244b35]">
                {favoriteItems.length} saved
              </span>
            </div>
            {favoriteItems.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#d5ded4] bg-white p-8 text-center">
                <Heart aria-hidden="true" className="mx-auto mb-3 text-[#465b4c]" />
                <p className="font-bold">Your favorites are waiting.</p>
                <p className="mt-1 text-sm text-[#465b4c]">Tap the heart on any meal to save it here.</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {favoriteItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-[#d5ded4] bg-white p-4 shadow-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold uppercase tracking-[0.12em] text-[#465b4c]">{item.restaurant}</p>
                      <p className="mt-1 truncate font-black">{item.title}</p>
                      <p className="mt-1 text-sm text-[#465b4c]">
                        {item.calories === null ? 'Calories unavailable' : `${item.calories} kcal`} ·{' '}
                        {item.protein !== null ? `${item.protein}g protein` : 'Macros not reported'}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${item.title} from favorites`}
                      onClick={() => setSavedItems((current) => current.filter((saved) => saved.id !== item.id))}
                      className="rounded-full p-2 text-[#244b35] transition hover:bg-[#eef2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]"
                    >
                      <Heart size={18} fill="currentColor" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {!isPro && <FitMenuPricing isPro={false} />}
        <FitMenuFooter />
      </div>
    </main>
  )
}
