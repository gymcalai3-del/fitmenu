import type { Metadata } from 'next'
import { ProDashboard } from '@/components/pro-dashboard'
import { getCurrentUserAndProAccess } from '@/lib/pro-access'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'FitMenu Pro Dashboard',
  description: 'Manage your FitMenu Pro membership, daily nutrition diary, and meal photo analysis.',
}

type ProPageProps = {
  searchParams: Promise<{ checkout?: string; error?: string }>
}

export default async function ProPage({ searchParams }: ProPageProps) {
  const resolvedParams = await searchParams
  const checkoutReturned = resolvedParams.checkout === 'success' || Boolean(resolvedParams.checkout)

  const { user, isPro, isAdmin } = await getCurrentUserAndProAccess().catch(() => ({
    user: null,
    isPro: false,
    isAdmin: false,
  }))

  return (
    <ProDashboard
      initialIsPro={isPro}
      initialIsAdmin={isAdmin}
      userEmail={user?.email ?? null}
      checkoutReturned={checkoutReturned}
      checkoutError={resolvedParams.error === 'checkout'}
    />
  )
}
