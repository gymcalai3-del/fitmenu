import type { User } from '@supabase/supabase-js'

import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

type AccessUser = Pick<User, 'id' | 'email' | 'email_confirmed_at'>

export const ADMIN_EMAIL = 'ulsenes2011@gmail.com'

export function hasAdminAccess(user: AccessUser | null) {
  return Boolean(
    user?.email_confirmed_at
    && user.email?.trim().toLowerCase() === ADMIN_EMAIL,
  )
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

  if (error) throw error

  const periodEnd = subscription?.current_period_end
  const periodEndTimestamp = periodEnd ? Date.parse(periodEnd) : Number.NaN
  const periodIsCurrent = Number.isFinite(periodEndTimestamp) && periodEndTimestamp > Date.now()

  return periodIsCurrent && ['active', 'trialing', 'canceled'].includes(subscription?.status ?? '')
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
