'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, ChevronLeft, ChevronRight, Star } from 'lucide-react'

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

  return (
    <div
      className="mt-6 w-full max-w-xl rounded-2xl border border-[#d5ded4] bg-white p-3.5 shadow-[0_8px_30px_rgb(0,0,0,0.06)] sm:p-4 text-[#17251c]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      role="region"
      aria-label="Kullanıcı Yorumları"
    >
      {/* Top social proof banner: Micro avatar stack + "+2.148 kişi daha..." + Star Rating */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5ebe4] pb-2.5">
        <div className="flex items-center gap-2">
          {/* Overlapping micro avatars */}
          <div className="flex -space-x-1.5 overflow-hidden py-0.5">
            {compactReviews.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setDirection(idx > currentIndex ? 1 : -1)
                  setCurrentIndex(idx)
                }}
                className={`relative size-6 rounded-full ring-2 transition-all cursor-pointer ${
                  currentIndex === idx
                    ? 'ring-[#244b35] z-10 scale-110 shadow-xs'
                    : 'ring-white opacity-85 hover:opacity-100 hover:scale-105'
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

          <span className="text-xs font-bold text-[#2d3a31]">
            +2.148 kişi daha...
          </span>
        </div>

        {/* 5 Stars + Verified pill */}
        <div className="flex items-center gap-1.5">
          <div className="flex text-[#f59e0b]">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="size-3 fill-[#f59e0b]" aria-hidden="true" />
            ))}
          </div>
          <span className="rounded-full bg-[#ecf8d6] px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#34510c]">
            Verified
          </span>
        </div>
      </div>

      {/* Review quote section with smooth animation */}
      <div className="relative min-h-[76px] sm:min-h-[66px] overflow-hidden pt-2.5">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={active.id}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 12 : -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -12 : 12 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="flex flex-col gap-1.5"
          >
            {/* Header: User avatar (compact circular), masked name, plan badge & navigation */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="relative size-7 shrink-0 overflow-hidden rounded-full ring-2 ring-[#cde0c8] shadow-xs">
                  <img
                    src={active.image}
                    alt={active.name}
                    className="size-full object-cover object-top"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black tracking-tight text-[#17251c]">
                    {active.name}
                  </span>
                  <CheckCircle2
                    className="size-3.5 text-[#244b35] fill-[#244b35]/15"
                    aria-label="Verified user"
                  />
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                      active.plan === 'pro'
                        ? 'border border-[#b5db97] bg-[#ebf8dc] text-[#244b35]'
                        : 'border border-[#d2dbd0] bg-[#f1f4ef] text-[#556458]'
                    }`}
                  >
                    {active.planLabel}
                  </span>
                </div>
              </div>

              {/* Prev / Next mini buttons */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={prevReview}
                  className="grid size-6 place-items-center rounded-lg border border-[#e0e7de] bg-[#f7f9f5] text-[#556458] transition hover:bg-[#eef2eb] hover:text-[#17251c] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#244b35]"
                  aria-label="Önceki yorum"
                >
                  <ChevronLeft className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={nextReview}
                  className="grid size-6 place-items-center rounded-lg border border-[#e0e7de] bg-[#f7f9f5] text-[#556458] transition hover:bg-[#eef2eb] hover:text-[#17251c] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#244b35]"
                  aria-label="Sonraki yorum"
                >
                  <ChevronRight className="size-3.5" />
                </button>
              </div>
            </div>

            {/* Review Quote */}
            <p className="text-xs sm:text-[13px] leading-relaxed text-[#3a4a3f] font-medium">
              &ldquo;{active.review}&rdquo;
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Progress Dots / Index indicator */}
      <div className="mt-2.5 flex items-center justify-between border-t border-[#edf1ec] pt-2 text-[10px] text-[#718275]">
        <div className="flex items-center gap-1.5">
          {compactReviews.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setDirection(idx > currentIndex ? 1 : -1)
                setCurrentIndex(idx)
              }}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                currentIndex === idx ? 'w-5 bg-[#244b35]' : 'w-1.5 bg-[#d2dbd0] hover:bg-[#a2b5a0]'
              }`}
              aria-label={`Yorum ${idx + 1}`}
            />
          ))}
        </div>
        <span className="text-[10px] font-bold text-[#556458]">
          {currentIndex + 1} / {compactReviews.length}
        </span>
      </div>
    </div>
  )
}
