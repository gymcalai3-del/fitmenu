'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'

import { AccountControls } from '@/components/account-controls'
import { MealPhotoAnalyzer } from '@/components/meal-photo-analyzer'
import {
  ProDailyDiary,
  type DailyDiaryResponse,
  type DiaryEntryInput,
  type ProfileInput,
} from '@/components/pro-daily-diary'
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

export function ProDashboard({ initialIsPro, initialIsAdmin, userEmail, checkoutReturned, checkoutError }: DashboardProps) {
  const [sessionChecking, setSessionChecking] = useState(!initialIsPro)
  const [resolvedEmail, setResolvedEmail] = useState<string | null>(userEmail)
  const [diarySaving, setDiarySaving] = useState(false)
  const [diaryActionError, setDiaryActionError] = useState('')

  const { data, error, isLoading, isValidating, mutate } = useSWR('fitmenu-pro-access', fetchProAccess, {
    fallbackData: initialIsPro ? { isPro: initialIsPro, isAdmin: initialIsAdmin, email: userEmail } : undefined,
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    refreshInterval: (latestData) => checkoutReturned && !latestData?.isPro ? 4000 : 0,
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

  const {
    data: diary,
    error: diaryError,
    isLoading: diaryLoading,
    mutate: mutateDiary,
  } = useSWR<DailyDiaryResponse | null>(active ? '/api/pro/diary' : null, fetchDiary, {
    refreshInterval: 60_000,
    revalidateOnFocus: true,
  })

  async function postDiary(body: DiaryEntryInput | ProfileInput) {
    setDiarySaving(true)
    setDiaryActionError('')
    try {
      const response = await fetch('/api/pro/diary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const resData = await response.json().catch(() => null)
      if (!response.ok) throw new Error(resData?.error ?? 'Could not update your daily diary.')
      await mutateDiary()
    } finally {
      setDiarySaving(false)
    }
  }

  async function deleteDiaryEntry(id: string) {
    setDiarySaving(true)
    setDiaryActionError('')
    try {
      const response = await fetch(`/api/pro/diary?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
      const resData = await response.json().catch(() => null)
      if (!response.ok) throw new Error(resData?.error ?? 'Could not delete meal.')
      await mutateDiary()
    } finally {
      setDiarySaving(false)
    }
  }

  return (
    <main className="fitmenu-shell mx-auto min-h-screen max-w-6xl bg-[#f7f8f4] px-4 py-8 text-[#17251c] sm:px-8 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-extrabold tracking-[-0.03em] text-[#17251c]" aria-label="FitMenu home">
          <img src="/fitmenu-logo.jpeg" alt="FitMenu Logo" className="size-9 rounded-xl object-cover ring-1 ring-[#244b35]/20" />
          <span>Fit<span className="text-[#244b35]">Menu</span></span>
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <div className="flex items-center gap-1.5 rounded-full border border-[#cbe0d0] bg-[#eef7f0] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#244b35]">
            <Crown aria-hidden="true" className="size-3.5 fill-[#244b35]" /> FitMenu Pro
          </div>
          <AccountControls email={effectiveEmail} isPro={active} isAdmin={isAdmin} />
        </div>
      </header>

      <section className="mt-8 rounded-[2rem] border border-[#d5ded4] bg-white p-6 sm:p-9 shadow-xs" aria-labelledby="dashboard-heading">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#244b35]">Pro Kitchen & Daily Routine</span>
            <h1 id="dashboard-heading" className="mt-2 text-3xl font-extrabold tracking-[-0.04em] text-[#17251c] sm:text-4xl">
              Goal-driven nutrition management.
            </h1>
            <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-6 text-[#465b4c] font-normal">
              Instantly analyze your plate with AI to get accurate calorie and macro values and log them directly into your daily routine.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void mutate()}
            disabled={isValidating}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#d5ded4] bg-[#fbfcf9] px-4 text-xs sm:text-sm font-semibold text-[#17251c] transition hover:border-[#244b35] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35] disabled:opacity-60 shadow-2xs"
            aria-label="Refresh Pro access"
          >
            {isValidating ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin text-[#244b35]" />
            ) : (
              <RefreshCw aria-hidden="true" className="size-4 text-[#244b35]" />
            )}{' '}
            Refresh
          </button>
        </div>

        {checkoutError && (
          <p className="mt-6 rounded-xl border border-[#fed7d7] bg-[#fff5f5] p-4 text-sm font-medium text-[#b91c1c]" role="alert">
            Secure checkout could not be completed. Please try again.
          </p>
        )}

        {isChecking ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-[#d5ded4] bg-[#fbfcf9] p-12 text-center" role="status">
            <LoaderCircle aria-hidden="true" className="size-8 animate-spin text-[#244b35]" />
            <p className="mt-4 text-base font-semibold text-[#17251c]">Verifying your Pro access…</p>
            <p className="mt-1 text-xs text-[#60685d]">Checking account session</p>
          </div>
        ) : error && !active ? (
          <div className="mt-6 rounded-xl border border-[#fed7d7] bg-[#fff5f5] p-4 text-sm text-[#b91c1c]" role="alert">
            <p className="font-semibold">Your subscription status could not be verified right now.</p>
            <button
              type="button"
              onClick={() => void mutate()}
              className="mt-2 text-xs font-semibold text-[#244b35] underline underline-offset-4 hover:text-[#1a3726]"
            >
              Try again
            </button>
          </div>
        ) : !active ? (
          <div className="mt-7 rounded-2xl border border-[#cbe0d0] bg-[#f3f9f4] p-6 sm:p-7">
            <p className="text-base font-bold text-[#244b35]">
              {checkoutReturned ? 'Awaiting payment confirmation…' : 'Unlock all features with FitMenu Pro.'}
            </p>
            <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-6 text-[#35412c] font-normal">
              Get full access to personalized calorie & macro targets, unlimited AI plate photo scans, and live menu matching.
            </p>
            <a
              href="/api/pro/checkout?billing=yearly"
              className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#244b35] px-6 text-sm font-semibold text-white transition hover:bg-[#1a3726] shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]"
            >
              Continue to Secure Checkout <span aria-hidden="true">→</span>
            </a>
          </div>
        ) : (
          <div className="mt-7 space-y-8">
            <MealPhotoAnalyzer
              isPro={true}
              onLogMeal={(meal) => postDiary({ type: 'entry', source: 'photo', ...meal })}
            />

            <ProDailyDiary
              isPro={active}
              email={effectiveEmail}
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
      </section>

      <footer className="mt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#60685d]">
        <p>FitMenu Pro · High-Speed Optimized Nutrition Infrastructure</p>
        <span className="inline-flex items-center gap-1.5 font-normal">
          <Check aria-hidden="true" className="size-4 text-[#244b35]" /> Secure Session with Supabase
        </span>
      </footer>
    </main>
  )
}
