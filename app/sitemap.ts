import type { MetadataRoute } from 'next'
import { archiveMenuItems, archiveRestaurantOptions } from '@/lib/archive-menu-data'
import { SITE_URL } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const restaurantUrls: MetadataRoute.Sitemap = archiveRestaurantOptions.map((restaurant) => ({
    url: `${SITE_URL}/restaurants/${restaurant.slug}`,
    changeFrequency: 'weekly',
    priority: 0.7,
  }))
  const restaurantSlugs = new Map(archiveRestaurantOptions.map(({ id, slug }) => [id, slug]))
  const menuUrls: MetadataRoute.Sitemap = archiveMenuItems.map((item) => ({
    url: `${SITE_URL}/restaurants/${restaurantSlugs.get(item.restaurantId) ?? item.restaurantId}/${item.seoSlug}`,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE_URL}/pro`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: 'yearly', priority: 0.3 },
    ...restaurantUrls,
    ...archiveRestaurantOptions.filter((restaurant) => archiveMenuItems.some((item) => item.restaurantId === restaurant.id && item.calories !== null && item.calories <= 500)).map((restaurant) => ({
      url: `${SITE_URL}/restaurants/${restaurant.slug}/under-500-calories`,
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })),
    ...menuUrls,
  ]
}
