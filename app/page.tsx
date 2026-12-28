import { FitMenuHome } from '@/components/fitmenu-home'
import { archiveRestaurantOptions } from '@/lib/archive-restaurant-options'
import { getCurrentUserAndProAccess } from '@/lib/pro-access'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const { user, isPro, isAdmin } = await getCurrentUserAndProAccess().catch(() => ({
    user: null,
    isPro: false,
    isAdmin: false,
  }))

  return (
    <FitMenuHome
      archiveRestaurants={archiveRestaurantOptions}
      isPro={isPro}
      isAdmin={isAdmin}
      userEmail={user?.email ?? null}
    />
  )
}
