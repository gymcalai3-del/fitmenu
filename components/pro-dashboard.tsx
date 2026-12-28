'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'

import { AccountControls } from '@/components/account-controls'
import { MealPhotoAnalyzer } from '@/components/meal-photo-analyzer'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, Check, Crown, LoaderCircle, RefreshCw } from 'lucide-react'

type ProAccessResponse = { isPro: boolean; isAdmin: boolean; email?: string | null }

type DashboardProps = {
  initialIsPro: boolean
  initialIsAdmin: boolean
  userEmail: string | null
  checkoutReturned: boolean
  checkoutError: boolean
}

async function fetchProAccess(): Promise<ProAccessResponse> {
  try {
    const response = await fetch('/api/pro/access', { cache: 'no-store' })
    if (!response.ok) {
      return { isPro: false, isAdmin: false, email: null }
    }
    const data = await response.json().catch(() => null)
    return {
      isPro: Boolean(data?.isPro),
      isAdmin: Boolean(data?.isAdmin),
      email: typeof data?.email === 'string' ? data.email : null,
    }
  } catch {
    return { isPro: false, isAdmin: false, email: null }
  }
}

export function ProDashboard({ initialIsPro, initialIsAdmin, userEmail, checkoutReturned, checkoutError }: DashboardProps) {
  const [sessionChecking, setSessionChecking] = useState(!initialIsPro)
  const [resolvedEmail, setResolvedEmail] = useState<string | null>(userEmail)

  const { data, error, isLoading, isValidating, mutate } = useSWR('fitmenu-pro-access', fetchProAccess, {
    fallbackData: initialIsPro ? { isPro: initialIsPro, isAdmin: initialIsAdmin, email: userEmail } : undefined,
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    refreshInterval: (latestData) => checkoutReturned && !latestData?.isPro ? 5000 : 0,
  })

  useEffect(() => {
    let mounted = true
    const supabase = createClient()

    async function checkSession() {
      try {
        const res = await supabase.auth.getUser()
        if (!mounted) return
        if (res.data?.user?.email) {
          setResolvedEmail(res.data.user.email)
          await mutate()
        }
      } catch {
        // ignore
      } finally {
        if (mounted) {
          setSessionChecking(false)
        }
      }
    }

    void checkSession()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event: unknown, session: { user?: { email?: string } } | null) => {
      if (!mounted) return
      setResolvedEmail(session?.user?.email ?? null)
      if (session) {
        void mutate()
      }
    })

    return () => {
      mounted = false
      authListener?.subscription?.unsubscribe()
    }
  }, [mutate])

  const effectiveEmail = data?.email ?? resolvedEmail ?? userEmail
  const active = data?.isPro ?? initialIsPro
  const isAdmin = data?.isAdmin ?? initialIsAdmin
  const isChecking = (sessionChecking || isLoading) && !active

  return (
    <main className="fitmenu-shell mx-auto min-h-screen max-w-6xl bg-[#090b0a] px-5 py-8 text-[#f4f7f2] sm:px-8 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-black tracking-[-0.04em]" aria-label="FitMenu home">
          <img src="/fitmenu-logo.jpeg" alt="FitMenu Logo" className="size-8 rounded-lg object-cover ring-1 ring-[#b7ff2a]/40" />
          <span>Fit<span className="text-[#b7ff2a]">Menu</span></span>
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <div className="flex items-center gap-2 rounded-full border border-[#566d33] bg-[#151a16] px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#b7ff2a]">
            <Crown aria-hidden="true" className="size-4" /> FitMenu Pro
          </div>
          <AccountControls email={effectiveEmail} isPro={active} isAdmin={isAdmin} />
        </div>
      </header>

      <section className="mt-8 rounded-[1.75rem] border border-[#293029] bg-[#111412] p-6 sm:p-8" aria-labelledby="dashboard-heading">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9ebd54]">Your Pro kitchen</p>
            <h1 id="dashboard-heading" className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">Make every menu choice count.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#aeb7aa]">Upload a meal photo to see estimated nutrition values directly below it. Photo-based values are estimates and can differ from the meal&apos;s actual recipe and portion.</p>
          </div>
          <button type="button" onClick={() => void mutate()} disabled={isValidating} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#35412c] px-3 text-sm font-semibold text-[#c5cec0] transition hover:border-[#b7ff2a]/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a] disabled:opacity-60" aria-label="Refresh Pro access">
            {isValidating ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin text-[#b7ff2a]" /> : <RefreshCw aria-hidden="true" className="size-4" />} Refresh
          </button>
        </div>

        {checkoutError && <p className="mt-6 rounded-xl border border-[#713a34] bg-[#291816] p-4 text-sm text-[#ffb2a9]" role="alert">Secure checkout is temporarily unavailable. No payment was taken. Please try again later.</p>}

        {isChecking ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-[#293029] bg-[#0c0f0d] p-12 text-center" role="status">
            <LoaderCircle aria-hidden="true" className="size-8 animate-spin text-[#b7ff2a]" />
            <p className="mt-4 text-sm font-bold text-[#f4f7f2]">Checking your Pro access…</p>
            <p className="mt-1 text-xs text-[#aeb7aa]">Verifying your account session</p>
          </div>
        ) : error && !active ? (
          <div className="mt-6 rounded-xl border border-[#713a34] bg-[#291816] p-4 text-sm text-[#ffb2a9]" role="alert">
            <p>We could not verify your subscription right now.</p>
            <button type="button" onClick={() => void mutate()} className="mt-2 text-xs font-bold text-[#b7ff2a] underline underline-offset-4 hover:text-[#d1ff78]">
              Try again
            </button>
          </div>
        ) : !active ? (
          <div className="mt-7 rounded-2xl border border-[#566d33] bg-[#171d14] p-5 sm:p-6">
            <p className="text-sm font-bold text-[#b7ff2a]">{checkoutReturned ? 'Payment received? We’re waiting for Polar to confirm it.' : 'Activate FitMenu Pro to unlock these features.'}</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#b5c8b7]">After checkout, Polar securely confirms your subscription and this page updates automatically.</p>
            <a href="/api/pro/checkout" className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#b7ff2a] px-5 text-sm font-bold text-[#111312] transition hover:bg-[#d1ff78] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">
              Continue to secure checkout <span aria-hidden="true">→</span>
            </a>
          </div>
        ) : (
          <div className="mt-7">
            <MealPhotoAnalyzer isPro={true} />
          </div>
        )}
      </section>

      <footer className="mt-6 flex items-center justify-between gap-4 text-xs text-[#778176]">
        <p>Nutrition details shown when available.</p>
        <span className="inline-flex items-center gap-1.5"><Check aria-hidden="true" className="size-3.5 text-[#b7ff2a]" /> Account secured by Supabase</span>
      </footer>
    </main>
  )
}
