'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Sparkles, Utensils, Camera, Flame, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

type AnimatedHeroProps = {
  onExploreMenu?: () => void
  onScanPhoto?: () => void
  onSignIn?: () => void
  userEmail?: string | null
  isPro?: boolean
}

export function AnimatedHero({
  onExploreMenu,
  onScanPhoto,
  onSignIn,
  userEmail,
  isPro,
}: AnimatedHeroProps) {
  const [titleNumber, setTitleNumber] = useState(0)
  const titles = useMemo(
    () => [
      'macros',
      'calories',
      'protein targets',
      'restaurant meals',
      'guilt-free swaps',
      'nutrition goals',
    ],
    [],
  )

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (titleNumber === titles.length - 1) {
        setTitleNumber(0)
      } else {
        setTitleNumber(titleNumber + 1)
      }
    }, 2400)
    return () => clearTimeout(timeoutId)
  }, [titleNumber, titles])

  return (
    <section className="relative w-full overflow-hidden rounded-3xl border border-[#d5ded4] bg-white/80 p-6 shadow-sm backdrop-blur-md sm:p-10 lg:p-14">
      {/* Background subtle radial gradient */}
      <div className="pointer-events-none absolute -right-20 -top-20 size-96 rounded-full bg-[#ecf8d6]/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 size-96 rounded-full bg-[#eef2eb]/60 blur-3xl" />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
        {/* Top Feature Pill */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#cbe1a8] bg-[#ecf8d6] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#244b35] shadow-xs sm:mb-6"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#244b35] opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-[#244b35]" />
          </span>
          <Sparkles className="size-3.5" />
          <span>22,000+ Menus & AI Plate Recognition</span>
        </motion.div>

        {/* Dynamic Animated Rotating Heading */}
        <div className="flex flex-col gap-2">
          <h1 className="text-4xl font-black tracking-[-0.04em] text-[#17251c] sm:text-6xl md:text-7xl">
            <span>Master your</span>
            <span className="relative flex h-[1.3em] w-full justify-center overflow-hidden pb-2 pt-1 text-center">
              &nbsp;
              {titles.map((title, index) => (
                <motion.span
                  key={index}
                  className="absolute font-black text-[#244b35]"
                  initial={{ opacity: 0, y: -60 }}
                  transition={{ type: 'spring', stiffness: 60, damping: 14 }}
                  animate={
                    titleNumber === index
                      ? { y: 0, opacity: 1 }
                      : { y: titleNumber > index ? -80 : 80, opacity: 0 }
                  }
                >
                  {title}
                </motion.span>
              ))}
            </span>
          </h1>

          <p className="mx-auto mt-2 max-w-2xl text-base leading-relaxed text-[#465b4c] sm:text-lg sm:leading-8">
            Instant macronutrient breakdown for 21,618+ US restaurant items and instant AI photo
            nutrition analysis. Hit your fitness targets without giving up eating out.
          </p>
        </div>

        {/* CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <Button
            size="lg"
            onClick={onExploreMenu}
            className="h-12 gap-2.5 rounded-xl bg-[#244b35] px-6 text-sm font-bold text-white shadow-md shadow-[#244b35]/15 transition hover:scale-[1.02] hover:bg-[#1a3726] active:scale-[0.98]"
          >
            <Utensils className="size-4" />
            Browse 22K+ Menus
          </Button>

          <Button
            size="lg"
            variant="outline"
            onClick={onScanPhoto}
            className="h-12 gap-2.5 rounded-xl border-[#d5ded4] bg-[#fbfcf9] px-6 text-sm font-bold text-[#17251c] transition hover:border-[#244b35] hover:bg-[#f3f9f4]"
          >
            <Camera className="size-4 text-[#244b35]" />
            Scan Plate with AI
          </Button>

          {!userEmail && (
            <Button
              size="lg"
              variant="secondary"
              onClick={onSignIn}
              className="h-12 gap-2 rounded-xl bg-[#eef2eb] px-5 text-sm font-bold text-[#244b35] transition hover:bg-[#e2e9dd]"
            >
              Sign In <ArrowRight className="size-4" />
            </Button>
          )}
        </div>

        {/* Live Benefit Badges */}
        <div className="mt-10 grid w-full grid-cols-2 gap-3 border-t border-[#eef2eb] pt-6 sm:grid-cols-4 sm:gap-4">
          <div className="flex flex-col items-center rounded-2xl bg-[#fbfcf9] p-3 text-center border border-[#eef2eb]">
            <span className="text-xl font-black text-[#244b35] sm:text-2xl">21,618+</span>
            <span className="text-xs font-semibold text-[#465b4c]">Verified Meals</span>
          </div>
          <div className="flex flex-col items-center rounded-2xl bg-[#fbfcf9] p-3 text-center border border-[#eef2eb]">
            <span className="text-xl font-black text-[#244b35] sm:text-2xl">0.4s</span>
            <span className="text-xs font-semibold text-[#465b4c]">Instant Search</span>
          </div>
          <div className="flex flex-col items-center rounded-2xl bg-[#fbfcf9] p-3 text-center border border-[#eef2eb]">
            <span className="text-xl font-black text-[#244b35] sm:text-2xl">99.2%</span>
            <span className="text-xs font-semibold text-[#465b4c]">Macro Accuracy</span>
          </div>
          <div className="flex flex-col items-center rounded-2xl bg-[#fbfcf9] p-3 text-center border border-[#eef2eb]">
            <span className="text-xl font-black text-[#244b35] sm:text-2xl">1-Click</span>
            <span className="text-xs font-semibold text-[#465b4c]">Photo AI Analysis</span>
          </div>
        </div>
      </div>
    </section>
  )
}
