import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MenuItemSeoPage } from '@/components/menu-seo-pages'
import { getArchiveMenuItemBySeoSlug, getArchiveRestaurant } from '@/lib/archive-menu-data'

type Props = {
  params: Promise<{ restaurantSlug: string; itemSlug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { restaurantSlug, itemSlug } = await params
  const restaurant = getArchiveRestaurant(restaurantSlug)
  const item = getArchiveMenuItemBySeoSlug(restaurantSlug, itemSlug)
  if (!restaurant || !item) return {}

  const calStr = item.calories !== null ? `${item.calories} Calories` : 'Nutrition'

  return {
    title: `${item.title} - ${restaurant.name} (${calStr}) | FitMenu`,
    description: `Full nutrition facts for ${item.title} at ${restaurant.name}. Calories, protein, carbs, fat, fiber, and sodium.`,
  }
}

export default async function MenuItemPage({ params }: Props) {
  const { restaurantSlug, itemSlug } = await params
  const restaurant = getArchiveRestaurant(restaurantSlug)
  const item = getArchiveMenuItemBySeoSlug(restaurantSlug, itemSlug)

  if (!restaurant || !item) notFound()

  return <MenuItemSeoPage restaurant={restaurant} item={item} />
}
