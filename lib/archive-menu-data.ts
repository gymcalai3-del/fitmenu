import archiveDatabase from '@/calori-restaurant-nutrition-us-all.json'

export type ArchiveMenuItem = {
  id: string
  restaurantId: string
  restaurantSlug: string
  restaurant: string
  title: string
  calories: number | null
  protein: number | null
  carbs: number | null
  carbsLabel: string
  fat: number | null
  fiber: number | null
  sugar: number | null
  saturatedFat: number | null
  sodium: number | null
  servingSize: string | null
  seoSlug: string
}

type ArchiveSource = {
  items: Array<{
    chain: string
    chain_name: string
    item: string
    serving: string | null
    calories_kcal: number | null
    protein_g: number | null
    carbs_excl_fiber_g: number | null
    fiber_g: number | null
    sugar_g: number | null
    fat_g: number | null
    saturated_fat_g: number | null
    sodium_mg: number | null
    menustat_id: string | null
    url: string
  }>
}

const source = archiveDatabase as ArchiveSource
const rows = source.items

function slugify(value: string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function mapArchiveMenuItem(row: ArchiveSource['items'][number], index: number): ArchiveMenuItem {
  return {
    id: `archive:${row.chain}:${row.menustat_id ?? row.item}`,
    seoSlug: `${slugify(row.item).slice(0, 80) || 'meal'}-${index.toString(36)}`,
    restaurantId: row.chain,
    restaurantSlug: `${slugify(row.chain_name)}-${slugify(row.chain)}`,
    restaurant: row.chain_name,
    title: row.item,
    calories: row.calories_kcal,
    protein: row.protein_g,
    carbs: row.carbs_excl_fiber_g === null ? null : row.carbs_excl_fiber_g + (row.fiber_g ?? 0),
    carbsLabel: row.fiber_g === null ? 'Carbs excluding fiber' : 'Carbs',
    fat: row.fat_g,
    fiber: row.fiber_g,
    sugar: row.sugar_g,
    saturatedFat: row.saturated_fat_g,
    sodium: row.sodium_mg,
    servingSize: row.serving,
  }
}

function hasValidNutrition(item: ArchiveMenuItem): boolean {
  if (item.calories === null || item.calories <= 0) return false
  if (item.protein === null || item.carbs === null || item.fat === null) return false
  // Filter out corrupted data where calories are significant but all macros are 0
  if (item.calories > 20 && item.protein === 0 && item.carbs === 0 && item.fat === 0) return false
  return true
}

export const archiveMenuItems = rows.map(mapArchiveMenuItem).filter(hasValidNutrition)

const restaurantMap = new Map<string, string>()
for (const item of archiveMenuItems) {
  if (!restaurantMap.has(item.restaurantId)) {
    restaurantMap.set(item.restaurantId, item.restaurant)
  }
}

export const archiveRestaurantOptions = Array.from(restaurantMap, ([id, name]) => ({
  id,
  name,
  slug: `${slugify(name)}-${slugify(id)}`,
})).sort((a, b) => a.name.localeCompare(b.name))

export const archiveMenuItemCount = archiveMenuItems.length

export function getArchiveMenuItem(id: string): ArchiveMenuItem | null {
  return archiveMenuItems.find((item) => item.id === id) ?? null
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
