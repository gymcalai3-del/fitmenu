import { NextResponse, type NextRequest } from 'next/server'
import { sendWelcomeEmail } from '@/lib/email/welcome-email'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const { email, userName } = await request.json()
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'A valid email address is required.' }, { status: 400 })
    }

    const normalizedEmail = email.trim().toLowerCase()
    
    // Send email in background / await result
    const result = await sendWelcomeEmail({
      toEmail: normalizedEmail,
      userName: typeof userName === 'string' ? userName.trim() : undefined,
    })

    return NextResponse.json({ success: true, result })
  } catch (error) {
    console.error('[Welcome Email API] Error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to send welcome email.' },
      { status: 500 },
    )
  }
}
