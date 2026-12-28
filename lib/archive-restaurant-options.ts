import type { ArchiveRestaurantOption } from './menu-types'
import restaurantsJson from '@/public/data/restaurants.json'

export const archiveRestaurantOptions: ArchiveRestaurantOption[] = restaurantsJson as ArchiveRestaurantOption[]
export const archiveRestaurantCount = archiveRestaurantOptions.length
