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

export type MacroFilterOptions = {
  minProtein?: number
  maxProtein?: number
  minCarbs?: number
  maxCarbs?: number
  minFat?: number
  maxFat?: number
}

export function searchArchiveMenu(
  restaurantId: string | null,
  maxCalories: number,
  proteinOrOptions: number | MacroFilterOptions = 0,
  limit = 60,
  extraOptions?: MacroFilterOptions,
) {
  let minProtein = 0
  let maxProtein: number | undefined
  let minCarbs: number | undefined
  let maxCarbs: number | undefined
  let minFat: number | undefined
  let maxFat: number | undefined

  if (typeof proteinOrOptions === 'object' && proteinOrOptions !== null) {
    minProtein = proteinOrOptions.minProtein ?? 0
    maxProtein = proteinOrOptions.maxProtein
    minCarbs = proteinOrOptions.minCarbs
    maxCarbs = proteinOrOptions.maxCarbs
    minFat = proteinOrOptions.minFat
    maxFat = proteinOrOptions.maxFat
  } else {
    minProtein = proteinOrOptions
    if (extraOptions) {
      maxProtein = extraOptions.maxProtein
      minCarbs = extraOptions.minCarbs
      maxCarbs = extraOptions.maxCarbs
      minFat = extraOptions.minFat
      maxFat = extraOptions.maxFat
    }
  }

  const safeMinProtein = Number.isNaN(minProtein) || minProtein < 0 ? 0 : Math.min(minProtein, 300)

  const matching = archiveMenuItems.filter((item) => {
    if (restaurantId && item.restaurantId !== restaurantId) return false
    if (item.calories === null || item.calories > maxCalories) return false
    if (safeMinProtein > 0 && (item.protein === null || item.protein < safeMinProtein)) return false
    if (maxProtein !== undefined && (item.protein === null || item.protein > maxProtein)) return false
    if (maxCarbs !== undefined && (item.carbs === null || item.carbs > maxCarbs)) return false
    if (minCarbs !== undefined && (item.carbs === null || item.carbs < minCarbs)) return false
    if (maxFat !== undefined && (item.fat === null || item.fat > maxFat)) return false
    if (minFat !== undefined && (item.fat === null || item.fat < minFat)) return false
    return true
  })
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
