'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowDown, ArrowRight, Check, Sparkles, Activity, Volume2, Search, Zap, Flame } from 'lucide-react'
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
    inputVoicePrompt: 'Find high-protein meals under 400 kcal at Chick-fil-A',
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
    inputVoicePrompt: 'What is the best macro pick at McDonald’s right now?',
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
    inputVoicePrompt: 'How do I order high-protein low-cal at Chipotle?',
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
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  // Auto rotate scenarios every 6 seconds if user hasn't manually interacted recently
  useEffect(() => {
    if (!isAutoPlaying) return
    const timer = setInterval(() => {
      setActiveScenarioIndex((prev) => (prev + 1) % interactiveScenarios.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [isAutoPlaying])

  const scenario = interactiveScenarios[activeScenarioIndex]

  return (
    <section id="top" className="grid gap-6 pb-6 pt-0 sm:gap-8 sm:pb-10 sm:pt-4 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-10 lg:pb-14 lg:pt-8">
      {/* Left Column: Hero Content with Staggered Entrance */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="py-0 sm:py-4"
      >
        {/* Top Interactive Announcement Pill with animated glowing dot */}
        <motion.div
          whileHover={{ scale: 1.02, x: 2 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#35412c] bg-[#151a16] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#b7ff2a] shadow-xs sm:mb-5 sm:px-3.5 sm:py-1.5 sm:text-xs"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#b7ff2a] opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-[#b7ff2a]" />
          </span>
          <Sparkles aria-hidden="true" className="size-3.5" />
          <span>NEW: AI SMART SWAPS & LIVE NUTRITION</span>
        </motion.div>

        <h1 className="max-w-2xl text-[2rem] font-black leading-[1.05] tracking-[-0.04em] sm:text-5xl sm:leading-[1.02] lg:text-6xl lg:leading-[0.98]">
          See the calories and protein in any restaurant meal, <span className="text-[#b7ff2a]">in seconds.</span>
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#b5c0b4] sm:mt-4 sm:text-base sm:leading-7">
          Search 21,618+ restaurant meals or analyze your plate with AI in seconds. Start free, upgrade anytime for daily tracking and unlimited scans.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 sm:mt-6 sm:gap-3.5">
          <motion.a
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            href="#menu"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#b7ff2a] px-5 text-xs font-black text-[#111312] shadow-md shadow-[#b7ff2a]/15 transition hover:bg-[#d1ff78] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090b0a] focus-visible:ring-[#b7ff2a] sm:min-h-12 sm:px-6 sm:text-sm"
          >
            Find a meal <ArrowRight aria-hidden="true" className="size-4" />
          </motion.a>

          <motion.span
            whileHover={{ scale: 1.02 }}
            className="inline-flex items-center gap-2 rounded-xl border border-[#303a2c] bg-[#111412] px-3 py-2 text-xs font-semibold text-[#d6dfd2]"
          >
            <span className="size-1.5 rounded-full bg-[#b7ff2a]" />
            {String(ARCHIVE_MENU_ITEM_COUNT).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} meals indexed
          </motion.span>
        </div>

        {/* Quick Restaurant Tabs with Spring Active Pill Transition */}
        <div className="mt-6 flex items-center gap-2">
          <span className="text-xs font-semibold text-[#8aa24f]">Try live swap:</span>
          <div className="flex items-center gap-1.5 rounded-xl border border-[#2a3524] bg-[#121613] p-1">
            {interactiveScenarios.map((item, idx) => {
              const active = idx === activeScenarioIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setIsAutoPlaying(false)
                    setActiveScenarioIndex(idx)
                  }}
                  className={`relative rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                    active ? 'text-[#0e1408]' : 'text-[#a2b29c] hover:text-[#f4f7f2]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="heroTabActive"
                      className="absolute inset-0 rounded-lg bg-[#b7ff2a]"
                      transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{item.restaurant}</span>
                </button>
              )
            })}
          </div>
        </div>
      </motion.div>

      {/* Right Column: 21st.dev Style Atmospheric Visual Showcase with Floating Voice/Dialog Bubbles */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-[2rem] border border-[#2e3e24] bg-gradient-to-b from-[#182613] via-[#0f170c] to-[#0a0f08] p-4 text-[#f4f7f2] shadow-[0_24px_80px_rgba(0,0,0,0.5)] sm:p-6"
      >
        {/* Ambient Top Glow & Live Counter Pill */}
        <div className="absolute -right-16 -top-16 size-64 rounded-full bg-[#b7ff2a]/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 size-64 rounded-full bg-[#629918]/15 blur-3xl pointer-events-none" />

        {/* Top Header inside Atmospheric Container */}
        <div className="relative mb-4 flex items-center justify-between border-b border-[#2b3a20] pb-3">
          <div className="flex items-center gap-2">
            <span className="grid size-6 place-items-center rounded-md bg-[#b7ff2a] text-[#111312]">
              <Zap className="size-3.5 fill-current" />
            </span>
            <span className="text-xs font-bold tracking-tight text-[#e2f0d4]">FitMenu Live AI Swap</span>
          </div>

          <motion.div
            animate={{ opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="flex items-center gap-1.5 rounded-full border border-[#3e5628] bg-[#162211] px-2.5 py-0.5 text-[10px] font-bold text-[#b7ff2a]"
          >
            <span className="size-1.5 rounded-full bg-[#b7ff2a] animate-ping" />
            <span>21,618 meals live</span>
          </motion.div>
        </div>

        {/* Floating Conversational Speech Bubble 1: User Question (Dark Floating Pill) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={scenario.id + '-user'}
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="relative mb-3 rounded-2xl border border-[#394a2c] bg-[#141d11]/90 p-3.5 backdrop-blur-md shadow-lg"
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-1 size-2 shrink-0 rounded-full bg-[#e66767]" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#a4b59b]">Your Craving / Goal</p>
                <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#f1f6ed] leading-snug">
                  {`"${scenario.userPrompt}"`}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Floating Conversational Bubble 2: AI Smart Solution (Light Floating Card with Pulse) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={scenario.id + '-ai'}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.4, delay: 0.05, ease: 'easeOut' }}
            className="relative mb-3.5 rounded-2xl border-2 border-[#b7ff2a] bg-[#f8faf6] p-4 text-[#111312] shadow-[0_12px_36px_rgba(183,255,42,0.15)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#2e5008]">
                <Check className="size-4 stroke-[3] text-[#4d850e]" />
                FitMenu Smart Pick
              </span>
              <span className="rounded-full bg-[#1b3005] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#c4ff47]">
                -{scenario.smart.savedCal} kcal saved
              </span>
            </div>

            <h3 className="mt-1.5 text-base sm:text-lg font-black text-[#111827]">
              {scenario.smart.name}
            </h3>

            <p className="mt-1 text-xs text-[#4b5563] leading-relaxed">
              {scenario.aiResponse}
            </p>

            <div className="mt-3 flex items-center justify-between border-t border-[#e2e8dc] pt-2.5">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-black text-[#1b3404]">{scenario.smart.calories}</span>
                <span className="text-xs font-bold uppercase text-[#4d6b1d]">kcal</span>
                <span className="text-[#a3b88b]">•</span>
                <span className="text-2xl sm:text-3xl font-black text-[#1b3404]">{scenario.smart.protein}g</span>
                <span className="text-xs font-bold uppercase text-[#4d6b1d]">Protein</span>
              </div>

              <div className="text-right text-[11px] text-[#6b7280]">
                <span>Replaces: </span>
                <span className="font-bold line-through text-[#991b1b]">{scenario.standard.calories} kcal</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Floating Input / Audio Waveform Bar (inspired by the 21st.dev reference footer pill) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={scenario.id + '-audio'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="flex items-center justify-between gap-3 rounded-full border border-[#3e562a] bg-[#121c0e] px-4 py-2 text-xs text-[#e4f3cb] shadow-sm"
          >
            {/* Live animated Equalizer Soundwave bars */}
            <div className="flex items-center gap-1" aria-hidden="true">
              <motion.span
                animate={{ height: ['6px', '16px', '8px', '14px', '6px'] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                className="w-1 rounded-full bg-[#b7ff2a]"
              />
              <motion.span
                animate={{ height: ['14px', '8px', '18px', '10px', '14px'] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                className="w-1 rounded-full bg-[#b7ff2a]"
              />
              <motion.span
                animate={{ height: ['8px', '18px', '12px', '6px', '8px'] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                className="w-1 rounded-full bg-[#b7ff2a]"
              />
              <motion.span
                animate={{ height: ['12px', '6px', '14px', '16px', '12px'] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                className="w-1 rounded-full bg-[#b7ff2a]"
              />
            </div>

            <span className="truncate text-[11px] sm:text-xs font-medium text-[#c4dcad]">
              {scenario.inputVoicePrompt}
            </span>

            <a
              href="#menu"
              className="shrink-0 font-bold text-[#b7ff2a] hover:underline"
            >
              Search →
            </a>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </section>
  )
}

export function FitMenuPricing() {
  return (
    <section id="pricing" className="my-10 scroll-mt-6 rounded-[1.75rem] bg-[#f7f8f5] p-5 text-[#111312] shadow-xl shadow-black/10 sm:p-8 lg:p-10" aria-labelledby="pricing-heading">
      <div className="flex flex-col gap-5 border-b border-[#daddd6] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#526d23]">Your next better choice starts here</p>
          <h2 id="pricing-heading" className="mt-2 text-3xl font-black tracking-[-0.055em] sm:text-4xl">Start free. Get more from every meal with Pro.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#555c54]">Free includes restaurant menus, calories and basic macros. Pro unlocks advanced nutrition, daily tracking, personalized targets and photo estimates.</p>
        </div>
        <a href="/pro" className="inline-flex min-h-10 w-fit items-center gap-2 text-sm font-bold text-[#344b12] underline decoration-[#a6bd75] underline-offset-4 transition hover:text-[#111312] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#577c18]">
          Pro dashboard <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      </div>

      <ul className="mt-6 grid items-stretch gap-4 lg:grid-cols-3">
        <li className="list-none h-full flex flex-col">
          <Card className="relative flex h-full flex-col justify-between rounded-2xl border border-[#daddd6] dark:border-border bg-white dark:bg-card p-6 sm:p-7 text-[#17251c] dark:text-card-foreground shadow-sm">
            <CardHeader className="p-0">
              <div className="flex flex-col gap-3 self-stretch">
                <span className="text-xs font-black uppercase tracking-[0.15em] text-[#60685d] dark:text-muted-foreground">
                  FitMenu Free
                </span>
                <CardTitle className="text-2xl font-black tracking-tight text-[#17251c] dark:text-foreground">
                  Free forever
                </CardTitle>
                <CardDescription className="text-sm font-normal text-[#555c54] dark:text-muted-foreground">
                  Everything you need to find a meal that fits—without a subscription.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col flex-1 gap-5 p-0 mt-6">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl sm:text-5xl font-black text-[#17251c] dark:text-foreground tracking-[-0.06em]">
                  $0
                </span>
                <span className="text-muted-foreground text-sm font-semibold">
                  / forever
                </span>
              </div>

              <div className="rounded-xl border border-transparent bg-[#f7f8f5] dark:bg-muted/30 px-3 py-2 text-xs leading-5 text-[#555c54] dark:text-muted-foreground">
                <p className="font-medium">No credit card required. Free search & menu browsing.</p>
              </div>

              <Separator className="bg-[#daddd6] dark:bg-border my-1" />

              <ul className="flex flex-col gap-3 flex-1 text-sm text-[#363c35] dark:text-muted-foreground">
                {featureRows.filter((row) => row.free !== '—').map((row) => (
                  <li key={row.feature} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#52731c] text-white">
                      <Check className="size-2.5" strokeWidth={3.5} />
                    </span>
                    <span className="leading-snug">{row.feature}: <strong>{row.free}</strong></span>
                  </li>
                ))}
              </ul>

              <a
                href="#menu"
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#c9d0c4] bg-[#f7f8f5] dark:bg-muted/40 text-[#17251c] dark:text-foreground hover:bg-[#eaece5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#577c18] text-sm font-black transition"
              >
                Browse menu free <ArrowRight className="size-4" />
              </a>
            </CardContent>
          </Card>
        </li>
        <FitMenuPricingPlans />
      </ul>

      <p className="mt-5 text-center text-[11px] leading-5 text-[#62685f] sm:text-left">Photo nutrition values are estimates, not laboratory measurements or medical advice.</p>
    </section>
  )
}
