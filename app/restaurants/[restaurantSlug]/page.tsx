import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RestaurantSeoPage } from '@/components/menu-seo-pages'
import { getArchiveRestaurant, getArchiveRestaurantItems } from '@/lib/archive-menu-data'

type Props = {
  params: Promise<{ restaurantSlug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { restaurantSlug } = await params
  const restaurant = getArchiveRestaurant(restaurantSlug)
  if (!restaurant) return {}

  return {
    title: `${restaurant.name} Calories & Menu Nutrition | FitMenu`,
    description: `Explore published nutrition information, calories, and macros for ${restaurant.name} menu items.`,
  }
}

export default async function RestaurantPage({ params }: Props) {
  const { restaurantSlug } = await params
  const restaurant = getArchiveRestaurant(restaurantSlug)
  if (!restaurant) notFound()

  const items = getArchiveRestaurantItems(restaurantSlug)

  return <RestaurantSeoPage restaurant={restaurant} items={items} />
}
