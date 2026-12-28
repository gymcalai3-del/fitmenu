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

export type ArchiveRestaurantOption = {
  id: string
  name: string
  slug: string
}

export const ARCHIVE_MENU_ITEM_COUNT = 21618

export type CompactMenuArchivePayload = {
  version: number
  count: number
  restaurants: Array<[id: string, name: string, slug: string]>
  items: Array<[
    id: string,
    restaurantIndex: number,
    title: string,
    calories: number | null,
    protein: number | null,
    carbs: number | null,
    fat: number | null,
    fiber: number | null,
    sugar: number | null,
    saturatedFat: number | null,
    sodium: number | null,
    servingSize: string | null,
    seoSlug: string,
  ]>
}
