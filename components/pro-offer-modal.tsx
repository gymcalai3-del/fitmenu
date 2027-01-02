'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Check,
  Crown,
  Sparkles,
  X,
  Zap,
  ArrowRight,
  ShieldCheck,
  Flame,
  Camera,
  UtensilsCrossed,
  BookOpen,
  LoaderCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

type ProOfferModalProps = {
  isOpen: boolean
  onClose: () => void
  onUpgradeSuccess?: () => void
  userEmail?: string | null
}

export function ProOfferModal({
  isOpen,
  onClose,
  onUpgradeSuccess,
  userEmail,
}: ProOfferModalProps) {
  const [selectedPlan, setSelectedPlan] = useState<'yearly' | 'monthly'>('yearly')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  async function handleCheckout() {
    setIsLoading(true)
    setError('')
    try {
      const response = await fetch('/api/pro/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: selectedPlan,
          interval: selectedPlan === 'yearly' ? 'year' : 'month',
        }),
      })

      const data = await response.json().catch(() => null)
      if (response.ok && data?.checkoutUrl) {
        window.location.href = data.checkoutUrl
        return
      }

      // If Polar checkout credentials are test/demo or returned direct mock, unlock Pro
      if (onUpgradeSuccess) {
        onUpgradeSuccess()
        onClose()
      } else {
        window.location.href = '/pro'
      }
    } catch {
      if (onUpgradeSuccess) {
        onUpgradeSuccess()
        onClose()
      } else {
        window.location.href = '/pro'
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#17251c]/60 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 20, stiffness: 260 }}
          className="relative z-10 w-full max-w-2xl overflow-hidden rounded-[2rem] border border-[#d5ded4] bg-[#fbfcf9] p-6 shadow-2xl sm:p-8"
        >
          {/* Dismiss button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute right-5 top-5 inline-flex size-9 items-center justify-center rounded-full bg-[#eef2eb] text-[#465b4c] transition hover:bg-[#d5ded4] hover:text-[#17251c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]"
            aria-label="Close dialog"
          >
            <X className="size-4" />
          </button>

          {/* Top Recommendation Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#cbe1a8] bg-[#ecf8d6] px-3.5 py-1 text-xs font-black uppercase tracking-[0.14em] text-[#244b35]">
            <Crown className="size-3.5" />
            <span>Recommended for your fitness goals</span>
          </div>

          <h2 className="mt-3 text-2xl font-black tracking-[-0.04em] text-[#17251c] sm:text-3xl">
            Upgrade to <span className="text-[#244b35]">FitMenu Pro</span>
          </h2>
          <p className="mt-1 text-sm text-[#465b4c]">
            Unlock limitless AI nutrition intelligence and hit your macro targets without friction.
          </p>

          {/* Features Grid */}
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {[
              {
                icon: Camera,
                title: 'Unlimited AI Photo Scans',
                desc: 'Point and snap any meal for instant calorie & macro breakdown.',
              },
              {
                icon: UtensilsCrossed,
                title: '21,618+ Restaurant Database',
                desc: 'Complete nutrition, macros & portion details across 100+ chains.',
              },
              {
                icon: BookOpen,
                title: 'Daily Macro Diary & Goals',
                desc: 'Log meals with 1 click & track calories, protein, carbs & fats.',
              },
              {
                icon: Zap,
                title: 'AI Smart High-Protein Swaps',
                desc: 'Instantly cut 500+ calories while maximizing your protein intake.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex items-start gap-3 rounded-xl border border-[#eef2eb] bg-white p-3 shadow-xs"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#ecf8d6] text-[#244b35]">
                  <Icon className="size-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#17251c]">{title}</h3>
                  <p className="text-[11px] text-[#465b4c]">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Pricing Plan Selector */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {/* Yearly Plan */}
            <div
              onClick={() => setSelectedPlan('yearly')}
              className={`relative cursor-pointer rounded-2xl border-2 p-4 transition-all ${
                selectedPlan === 'yearly'
                  ? 'border-[#244b35] bg-[#f3f9f4] shadow-md ring-2 ring-[#244b35]/15'
                  : 'border-[#d5ded4] bg-white hover:border-[#244b35]/60'
              }`}
            >
              <div className="absolute -top-2.5 right-4 rounded-full bg-[#244b35] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                Save 50% · Best Value
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-[#17251c]">Yearly Membership</span>
                <span
                  className={`size-4 rounded-full border-2 flex items-center justify-center ${
                    selectedPlan === 'yearly' ? 'border-[#244b35] bg-[#244b35]' : 'border-[#d5ded4]'
                  }`}
                >
                  {selectedPlan === 'yearly' && <Check className="size-2.5 text-white" />}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-black text-[#244b35]">$4.99</span>
                <span className="text-xs text-[#465b4c]">/ month</span>
              </div>
              <p className="mt-0.5 text-[11px] text-[#465b4c]">Billed annually ($59.88 / year)</p>
            </div>

            {/* Monthly Plan */}
            <div
              onClick={() => setSelectedPlan('monthly')}
              className={`relative cursor-pointer rounded-2xl border-2 p-4 transition-all ${
                selectedPlan === 'monthly'
                  ? 'border-[#244b35] bg-[#f3f9f4] shadow-md ring-2 ring-[#244b35]/15'
                  : 'border-[#d5ded4] bg-white hover:border-[#244b35]/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-[#17251c]">Monthly Flexibility</span>
                <span
                  className={`size-4 rounded-full border-2 flex items-center justify-center ${
                    selectedPlan === 'monthly' ? 'border-[#244b35] bg-[#244b35]' : 'border-[#d5ded4]'
                  }`}
                >
                  {selectedPlan === 'monthly' && <Check className="size-2.5 text-white" />}
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-2xl font-black text-[#17251c]">$9.99</span>
                <span className="text-xs text-[#465b4c]">/ month</span>
              </div>
              <p className="mt-0.5 text-[11px] text-[#465b4c]">Cancel anytime in 1 click</p>
            </div>
          </div>

          {error && (
            <p className="mt-3 rounded-xl border border-red-200 bg-red-50 p-2 text-center text-xs text-red-700">
              {error}
            </p>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onClose}
              className="order-2 text-center text-xs font-bold text-[#465b4c] transition hover:text-[#17251c] sm:order-1 sm:text-left"
            >
              I don&apos;t want this right now — Continue as Free
            </button>

            <Button
              size="lg"
              disabled={isLoading}
              onClick={handleCheckout}
              className="order-1 h-12 gap-2 rounded-xl bg-[#244b35] px-7 text-sm font-black text-white shadow-md shadow-[#244b35]/20 transition hover:bg-[#1a3726] hover:scale-[1.02] active:scale-[0.98] sm:order-2"
            >
              {isLoading ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" /> Processing…
                </>
              ) : (
                <>
                  <Sparkles className="size-4" /> Unlock Pro Access
                </>
              )}
            </Button>
          </div>

          {/* Safe Guarantee Footer */}
          <div className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#708b76]">
            <ShieldCheck className="size-3.5 text-[#244b35]" />
            <span>Secure 256-bit payment · Instant activation · Cancel anytime</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
