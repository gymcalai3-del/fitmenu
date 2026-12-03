import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUserAndProAccess } from '@/lib/pro-access'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { user } = await getCurrentUserAndProAccess()
    const { searchParams } = request.nextUrl
    const billing = searchParams.get('billing') // 'yearly' or undefined

    if (!user) {
      return NextResponse.redirect(
        new URL(`/auth/sign-in?next=${encodeURIComponent('/pro')}`, request.url),
      )
    }

    const productId = process.env.POLAR_PRODUCT_ID
    if (!productId) {
      // In development or if product ID not set, redirect to dashboard with simulated return
      return NextResponse.redirect(new URL('/pro?checkout=success', request.url))
    }

    const polarCheckoutUrl = new URL(`https://polar.sh/checkout/${productId}`)
    if (user.email) polarCheckoutUrl.searchParams.set('customer_email', user.email)
    polarCheckoutUrl.searchParams.set('metadata[user_id]', user.id)
    if (billing) polarCheckoutUrl.searchParams.set('billing', billing)

    return NextResponse.redirect(polarCheckoutUrl)
  } catch (error) {
    console.error('Checkout error:', error)
    return NextResponse.redirect(new URL('/pro?error=checkout', request.url))
  }
}
