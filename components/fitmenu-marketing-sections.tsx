'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Check, Sparkles, Zap, Flame, ShieldCheck, ChevronRight, TrendingDown } from 'lucide-react'
import { FitMenuPricingPlans } from '@/components/fitmenu-pricing-plans'
import { ARCHIVE_MENU_ITEM_COUNT } from '@/lib/menu-types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

const featureRows = [
  { feature: 'Restaurant menus, calories, and basic macros', free: 'Browse free', pro: 'Browse free' },
  { feature: 'Advanced macro filters (Protein, Carbs, Fat)', free: '—', pro: 'Filter by exact protein, carbs & fat' },
  { feature: 'AI meal photo analysis & calorie estimates', free: '1 free scan / week', pro: 'Up to 10 scans / day' },
  { feature: 'Advanced nutrition details and serving sizes', free: '—', pro: 'Unlock all published nutrition details' },
  { feature: 'Daily calorie and protein diary', free: '—', pro: 'Set targets and log meals from menus or photos' },
]

const interactiveScenarios = [
  {
    id: 'cfa',
    restaurant: 'Chick-fil-A',
    category: 'High Protein Post-Workout',
    userPrompt: 'Late dinner after gym. Need maximum protein under 400 kcal.',
    strategy: 'Swapped breaded fried sandwich & fries for 12-ct grilled nuggets & crisp superfood salad.',
    standard: {
      name: 'Chick-fil-A Sandwich + Med Fries',
      calories: 960,
      protein: 32,
      carbs: 95,
      fat: 46,
    },
    smart: {
      name: '12-ct Grilled Nuggets + Side Salad',
      calories: 320,
      protein: 38,
      carbs: 14,
      fat: 11,
      savedCal: 640,
      gainedProtein: 6,
    },
  },
  {
    id: 'chipotle',
    restaurant: 'Chipotle',
    category: 'Clean Macro Cut',
    userPrompt: 'Craving a Chipotle burrito but want to stay in a strict calorie deficit.',
    strategy: 'Swapped 320 kcal flour tortilla & sour cream for salad greens, pinto beans, and double fajitas.',
    standard: {
      name: 'Carnitas Burrito + Rice & Sour Cream',
      calories: 1140,
      protein: 42,
      carbs: 118,
      fat: 48,
    },
    smart: {
      name: 'Chicken Salad Bowl + Pinto & Fajitas',
      calories: 460,
      protein: 48,
      carbs: 42,
      fat: 14,
      savedCal: 680,
      gainedProtein: 6,
    },
  },
  {
    id: 'mcd',
    restaurant: "McDonald's",
    category: 'Quick Drive-Thru',
    userPrompt: 'Quick drive-thru stop. Keep calories low but protein above 25g.',
    strategy: 'Selected lean beef patties with no heavy sauce + fresh fruit side instead of large oil-fried fries.',
    standard: {
      name: 'Big Mac + Large French Fries',
      calories: 1080,
      protein: 29,
      carbs: 112,
      fat: 58,
    },
    smart: {
      name: 'Double Cheeseburger (no mayo) + Fruit',
      calories: 430,
      protein: 25,
      carbs: 38,
      fat: 19,
      savedCal: 650,
      gainedProtein: -4,
    },
  },
  {
    id: 'starbucks',
    restaurant: 'Starbucks',
    category: 'Breakfast On-the-Go',
    userPrompt: 'Need morning coffee and breakfast with under 300 kcal and 20g+ protein.',
    strategy: 'Swapped sugar-loaded pastry & latte for egg white bites & unsweetened iced Americano with splash of almond milk.',
    standard: {
      name: 'Caramel Macchiato + Sausage Croissant',
      calories: 780,
      protein: 21,
      carbs: 82,
      fat: 41,
    },
    smart: {
      name: 'Egg White Bites + Iced Americano',
      calories: 185,
      protein: 20,
      carbs: 13,
      fat: 7,
      savedCal: 595,
      gainedProtein: -1,
    },
  },
]

export function FitMenuHero() {
  const [activeScenarioIndex, setActiveScenarioIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  // Auto rotate scenarios smoothly every 6 seconds unless user is interacting
  useEffect(() => {
    if (isPaused) return
    const timer = setInterval(() => {
      setActiveScenarioIndex((prev) => (prev + 1) % interactiveScenarios.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [isPaused])

  const scenario = interactiveScenarios[activeScenarioIndex]
  const calorieSavingsPercent = Math.round((scenario.smart.savedCal / scenario.standard.calories) * 100)

  return (
    <section id="top" className="grid gap-6 pb-6 pt-0 sm:gap-8 sm:pb-10 sm:pt-4 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-10 lg:pb-14 lg:pt-8">
      {/* Left Column: Hero Content (Restored to original full impactful typography) */}
      <div className="py-0 sm:py-4">
        {/* Top Announcement Pill */}
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#cbe1a8] bg-[#ecf8d6] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#244b35] shadow-xs sm:mb-5 sm:px-3.5 sm:py-1.5 sm:text-xs">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#244b35] opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-[#244b35]" />
          </span>
          <Sparkles aria-hidden="true" className="size-3.5" />
          <span>AI SMART SWAPS & REAL-TIME NUTRITION</span>
        </div>

        <h1 className="max-w-2xl text-[2rem] font-extrabold leading-[1.06] tracking-[-0.035em] text-[#17251c] sm:text-5xl sm:leading-[1.03] lg:text-6xl lg:leading-[0.99]">
          See the calories and protein in any restaurant meal, <span className="text-[#244b35]">in seconds.</span>
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#465b4c] font-normal sm:mt-4 sm:text-base sm:leading-7">
          Search 21,618+ verified restaurant meals or analyze your plate with AI in seconds. Start free, upgrade anytime for daily tracking and unlimited scans.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-7 sm:gap-3.5">
          <a
            href="#menu"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#244b35] px-5 text-xs font-bold text-white shadow-md shadow-[#244b35]/15 transition hover:bg-[#1a3726] hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f8f4] focus-visible:ring-[#244b35] sm:min-h-12 sm:px-6 sm:text-sm"
          >
            Find a meal <ArrowRight aria-hidden="true" className="size-4" />
          </a>

          <span className="inline-flex items-center gap-2 rounded-xl border border-[#d5ded4] bg-white px-3.5 py-2 text-xs font-medium text-[#465b4c] shadow-xs">
            <span className="size-1.5 rounded-full bg-[#244b35]" />
            {String(ARCHIVE_MENU_ITEM_COUNT).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} meals indexed
          </span>
        </div>
      </div>

      {/* Right Column: Ultra-Professional Live AI Swap Terminal (Compact, Sleek & Reduced Size) */}
      <div
        className="relative mx-auto w-full max-w-[460px] overflow-hidden rounded-2xl sm:rounded-[1.5rem] border border-[#d5ded4] bg-white p-3.5 sm:p-4.5 text-[#17251c] shadow-sm transition lg:mx-0 lg:ml-auto"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Soft Ambient Background Glow */}
        <div className="absolute -right-20 -top-20 size-72 rounded-full bg-[#244b35]/5 blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 size-72 rounded-full bg-[#ecf8d6]/50 blur-3xl pointer-events-none" />

        {/* Top Header with Status & Mode */}
        <div className="relative mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#eef2eb] pb-2">
          <div className="flex items-center gap-2">
            <span className="grid size-5.5 place-items-center rounded-lg bg-[#244b35] text-white shadow-xs">
              <Zap className="size-3 fill-current" />
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold tracking-tight text-[#17251c]">FitMenu AI Smart Swap</span>
              <span className="rounded-md bg-[#eef7f0] px-1.5 py-0.5 text-[9px] font-bold text-[#244b35] uppercase tracking-wider">
                Live Simulator
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#60685d]">
            <ShieldCheck className="size-3.5 text-[#244b35]" />
            <span>Verified Nutrition</span>
          </div>
        </div>

        {/* Interactive Restaurant Switcher Tabs */}
        <div className="relative mb-2.5 flex items-center gap-1 overflow-x-auto pb-0.5 no-scrollbar">
          {interactiveScenarios.map((sc, idx) => {
            const isActive = idx === activeScenarioIndex
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setActiveScenarioIndex(idx)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] sm:text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#244b35] text-white shadow-xs'
                    : 'bg-[#f7f8f4] text-[#465b4c] hover:bg-[#eef2eb] hover:text-[#17251c]'
                }`}
              >
                <span>{sc.restaurant}</span>
                {isActive && (
                  <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[9px] font-bold text-white">
                    -{sc.smart.savedCal} kcal
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* User Prompt Box */}
        <div className="relative mb-2 rounded-lg sm:rounded-xl border border-[#e2e8dc] bg-[#fbfcf9] p-2.5 shadow-2xs">
          <div className="flex items-start gap-2">
            <span className="mt-1 size-1.5 shrink-0 rounded-full bg-[#244b35]" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#60685d]">User Goal</span>
                <span className="rounded-md bg-[#ecf8d6] px-1.5 py-0.2 text-[9px] font-bold text-[#244b35]">
                  {scenario.category}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-[#17251c] leading-snug">
                &ldquo;{scenario.userPrompt}&rdquo;
              </p>
            </div>
          </div>
        </div>

        {/* Side-by-Side Before vs. After Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={scenario.id}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.18 }}
            className="space-y-2"
          >
            {/* Standard Order (Before) */}
            <div className="rounded-lg sm:rounded-xl border border-[#eedad8] bg-[#fffcfc] p-2 sm:p-2.5 text-xs">
              <div className="flex items-center justify-between text-[#8b302b]">
                <span className="text-[9px] font-bold uppercase tracking-wider">Traditional Order</span>
                <span className="font-semibold text-[10px] sm:text-[11px] line-through text-[#8b302b]/80">
                  {scenario.standard.calories} kcal
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2">
                <p className="font-medium text-[#17251c] text-[11px] sm:text-xs truncate">{scenario.standard.name}</p>
                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-[#60685d] shrink-0 font-medium">
                  <span>{scenario.standard.protein}g protein</span>
                  <span>·</span>
                  <span>{scenario.standard.fat}g fat</span>
                </div>
              </div>
            </div>

            {/* Smart Swap (After - Highlighted) */}
            <div className="relative rounded-xl sm:rounded-2xl border-[1.5px] border-[#244b35] bg-[#f8faf6] p-3 text-[#17251c] shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#244b35]">
                  <Check className="size-3.5 stroke-[3] text-[#244b35]" />
                  FitMenu Smart Pick
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#244b35] px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-white">
                  <TrendingDown className="size-3" /> -{scenario.smart.savedCal} kcal ({calorieSavingsPercent}% less)
                </span>
              </div>

              <h3 className="mt-1 text-sm sm:text-base font-bold text-[#17251c]">
                {scenario.smart.name}
              </h3>

              <p className="mt-0.5 text-[11px] sm:text-xs text-[#465b4c] leading-normal font-normal">
                {scenario.strategy}
              </p>

              {/* Macro Bar Counters */}
              <div className="mt-2.5 flex items-center justify-between border-t border-[#e2e8dc] pt-2">
                <div className="flex items-baseline gap-2">
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl sm:text-2xl font-extrabold text-[#244b35]">{scenario.smart.calories}</span>
                    <span className="text-[10px] font-semibold uppercase text-[#465b4c]">kcal</span>
                  </div>
                  <span className="text-[#a3b88b]">•</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-xl sm:text-2xl font-extrabold text-[#244b35]">{scenario.smart.protein}g</span>
                    <span className="text-[10px] font-semibold uppercase text-[#465b4c]">Protein</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="rounded-md bg-[#eef7f0] border border-[#cbe0d0] px-1.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-[#244b35]">
                    {scenario.smart.gainedProtein >= 0 ? `+${scenario.smart.gainedProtein}g` : `${scenario.smart.gainedProtein}g`} Protein
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Footer Interactive Search Bar */}
        <div className="mt-2.5 flex items-center justify-between gap-2.5 rounded-full border border-[#d5ded4] bg-[#f7f8f4] px-3.5 py-1.5 text-xs text-[#17251c] shadow-2xs">
          <div className="flex items-center gap-1.5 truncate">
            <span className="size-1.5 rounded-full bg-[#244b35]" />
            <span className="truncate text-[10px] sm:text-[11px] font-normal text-[#465b4c]">
              Explore all macro-friendly swaps for {scenario.restaurant}
            </span>
          </div>

          <a
            href="#menu"
            className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#244b35] hover:underline"
          >
            <span>Search</span>
            <ChevronRight className="size-3" />
          </a>
        </div>
      </div>
    </section>
  )
}

export function FitMenuPricing({ isPro }: { isPro?: boolean }) {
  return (
    <section id="pricing" className="my-10 scroll-mt-6 rounded-[1.75rem] border border-[#d5ded4] bg-white p-5 text-[#17251c] shadow-xs sm:p-8 lg:p-10" aria-labelledby="pricing-heading">
      <div className="flex flex-col gap-5 border-b border-[#eef2eb] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#465b4c]">Your next better choice starts here</p>
          <h2 id="pricing-heading" className="mt-2 text-3xl font-extrabold tracking-[-0.04em] text-[#17251c] sm:text-4xl">Start free. Get more from every meal with Pro.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#465b4c] font-normal">Free includes restaurant menus, calories and basic macros. Pro unlocks advanced nutrition, daily tracking, personalized targets and photo estimates.</p>
        </div>
        <a href="/pro" className="inline-flex min-h-10 w-fit items-center gap-2 text-sm font-semibold text-[#244b35] underline decoration-[#244b35]/40 underline-offset-4 transition hover:text-[#1a3726] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]">
          Pro dashboard <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      </div>

      <ul className="mt-6 grid items-stretch gap-4 lg:grid-cols-3">
        <li className="list-none h-full flex flex-col">
          <Card className="relative flex h-full flex-col justify-between rounded-2xl border border-[#d5ded4] bg-white p-6 sm:p-7 text-[#17251c] shadow-xs">
            <CardHeader className="p-0">
              <div className="flex flex-col gap-3 self-stretch">
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#465b4c]">
                  FitMenu Free
                </span>
                <CardTitle className="text-2xl font-bold tracking-tight text-[#17251c]">
                  Free forever
                </CardTitle>
                <CardDescription className="text-sm font-normal text-[#465b4c]">
                  Everything you need to find a meal that fits—without a subscription.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col flex-1 gap-5 p-0 mt-6">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl sm:text-5xl font-extrabold text-[#17251c] tracking-[-0.04em]">
                  $0
                </span>
                <span className="text-[#465b4c] text-sm font-medium">
                  / forever
                </span>
              </div>

              <div className="rounded-xl border border-transparent bg-[#f7f8f4] px-3 py-2 text-xs leading-5 text-[#465b4c]">
                <p className="font-normal">No credit card required. Free search & menu browsing.</p>
              </div>

              <Separator className="bg-[#eef2eb] my-1" />

              <ul className="flex flex-col gap-3 flex-1 text-sm text-[#17251c]">
                {featureRows.filter((row) => row.free !== '—').map((row) => (
                  <li key={row.feature} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#244b35] text-white">
                      <Check className="size-2.5" strokeWidth={3.5} />
                    </span>
                    <span className="leading-snug text-[#465b4c] font-normal">{row.feature}: <strong className="text-[#17251c] font-semibold">{row.free}</strong></span>
                  </li>
                ))}
              </ul>

              <a
                href="#menu"
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#d5ded4] bg-[#f7f8f4] text-[#17251c] hover:bg-[#eef2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#244b35] text-sm font-bold transition"
              >
                Browse menus free
              </a>
            </CardContent>
          </Card>
        </li>

        <FitMenuPricingPlans isPro={isPro} />
      </ul>
    </section>
  )
}
