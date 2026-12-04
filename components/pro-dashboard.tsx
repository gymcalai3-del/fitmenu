'use client'

import Link from 'next/link'
import useSWR from 'swr'

import { AccountControls } from '@/components/account-controls'
import { ArrowLeft, Check, Crown, LoaderCircle, Sparkles } from 'lucide-react'

type ProAccessResponse = { isPro: boolean; isAdmin: boolean }

type DashboardProps = {
  initialIsPro: boolean
  initialIsAdmin: boolean
  userEmail: string | null
  checkoutReturned: boolean
  checkoutError: boolean
}

async function fetchProAccess(): Promise<ProAccessResponse> {
  const response = await fetch('/api/pro/access', { cache: 'no-store' })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.error ?? 'We could not check your Pro access.')
  return data as ProAccessResponse
}

const proFeatures = [
  { icon: Sparkles, title: 'Meal photo nutrition analysis', description: 'Upload a meal photo to get an estimated breakdown of calories, protein, carbohydrates, fat, and selected vitamins.' },
]

export function ProDashboard({ initialIsPro, initialIsAdmin, userEmail, checkoutReturned, checkoutError }: DashboardProps) {
  const { data, error, isLoading, mutate } = useSWR('fitmenu-pro-access', fetchProAccess, {
    fallbackData: { isPro: initialIsPro, isAdmin: initialIsAdmin },
    revalidateOnFocus: true,
    revalidateOnReconnect: true,
    refreshInterval: (latestData) => checkoutReturned && !latestData?.isPro ? 5000 : 0,
  })
  const active = data?.isPro ?? initialIsPro

  return (
    <main className="fitmenu-shell mx-auto min-h-screen max-w-6xl bg-[#090b0a] px-5 py-8 text-[#f4f7f2] sm:px-8 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#aeb7aa] transition hover:text-white">
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to FitMenu
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <div className="flex items-center gap-2 rounded-full border border-[#566d33] bg-[#151a16] px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-[#b7ff2a]">
            <Crown aria-hidden="true" className="size-4" /> FitMenu Pro
          </div>
          <AccountControls email={userEmail} isPro={active} isAdmin={data?.isAdmin ?? initialIsAdmin} />
        </div>
      </header>

      <section className="mt-8 rounded-[1.75rem] border border-[#293029] bg-[#111412] p-6 sm:p-8" aria-labelledby="dashboard-heading">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9ebd54]">Your Pro kitchen</p>
            <h1 id="dashboard-heading" className="mt-2 text-3xl font-black tracking-[-0.05em] sm:text-4xl">Make every menu choice count.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#aeb7aa]">Upload a meal photo to see estimated nutrition values directly below it. Photo-based values are estimates and can differ from the meal&apos;s actual recipe and portion.</p>
          </div>
          <button type="button" onClick={() => void mutate()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#35412c] px-3 text-sm font-semibold text-[#c5cec0] transition hover:border-[#b7ff2a]/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]" aria-label="Refresh Pro access">
            {isLoading ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : <Check aria-hidden="true" className="size-4" />} Refresh
          </button>
        </div>

        {checkoutError && <p className="mt-6 rounded-xl border border-[#713a34] bg-[#291816] p-4 text-sm text-[#ffb2a9]" role="alert">Secure checkout is temporarily unavailable. No payment was taken. Please try again later.</p>}
        {isLoading && !active && <p className="mt-6 text-sm text-[#aeb7aa]" role="status">Checking your Pro access…</p>}
        {error && !active && <p className="mt-6 rounded-xl border border-[#713a34] bg-[#291816] p-4 text-sm text-[#ffb2a9]" role="alert">We could not check your subscription. Refresh and try again.</p>}

        {!isLoading && !error && !active && (
          <div className="mt-7 rounded-2xl border border-[#566d33] bg-[#171d14] p-5 sm:p-6">
            <p className="text-sm font-bold text-[#b7ff2a]">{checkoutReturned ? 'Payment received? We’re waiting for Polar to confirm it.' : 'Activate FitMenu Pro to unlock these features.'}</p>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#b5c8b7]">After checkout, Polar securely confirms your subscription and this page updates automatically.</p>
            <a href="/api/pro/checkout" className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#b7ff2a] px-5 text-sm font-bold text-[#111312] transition hover:bg-[#d1ff78] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">
              Continue to secure checkout <span aria-hidden="true">→</span>
            </a>
          </div>
        )}

        {active && (
          <>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {proFeatures.map(({ icon: Icon, title, description }) => (
                <article key={title} className="rounded-2xl border border-[#293029] bg-[#0b0e0c] p-5">
                  <Icon aria-hidden="true" className="size-5 text-[#b7ff2a]" />
                  <h2 className="mt-3 text-base font-black">{title}</h2>
                  <p className="mt-2 text-sm leading-6 text-[#aeb7aa]">{description}</p>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <footer className="mt-6 flex items-center justify-between gap-4 text-xs text-[#778176]">
        <p>Nutrition details shown when available.</p>
        <span className="inline-flex items-center gap-1.5"><Check aria-hidden="true" className="size-3.5 text-[#b7ff2a]" /> Account secured by Supabase</span>
      </footer>
    </main>
  )
}
