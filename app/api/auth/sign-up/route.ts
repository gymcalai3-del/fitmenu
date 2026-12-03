import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const { email, password, nextPath } = await request.json()
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 })
    }

    const supabase = await createClient()
    const safeNext = nextPath?.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/'
    const redirectUrl = process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL
      ?? `${request.nextUrl.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: redirectUrl,
      },
    })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ success: true, user: data.user })
  } catch (error) {
    console.error('Sign-up error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Could not create account.' },
      { status: 500 },
    )
  }
}
