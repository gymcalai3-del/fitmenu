'use client'

import { useEffect, useState, useMemo } from 'react'
import type { ArchiveMenuItem, CompactMenuArchivePayload } from './menu-types'

const DB_NAME = 'fitmenu_offline_cache'
const DB_VERSION = 1
const STORE_NAME = 'dataset'
const DATASET_KEY = 'menu_archive_v1'
const STATIC_URL = '/data/menu-archive.json'

let inMemoryCache: ArchiveMenuItem[] | null = null
let fetchPromise: Promise<ArchiveMenuItem[]> | null = null

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !window.indexedDB) {
    return Promise.resolve(null)
  }

  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME)
        }
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => resolve(null)
      request.onblocked = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

async function getFromIndexedDB(): Promise<ArchiveMenuItem[] | null> {
  const db = await openDatabase()
  if (!db) return null

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const store = tx.objectStore(STORE_NAME)
      const request = store.get(DATASET_KEY)

      request.onsuccess = () => {
        if (Array.isArray(request.result) && request.result.length > 0) {
          resolve(request.result as ArchiveMenuItem[])
        } else {
          resolve(null)
        }
      }
      request.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

async function saveToIndexedDB(items: ArchiveMenuItem[]): Promise<void> {
  const db = await openDatabase()
  if (!db) return

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      const store = tx.objectStore(STORE_NAME)
      store.put(items, DATASET_KEY)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
      tx.onabort = () => resolve()
    } catch {
      resolve()
    }
  })
}

function unpackCompactArchive(data: CompactMenuArchivePayload): ArchiveMenuItem[] {
  const restaurants = data.restaurants
  return data.items.map(
    ([id, rIdx, title, cal, pro, carb, fat, fib, sug, sat, sod, srv, seoSlug]) => {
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
    },
  )
}

export async function loadMenuArchive(): Promise<ArchiveMenuItem[]> {
  if (inMemoryCache && inMemoryCache.length > 0) {
    return inMemoryCache
  }

  if (fetchPromise) {
    return fetchPromise
  }

  fetchPromise = (async () => {
    // 1. Check browser IndexedDB first (0 network transfer, instant load on refresh/revisit)
    try {
      const cached = await getFromIndexedDB()
      if (cached && cached.length > 0) {
        inMemoryCache = cached
        return cached
      }
    } catch (dbErr) {
      console.warn('IndexedDB read failed, falling back to network fetch:', dbErr)
    }

    // 2. Fetch static JSON from CDN / public folder (with browser HTTP cache)
    const res = await fetch(STATIC_URL, {
      cache: 'force-cache',
      headers: { Accept: 'application/json' },
    })

    if (!res.ok) {
      throw new Error(`Failed to load menu data (${res.status})`)
    }

    const payload: CompactMenuArchivePayload = await res.json()
    const items = unpackCompactArchive(payload)
    inMemoryCache = items

    // 3. Asynchronously persist to browser IndexedDB for subsequent visits & reloads
    void saveToIndexedDB(items)

    return items
  })()

  return fetchPromise
}

export type MacroFilterOptions = {
  minProtein?: number
  maxProtein?: number
  minCarbs?: number
  maxCarbs?: number
  minFat?: number
  maxFat?: number
}

export function searchClientMenuItems(
  allItems: ArchiveMenuItem[],
  restaurantId: string | null,
  maxCalories: number,
  proteinOrOptions: number | MacroFilterOptions = 0,
  limit = 60,
  extraOptions?: MacroFilterOptions,
): { totalMatches: number; truncated: boolean; items: ArchiveMenuItem[] } {
  if (!allItems || allItems.length === 0) {
    return { totalMatches: 0, truncated: false, items: [] }
  }

  const safeMax = Number.isNaN(maxCalories) || maxCalories <= 0 ? 3000 : maxCalories
  const safeLimit = Number.isNaN(limit) || limit <= 0 ? 60 : Math.min(limit, 200)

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
  const safeMaxProtein = maxProtein && !Number.isNaN(maxProtein) && maxProtein > 0 ? maxProtein : undefined
  const safeMaxCarbs = maxCarbs !== undefined && !Number.isNaN(maxCarbs) && maxCarbs >= 0 ? maxCarbs : undefined
  const safeMinCarbs = minCarbs !== undefined && !Number.isNaN(minCarbs) && minCarbs > 0 ? minCarbs : undefined
  const safeMaxFat = maxFat !== undefined && !Number.isNaN(maxFat) && maxFat >= 0 ? maxFat : undefined
  const safeMinFat = minFat !== undefined && !Number.isNaN(minFat) && minFat > 0 ? minFat : undefined

  const matching: ArchiveMenuItem[] = []
  const itemsByRestaurant = new Map<string, ArchiveMenuItem[]>()

  for (let i = 0; i < allItems.length; i += 1) {
    const item = allItems[i]
    if (restaurantId && restaurantId !== 'all' && item.restaurantId !== restaurantId) {
      continue
    }
    if (item.calories === null || item.calories > safeMax) {
      continue
    }
    if (safeMinProtein > 0 && (item.protein === null || item.protein < safeMinProtein)) {
      continue
    }
    if (safeMaxProtein !== undefined && (item.protein === null || item.protein > safeMaxProtein)) {
      continue
    }
    if (safeMaxCarbs !== undefined && (item.carbs === null || item.carbs > safeMaxCarbs)) {
      continue
    }
    if (safeMinCarbs !== undefined && (item.carbs === null || item.carbs < safeMinCarbs)) {
      continue
    }
    if (safeMaxFat !== undefined && (item.fat === null || item.fat > safeMaxFat)) {
      continue
    }
    if (safeMinFat !== undefined && (item.fat === null || item.fat < safeMinFat)) {
      continue
    }

    matching.push(item)
    let restList = itemsByRestaurant.get(item.restaurantId)
    if (!restList) {
      restList = []
      itemsByRestaurant.set(item.restaurantId, restList)
    }
    restList.push(item)
  }

  const items: ArchiveMenuItem[] = []
  for (let itemIndex = 0; items.length < safeLimit; itemIndex += 1) {
    let addedItem = false
    for (const restaurantItems of itemsByRestaurant.values()) {
      const item = restaurantItems[itemIndex]
      if (!item) continue
      items.push(item)
      addedItem = true
      if (items.length >= safeLimit) break
    }
    if (!addedItem) break
  }

  return {
    totalMatches: matching.length,
    truncated: matching.length > items.length,
    items,
  }
}

export function useClientMenuArchive() {
  const [items, setItems] = useState<ArchiveMenuItem[]>(() => inMemoryCache ?? [])
  const [isLoading, setIsLoading] = useState<boolean>(!inMemoryCache)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isCancelled = false

    if (inMemoryCache && inMemoryCache.length > 0) {
      setItems(inMemoryCache)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    loadMenuArchive()
      .then((loaded) => {
        if (!isCancelled) {
          setItems(loaded)
          setIsLoading(false)
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load menu archive')
          setIsLoading(false)
        }
      })

    return () => {
      isCancelled = true
    }
  }, [])

  return { items, isLoading, error }
}
