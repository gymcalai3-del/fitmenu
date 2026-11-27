import { NextResponse, type NextRequest } from 'next/server'

import { createAdminClient } from '@/lib/supabase/admin'

function safeNextPath(value: unknown) {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
    ? value
    : '/pro'
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[character]
  })
}

export async function POST(request: NextRequest) {
  const requestOrigin = request.headers.get('origin')
  if (requestOrigin) {
    try {
      if (new URL(requestOrigin).host !== request.headers.get('host')) {
        return NextResponse.json({ error: 'Please reload the page and try again.' }, { status: 403 })
      }
    } catch {
      return NextResponse.json({ error: 'Please reload the page and try again.' }, { status: 403 })
    }
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400 })
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400 })
  }

  const { email: rawEmail, password, nextPath: rawNextPath } = body as Record<string, unknown>
  const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : ''
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== 'string' ||
    password.length < 8 ||
    password.length > 128
  ) {
    return NextResponse.json({ error: 'Enter a valid email and a password with at least 8 characters.' }, { status: 400 })
  }

  const resendApiKey = process.env.RESEND_API_KEY
  const configuredSender = process.env.RESEND_EMAIL_DOMAIN?.trim()
  const senderAddress = configuredSender?.includes('@')
    ? configuredSender
    : configuredSender
      ? `no-reply@${configuredSender.replace(/^@/, '')}`
      : null
  const sender = senderAddress && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(senderAddress)
    ? `FitMenu <${senderAddress}>`
    : null

  if (!resendApiKey || !sender) {
    return NextResponse.json({ error: 'Email confirmation is temporarily unavailable. Please try again later.' }, { status: 503 })
  }

  let admin: ReturnType<typeof createAdminClient>
  let isNewUser = true
  let data: Awaited<ReturnType<ReturnType<typeof createAdminClient>['auth']['admin']['generateLink']>>['data']
  try {
    admin = createAdminClient()
    const signup = await admin.auth.admin.generateLink({ type: 'signup', email, password })
    data = signup.data

    if (signup.error) {
      if (signup.error.code !== 'user_already_exists') {
        return NextResponse.json({ error: 'We could not create your account. Check your details and try again.' }, { status: 400 })
      }

      const existingAccount = await admin.auth.admin.generateLink({ type: 'magiclink', email })
      if (existingAccount.error) {
        return NextResponse.json({ error: 'We could not send a sign-in link. Please try signing in or try again later.' }, { status: 400 })
      }
      isNewUser = false
      data = existingAccount.data
    }
  } catch {
    return NextResponse.json({ error: 'Account service is temporarily unavailable. Please try again shortly.' }, { status: 503 })
  }

  if (!data.user || !data.properties?.hashed_token) {
    return NextResponse.json({ error: 'We could not create your account. Try signing in if you already registered.' }, { status: 400 })
  }

  const verificationType = data.properties.verification_type
  const confirmationUrl = new URL('/auth/confirm', request.nextUrl.origin)
  confirmationUrl.searchParams.set('token_hash', data.properties.hashed_token)
  confirmationUrl.searchParams.set('type', verificationType)
  confirmationUrl.searchParams.set('next', safeNextPath(rawNextPath))

  const safeEmail = escapeHtml(email)
  let sendResponse: Response
  try {
    sendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: sender,
        to: [email],
        subject: 'Confirm your FitMenu account',
        html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#182018"><h1>Confirm your FitMenu account</h1><p>Confirm the email address ${safeEmail} to finish creating your account.</p><p><a href="${confirmationUrl.toString()}" style="display:inline-block;background:#b7ff2a;color:#111312;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">Confirm email</a></p><p>If you did not create this account, you can ignore this email.</p></div>`,
        text: `Confirm your FitMenu account by opening this link: ${confirmationUrl.toString()}\n\nIf you did not create this account, you can ignore this email.`,
      }),
      signal: AbortSignal.timeout(10_000),
    })
  } catch {
    if (isNewUser) await admin.auth.admin.deleteUser(data.user.id)
    return NextResponse.json({ error: 'We could not send the confirmation email. Please try again shortly.' }, { status: 502 })
  }

  if (!sendResponse.ok) {
    if (isNewUser) await admin.auth.admin.deleteUser(data.user.id)
    return NextResponse.json({ error: 'We could not send the confirmation email. Please try again shortly.' }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
