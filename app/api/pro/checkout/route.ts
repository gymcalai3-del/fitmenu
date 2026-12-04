import { NextResponse, type NextRequest } from 'next/server'
import { getCurrentUserAndProAccess } from '@/lib/pro-access'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const billingParam = request.nextUrl.searchParams.get('billing')
  if (billingParam && billingParam !== 'monthly' && billingParam !== 'yearly') {
    return NextResponse.redirect(new URL('/pro?error=checkout', request.url))
  }
  const billing = billingParam === 'yearly' ? 'yearly' : 'monthly'

  try {
    const { user, isPro, isAdmin } = await getCurrentUserAndProAccess()
    if (!user) {
      const next = `/api/pro/checkout?billing=${billing}`
      return NextResponse.redirect(new URL(`/auth/sign-in?next=${encodeURIComponent(next)}`, request.url))
    }
    if (isPro && !isAdmin) return NextResponse.redirect(new URL('/pro', request.url))

    const accessToken = process.env.POLAR_ACCESS_TOKEN
    const productId = billing === 'yearly'
      ? process.env.POLAR_YEARLY_PRODUCT_ID
      : process.env.POLAR_MONTHLY_PRODUCT_ID || process.env.POLAR_PRODUCT_ID
    if (!accessToken || !productId || !process.env.POLAR_WEBHOOK_SECRET) {
      console.error('Polar checkout is not fully configured', { billing })
      return NextResponse.redirect(new URL('/pro?error=checkout', request.url))
    }

    const headers = { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' }
    const productResponse = await fetch(`https://api.polar.sh/v1/products/${encodeURIComponent(productId)}`, {
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!productResponse.ok) throw new Error(`Polar product request failed (${productResponse.status})`)
    const product: {
      is_archived?: boolean
      is_recurring?: boolean
      recurring_interval?: string | null
      recurring_interval_count?: number | null
      prices?: Array<{ is_archived?: boolean; amount_type?: string; price_currency?: string; price_amount?: number }>
    } = await productResponse.json()
    const prices = product.prices?.filter((price) => !price.is_archived) ?? []
    const expectedPrice = billing === 'yearly' ? 3499 : 599
    const validPrice = prices.length === 1 && prices[0].amount_type === 'fixed'
      && prices[0].price_currency?.toLowerCase() === 'usd'
      && prices[0].price_amount === expectedPrice
    const validInterval = product.recurring_interval === (billing === 'yearly' ? 'year' : 'month')
      && (product.recurring_interval_count ?? 1) === 1
    if (product.is_archived || !product.is_recurring || !validInterval || !validPrice) {
      console.error('Polar product does not match advertised plan', { billing })
      return NextResponse.redirect(new URL('/pro?error=checkout', request.url))
    }

    const checkoutResponse = await fetch('https://api.polar.sh/v1/checkouts/', {
      method: 'POST',
      headers,
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        products: [productId],
        external_customer_id: user.id,
        customer_email: user.email ?? undefined,
        metadata: { user_id: user.id },
        customer_metadata: { user_id: user.id },
        success_url: new URL('/pro?checkout=success', request.url).toString(),
        return_url: new URL('/pro', request.url).toString(),
        allow_trial: billing === 'monthly',
        ...(billing === 'monthly' ? { trial_interval: 'day', trial_interval_count: 3 } : {}),
      }),
    })
    if (!checkoutResponse.ok) throw new Error(`Polar checkout request failed (${checkoutResponse.status})`)
    const checkout: { url: string } = await checkoutResponse.json()
    const checkoutUrl = new URL(checkout.url)
    if (checkoutUrl.protocol !== 'https:' || checkoutUrl.hostname !== 'polar.sh') {
      throw new Error('Unexpected Polar checkout URL')
    }
    return NextResponse.redirect(checkoutUrl)
  } catch (error) {
    console.error('Polar checkout could not be started:', error)
    return NextResponse.redirect(new URL('/pro?error=checkout', request.url))
  }
}
