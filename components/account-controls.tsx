'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

import { createClient } from '@/lib/supabase/client'

type AccountControlsProps = {
  email: string | null
  isPro: boolean
  isAdmin: boolean
}

export function AccountControls({ email, isPro, isAdmin }: AccountControlsProps) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [currentEmail, setCurrentEmail] = useState<string | null>(email)

  useEffect(() => {
    if (email) {
      setCurrentEmail(email)
      return
    }

    const supabase = createClient()
    void supabase.auth.getUser().then((res: { data?: { user?: { email?: string } | null } }) => {
      if (res.data?.user?.email) {
        setCurrentEmail(res.data.user.email)
      }
    })

    const { data: authListener } = supabase.auth.onAuthStateChange((_event: unknown, session: { user?: { email?: string } } | null) => {
      setCurrentEmail(session?.user?.email ?? null)
    })

    return () => {
      authListener?.subscription?.unsubscribe()
    }
  }, [email])

  async function signOut() {
    setBusy(true)
    setError('')
    const { error: signOutError } = await createClient().auth.signOut({ scope: 'local' })
    if (signOutError) {
      setError('We could not sign you out. Please try again.')
      setBusy(false)
      return
    }

    setCurrentEmail(null)
    window.location.replace('/auth/sign-in?next=%2F')
  }

  if (!currentEmail) {
    return (
      <nav className="flex items-center gap-2" aria-label="Account">
        <Link
          href="/auth/sign-in?next=%2F"
          className="inline-flex min-h-10 items-center rounded-xl border border-[#d5ded4] bg-white px-3.5 text-sm font-semibold text-[#17251c] shadow-xs transition hover:bg-[#eef2eb] hover:border-[#b4c4b2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]"
        >
          Sign in
        </Link>
        <Link
          href="/auth/sign-up?next=%2F"
          className="inline-flex min-h-10 items-center rounded-xl bg-[#244b35] px-4 text-sm font-bold text-white shadow-xs transition hover:bg-[#1a3726] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35]"
        >
          Create account
        </Link>
      </nav>
    )
  }

  return (
    <div className="flex items-center justify-end gap-2.5">
      {isPro && (
        <span className="rounded-full border border-[#244b35]/20 bg-[#eef7f0] px-2.5 py-1 text-[11px] font-bold tracking-wide text-[#244b35]">
          {isAdmin ? 'Admin · Pro' : 'Pro'}
        </span>
      )}
      <button
        type="button"
        onClick={() => void signOut()}
        disabled={busy}
        className="inline-flex min-h-10 items-center rounded-xl border border-[#d5ded4] bg-white px-3.5 text-sm font-semibold text-[#17251c] shadow-xs transition hover:bg-[#eef2eb] hover:border-[#b4c4b2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35] disabled:cursor-wait disabled:opacity-50"
      >
        {busy ? 'Signing out…' : 'Sign out'}
      </button>
      {error && <p className="basis-full text-right text-xs text-[#8b302b]" role="alert">{error}</p>}
    </div>
  )
}
