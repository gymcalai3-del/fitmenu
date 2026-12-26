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
    router.replace('/auth/sign-in?next=%2F')
    router.refresh()
  }

  if (!currentEmail) {
    return (
      <nav className="flex items-center gap-2" aria-label="Account">
        <Link href="/auth/sign-in?next=%2F" className="inline-flex min-h-10 items-center rounded-lg border border-[#35412c] px-3 text-sm font-semibold text-[#d8ded5] transition hover:border-[#b7ff2a]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">Sign in</Link>
        <Link href="/auth/sign-up?next=%2F" className="inline-flex min-h-10 items-center rounded-lg bg-[#b7ff2a] px-3 text-sm font-bold text-[#111312] transition hover:bg-[#d1ff78] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">Create account</Link>
      </nav>
    )
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <span className="max-w-40 truncate text-xs text-[#aeb7aa] sm:max-w-56">{currentEmail}</span>
      {isPro && <span className="rounded-full border border-[#566d33] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#b7ff2a]">{isAdmin ? 'Admin · Pro' : 'Pro'}</span>}
      <button type="button" onClick={() => void signOut()} disabled={busy} className="inline-flex min-h-10 items-center rounded-lg border border-[#35412c] px-3 text-sm font-semibold text-[#d8ded5] transition hover:border-[#b7ff2a]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a] disabled:cursor-wait disabled:opacity-50">
        {busy ? 'Signing out…' : 'Sign out'}
      </button>
      {error && <p className="basis-full text-right text-xs text-[#ff9a8e]" role="alert">{error}</p>}
    </div>
  )
}
