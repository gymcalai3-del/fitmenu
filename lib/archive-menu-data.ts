import type { ArchiveMenuItem, ArchiveRestaurantOption, CompactMenuArchivePayload } from './menu-types'
import menuArchiveData from '@/public/data/menu-archive.json'

export type { ArchiveMenuItem, ArchiveRestaurantOption } from './menu-types'

const data = menuArchiveData as unknown as CompactMenuArchivePayload

function unpackItems(payload: CompactMenuArchivePayload): ArchiveMenuItem[] {
  const restaurants = payload.restaurants
  return payload.items.map(([id, rIdx, title, cal, pro, carb, fat, fib, sug, sat, sod, srv, seoSlug]) => {
    const r = restaurants[rIdx] || ['', 'Unknown', '']
    return {
      id,
      restaurantId: r[0],
      restaurant: r[1],
      restaurantSlug: r[2],
      title,
      calories: cal,
      protein: pro,
      carbs: carb,
      carbsLabel: fib === null ? 'Carbs excluding fiber' : 'Carbs',
      fat,
      fiber: fib,
      sugar: sug,
      saturatedFat: sat,
      sodium: sod,
      servingSize: srv,
      seoSlug,
    }
  })
}

export const archiveMenuItems: ArchiveMenuItem[] = unpackItems(data)
export const archiveMenuItemCount = archiveMenuItems.length

export const archiveRestaurantOptions: ArchiveRestaurantOption[] = data.restaurants.map(([id, name, slug]) => ({
  id,
  name,
  slug,
})).sort((a, b) => a.name.localeCompare(b.name))

const itemByIdMap = new Map<string, ArchiveMenuItem>()
for (const item of archiveMenuItems) {
  itemByIdMap.set(item.id, item)
}

export function getArchiveMenuItem(id: string): ArchiveMenuItem | null {
  return itemByIdMap.get(id) ?? null
}

export function getArchiveRestaurant(slug: string) {
  return archiveRestaurantOptions.find((restaurant) => restaurant.slug === slug) ?? null
}

export function getArchiveRestaurantItems(slug: string) {
  const restaurant = getArchiveRestaurant(slug)
  return restaurant ? archiveMenuItems.filter((item) => item.restaurantId === restaurant.id) : []
}

export function getArchiveMenuItemBySeoSlug(restaurantSlug: string, itemSlug: string) {
  const restaurant = getArchiveRestaurant(restaurantSlug)
  if (!restaurant) return null
  return archiveMenuItems.find((item) => item.restaurantId === restaurant.id && item.seoSlug === itemSlug) ?? null
}

export function searchArchiveMenu(restaurantId: string | null, maxCalories: number, minProtein = 0, limit = 60) {
  const matching = archiveMenuItems.filter((item) =>
    (!restaurantId || item.restaurantId === restaurantId)
    && item.calories !== null
    && item.calories <= maxCalories
    && (minProtein <= 0 || (item.protein !== null && item.protein >= minProtein)),
  )
  const itemsByRestaurant = new Map<string, ArchiveMenuItem[]>()
  for (const item of matching) {
    const restaurantItems = itemsByRestaurant.get(item.restaurantId) ?? []
    restaurantItems.push(item)
    itemsByRestaurant.set(item.restaurantId, restaurantItems)
  }

  const items: ArchiveMenuItem[] = []
  for (let itemIndex = 0; items.length < limit; itemIndex += 1) {
    let addedItem = false
    for (const restaurantItems of itemsByRestaurant.values()) {
      const item = restaurantItems[itemIndex]
      if (!item) continue
      items.push(item)
      addedItem = true
      if (items.length >= limit) break
    }
    if (!addedItem) break
  }

  return { totalMatches: matching.length, truncated: matching.length > items.length, items }
}
