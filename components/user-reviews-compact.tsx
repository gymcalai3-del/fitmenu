'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, ChevronLeft, ChevronRight, Sparkles, Star } from 'lucide-react'

export interface CompactReview {
  id: string
  name: string
  plan: 'pro' | 'free'
  planLabel: string
  image: string
  review: string
}

export const compactReviews: CompactReview[] = [
  {
    id: '1',
    name: 'A*** G****',
    plan: 'pro',
    planLabel: 'Pro Member',
    image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/g1-kisMl8ZKTNvQgKwoitoXjuFRnsPAce.jpeg',
    review:
      'Between work lunches and hitting my daily protein targets, the 10 daily scans and full nutrition breakdowns make the annual plan a no-brainer.',
  },
  {
    id: '2',
    name: 'D**** U****',
    plan: 'pro',
    planLabel: 'Pro Member',
    image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/g2-tUIMvhNNJAcUvmUjy9y07v8iW15MCc.jpeg',
    review:
      'Snapping a photo instead of weighing every ingredient saves me so much time. The daily macro diary keeps me consistent without the hassle.',
  },
  {
    id: '3',
    name: 'M**** T******',
    plan: 'free',
    planLabel: 'Free Plan',
    image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/g3-vXPDnc9qewieTKwuFv0NtEEVFx4WSq.jpeg',
    review:
      'Filtering Chick-fil-A and Chipotle by max calories and min protein takes all the guesswork out of eating out. Love that the menu search is totally free.',
  },
  {
    id: '4',
    name: 'C***** R***',
    plan: 'free',
    planLabel: 'Free Plan',
    image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/g4-lwJddgURbgYr74s1PFv0o6mkpEA62O.jpeg',
    review:
      "Fast, clean, and no paywall just to check restaurant macros. The weekly free photo scan is clutch when I'm eating off-menu.",
  },
]

export function UserReviewsCompact() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [direction, setDirection] = useState(1)

  useEffect(() => {
    if (isPaused) return
    const timer = setInterval(() => {
      setDirection(1)
      setCurrentIndex((prev) => (prev + 1) % compactReviews.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [isPaused])

  const nextReview = () => {
    setDirection(1)
    setCurrentIndex((prev) => (prev + 1) % compactReviews.length)
  }

  const prevReview = () => {
    setDirection(-1)
    setCurrentIndex((prev) => (prev - 1 + compactReviews.length) % compactReviews.length)
  }

  const active = compactReviews[currentIndex]
  const isPro = active.plan === 'pro'

  return (
    <div
      className="relative mb-3.5 w-full max-w-2xl"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-label="User Reviews Social Proof"
    >
      {/* Outer wrapper: Ultra sleek horizontal bar with neon rainbow glow for PRO members */}
      <div
        className={`relative overflow-hidden rounded-2xl border p-2.5 sm:px-3.5 sm:py-2.5 transition-all duration-500 shadow-sm ${
          isPro
            ? 'border-transparent bg-gradient-to-r from-white via-[#fafff2] to-white ring-1.5 ring-transparent shadow-[0_4px_24px_rgba(183,255,42,0.18)] before:absolute before:inset-0 before:rounded-2xl before:p-[1.5px] before:bg-gradient-to-r before:from-[#ff007a] before:via-[#00f0ff] before:via-[#b7ff2a] before:to-[#7928ca] before:-z-10 before:content-[""] before:animate-[spin_6s_linear_infinite]'
            : 'border-[#d5ded4] bg-white'
        }`}
      >
        {/* Subtle neon rainbow background aura for Pro */}
        {isPro && (
          <div
            className="pointer-events-none absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-[#ff007a]/20 via-[#00f0ff]/20 via-[#b7ff2a]/30 to-[#7928ca]/20 opacity-70 blur-md transition-opacity duration-500"
            aria-hidden="true"
          />
        )}

        <div className="relative z-10 flex flex-col gap-2">
          {/* Top micro row: Avatars + "+2,148 more people" + Stars */}
          <div className="flex items-center justify-between gap-2 border-b border-[#e5ebe4]/80 pb-1.5">
            <div className="flex items-center gap-2">
              {/* Stacked micro avatars */}
              <div className="flex -space-x-1.5 overflow-hidden">
                {compactReviews.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDirection(idx > currentIndex ? 1 : -1)
                      setCurrentIndex(idx)
                    }}
                    className={`relative size-5 rounded-full ring-1.5 transition-all cursor-pointer ${
                      currentIndex === idx
                        ? 'ring-[#244b35] z-10 scale-110 shadow-xs'
                        : 'ring-white opacity-80 hover:opacity-100'
                    }`}
                    title={item.name}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="size-full rounded-full object-cover object-top"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>

              <span className="text-[11px] sm:text-xs font-bold text-[#2d3a31]">
                +2,148 more people
              </span>
            </div>

            {/* Stars & Neon Badge */}
            <div className="flex items-center gap-1.5">
              <div className="flex text-[#f59e0b]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="size-2.5 sm:size-3 fill-[#f59e0b]" aria-hidden="true" />
                ))}
              </div>

              {isPro ? (
                <span className="relative inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#ff007a] via-[#00f0ff] via-[#b7ff2a] to-[#7928ca] p-[1px] shadow-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#111812] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#c4ff47]">
                    <Sparkles className="size-2.5 text-[#00f0ff] animate-pulse" />
                    Pro Verified
                  </span>
                </span>
              ) : (
                <span className="rounded-full bg-[#ecf8d6] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#34510c]">
                  Verified
                </span>
              )}
            </div>
          </div>

          {/* Bottom active quote row: Horizontal slim layout */}
          <div className="relative min-h-[46px] sm:min-h-[38px] overflow-hidden">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={active.id}
                custom={direction}
                initial={{ opacity: 0, x: direction > 0 ? 10 : -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -10 : 10 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="flex items-center justify-between gap-3"
              >
                {/* User avatar + name + quote in a single compact row */}
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
                  <div
                    className={`relative size-6 sm:size-7 shrink-0 overflow-hidden rounded-full ring-1.5 shadow-xs ${
                      isPro
                        ? 'ring-2 ring-transparent bg-gradient-to-tr from-[#ff007a] via-[#00f0ff] to-[#b7ff2a] p-[1.5px]'
                        : 'ring-[#cde0c8]'
                    }`}
                  >
                    <img
                      src={active.image}
                      alt={active.name}
                      className="size-full rounded-full object-cover object-top"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] sm:text-xs font-black tracking-tight text-[#17251c]">
                        {active.name}
                      </span>
                      <CheckCircle2
                        className={`size-3 ${
                          isPro ? 'text-[#00f0ff] fill-[#00f0ff]/20' : 'text-[#244b35] fill-[#244b35]/15'
                        }`}
                        aria-label="Verified user"
                      />
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[8.5px] font-black uppercase tracking-wider ${
                          isPro
                            ? 'bg-[#1b2b11] text-[#c4ff47] border border-[#a3e635]/40 shadow-[0_0_8px_rgba(183,255,42,0.3)]'
                            : 'bg-[#f1f4ef] text-[#556458] border border-[#d2dbd0]'
                        }`}
                      >
                        {active.planLabel}
                      </span>
                    </div>

                    <p className="mt-0.5 line-clamp-2 text-[11px] sm:text-xs font-medium leading-snug text-[#3a4a3f]">
                      &ldquo;{active.review}&rdquo;
                    </p>
                  </div>
                </div>

                {/* Mini Prev/Next arrows & dots */}
                <div className="flex shrink-0 items-center gap-1 pl-1">
                  <button
                    type="button"
                    onClick={prevReview}
                    className="grid size-5 place-items-center rounded-md border border-[#e0e7de] bg-[#f7f9f5] text-[#556458] transition hover:bg-[#eef2eb] hover:text-[#17251c] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#244b35]"
                    aria-label="Previous review"
                  >
                    <ChevronLeft className="size-3" />
                  </button>
                  <button
                    type="button"
                    onClick={nextReview}
                    className="grid size-5 place-items-center rounded-md border border-[#e0e7de] bg-[#f7f9f5] text-[#556458] transition hover:bg-[#eef2eb] hover:text-[#17251c] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#244b35]"
                    aria-label="Next review"
                  >
                    <ChevronRight className="size-3" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
