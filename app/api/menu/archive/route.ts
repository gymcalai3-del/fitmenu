import { NextResponse, type NextRequest } from 'next/server'
import { searchArchiveMenu } from '@/lib/archive-menu-data'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const maxCaloriesParam = searchParams.get('maxCalories')
  const restaurantParam = searchParams.get('restaurant')
  const limitParam = searchParams.get('limit')

  const maxCalories = maxCaloriesParam ? parseInt(maxCaloriesParam, 10) : 3000
  const restaurant = restaurantParam && restaurantParam !== 'all' ? restaurantParam : null
  const limit = limitParam ? parseInt(limitParam, 10) : 60

  const safeMax = Number.isNaN(maxCalories) || maxCalories <= 0 ? 3000 : maxCalories
  const safeLimit = Number.isNaN(limit) || limit <= 0 ? 60 : Math.min(limit, 200)

  const result = searchArchiveMenu(restaurant, safeMax, safeLimit)

  return NextResponse.json(result)
}
