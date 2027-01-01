'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import type { HTMLMotionProps } from 'framer-motion'
import { motion, AnimatePresence } from 'framer-motion'
import { Flame, Heart, Search } from 'lucide-react'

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
    <div className={`flex items-center gap-2 text-sm ${highlight ? 'text-[#b7ff2a]' : ''}`}>
      <span className={`size-2 rounded-full ${highlight ? 'bg-[#b7ff2a] shadow-[0_0_8px_#b7ff2a]' : 'bg-[#d7ff86]'}`} aria-hidden="true" />
      <span className={highlight ? 'text-[#c6ed74] font-medium' : 'text-[#aeb7aa]'}>{label}</span>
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

// Gentle, high-end "emerging from soft mist" scroll reveal variant
const mistReveal: HTMLMotionProps<'div'> = {
  initial: { opacity: 0, y: 18, filter: 'blur(3px)' },
  whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.55 },
}

export function FitMenuHome({ archiveRestaurants, isPro, isAdmin, userEmail }: FitMenuHomeProps) {
  const [restaurant, setRestaurant] = useState('all')
  const [target, setTarget] = useState('600')
  const [minProtein, setMinProtein] = useState('')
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
  const minProteinTarget = Number(minProtein) || 0

  // 100% Instant Client-Side Search: 0 server executions, 0 network bandwidth on filtering
  const archiveResult = useMemo(() => {
    const calories = targetCalories
    if (!Number.isInteger(calories) || calories < 1) {
      return { totalMatches: 0, truncated: false, items: [] }
    }
    const safeProtein = minProteinTarget > 0 ? Math.min(300, minProteinTarget) : 0
    const safeMaxCalories = Math.min(3000, calories)

    return searchClientMenuItems(allArchiveItems, restaurant, safeMaxCalories, safeProtein, 60)
  }, [allArchiveItems, targetCalories, minProteinTarget, restaurant])

  const matches = archiveResult.items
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
    <main className="fitmenu-shell min-h-screen bg-[#090b0a] text-[#f4f7f2]">
      <div className="mx-auto min-h-screen max-w-6xl px-4 pb-12 sm:px-8">
        <header className="flex items-center justify-between gap-3 py-3 sm:py-6">
          <motion.a
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            href="#top"
            className="flex items-center gap-2.5 sm:gap-3"
            aria-label="FitMenu home"
          >
            <img src="/fitmenu-logo.jpeg" alt="FitMenu Logo" className="size-9 rounded-xl object-cover ring-1 ring-primary/40 sm:size-11" />
            <span className="text-lg font-black tracking-[-0.04em] sm:text-xl">Fit<span className="text-[#b7ff2a]">Menu</span></span>
          </motion.a>
          <AccountControls email={userEmail} isPro={isPro} isAdmin={isAdmin} />
        </header>

        <FitMenuHero />

        <motion.div {...mistReveal}>
          <MealPhotoAnalyzer isPro={isPro} onLogMeal={(meal) => postDiary({ type: 'entry', source: 'photo', ...meal })} />
        </motion.div>

        {isPro && (
          <motion.div {...mistReveal}>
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
          </motion.div>
        )}

        <motion.section
          {...mistReveal}
          id="menu"
          className="scroll-mt-6 rounded-[1.75rem] border border-[#293029] bg-[#151816] p-5 shadow-sm sm:p-7"
          aria-labelledby="filter-heading"
        >
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8aa24f]">Build your plate</p>
              <h2 id="filter-heading" className="mt-1 text-2xl font-black tracking-[-0.04em]">What are you craving?</h2>
            </div>
            <span className="hidden rounded-full bg-[#f0f4e9] px-3 py-1.5 text-xs font-bold text-[#66822c] sm:block">
              {archiveResult.totalMatches} matches
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_auto] lg:items-end">
            <label className="grid gap-2 text-sm font-bold" htmlFor="restaurant">
              Restaurant
              <select
                id="restaurant"
                value={restaurant}
                onChange={(event) => setRestaurant(event.target.value)}
                className="h-12 rounded-xl border border-[#303830] bg-[#0f120f] px-4 font-medium outline-none transition focus:border-[#8eaf42] focus:ring-4 focus:ring-[#b7ff2a]/30"
              >
                <option value="all">All restaurants</option>
                {archiveRestaurants.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold" htmlFor="calories">
              Max calories (kcal)
              <input
                id="calories"
                inputMode="numeric"
                type="number"
                min="1"
                max="3000"
                placeholder="e.g. 500"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                className="h-12 rounded-xl border border-[#303830] bg-[#0f120f] px-4 font-medium outline-none transition focus:border-[#8eaf42] focus:ring-4 focus:ring-[#b7ff2a]/30"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold" htmlFor="protein">
              Min protein (g)
              <input
                id="protein"
                inputMode="numeric"
                type="number"
                min="0"
                max="300"
                placeholder="e.g. 20"
                value={minProtein}
                onChange={(event) => setMinProtein(event.target.value)}
                className="h-12 rounded-xl border border-[#303830] bg-[#0f120f] px-4 font-medium outline-none transition focus:border-[#8eaf42] focus:ring-4 focus:ring-[#b7ff2a]/30"
              />
            </label>
            <Button
              className="h-12 rounded-xl bg-[#111312] px-6 font-bold text-[#f6f8ed] transition hover:bg-[#28583c]"
              onClick={() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <Search data-icon="inline-start" /> Find meals
            </Button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#293029] pt-4 text-xs">
            <span className="font-semibold text-[#8aa24f]">Quick protein:</span>
            {[
              { label: 'Any', value: '0' },
              { label: '15g+ protein', value: '15' },
              { label: '25g+ protein', value: '25' },
              { label: '35g+ high protein', value: '35' },
              { label: '50g+ athlete', value: '50' },
            ].map((preset) => {
              const active = (preset.value === '0' && (!minProtein || minProtein === '0')) || minProtein === preset.value
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setMinProtein(preset.value === '0' ? '' : preset.value)}
                  className={`relative rounded-full px-3 py-1 font-bold transition-all ${
                    active
                      ? 'bg-[#b7ff2a] text-[#111312] shadow-xs'
                      : 'border border-[#303830] bg-[#0f120f] text-[#aeb7aa] hover:border-[#8eaf42] hover:text-[#f4f7f2]'
                  }`}
                >
                  <span className="relative z-10">{preset.label}</span>
                </button>
              )
            })}
          </div>
        </motion.section>

        <motion.section {...mistReveal} id="results" className="pt-10" aria-labelledby="results-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8aa24f]">Your shortlist</p>
              <h2 id="results-heading" className="mt-1 text-3xl font-black tracking-[-0.05em]">Meals that fit</h2>
            </div>
            <p className="text-sm text-[#78827a]">
              Under {targetCalories} calories{minProteinTarget > 0 ? ` · At least ${minProteinTarget}g protein` : ''}
            </p>
          </div>
          {archiveLoading && (
            <p className="mb-4 text-sm text-[#aeb7aa]" role="status">
              Loading {String(ARCHIVE_MENU_ITEM_COUNT).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} menu items into fast browser cache…
            </p>
          )}
          {archiveError && (
            <p className="mb-4 rounded-xl border border-[#713a34] bg-[#291816] px-4 py-3 text-sm text-[#ffb2a9]" role="alert">
              {archiveError}
            </p>
          )}
          {archiveResult.truncated && (
            <p className="mb-4 text-sm text-[#aeb7aa]">
              Showing top 60 results. Choose a restaurant or adjust your filters to narrow the list.
            </p>
          )}
          {matches.length === 0 && !archiveLoading ? (
            <div className="rounded-3xl border border-dashed border-[#293029] bg-[#151816] p-10 text-center">
              <Flame aria-hidden="true" className="mx-auto mb-3 text-[#8aa24f]" />
              <p className="font-bold">No meals in that range yet.</p>
              <p className="mt-1 text-sm text-[#aeb7aa]">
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
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    whileHover={{ y: -3, transition: { duration: 0.2 } }}
                    className="group rounded-2xl border border-[#293029] bg-[#151816] p-5 transition-colors hover:border-[#566d33] hover:shadow-lg hover:shadow-black/20"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#91a45c]">{item.restaurant}</p>
                        <h3 className="text-lg font-black leading-tight tracking-[-0.03em]">
                          <a
                            href={`/restaurants/${item.restaurantSlug}/${item.seoSlug}`}
                            className="rounded-sm underline decoration-transparent underline-offset-4 transition hover:decoration-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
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
                          className="rounded-full bg-white p-2 text-[#247449] transition hover:bg-[#e9f8ee] hover:text-[#185a37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
                        >
                          <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
                        </motion.button>
                      ) : (
                        <a
                          href="#pricing"
                          aria-label="Save favorites with FitMenu Pro"
                          className="rounded-full bg-white p-2 text-[#247449] transition hover:bg-[#e9f8ee] hover:text-[#185a37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
                        >
                          <Heart size={18} />
                        </a>
                      )}
                    </div>
                    <div className="mt-5 flex items-center gap-2">
                      <span className="grid size-9 place-items-center rounded-full bg-white text-[#247449]">
                        <Flame size={16} />
                      </span>
                      <span className="text-2xl font-black tracking-[-0.05em]">{item.calories ?? '—'}</span>
                      <span className="text-sm text-[#aeb7aa]">kcal</span>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#293029] pt-4">
                      <Macro
                        label="Protein"
                        value={item.protein}
                        highlight={minProteinTarget > 0 && item.protein !== null && item.protein >= minProteinTarget}
                      />
                      <Macro label={item.carbsLabel ?? 'Carbs'} value={item.carbs} />
                      <Macro label="Fat" value={item.fat} />
                    </div>
                    {isPro ? (
                      <details open className="mt-3 border-t border-[#293029] pt-3">
                        <summary className="cursor-pointer text-xs font-semibold text-[#b7ff2a]">More nutrition details</summary>
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                          <Macro label="Fiber" value={item.fiber} />
                          <Macro label="Sugar" value={item.sugar} />
                          <Macro label="Sat. fat" value={item.saturatedFat} />
                          <Macro label="Sodium" value={item.sodium} unit="mg" />
                        </div>
                        <p className="mt-3 text-[11px] leading-5 text-[#778176]">
                          Values are published menu data when available. Vitamin values are not included in this restaurant dataset.
                        </p>
                      </details>
                    ) : (
                      <p className="mt-3 border-t border-[#293029] pt-3 text-xs font-semibold text-[#aeb7aa]">
                        Advanced nutrition and serving details are available with Pro.
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      {isPro && (
                        <span className="rounded-full bg-[#111312] px-3 py-1.5 text-[11px] font-bold text-[#b7ff2a]">
                          {item.servingSize || 'Serving not listed'}
                        </span>
                      )}
                      {isPro ? (
                        <Button
                          type="button"
                          disabled={loggingItemId === item.id || item.calories === null}
                          onClick={() => void logArchiveItem(item)}
                          className="h-9 rounded-lg bg-[#b7ff2a] px-3 text-xs font-bold text-[#111312] transition hover:bg-[#d1ff78] disabled:opacity-50"
                        >
                          {loggingItemId === item.id ? 'Adding…' : 'Add to today'}
                        </Button>
                      ) : (
                        <a href="#pricing" className="text-xs font-bold text-[#b7ff2a] underline underline-offset-4">
                          Pro · daily diary
                        </a>
                      )}
                    </div>
                  </motion.article>
                )
              })}
            </div>
          )}
        </motion.section>

        {isPro && (
          <motion.section {...mistReveal} className="mt-12" aria-labelledby="favorites-heading">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8aa24f]">Your collection</p>
                <h2 id="favorites-heading" className="mt-1 text-3xl font-black tracking-[-0.05em]">Favorite meals</h2>
              </div>
              <span className="rounded-full border border-[#293029] bg-[#151816] px-3 py-1.5 text-xs font-bold text-[#b7ff2a]">
                {favoriteItems.length} saved
              </span>
            </div>
            {favoriteItems.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#293029] bg-[#151816] p-8 text-center">
                <Heart aria-hidden="true" className="mx-auto mb-3 text-[#8aa24f]" />
                <p className="font-bold">Your favorites are waiting.</p>
                <p className="mt-1 text-sm text-[#aeb7aa]">Tap the heart on any meal to save it here.</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {favoriteItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-[#293029] bg-[#151816] p-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold uppercase tracking-[0.12em] text-[#91a45c]">{item.restaurant}</p>
                      <p className="mt-1 truncate font-black">{item.title}</p>
                      <p className="mt-1 text-sm text-[#aeb7aa]">
                        {item.calories === null ? 'Calories unavailable' : `${item.calories} kcal`} ·{' '}
                        {item.protein !== null ? `${item.protein}g protein` : 'Macros not reported'}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${item.title} from favorites`}
                      onClick={() => setSavedItems((current) => current.filter((saved) => saved.id !== item.id))}
                      className="rounded-full p-2 text-[#b7ff2a] transition hover:bg-[#b7ff2a]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
                    >
                      <Heart size={18} fill="currentColor" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.section>
        )}

        {!isPro && (
          <motion.div {...mistReveal}>
            <FitMenuPricing />
          </motion.div>
        )}
        <FitMenuFooter />
      </div>
    </main>
  )
}
