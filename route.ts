import { NextResponse, type NextRequest } from 'next/server'

import { createClient } from '@/lib/supabase/server'
function safeNextPath(value: string | null) {
  return value?.startsWith('/') && !value.startsWith('//') ? value : '/pro'
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  const nextPath = safeNextPath(request.nextUrl.searchParams.get('next'))

  if (code) {
    try {
      const supabase = await createClient()
      const { error } = await supabase.auth.exchangeCodeForSession(code)

      if (!error) {
        return NextResponse.redirect(new URL(nextPath, request.url))
      }
    } catch {
      return NextResponse.redirect(new URL('/auth/sign-in?error=confirmation', request.url))
    }
  }

  return NextResponse.redirect(new URL('/auth/sign-in?error=confirmation', request.url))
}
