'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, LoaderCircle, LockKeyhole, Mail } from 'lucide-react'

import { createClient } from '@/lib/supabase/client'

type AuthFormProps = {
  mode: 'sign-in' | 'sign-up'
  nextPath: string
}

function getAuthMessage(error: unknown, mode: AuthFormProps['mode']) {
  const details = typeof error === 'object' && error !== null
    ? error as { code?: string; message?: string; status?: number; name?: string }
    : {}
  const code = details.code ?? ''
  const message = details.message ?? ''

  if (code === 'invalid_credentials' || /invalid login credentials/i.test(message)) {
    return 'The email or password is incorrect.'
  }
  if (code === 'email_not_confirmed') {
    return 'Confirm your email from the link we sent, then sign in.'
  }
  if (code === 'weak_password') {
    return 'Choose a stronger password with at least 8 characters.'
  }
  if (code === 'over_email_send_rate_limit' || details.status === 429) {
    return 'Too many email requests. Wait a little and try again.'
  }
  if (code === 'email_address_invalid') {
    return 'Enter a valid email address. Example and test email domains are not accepted.'
  }
  if (code === 'email_address_not_authorized' || code === 'email_not_authorized') {
    return 'This project cannot send confirmation emails to that address yet. Use an email address authorized for this project, or configure a custom email provider.'
  }
  if (details.name === 'AuthRetryableFetchError' || /failed to fetch|network request failed/i.test(message)) {
    return 'We could not reach the account service. Check your connection and try again.'
  }
  if (mode === 'sign-up' && (code === 'user_already_exists' || /already registered/i.test(message))) {
    return 'If you already have an account, sign in to continue.'
  }

  return mode === 'sign-in'
    ? 'We could not sign you in. Check your details and try again.'
    : 'We could not create your account. Please try again, or use the sign-in page if you already registered.'
}

export function AuthForm({ mode, nextPath }: AuthFormProps) {
  const router = useRouter()
  const isSignUp = mode === 'sign-up'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirmationSent, setConfirmationSent] = useState(false)

  async function handleSuccessfulAuth(nextDestination: string) {
    try {
      const supabase = createClient()
      // Wait for session and user state to be completely resolved
      await supabase.auth.getSession()
      await supabase.auth.getUser()

      // Small tick for mobile browsers (Safari / WebKit ITP) to flush document.cookie
      await new Promise((resolve) => setTimeout(resolve, 80))

      // Use window.location.replace to ensure mobile browser sends cookies in a fresh HTTP request
      // and replaces the sign-in page in history
      window.location.replace(nextDestination)
    } catch {
      window.location.replace(nextDestination)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')

    const normalizedEmail = email.trim().toLowerCase()

    try {
      const supabase = createClient()

      if (isSignUp) {
        const redirectUrl = typeof window !== 'undefined'
          ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`
          : undefined

        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: redirectUrl,
          },
        })

        if (signUpError) {
          const details = signUpError as { code?: string; message?: string }
          if (details.code === 'user_already_exists' || /already registered/i.test(details.message ?? '')) {
            const { data: fallbackSignInData, error: fallbackSignInError } = await supabase.auth.signInWithPassword({
              email: normalizedEmail,
              password,
            })
            if (!fallbackSignInError && (fallbackSignInData?.session || fallbackSignInData?.user)) {
              await handleSuccessfulAuth(nextPath)
              return
            }
          }
          setError(getAuthMessage(signUpError, mode))
          setBusy(false)
          return
        }

        // Trigger welcome email via background API call
        fetch('/api/auth/welcome-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: normalizedEmail }),
        }).catch((err) => console.warn('Welcome email trigger error:', err))

        if (signUpData?.session) {
          await handleSuccessfulAuth(nextPath)
          return
        }

        setConfirmationSent(true)
        setBusy(false)
        return
      }

      // Sign In Flow
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      })

      if (signInError) {
        setError(getAuthMessage(signInError, mode))
        setBusy(false)
        return
      }

      if (signInData?.session || signInData?.user) {
        await handleSuccessfulAuth(nextPath)
        return
      }

      await handleSuccessfulAuth(nextPath)
    } catch (authError) {
      setError(getAuthMessage(authError, mode))
      setBusy(false)
    }
  }

  if (confirmationSent) {
    return (
      <div className="rounded-2xl border border-[#cbe1a8] bg-[#ecf8d6] p-5 text-sm leading-6 text-[#17251c]" role="status">
        <p className="font-bold text-[#244b35]">Check your inbox</p>
        <p className="mt-2 text-[#465b4c]">We sent a secure link to {email}. Open it to verify your email and continue to your account.</p>
        <Link href={`/auth/sign-in?next=${encodeURIComponent(nextPath)}`} className="mt-4 inline-flex font-bold text-[#244b35] hover:underline">Go to sign in</Link>
      </div>
    )
  }

  return (
    <main className="fitmenu-shell mx-auto flex min-h-screen max-w-lg items-center bg-[#f7f8f4] px-5 py-12 text-[#17251c]">
      <section className="w-full rounded-[1.75rem] border border-[#d5ded4] bg-white p-6 shadow-sm sm:p-8" aria-labelledby="auth-heading">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#465b4c] transition hover:text-[#17251c]">
            <ArrowLeft aria-hidden="true" className="size-4" /> Back to FitMenu
          </Link>
          <Link href="/" className="flex items-center gap-2" aria-label="FitMenu home">
            <img src="/fitmenu-logo.jpeg" alt="FitMenu Logo" className="size-8 rounded-lg object-cover ring-1 ring-[#244b35]/20" />
            <span className="text-base font-black tracking-[-0.04em]">Fit<span className="text-[#244b35]">Menu</span></span>
          </Link>
        </div>
        <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-[#244b35]">FitMenu account</p>
        <h1 id="auth-heading" className="mt-2 text-3xl font-black tracking-[-0.05em] text-[#17251c]">{isSignUp ? 'Create your account' : 'Welcome back'}</h1>
        <p className="mt-3 text-sm leading-6 text-[#465b4c]">
          {isSignUp ? 'Create an account to connect your purchase to your personal Pro dashboard.' : 'Sign in to view your FitMenu account and Pro features.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-7 flex flex-col gap-4">
          <label className="grid gap-2 text-sm font-semibold text-[#17251c]" htmlFor="email">
            Email
            <span className="flex h-12 items-center gap-3 rounded-xl border border-[#d5ded4] bg-[#fbfcf9] px-4 focus-within:border-[#244b35] focus-within:ring-2 focus-within:ring-[#244b35]/20">
              <Mail aria-hidden="true" className="size-4 text-[#465b4c]" />
              <input id="email" type="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} required disabled={busy} maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="min-w-0 flex-1 bg-transparent text-sm text-[#17251c] outline-none placeholder:text-[#87968b] disabled:opacity-50" placeholder="you@example.com" />
            </span>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-[#17251c]" htmlFor="password">
            Password
            <span className="flex h-12 items-center gap-3 rounded-xl border border-[#d5ded4] bg-[#fbfcf9] px-4 focus-within:border-[#244b35] focus-within:ring-2 focus-within:ring-[#244b35]/20">
              <LockKeyhole aria-hidden="true" className="size-4 text-[#465b4c]" />
              <input id="password" type="password" autoComplete={isSignUp ? 'new-password' : 'current-password'} required disabled={busy} minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} className="min-w-0 flex-1 bg-transparent text-sm text-[#17251c] outline-none placeholder:text-[#87968b] disabled:opacity-50" placeholder="At least 8 characters" />
            </span>
          </label>

          {error && <p className="text-sm text-[#8b302b]" role="alert">{error}</p>}

          <button type="submit" disabled={busy} className="mt-1 inline-flex min-h-12 touch-manipulation items-center justify-center gap-2 rounded-xl bg-[#244b35] px-5 text-sm font-bold text-white shadow-xs transition active:scale-[0.98] hover:bg-[#1a3726] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35] disabled:cursor-wait disabled:opacity-60">
            {busy ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : null}
            {busy ? (isSignUp ? 'Creating account…' : 'Signing in…') : (isSignUp ? 'Create account' : 'Sign in')}
          </button>
        </form>

        <p className="mt-6 text-sm text-[#465b4c]">
          {isSignUp ? 'Already have an account?' : 'New to FitMenu?'}{' '}
          <Link href={`${isSignUp ? '/auth/sign-in' : '/auth/sign-up'}?next=${encodeURIComponent(nextPath)}`} className="font-bold text-[#244b35] hover:underline">
            {isSignUp ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </section>
    </main>
  )
}
