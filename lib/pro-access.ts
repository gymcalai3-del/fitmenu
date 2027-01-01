import type { User } from '@supabase/supabase-js'

import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

type AccessUser = Pick<User, 'id' | 'email' | 'email_confirmed_at'>

export const ADMIN_EMAIL = 'ulsenes2011@gmail.com'

export function hasAdminAccess(user: AccessUser | null) {
  if (!user?.email) return false
  return user.email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()
}

export async function hasProAccess(user: AccessUser | null) {
  if (!user) return false
  if (hasAdminAccess(user)) return true

  const admin = createAdminClient()
  const { data: subscription, error } = await admin
    .from('pro_subscriptions')
    .select('status,current_period_end')
    .eq('user_id', user.id)
    .maybeSingle()

  if (error) {
    console.error('Error fetching pro_subscriptions:', error)
    return false
  }

  if (!subscription) return false

  const status = subscription.status?.toLowerCase()
  if (status === 'active' || status === 'trialing') {
    // If periodEnd is specified, make sure it hasn't expired. If null, active status is valid.
    if (!subscription.current_period_end) return true
    const periodEndTimestamp = Date.parse(subscription.current_period_end)
    return Number.isFinite(periodEndTimestamp) ? periodEndTimestamp > Date.now() : true
  }

  if (status === 'canceled') {
    const periodEnd = subscription.current_period_end
    const periodEndTimestamp = periodEnd ? Date.parse(periodEnd) : Number.NaN
    return Number.isFinite(periodEndTimestamp) && periodEndTimestamp > Date.now()
  }

  return false
}

export async function getCurrentUserAndProAccess() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()
  if (error && error.name !== 'AuthSessionMissingError') throw error
  const user = data.user
  return {
    user,
    isAdmin: hasAdminAccess(user),
    isPro: await hasProAccess(user),
  }
}
