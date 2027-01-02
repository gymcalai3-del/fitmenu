import { NextResponse, type NextRequest } from 'next/server'
import { searchArchiveMenu } from '@/lib/archive-menu-data'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const maxCaloriesParam = searchParams.get('maxCalories')
  const minProteinParam = searchParams.get('minProtein')
  const maxCarbsParam = searchParams.get('maxCarbs')
  const minCarbsParam = searchParams.get('minCarbs')
  const maxFatParam = searchParams.get('maxFat')
  const minFatParam = searchParams.get('minFat')
  const restaurantParam = searchParams.get('restaurant')
  const limitParam = searchParams.get('limit')

  const maxCalories = maxCaloriesParam ? parseInt(maxCaloriesParam, 10) : 3000
  const minProtein = minProteinParam ? parseInt(minProteinParam, 10) : 0
  const maxCarbs = maxCarbsParam ? parseInt(maxCarbsParam, 10) : undefined
  const minCarbs = minCarbsParam ? parseInt(minCarbsParam, 10) : undefined
  const maxFat = maxFatParam ? parseInt(maxFatParam, 10) : undefined
  const minFat = minFatParam ? parseInt(minFatParam, 10) : undefined
  const restaurant = restaurantParam && restaurantParam !== 'all' ? restaurantParam : null
  const limit = limitParam ? parseInt(limitParam, 10) : 60

  const safeMax = Number.isNaN(maxCalories) || maxCalories <= 0 ? 3000 : maxCalories
  const safeMinProtein = Number.isNaN(minProtein) || minProtein < 0 ? 0 : Math.min(minProtein, 300)
  const safeLimit = Number.isNaN(limit) || limit <= 0 ? 60 : Math.min(limit, 200)

  const result = searchArchiveMenu(restaurant, safeMax, {
    minProtein: safeMinProtein,
    maxCarbs: maxCarbs !== undefined && !Number.isNaN(maxCarbs) ? maxCarbs : undefined,
    minCarbs: minCarbs !== undefined && !Number.isNaN(minCarbs) ? minCarbs : undefined,
    maxFat: maxFat !== undefined && !Number.isNaN(maxFat) ? maxFat : undefined,
    minFat: minFat !== undefined && !Number.isNaN(minFat) ? minFat : undefined,
  }, safeLimit)

  return NextResponse.json(result, {
    headers: {
      'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
    },
  })
}
