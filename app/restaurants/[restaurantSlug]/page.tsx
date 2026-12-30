import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RestaurantSeoPage } from '@/components/menu-seo-pages'
import { getArchiveRestaurant, getArchiveRestaurantItems, archiveRestaurantOptions } from '@/lib/archive-menu-data'
import { SITE_URL } from '@/lib/site'

export const dynamicParams = true
export const revalidate = 604800

export function generateStaticParams() {
  return archiveRestaurantOptions.map((restaurant) => ({
    restaurantSlug: restaurant.slug,
  }))
}

type Props = {
  params: Promise<{ restaurantSlug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { restaurantSlug } = await params
  const restaurant = getArchiveRestaurant(restaurantSlug)
  if (!restaurant) return {}

  const title = `${restaurant.name} Calories & Menu Nutrition | FitMenu`
  const description = `Explore published nutrition information, calories, and macros for ${restaurant.name} menu items.`
  const url = `${SITE_URL}/restaurants/${restaurant.slug}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      images: [
        {
          url: `${SITE_URL}/fitmenu-logo.jpeg`,
          width: 1024,
          height: 1024,
          alt: `${restaurant.name} Nutrition Facts on FitMenu`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${SITE_URL}/fitmenu-logo.jpeg`],
    },
  }
}

export default async function RestaurantPage({ params }: Props) {
  const { restaurantSlug } = await params
  const restaurant = getArchiveRestaurant(restaurantSlug)
  if (!restaurant) notFound()

  const items = getArchiveRestaurantItems(restaurantSlug)

  return <RestaurantSeoPage restaurant={restaurant} items={items} />
}
