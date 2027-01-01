'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowDown, ArrowRight, Check, Sparkles, Activity } from 'lucide-react'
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

const sampleSwaps = [
  {
    id: 'cfa',
    restaurant: 'Chick-fil-A',
    standard: {
      name: 'Chick-fil-A Sandwich + Medium Fries',
      calories: 960,
      protein: 32,
      tag: 'High calorie combo',
    },
    smart: {
      name: '12-ct Grilled Nuggets + Side Salad',
      calories: 320,
      protein: 38,
      savedCal: 640,
      gainedProtein: 6,
    },
    message: 'Craving fast food post-workout? Cut 640 kcal without losing protein.',
  },
  {
    id: 'mcd',
    restaurant: "McDonald's",
    standard: {
      name: 'Big Mac + Large French Fries',
      calories: 1080,
      protein: 29,
      tag: 'High fat & carbs',
    },
    smart: {
      name: 'Double Cheeseburger (no mayo) + Apple Slices',
      calories: 430,
      protein: 25,
      savedCal: 650,
      gainedProtein: -4,
    },
    message: 'Quick drive-thru stop: Keep it under 450 kcal with 25g protein.',
  },
  {
    id: 'chipotle',
    restaurant: 'Chipotle',
    standard: {
      name: 'Carnitas Burrito + White Rice & Sour Cream',
      calories: 1140,
      protein: 42,
      tag: 'High calorie wrap',
    },
    smart: {
      name: 'Chicken Salad Bowl + Pinto Beans & Fajitas',
      calories: 460,
      protein: 48,
      savedCal: 680,
      gainedProtein: 6,
    },
    message: 'Chipotle pro tip: ditch the flour tortilla to save 320 kcal instantly.',
  },
]

export function FitMenuHero() {
  const [activeSwapIndex, setActiveSwapIndex] = useState(0)
  const currentSwap = sampleSwaps[activeSwapIndex]

  return (
    <section id="top" className="grid gap-6 pb-6 pt-0 sm:gap-8 sm:pb-10 sm:pt-4 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-10 lg:pb-14 lg:pt-8">
      {/* Left Column: Hero Content with Staggered Entrance Transitions */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="py-0 sm:py-4"
      >
        {/* Top Interactive Announcement Pill with animated glowing dot */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#35412c] bg-[#151a16] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#b7ff2a] shadow-xs sm:mb-5 sm:px-3.5 sm:py-1.5 sm:text-xs"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#b7ff2a] opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-[#b7ff2a]" />
          </span>
          <Sparkles aria-hidden="true" className="size-3.5" />
          <span>Eat smarter, wherever you are</span>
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
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#b7ff2a] px-5 text-xs font-black text-[#111312] shadow-md shadow-[#b7ff2a]/10 transition-colors hover:bg-[#d1ff78] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090b0a] focus-visible:ring-[#b7ff2a] sm:min-h-12 sm:px-6 sm:text-sm"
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
      </motion.div>

      {/* Right Column: Smart Meal Swap Comparison Card with Floating Interactive Transition Effects */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden rounded-2xl border border-[#e2e8dc] bg-[#f8faf6] p-4 text-[#111312] shadow-[0_24px_70px_rgba(0,0,0,0.18)] sm:rounded-[1.75rem] sm:p-7"
      >
        {/* Floating Conversational Speech Bubble (inspired by the 21st.dev reference) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSwap.id + '-msg'}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25 }}
            className="mb-3.5 flex items-center justify-between gap-2 rounded-xl border border-[#1b2314]/10 bg-[#161d12] px-3.5 py-2 text-xs text-[#e4f3cb] shadow-sm"
          >
            <div className="flex items-center gap-2">
              <span className="size-1.5 shrink-0 rounded-full bg-[#b7ff2a] animate-pulse" />
              <span className="font-medium text-[11px] sm:text-xs leading-tight">{currentSwap.message}</span>
            </div>
            {/* Live Audio/Equalizer Bars Animation */}
            <div className="flex items-center gap-0.5" aria-hidden="true">
              <span className="h-2 w-0.5 animate-[pulse_1s_ease-in-out_infinite] rounded-full bg-[#b7ff2a]" />
              <span className="h-3.5 w-0.5 animate-[pulse_1.4s_ease-in-out_infinite] rounded-full bg-[#b7ff2a]" />
              <span className="h-2.5 w-0.5 animate-[pulse_0.8s_ease-in-out_infinite] rounded-full bg-[#b7ff2a]" />
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Restaurant Switcher Pills */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 rounded-lg bg-[#ebf0e4] p-1">
            {sampleSwaps.map((swap, idx) => {
              const active = idx === activeSwapIndex
              return (
                <button
                  key={swap.id}
                  type="button"
                  onClick={() => setActiveSwapIndex(idx)}
                  className={`relative rounded-md px-2.5 py-1 text-xs font-bold transition-colors ${
                    active ? 'text-[#182a06]' : 'text-[#62705e] hover:text-[#111312]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="activeSwapTab"
                      className="absolute inset-0 rounded-md bg-white shadow-xs"
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{swap.restaurant}</span>
                </button>
              )
            })}
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#4c7514]">
            <Sparkles className="size-3 text-[#4c7514]" /> Smart Swap
          </span>
        </div>

        {/* Animated Swap Content */}
        <div className="flex flex-col gap-2.5 sm:gap-3.5">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSwap.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="flex flex-col gap-2.5 sm:gap-3.5"
            >
              {/* Top Box: Standard Order */}
              <div className="rounded-xl border border-[#fed7d7] bg-[#fff5f5] p-3 shadow-xs transition-all duration-200 sm:rounded-2xl sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#dc2626] sm:text-xs">
                    <span className="size-1.5 rounded-full bg-[#ef4444] sm:size-2" aria-hidden="true" /> Standard Order
                  </span>
                  <span className="text-[10px] font-semibold text-[#8b4c47] sm:text-[11px]">{currentSwap.standard.tag}</span>
                </div>
                <h3 className="mt-1 text-sm font-bold text-[#1f2937] sm:mt-2 sm:text-lg">
                  {currentSwap.standard.name}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#4b5563] sm:mt-2 sm:text-sm">
                  <span className="font-extrabold text-[#111827]">{currentSwap.standard.calories} kcal</span> <span className="text-[#9ca3af]">•</span> <span className="font-extrabold text-[#111827]">{currentSwap.standard.protein}g</span> Protein
                </p>
              </div>

              {/* Middle Divider: Savings Badge with Smooth Spring Transition */}
              <div className="relative my-0.5 flex items-center justify-center">
                <div className="absolute inset-x-0 h-px bg-[#d8e1d3]" aria-hidden="true" />
                <motion.div
                  key={currentSwap.id + '-badge'}
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  className="relative flex items-center gap-1.5 rounded-full border border-[#84cc16] bg-[#172207] px-3.5 py-1 text-xs font-extrabold text-[#c4ff47] shadow-md"
                >
                  <ArrowDown aria-hidden="true" className="size-3.5 shrink-0 stroke-[2.5]" />
                  <span>
                    -{currentSwap.smart.savedCal} kcal saved {currentSwap.smart.gainedProtein > 0 ? `• +${currentSwap.smart.gainedProtein}g Protein` : ''}
                  </span>
                </motion.div>
              </div>

              {/* Bottom Box: FitMenu Smart Pick */}
              <div className="rounded-xl border-2 border-[#84cc16] bg-[#f0f9e4] p-3 shadow-[0_8px_28px_rgba(132,204,22,0.18)] transition-all sm:rounded-2xl sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#284407] sm:text-xs">
                    <Check aria-hidden="true" className="size-3.5 stroke-[3] text-[#3f6d0c] sm:size-4" /> FitMenu Smart Pick
                  </span>
                  <span className="rounded-full bg-[#284407] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#c4ff47] sm:px-2.5 sm:text-[10px]">
                    Better Choice
                  </span>
                </div>
                <h3 className="mt-1 text-sm font-black text-[#111827] sm:mt-2 sm:text-lg">
                  {currentSwap.smart.name}
                </h3>
                <div className="mt-1 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
                  <span className="text-xl font-black text-[#1b3404] sm:text-3xl">{currentSwap.smart.calories}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#4d6b1d] sm:text-xs">kcal</span>
                  <span className="text-[#a3b88b]">•</span>
                  <span className="text-xl font-black text-[#1b3404] sm:text-3xl">{currentSwap.smart.protein}g</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#4d6b1d] sm:text-xs">Protein</span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Footer CTA & Waveform Indicator */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#5a6e4d]">
              <Activity className="size-3 text-[#70a126]" />
              <span>Instant nutrition comparison</span>
            </div>
            <a
              href="#menu"
              className="group inline-flex items-center justify-center gap-1 text-xs font-extrabold text-[#34510c] transition hover:text-[#182804] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84cc16]"
            >
              <span>Explore all swaps</span>
              <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </div>
        </div>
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
