import { NextResponse, type NextRequest } from 'next/server'
import { getArchiveMenuItem } from '@/lib/archive-menu-data'
import { getCurrentUserAndProAccess } from '@/lib/pro-access'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const { user, isPro } = await getCurrentUserAndProAccess()
    if (!user) {
      return NextResponse.json({ error: 'Please sign in to view your diary.' }, { status: 401 })
    }
    if (!isPro) {
      return NextResponse.json({ error: 'Pro subscription required.' }, { status: 403 })
    }

    const admin = createAdminClient()
    const today = new Date().toISOString().slice(0, 10)

    const [profileRes, entriesRes] = await Promise.all([
      admin.from('profiles').select('*').eq('user_id', user.id).maybeSingle(),
      admin
        .from('weekly_entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('logged_on', today)
        .order('created_at', { ascending: true }),
    ])

    const profile = profileRes.data ?? null
    const entries = (entriesRes.data ?? []).map((e) => ({
      id: e.id,
      meal_name: e.meal_name,
      restaurant: e.restaurant,
      calories: Number(e.calories) || 0,
      protein_g: Number(e.protein_g) || 0,
      carbs_g: Number(e.carbs_g) || 0,
      fat_g: Number(e.fat_g) || 0,
      created_at: e.created_at,
    }))

    const totals = entries.reduce(
      (acc, curr) => ({
        calories: acc.calories + curr.calories,
        proteinG: acc.proteinG + curr.protein_g,
        carbsG: acc.carbsG + curr.carbs_g,
        fatG: acc.fatG + curr.fat_g,
      }),
      { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
    )

    return NextResponse.json({
      date: today,
      profile,
      entries,
      totals,
    })
  } catch (error) {
    console.error('Error fetching diary:', error)
    return NextResponse.json(
      { error: 'Could not load your daily diary.' },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { user, isPro } = await getCurrentUserAndProAccess()
    if (!user) {
      return NextResponse.json({ error: 'Please sign in to update your diary.' }, { status: 401 })
    }
    if (!isPro) {
      return NextResponse.json({ error: 'Pro subscription required.' }, { status: 403 })
    }

    const body = await request.json()
    const admin = createAdminClient()
    const today = new Date().toISOString().slice(0, 10)

    if (body.type === 'profile') {
      const {
        heightCm,
        weightKg,
        ageYears,
        goal,
        sexForEquation,
        activityLevel,
        medicalFlags,
      } = body

      // Calculate basic target estimates
      let calorieTarget = 2000
      let proteinTarget = 120
      if (weightKg && heightCm && ageYears && sexForEquation) {
        // Mifflin-St Jeor Equation
        const s = sexForEquation === 'male' ? 5 : -161
        const bmr = 10 * weightKg + 6.25 * heightCm - 5 * ageYears + s
        const actMult: Record<string, number> = {
          sedentary: 1.2,
          light: 1.375,
          moderate: 1.55,
          high: 1.725,
          very_high: 1.9,
        }
        const tdee = bmr * (actMult[activityLevel] ?? 1.375)
        if (goal === 'lose_weight') calorieTarget = Math.round(tdee - 400)
        else if (goal === 'build_muscle') calorieTarget = Math.round(tdee + 300)
        else calorieTarget = Math.round(tdee)
        proteinTarget = Math.round(weightKg * (goal === 'build_muscle' ? 2.0 : 1.6))
      }

      const { error: profileError } = await admin.from('profiles').upsert(
        {
          user_id: user.id,
          height_cm: heightCm || null,
          weight_kg: weightKg || null,
          age_years: ageYears || null,
          goal: goal || 'maintain',
          sex_for_equation: sexForEquation || null,
          activity_level: activityLevel || null,
          medical_flags: Array.isArray(medicalFlags) ? medicalFlags : [],
          calorie_target: calorieTarget,
          protein_target_g: proteinTarget,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' },
      )

      if (profileError) throw profileError
      return NextResponse.json({ success: true })
    }

    if (body.type === 'entry') {
      let mealName = 'Meal'
      let restaurant = 'Manual Entry'
      let menuItemId = 'manual'
      let calories = 0
      let proteinG = 0
      let carbsG = 0
      let fatG = 0

      if (body.source === 'archive') {
        const item = getArchiveMenuItem(body.menuItemId)
        if (!item) {
          return NextResponse.json({ error: 'Menu item not found.' }, { status: 404 })
        }
        menuItemId = item.id
        restaurant = item.restaurant
        mealName = item.title
        calories = item.calories ?? 0
        proteinG = item.protein ?? 0
        carbsG = item.carbs ?? 0
        fatG = item.fat ?? 0
      } else {
        mealName = body.mealName || 'Logged Meal'
        restaurant = body.source === 'photo' ? 'Photo Analysis' : 'Manual'
        calories = Math.round(Number(body.calories) || 0)
        proteinG = Number(body.proteinG) || 0
        carbsG = Number(body.carbsG) || 0
        fatG = Number(body.fatG) || 0
      }

      const { data: newEntry, error: insertError } = await admin
        .from('weekly_entries')
        .insert({
          user_id: user.id,
          logged_on: today,
          menu_item_id: menuItemId,
          restaurant,
          meal_name: mealName,
          calories,
          protein_g: proteinG,
          carbs_g: carbsG,
          fat_g: fatG,
        })
        .select()
        .single()

      if (insertError) throw insertError
      return NextResponse.json({ success: true, entry: newEntry })
    }

    return NextResponse.json({ error: 'Invalid diary action.' }, { status: 400 })
  } catch (error) {
    console.error('Error modifying diary:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Could not save diary update.' },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { user, isPro } = await getCurrentUserAndProAccess()
    if (!user) {
      return NextResponse.json({ error: 'Please sign in.' }, { status: 401 })
    }
    if (!isPro) {
      return NextResponse.json({ error: 'Pro subscription required.' }, { status: 403 })
    }

    const { searchParams } = request.nextUrl
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'Entry ID required.' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { error } = await admin
      .from('weekly_entries')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) throw error
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting entry:', error)
    return NextResponse.json(
      { error: 'Could not delete entry.' },
      { status: 500 },
    )
  }
}
