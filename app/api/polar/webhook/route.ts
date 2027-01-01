import { NextResponse, type NextRequest } from 'next/server'
import { Webhook } from 'standardwebhooks'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const webhookSecret = process.env.POLAR_WEBHOOK_SECRET
    const body = await request.text()

    if (!webhookSecret) {
      console.error('Polar webhook secret is not configured')
      return NextResponse.json({ error: 'Webhook is not configured.' }, { status: 503 })
    }
    const headers = Object.fromEntries(request.headers.entries())
    const wh = new Webhook(webhookSecret)
    try {
      wh.verify(body, headers)
    } catch (err) {
      console.error('Polar webhook verification failed:', err)
      return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 })
    }

    const payload = JSON.parse(body)
    const eventType = payload.type || payload.event
    const data = payload.data || payload

    const admin = createAdminClient()

    // Extract user ID from any possible Polar metadata/customer field
    const userId =
      data.metadata?.user_id ||
      data.customer_metadata?.user_id ||
      data.customer?.metadata?.user_id ||
      data.customer?.external_id ||
      data.custom_field_data?.user_id ||
      data.user_id ||
      null

    if (userId) {
      if (
        eventType === 'subscription.created' ||
        eventType === 'subscription.updated' ||
        eventType === 'subscription.active' ||
        eventType === 'order.created'
      ) {
        const rawStatus = data.status || 'active'
        const status = rawStatus === 'active' || rawStatus === 'trialing' || rawStatus === 'paid' ? 'active' : rawStatus
        const currentPeriodEnd = data.current_period_end ? new Date(data.current_period_end).toISOString() : null

        const { error } = await admin.from('pro_subscriptions').upsert(
          {
            user_id: userId,
            polar_customer_id: data.customer_id || data.customer?.id || null,
            polar_subscription_id: data.id || data.subscription_id || null,
            status,
            current_period_end: currentPeriodEnd,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' },
        )
        if (error) console.error('Error upserting pro_subscription:', error)
      } else if (
        eventType === 'subscription.revoked' ||
        eventType === 'subscription.canceled'
      ) {
        const { error } = await admin
          .from('pro_subscriptions')
          .update({
            status: eventType === 'subscription.revoked' ? 'revoked' : 'canceled',
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', userId)
        if (error) console.error('Error updating canceled pro_subscription:', error)
      }
    }

    // Record webhook event in polar_webhook_events if id present
    if (data.id) {
      try {
        await admin.from('polar_webhook_events').upsert({
          event_id: String(data.id),
          received_at: new Date().toISOString(),
        })
      } catch (eventErr) {
        console.warn('Could not record webhook event:', eventErr)
      }
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook processing error:', error)
    return NextResponse.json({ error: 'Webhook processing error' }, { status: 500 })
  }
}
