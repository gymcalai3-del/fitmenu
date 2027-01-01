'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Check, Sparkles, Zap } from 'lucide-react'
import { FitMenuPricingPlans } from '@/components/fitmenu-pricing-plans'
import { ARCHIVE_MENU_ITEM_COUNT } from '@/lib/menu-types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

const featureRows = [
  { feature: 'Restaurant menus, calories, and basic macros', free: 'Browse free', pro: 'Browse free' },
  { feature: 'AI meal photo analysis & calorie estimates', free: '1 free scan / week', pro: 'Up to 10 scans / day' },
  { feature: 'Advanced nutrition details and serving sizes', free: '—', pro: 'Unlock all published nutrition details' },
  { feature: 'Daily calorie and protein diary', free: '—', pro: 'Set targets and log meals from menus or photos' },
]

const interactiveScenarios = [
  {
    id: 'cfa',
    restaurant: 'Chick-fil-A',
    userPrompt: 'Late dinner after workout. Need high protein under 400 kcal.',
    aiResponse: '12-ct Grilled Nuggets + Side Salad. 320 kcal & 38g protein. Saves 640 kcal over sandwich combo.',
    inputPrompt: 'Find high-protein meals under 400 kcal at Chick-fil-A',
    standard: {
      name: 'Chick-fil-A Sandwich + Med Fries',
      calories: 960,
      protein: 32,
    },
    smart: {
      name: '12-ct Grilled Nuggets + Side Salad',
      calories: 320,
      protein: 38,
      savedCal: 640,
      gainedProtein: 6,
    },
  },
  {
    id: 'mcd',
    restaurant: "McDonald's",
    userPrompt: 'Quick drive-thru stop. Keep fat low but keep protein above 25g.',
    aiResponse: 'Double Cheeseburger (no mayo) + Apple Slices. 430 kcal & 25g protein. 650 kcal saved.',
    inputPrompt: 'What is the best macro pick at McDonald’s right now?',
    standard: {
      name: 'Big Mac + Large Fries',
      calories: 1080,
      protein: 29,
    },
    smart: {
      name: 'Double Cheeseburger (no mayo)',
      calories: 430,
      protein: 25,
      savedCal: 650,
      gainedProtein: -4,
    },
  },
  {
    id: 'chipotle',
    restaurant: 'Chipotle',
    userPrompt: 'I love Chipotle burritos but they have 1,100+ calories. Any swap?',
    aiResponse: 'Chicken Salad Bowl + Pinto Beans & Fajita Veggies: 460 kcal, 48g protein. 680 kcal saved instantly.',
    inputPrompt: 'How do I order high-protein low-cal at Chipotle?',
    standard: {
      name: 'Carnitas Burrito + Rice & Sour Cream',
      calories: 1140,
      protein: 42,
    },
    smart: {
      name: 'Chicken Salad Bowl + Fajitas',
      calories: 460,
      protein: 48,
      savedCal: 680,
      gainedProtein: 6,
    },
  },
]

export function FitMenuHero() {
  const [activeScenarioIndex, setActiveScenarioIndex] = useState(0)

  // Auto rotate scenarios smoothly every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveScenarioIndex((prev) => (prev + 1) % interactiveScenarios.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const scenario = interactiveScenarios[activeScenarioIndex]

  return (
    <section id="top" className="grid gap-6 pb-6 pt-0 sm:gap-8 sm:pb-10 sm:pt-4 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-10 lg:pb-14 lg:pt-8">
      {/* Left Column: Hero Content */}
      <div className="py-0 sm:py-4">
        {/* Top Announcement Pill */}
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#cbe1a8] bg-[#ecf8d6] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#244b35] shadow-xs sm:mb-5 sm:px-3.5 sm:py-1.5 sm:text-xs">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#244b35] opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-[#244b35]" />
          </span>
          <Sparkles aria-hidden="true" className="size-3.5" />
          <span>NEW: AI SMART SWAPS & LIVE NUTRITION</span>
        </div>

        <h1 className="max-w-2xl text-[2rem] font-black leading-[1.05] tracking-[-0.04em] text-[#17251c] sm:text-5xl sm:leading-[1.02] lg:text-6xl lg:leading-[0.98]">
          See the calories and protein in any restaurant meal, <span className="text-[#244b35]">in seconds.</span>
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#465b4c] sm:mt-4 sm:text-base sm:leading-7">
          Search 21,618+ restaurant meals or analyze your plate with AI in seconds. Start free, upgrade anytime for daily tracking and unlimited scans.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-7 sm:gap-3.5">
          <a
            href="#menu"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#244b35] px-5 text-xs font-black text-white shadow-md shadow-[#244b35]/15 transition hover:bg-[#1a3726] hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f8f4] focus-visible:ring-[#244b35] sm:min-h-12 sm:px-6 sm:text-sm"
          >
            Find a meal <ArrowRight aria-hidden="true" className="size-4" />
          </a>

          <span className="inline-flex items-center gap-2 rounded-xl border border-[#d5ded4] bg-white px-3.5 py-2 text-xs font-semibold text-[#465b4c] shadow-xs">
            <span className="size-1.5 rounded-full bg-[#244b35]" />
            {String(ARCHIVE_MENU_ITEM_COUNT).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} meals indexed
          </span>
        </div>
      </div>

      {/* Right Column: Clean Fresh Live AI Swap Showcase */}
      <div className="relative overflow-hidden rounded-[2rem] border border-[#d5ded4] bg-white p-4 text-[#17251c] shadow-sm sm:p-6">
        {/* Soft Ambient Background Accent */}
        <div className="absolute -right-16 -top-16 size-60 rounded-full bg-[#244b35]/5 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 size-60 rounded-full bg-[#708b76]/10 blur-3xl pointer-events-none" />

        {/* Top Header inside Container */}
        <div className="relative mb-4 flex items-center justify-between border-b border-[#eef2eb] pb-3">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-md bg-[#244b35] text-white">
              <Zap className="size-3.5 fill-current" />
            </span>
            <span className="text-xs font-bold tracking-tight text-[#17251c]">FitMenu Live AI Swap</span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-[#cbe1a8] bg-[#ecf8d6] px-2.5 py-0.5 text-[10px] font-bold text-[#244b35]">
            <span className="size-1.5 rounded-full bg-[#244b35]" />
            <span>{scenario.restaurant}</span>
          </div>
        </div>

        {/* Conversational Bubble 1: User Craving / Goal */}
        <div className="relative mb-3 rounded-2xl border border-[#fed7d7] bg-[#fff8f8] p-3.5 shadow-xs">
          <div className="flex items-start gap-2.5">
            <span className="mt-1 size-2 shrink-0 rounded-full bg-[#e66767]" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8b302b]">Your Craving / Goal</p>
              <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#17251c] leading-snug">
                {`"${scenario.userPrompt}"`}
              </p>
            </div>
          </div>
        </div>

        {/* Conversational Bubble 2: AI Smart Pick Solution */}
        <div className="relative mb-3.5 rounded-2xl border-2 border-[#244b35] bg-[#f8faf6] p-4 text-[#17251c] shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#244b35]">
              <Check className="size-4 stroke-[3] text-[#244b35]" />
              FitMenu Smart Pick
            </span>
            <span className="rounded-full bg-[#244b35] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
              -{scenario.smart.savedCal} kcal saved
            </span>
          </div>

          <h3 className="mt-1.5 text-base sm:text-lg font-black text-[#17251c]">
            {scenario.smart.name}
          </h3>

          <p className="mt-1 text-xs text-[#465b4c] leading-relaxed">
            {scenario.aiResponse}
          </p>

          <div className="mt-3 flex items-center justify-between border-t border-[#e2e8dc] pt-2.5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-[#244b35]">{scenario.smart.calories}</span>
              <span className="text-xs font-bold uppercase text-[#465b4c]">kcal</span>
              <span className="text-[#a3b88b]">•</span>
              <span className="text-2xl sm:text-3xl font-black text-[#244b35]">{scenario.smart.protein}g</span>
              <span className="text-xs font-bold uppercase text-[#465b4c]">Protein</span>
            </div>

            <div className="text-right text-[11px] text-[#465b4c]">
              <span>Replaces: </span>
              <span className="font-bold line-through text-[#8b302b]">{scenario.standard.calories} kcal</span>
            </div>
          </div>
        </div>

        {/* Clean Footer Input Bar */}
        <div className="flex items-center justify-between gap-3 rounded-full border border-[#d5ded4] bg-[#f7f8f4] px-4 py-2 text-xs text-[#17251c] shadow-xs">
          <div className="flex items-center gap-2 truncate">
            <span className="size-1.5 rounded-full bg-[#244b35]" />
            <span className="truncate text-[11px] sm:text-xs font-medium text-[#465b4c]">
              {scenario.inputPrompt}
            </span>
          </div>

          <a
            href="#menu"
            className="shrink-0 font-bold text-[#244b35] hover:underline"
          >
            Search →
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
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#465b4c]">Your next better choice starts here</p>
          <h2 id="pricing-heading" className="mt-2 text-3xl font-black tracking-[-0.055em] text-[#17251c] sm:text-4xl">Start free. Get more from every meal with Pro.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#465b4c]">Free includes restaurant menus, calories and basic macros. Pro unlocks advanced nutrition, daily tracking, personalized targets and photo estimates.</p>
        </div>
        <a href="/pro" className="inline-flex min-h-10 w-fit items-center gap-2 text-sm font-bold text-[#244b35] underline decoration-[#244b35]/40 underline-offset-4 transition hover:text-[#1a3726] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]">
          Pro dashboard <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      </div>

      <ul className="mt-6 grid items-stretch gap-4 lg:grid-cols-3">
        <li className="list-none h-full flex flex-col">
          <Card className="relative flex h-full flex-col justify-between rounded-2xl border border-[#d5ded4] bg-white p-6 sm:p-7 text-[#17251c] shadow-xs">
            <CardHeader className="p-0">
              <div className="flex flex-col gap-3 self-stretch">
                <span className="text-xs font-black uppercase tracking-[0.15em] text-[#465b4c]">
                  FitMenu Free
                </span>
                <CardTitle className="text-2xl font-black tracking-tight text-[#17251c]">
                  Free forever
                </CardTitle>
                <CardDescription className="text-sm font-normal text-[#465b4c]">
                  Everything you need to find a meal that fits—without a subscription.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col flex-1 gap-5 p-0 mt-6">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl sm:text-5xl font-black text-[#17251c] tracking-[-0.06em]">
                  $0
                </span>
                <span className="text-[#465b4c] text-sm font-semibold">
                  / forever
                </span>
              </div>

              <div className="rounded-xl border border-transparent bg-[#f7f8f4] px-3 py-2 text-xs leading-5 text-[#465b4c]">
                <p className="font-medium">No credit card required. Free search & menu browsing.</p>
              </div>

              <Separator className="bg-[#eef2eb] my-1" />

              <ul className="flex flex-col gap-3 flex-1 text-sm text-[#17251c]">
                {featureRows.filter((row) => row.free !== '—').map((row) => (
                  <li key={row.feature} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#244b35] text-white">
                      <Check className="size-2.5" strokeWidth={3.5} />
                    </span>
                    <span className="leading-snug text-[#465b4c]">{row.feature}: <strong className="text-[#17251c]">{row.free}</strong></span>
                  </li>
                ))}
              </ul>

              <a
                href="#menu"
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#d5ded4] bg-[#f7f8f4] text-[#17251c] hover:bg-[#eef2eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#244b35] text-sm font-black transition"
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
