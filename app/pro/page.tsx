import type { Metadata } from 'next'
import { ProDashboard } from '@/components/pro-dashboard'
import { getCurrentUserAndProAccess } from '@/lib/pro-access'
import { SITE_URL } from '@/lib/site'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'FitMenu Pro Dashboard | AI Nutrition & Meal Photo Analysis',
  description: 'Manage your FitMenu Pro membership, daily nutrition diary, and AI meal photo analysis.',
  alternates: { canonical: `${SITE_URL}/pro` },
  openGraph: {
    title: 'FitMenu Pro Dashboard | AI Nutrition & Meal Photo Analysis',
    description: 'Manage your FitMenu Pro membership, daily nutrition diary, and AI meal photo analysis.',
    url: `${SITE_URL}/pro`,
    siteName: 'FitMenu',
    images: [
      {
        url: `${SITE_URL}/fitmenu-logo.jpeg`,
        width: 1024,
        height: 1024,
        alt: 'FitMenu Pro Dashboard',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FitMenu Pro Dashboard | AI Nutrition & Meal Photo Analysis',
    description: 'Manage your FitMenu Pro membership, daily nutrition diary, and AI meal photo analysis.',
    images: [`${SITE_URL}/fitmenu-logo.jpeg`],
  },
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
