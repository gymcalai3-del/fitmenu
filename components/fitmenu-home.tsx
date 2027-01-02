'use client'

import { useMemo, useState, useEffect } from 'react'
import useSWR from 'swr'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Flame,
  Heart,
  Search,
  UtensilsCrossed,
  Camera,
  BookOpen,
  Zap,
  Crown,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Check,
  Menu as MenuIcon,
  X,
  Filter,
  SlidersHorizontal,
  ChevronDown,
} from 'lucide-react'

import { AccountControls } from '@/components/account-controls'
import { Button } from '@/components/ui/button'
import { FitMenuFooter } from '@/components/fitmenu-footer'
import { FitMenuPricing } from '@/components/fitmenu-marketing-sections'
import { MealPhotoAnalyzer } from '@/components/meal-photo-analyzer'
import {
  ProDailyDiary,
  type DailyDiaryResponse,
  type DiaryEntryInput,
  type ProfileInput,
} from '@/components/pro-daily-diary'
import { AnimatedHero } from '@/components/ui/animated-hero'
import { FitMenuSidebar, type NavTabId } from '@/components/fitmenu-sidebar'
import { ProOfferModal } from '@/components/pro-offer-modal'
import { useClientMenuArchive, searchClientMenuItems } from '@/lib/client-menu-cache'
import { ARCHIVE_MENU_ITEM_COUNT, type ArchiveMenuItem, type ArchiveRestaurantOption } from '@/lib/menu-types'

type FitMenuHomeProps = {
  archiveRestaurants: ArchiveRestaurantOption[]
  isPro: boolean
  isAdmin: boolean
  userEmail: string | null
}

function Macro({
  label,
  value,
  unit = 'g',
  highlight,
}: {
  label: string
  value: number | null
  unit?: string
  highlight?: boolean
}) {
  return (
    <div className={`flex items-center gap-2 text-sm ${highlight ? 'text-[#244b35]' : ''}`}>
      <span
        className={`size-2 rounded-full ${
          highlight ? 'bg-[#244b35] shadow-[0_0_6px_rgba(36,75,53,0.4)]' : 'bg-[#708b76]'
        }`}
        aria-hidden="true"
      />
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

export function FitMenuHome({ archiveRestaurants, isPro: initialIsPro, isAdmin, userEmail }: FitMenuHomeProps) {
  const [activeTab, setActiveTab] = useState<NavTabId>('22k-menu')
  const [isProState, setIsProState] = useState(initialIsPro)
  const [showProOfferModal, setShowProOfferModal] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Filters for 22k+ Menu database
  const [restaurant, setRestaurant] = useState('all')
  const [target, setTarget] = useState('600')
  const [minProtein, setMinProtein] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [savedItems, setSavedItems] = useState<ArchiveMenuItem[]>([])
  const [loggingItemId, setLoggingItemId] = useState<string | null>(null)
  const [diaryActionError, setDiaryActionError] = useState('')
  const [diarySaving, setDiarySaving] = useState(false)

  // Trigger Pro Offer modal after user signs in if not pro
  useEffect(() => {
    if (userEmail && !isProState) {
      const hasDismissed = sessionStorage.getItem('fitmenu_pro_offer_dismissed')
      if (!hasDismissed) {
        setShowProOfferModal(true)
      }
    }
  }, [userEmail, isProState])

  // Fast offline-first, client-cached 21,618 menu items
  const { items: allArchiveItems, isLoading: archiveLoading, error: archiveError } = useClientMenuArchive()

  const { data: diary, error: diaryError, isLoading: diaryLoading, mutate: mutateDiary } = useSWR<DailyDiaryResponse | null>(
    isProState ? '/api/pro/diary' : null,
    fetchDiary,
    {
      refreshInterval: 60_000,
      revalidateOnFocus: true,
    },
  )

  const targetCalories = Number(target) || 0
  const minProteinTarget = Number(minProtein) || 0

  // 100% Instant Client-Side Search
  const archiveResult = useMemo(() => {
    const calories = targetCalories
    if (!Number.isInteger(calories) || calories < 1) {
      return { totalMatches: 0, truncated: false, items: [] }
    }
    const safeProtein = minProteinTarget > 0 ? Math.min(300, minProteinTarget) : 0
    const safeMaxCalories = Math.min(3000, calories)

    let items = allArchiveItems
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      items = items.filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.restaurant.toLowerCase().includes(q) ||
          (it.category && it.category.toLowerCase().includes(q)),
      )
    }

    return searchClientMenuItems(items, restaurant, safeMaxCalories, safeProtein, 60)
  }, [allArchiveItems, targetCalories, minProteinTarget, restaurant, searchQuery])

  const matches = archiveResult.items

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
    if (!isProState) {
      setShowProOfferModal(true)
      return
    }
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
    <div className="flex min-h-screen bg-[#f7f8f4] text-[#17251c]">
      {/* Desktop Left Sidebar */}
      <FitMenuSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isPro={isProState}
        userEmail={userEmail}
        onOpenProModal={() => setShowProOfferModal(true)}
        onSignOut={() => {
          window.location.href = '/auth/sign-in'
        }}
        onSignIn={() => {
          window.location.href = '/auth/sign-in'
        }}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        {/* Mobile Header Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#d5ded4] bg-[#fbfcf9]/90 px-4 py-3 backdrop-blur-md sm:px-8 lg:hidden">
          <a href="/" className="flex items-center gap-2.5">
            <img
              src="/fitmenu-logo.jpeg"
              alt="FitMenu Logo"
              className="size-8 rounded-xl object-cover ring-1 ring-[#244b35]/20 shadow-xs"
            />
            <span className="text-lg font-black tracking-[-0.04em] text-[#17251c]">
              Fit<span className="text-[#244b35]">Menu</span>
            </span>
          </a>

          <div className="flex items-center gap-2">
            {!isProState ? (
              <Button
                size="sm"
                onClick={() => setShowProOfferModal(true)}
                className="h-8 rounded-lg bg-[#244b35] px-2.5 text-xs font-bold text-white shadow-xs"
              >
                <Sparkles className="size-3 mr-1" /> Pro $4.99
              </Button>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#244b35] px-2 py-0.5 text-[10px] font-black uppercase text-white">
                <Sparkles className="size-2.5" /> Pro
              </span>
            )}

            <AccountControls email={userEmail} isPro={isProState} isAdmin={isAdmin} />

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-1.5 text-[#17251c] hover:bg-[#eef2eb]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="size-5" /> : <MenuIcon className="size-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-b border-[#d5ded4] bg-white p-4 lg:hidden"
            >
              <div className="flex flex-col gap-1.5">
                {[
                  { id: '22k-menu' as NavTabId, label: '22k+ Menu & Macros', icon: UtensilsCrossed },
                  { id: 'photo-analysis' as NavTabId, label: 'Photo AI Analysis', icon: Camera },
                  { id: 'diary' as NavTabId, label: 'Daily Macro Diary (Pro)', icon: BookOpen },
                  { id: 'smart-swaps' as NavTabId, label: 'AI Smart Swaps', icon: Zap },
                  { id: 'pricing' as NavTabId, label: 'Pro Membership', icon: Crown },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id)
                      setMobileMenuOpen(false)
                    }}
                    className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-left text-xs font-bold ${
                      activeTab === item.id ? 'bg-[#244b35] text-white' : 'text-[#17251c] hover:bg-[#eef2eb]'
                    }`}
                  >
                    <item.icon className="size-4" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Body Container */}
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
          {/* Top Bar for Desktop with Live Account controls */}
          <div className="hidden lg:flex items-center justify-between pb-6 border-b border-[#d5ded4]">
            <div className="flex items-center gap-3">
              <span className="text-xs font-black uppercase tracking-[0.18em] text-[#244b35]">
                {activeTab === '22k-menu'
                  ? '22,000+ Restaurant Macro Database'
                  : activeTab === 'photo-analysis'
                  ? 'AI Visual Food Scanner'
                  : activeTab === 'diary'
                  ? 'Daily Nutrition & Macro Diary'
                  : activeTab === 'smart-swaps'
                  ? 'Interactive Fast Food Swaps'
                  : 'Pro Subscription Plans'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Pro / Free Preview Switcher */}
              <button
                type="button"
                onClick={() => setIsProState((p) => !p)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black transition ${
                  isProState
                    ? 'border border-[#cbe1a8] bg-[#ecf8d6] text-[#244b35]'
                    : 'border border-[#d5ded4] bg-white text-[#465b4c] hover:border-[#244b35]'
                }`}
                title="Toggle Pro / Free mode preview"
              >
                <Sparkles className="size-3" />
                <span>Mode: {isProState ? 'Pro Active' : 'Free Demo'}</span>
              </button>

              <AccountControls email={userEmail} isPro={isProState} isAdmin={isAdmin} />
            </div>
          </div>

          {/* Animated Hero Banner (Visible on Home / 22K Menu) */}
          <div className="mt-4 sm:mt-6">
            <AnimatedHero
              onExploreMenu={() => {
                setActiveTab('22k-menu')
                document.getElementById('menu-search-section')?.scrollIntoView({ behavior: 'smooth' })
              }}
              onScanPhoto={() => {
                setActiveTab('photo-analysis')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              onSignIn={() => {
                window.location.href = '/auth/sign-in'
              }}
              userEmail={userEmail}
              isPro={isProState}
            />
          </div>

          {/* Tab 1: 22K+ Menu & Macros Search */}
          {activeTab === '22k-menu' && (
            <div className="mt-8 space-y-8">
              {/* Search & Filter Box */}
              <section
                id="menu-search-section"
                className="scroll-mt-6 rounded-[2rem] border border-[#d5ded4] bg-white p-5 shadow-xs sm:p-7"
                aria-labelledby="filter-heading"
              >
                <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#465b4c]">
                      Macro Search Engine
                    </p>
                    <h2 id="filter-heading" className="mt-1 text-2xl font-black tracking-[-0.04em]">
                      What are you craving today?
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#eef2eb] px-3.5 py-1.5 text-xs font-bold text-[#244b35]">
                    {archiveResult.totalMatches.toLocaleString()} matching items
                  </span>
                </div>

                {/* Instant Keyword Search Input */}
                <div className="mb-4">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#465b4c]" />
                    <input
                      type="text"
                      placeholder="Search by food name, ingredient or chain (e.g. nuggets, burrito, bowl, grilled chicken)..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-12 w-full rounded-xl border border-[#d5ded4] bg-[#fbfcf9] pl-11 pr-4 text-sm font-medium outline-none transition focus:border-[#244b35] focus:ring-4 focus:ring-[#244b35]/15"
                    />
                  </div>
                </div>

                {/* Filters Grid */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_auto] lg:items-end">
                  <label className="grid gap-2 text-xs font-bold text-[#35412c]" htmlFor="restaurant">
                    Restaurant Chain
                    <select
                      id="restaurant"
                      value={restaurant}
                      onChange={(event) => setRestaurant(event.target.value)}
                      className="h-12 rounded-xl border border-[#d5ded4] bg-[#fbfcf9] px-4 text-sm font-medium outline-none transition focus:border-[#244b35] focus:ring-4 focus:ring-[#244b35]/15"
                    >
                      <option value="all">All 100+ Restaurant Chains</option>
                      {archiveRestaurants.map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="grid gap-2 text-xs font-bold text-[#35412c]" htmlFor="calories">
                    Max Calories (kcal)
                    <input
                      id="calories"
                      inputMode="numeric"
                      type="number"
                      min="1"
                      max="3000"
                      placeholder="e.g. 600"
                      value={target}
                      onChange={(event) => setTarget(event.target.value)}
                      className="h-12 rounded-xl border border-[#d5ded4] bg-[#fbfcf9] px-4 text-sm font-medium outline-none transition focus:border-[#244b35] focus:ring-4 focus:ring-[#244b35]/15"
                    />
                  </label>

                  <label className="grid gap-2 text-xs font-bold text-[#35412c]" htmlFor="protein">
                    Min Protein (g)
                    <input
                      id="protein"
                      inputMode="numeric"
                      type="number"
                      min="0"
                      max="300"
                      placeholder="e.g. 25"
                      value={minProtein}
                      onChange={(event) => setMinProtein(event.target.value)}
                      className="h-12 rounded-xl border border-[#d5ded4] bg-[#fbfcf9] px-4 text-sm font-medium outline-none transition focus:border-[#244b35] focus:ring-4 focus:ring-[#244b35]/15"
                    />
                  </label>

                  <Button
                    className="h-12 rounded-xl bg-[#244b35] px-6 text-sm font-bold text-white shadow-xs transition hover:bg-[#1a3726]"
                    onClick={() =>
                      document.getElementById('menu-results-grid')?.scrollIntoView({ behavior: 'smooth' })
                    }
                  >
                    <Search className="size-4 mr-1.5" /> Filter Meals
                  </Button>
                </div>

                {/* Quick Protein Preset Buttons */}
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#eef2eb] pt-4 text-xs">
                  <span className="font-semibold text-[#465b4c]">Quick protein presets:</span>
                  {[
                    { label: 'Any', value: '0' },
                    { label: '15g+ protein', value: '15' },
                    { label: '25g+ protein', value: '25' },
                    { label: '35g+ high protein', value: '35' },
                    { label: '50g+ athlete level', value: '50' },
                  ].map((preset) => {
                    const active =
                      (preset.value === '0' && (!minProtein || minProtein === '0')) ||
                      minProtein === preset.value
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setMinProtein(preset.value === '0' ? '' : preset.value)}
                        className={`relative rounded-full px-3 py-1 font-bold transition-all ${
                          active
                            ? 'bg-[#244b35] text-white shadow-xs'
                            : 'border border-[#d5ded4] bg-[#fbfcf9] text-[#465b4c] hover:border-[#244b35] hover:text-[#17251c]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    )
                  })}
                </div>
              </section>

              {/* Menu Results Grid */}
              <section id="menu-results-grid" aria-labelledby="results-heading">
                <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#465b4c]">Shortlist</p>
                    <h2 id="results-heading" className="mt-1 text-3xl font-black tracking-[-0.05em]">
                      Meals that fit your goals
                    </h2>
                  </div>
                  <p className="text-sm text-[#465b4c]">
                    Under {targetCalories} kcal
                    {minProteinTarget > 0 ? ` · At least ${minProteinTarget}g protein` : ''}
                  </p>
                </div>

                {archiveLoading && (
                  <p className="mb-4 text-sm text-[#465b4c]" role="status">
                    Loading 21,618 menu items into fast client cache…
                  </p>
                )}

                {archiveError && (
                  <p className="mb-4 rounded-xl border border-[#fed7d7] bg-[#fff5f5] px-4 py-3 text-sm text-[#8b302b]" role="alert">
                    {archiveError}
                  </p>
                )}

                {archiveResult.truncated && (
                  <p className="mb-4 text-xs font-semibold text-[#465b4c]">
                    Showing top 60 matching meals. Select a specific chain or keyword to refine.
                  </p>
                )}

                {matches.length === 0 && !archiveLoading ? (
                  <div className="rounded-3xl border border-dashed border-[#d5ded4] bg-white p-10 text-center">
                    <Flame aria-hidden="true" className="mx-auto mb-3 text-[#465b4c]" />
                    <p className="font-bold text-[#17251c]">No restaurant meals matched your target range.</p>
                    <p className="mt-1 text-sm text-[#465b4c]">
                      Try increasing your max calories or lowering minimum protein.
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
                              <p className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-[#465b4c]">
                                {item.restaurant}
                              </p>
                              <h3 className="text-base font-black leading-tight tracking-[-0.03em] text-[#17251c]">
                                <a
                                  href={`/restaurants/${item.restaurantSlug}/${item.seoSlug}`}
                                  className="rounded-sm underline decoration-transparent underline-offset-4 transition hover:decoration-[#244b35]"
                                >
                                  {item.title}
                                </a>
                              </h3>
                            </div>

                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              type="button"
                              aria-label={`${isSaved ? 'Remove' : 'Save'} ${item.title}`}
                              onClick={() => toggleSaved(item)}
                              className="rounded-full bg-[#f7f8f4] p-2 text-[#244b35] transition hover:bg-[#eef2eb]"
                            >
                              <Heart size={18} fill={isSaved ? 'currentColor' : 'none'} />
                            </motion.button>
                          </div>

                          <div className="mt-4 flex items-center gap-2">
                            <span className="grid size-8 place-items-center rounded-full bg-[#eef7f0] text-[#244b35]">
                              <Flame size={15} />
                            </span>
                            <span className="text-2xl font-black tracking-[-0.05em] text-[#17251c]">
                              {item.calories ?? '—'}
                            </span>
                            <span className="text-xs text-[#465b4c]">kcal</span>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#eef2eb] pt-3">
                            <Macro
                              label="Protein"
                              value={item.protein}
                              highlight={
                                minProteinTarget > 0 &&
                                item.protein !== null &&
                                item.protein >= minProteinTarget
                              }
                            />
                            <Macro label={item.carbsLabel ?? 'Carbs'} value={item.carbs} />
                            <Macro label="Fat" value={item.fat} />
                          </div>

                          {/* Nutrition details & Log Button */}
                          <div className="mt-4 flex items-center justify-between border-t border-[#eef2eb] pt-3">
                            <span className="text-[11px] font-bold text-[#708b76]">
                              {item.servingSize || 'Standard portion'}
                            </span>

                            <Button
                              size="sm"
                              disabled={loggingItemId === item.id || item.calories === null}
                              onClick={() => void logArchiveItem(item)}
                              className="h-8 rounded-lg bg-[#244b35] px-3 text-xs font-bold text-white transition hover:bg-[#1a3726] shadow-2xs"
                            >
                              {loggingItemId === item.id ? 'Logging…' : 'Log to Diary'}
                            </Button>
                          </div>
                        </motion.article>
                      )
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* Tab 2: Photo AI Nutrition Analysis */}
          {activeTab === 'photo-analysis' && (
            <div className="mt-8 space-y-8">
              <div className="rounded-[2rem] border border-[#d5ded4] bg-white p-6 sm:p-8 shadow-xs">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black uppercase tracking-[0.18em] text-[#244b35]">
                      Vision AI Nutrition Engine
                    </span>
                    <h2 className="mt-1 text-2xl font-black tracking-[-0.04em] text-[#17251c] sm:text-3xl">
                      Instant Meal Photo Nutrition Scanner
                    </h2>
                    <p className="mt-1 text-xs text-[#465b4c] sm:text-sm">
                      Take or upload a photo of your plate for immediate calorie, macro, and micronutrient breakdown.
                    </p>
                  </div>
                  {!isProState && (
                    <Button
                      size="sm"
                      onClick={() => setShowProOfferModal(true)}
                      className="rounded-xl bg-[#244b35] text-xs font-bold text-white hover:bg-[#1a3726]"
                    >
                      <Crown className="size-3.5 mr-1" /> Get Unlimited Scans
                    </Button>
                  )}
                </div>

                <MealPhotoAnalyzer
                  isPro={isProState}
                  onLogMeal={(meal) => postDiary({ type: 'entry', source: 'photo', ...meal })}
                />
              </div>
            </div>
          )}

          {/* Tab 3: Daily Macro Diary (Pro) */}
          {activeTab === 'diary' && (
            <div className="mt-8">
              <ProDailyDiary
                isPro={isProState}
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

          {/* Tab 4: AI Smart Swaps */}
          {activeTab === 'smart-swaps' && (
            <div className="mt-8 space-y-6">
              <section className="rounded-[2rem] border border-[#d5ded4] bg-white p-6 sm:p-8 shadow-xs">
                <div className="flex items-center gap-2">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-[#ecf8d6] text-[#244b35]">
                    <Zap className="size-4" />
                  </div>
                  <div>
                    <span className="text-xs font-black uppercase tracking-[0.18em] text-[#244b35]">
                      Smart Calorie Slasher
                    </span>
                    <h2 className="text-2xl font-black tracking-[-0.04em] text-[#17251c]">
                      Fast Food AI Smart Swaps
                    </h2>
                  </div>
                </div>
                <p className="mt-2 text-xs text-[#465b4c] sm:text-sm">
                  Eat at your favorite chains while cutting 400-700 calories and boosting protein automatically.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    {
                      chain: 'Chick-fil-A',
                      standard: 'Chick-fil-A Sandwich Combo (960 kcal · 32g P)',
                      swap: '12-ct Grilled Nuggets + Side Salad (320 kcal · 38g P)',
                      saved: '640 kcal saved · +6g protein',
                    },
                    {
                      chain: "McDonald's",
                      standard: 'Big Mac + Large Fries (1,080 kcal · 29g P)',
                      swap: 'Double Cheeseburger (no mayo) + Apples (430 kcal · 25g P)',
                      saved: '650 kcal saved',
                    },
                    {
                      chain: 'Chipotle',
                      standard: 'Carnitas Burrito with Sour Cream (1,140 kcal · 42g P)',
                      swap: 'Chicken Salad Bowl + Pinto & Fajitas (460 kcal · 48g P)',
                      saved: '680 kcal saved · +6g protein',
                    },
                    {
                      chain: 'Starbucks',
                      standard: 'White Chocolate Mocha + Muffin (820 kcal · 11g P)',
                      swap: 'Iced Americano + Egg White Bites (210 kcal · 14g P)',
                      saved: '610 kcal saved',
                    },
                    {
                      chain: 'Panda Express',
                      standard: 'Orange Chicken + Fried Rice (1,010 kcal · 31g P)',
                      swap: 'Mushroom Chicken + Super Greens (310 kcal · 24g P)',
                      saved: '700 kcal saved',
                    },
                    {
                      chain: 'Subway',
                      standard: 'Footlong Meatball Marinara (960 kcal · 42g P)',
                      swap: '6-inch Turkey Breast Protein Bowl (280 kcal · 26g P)',
                      saved: '680 kcal saved',
                    },
                  ].map((item) => (
                    <div
                      key={item.chain}
                      className="flex flex-col justify-between rounded-2xl border border-[#eef2eb] bg-[#fbfcf9] p-4 shadow-2xs"
                    >
                      <div>
                        <span className="rounded-md bg-[#244b35] px-2 py-0.5 text-[10px] font-black uppercase text-white">
                          {item.chain}
                        </span>
                        <div className="mt-3">
                          <p className="text-xs font-bold text-red-700 line-through">{item.standard}</p>
                          <p className="mt-1 text-sm font-black text-[#244b35]">{item.swap}</p>
                        </div>
                      </div>
                      <div className="mt-3 rounded-xl bg-[#ecf8d6] px-3 py-1.5 text-center text-xs font-extrabold text-[#244b35]">
                        {item.saved}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* Tab 5: Pro Membership Pricing */}
          {activeTab === 'pricing' && (
            <div className="mt-8 space-y-8">
              <FitMenuPricing />
            </div>
          )}

          {/* Footer */}
          <FitMenuFooter />
        </main>
      </div>

      {/* Recommended Pro Offer Paywall Modal */}
      <ProOfferModal
        isOpen={showProOfferModal}
        onClose={() => {
          sessionStorage.setItem('fitmenu_pro_offer_dismissed', 'true')
          setShowProOfferModal(false)
        }}
        onUpgradeSuccess={() => {
          setIsProState(true)
          setShowProOfferModal(false)
        }}
        userEmail={userEmail}
      />
    </div>
  )
}
