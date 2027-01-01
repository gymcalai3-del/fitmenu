import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendWelcomeEmail } from '@/lib/email/welcome-email'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const { email, password, nextPath } = await request.json()
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const supabase = await createClient()
    const safeNext = nextPath?.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/'
    const redirectUrl = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL
      ?? `${request.nextUrl.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`

    const { data, error } = await supabase.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        emailRedirectTo: redirectUrl,
      },
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    // Send the FitMenu welcome email via Resend
    try {
      await sendWelcomeEmail({ toEmail: normalizedEmail })
    } catch (emailErr) {
      console.warn('[Sign-up] Could not send welcome email:', emailErr)
    }

    return NextResponse.json({ success: true, user: data.user, session: data.session })
  } catch (error) {
    console.error('Sign-up error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Could not create account.' },
      { status: 500 },
    )
  }
}
