import { FitMenuHome } from '@/components/fitmenu-home'
import { archiveRestaurantOptions } from '@/lib/archive-menu-data'
import { getCurrentUserAndProAccess } from '@/lib/pro-access'

export default async function Page() {
  let isPro = false
  let isAdmin = false
  let userEmail: string | null = null
  try {
    const access = await getCurrentUserAndProAccess()
    isPro = access.isPro
    isAdmin = access.isAdmin
    userEmail = access.user?.email ?? null
  } catch {
    isPro = false
    isAdmin = false
    userEmail = null
  }

  return <FitMenuHome archiveRestaurants={archiveRestaurantOptions} isPro={isPro} isAdmin={isAdmin} userEmail={userEmail} />
}
