import { NextResponse } from 'next/server'
import { getCurrentUserAndProAccess } from '@/lib/pro-access'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const { isPro, isAdmin, user } = await getCurrentUserAndProAccess()
    return NextResponse.json({
      isPro,
      isAdmin,
      email: user?.email ?? null,
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Could not check Pro access.', isPro: false, isAdmin: false },
      { status: 500 },
    )
  }
}
