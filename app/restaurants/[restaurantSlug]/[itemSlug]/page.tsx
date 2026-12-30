import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { MenuItemSeoPage } from '@/components/menu-seo-pages'
import { getArchiveMenuItemBySeoSlug, getArchiveRestaurant } from '@/lib/archive-menu-data'
import { SITE_URL } from '@/lib/site'

export const dynamicParams = true
export const revalidate = 604800

type Props = {
  params: Promise<{ restaurantSlug: string; itemSlug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { restaurantSlug, itemSlug } = await params
  const restaurant = getArchiveRestaurant(restaurantSlug)
  const item = getArchiveMenuItemBySeoSlug(restaurantSlug, itemSlug)
  if (!restaurant || !item) return {}

  const calStr = item.calories !== null ? `${item.calories} Calories` : 'Nutrition'

  const title = `${item.title} - ${restaurant.name} (${calStr}) | FitMenu`
  const description = `Explore available nutrition facts for ${item.title} at ${restaurant.name}${item.calories !== null ? `, including ${item.calories} calories` : ''}.`
  const url = `${SITE_URL}/restaurants/${restaurant.slug}/${item.seoSlug}`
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
          alt: `${item.title} Nutrition Facts at ${restaurant.name} - FitMenu`,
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

export default async function MenuItemPage({ params }: Props) {
  const { restaurantSlug, itemSlug } = await params
  const restaurant = getArchiveRestaurant(restaurantSlug)
  const item = getArchiveMenuItemBySeoSlug(restaurantSlug, itemSlug)

  if (!restaurant || !item) notFound()

  return <MenuItemSeoPage restaurant={restaurant} item={item} />
}
