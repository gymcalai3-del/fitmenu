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

    const rawProfile = profileRes.data ?? null
    let profile = null

    if (rawProfile) {
      // Normalize and ensure targets are always populated
      const height = Number(rawProfile.height_cm) || 175
      const weight = Number(rawProfile.weight_kg) || 75
      const age = Number(rawProfile.age_years) || 28
      const sex = rawProfile.sex_for_equation === 'male' || rawProfile.sex_for_equation === 'female' ? rawProfile.sex_for_equation : 'male'
      const activity = rawProfile.activity_level || 'moderate'
      const goal = rawProfile.goal || 'maintain'
      const flags = Array.isArray(rawProfile.medical_flags) ? rawProfile.medical_flags : []

      // Check if medical flags preclude automated targets
      const hasStrictMedicalFlags = flags.some((f: string) =>
        ['pregnancy', 'eating_disorder_or_concern', 'kidney_disease', 'cancer_or_active_treatment'].includes(f),
      )

      let calorieTarget = Number(rawProfile.calorie_target) || 0
      let proteinTarget = Number(rawProfile.protein_target_g) || 0

      if (calorieTarget <= 0) {
        // Compute Mifflin-St Jeor
        const s = sex === 'male' ? 5 : -161
        const bmr = 10 * weight + 6.25 * height - 5 * age + s
        const actMult: Record<string, number> = {
          sedentary: 1.2,
          light: 1.375,
          moderate: 1.55,
          high: 1.725,
          very_high: 1.9,
        }
        const tdee = bmr * (actMult[activity] ?? 1.55)
        if (goal === 'lose_weight') calorieTarget = Math.round(Math.max(1200, tdee - 450))
        else if (goal === 'build_muscle') calorieTarget = Math.round(tdee + 350)
        else calorieTarget = Math.round(tdee)
      }

      if (proteinTarget <= 0) {
        proteinTarget = Math.round(weight * (goal === 'build_muscle' ? 2.0 : goal === 'lose_weight' ? 1.8 : 1.6))
      }

      const fatTarget = Math.round((calorieTarget * 0.25) / 9)
      const carbTarget = Math.round(Math.max(50, (calorieTarget - proteinTarget * 4 - fatTarget * 9) / 4))

      profile = {
        ...rawProfile,
        goal,
        calorie_target: calorieTarget,
        daily_calorie_target_kcal: calorieTarget,
        protein_target_g: proteinTarget,
        protein_g: proteinTarget,
        fat_g: fatTarget,
        carbohydrate_g: carbTarget,
        status: hasStrictMedicalFlags ? 'professional_guidance_required' : 'estimate',
        message_en: hasStrictMedicalFlags
          ? 'For the indicated health conditions, professional clinical nutrition guidance is recommended.'
          : 'Personalized daily calorie and macro targets calculated for your body metrics and fitness goal.',
      }
    }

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

      const validWeight = Number(weightKg) > 0 ? Number(weightKg) : 75
      const validHeight = Number(heightCm) > 0 ? Number(heightCm) : 175
      const validAge = Number(ageYears) > 0 ? Number(ageYears) : 28
      const chosenGoal = goal || 'maintain'
      const chosenActivity = activityLevel || 'moderate'

      // Mifflin-St Jeor Equation with robust fallbacks
      const s = sexForEquation === 'male' ? 5 : sexForEquation === 'female' ? -161 : -78
      const bmr = 10 * validWeight + 6.25 * validHeight - 5 * validAge + s
      const actMult: Record<string, number> = {
        sedentary: 1.2,
        light: 1.375,
        moderate: 1.55,
        high: 1.725,
        very_high: 1.9,
      }
      const tdee = bmr * (actMult[chosenActivity] ?? 1.55)

      let calorieTarget = Math.round(tdee)
      if (chosenGoal === 'lose_weight') calorieTarget = Math.round(Math.max(1200, tdee - 450))
      else if (chosenGoal === 'build_muscle') calorieTarget = Math.round(tdee + 350)

      const proteinTarget = Math.round(
        validWeight * (chosenGoal === 'build_muscle' ? 2.0 : chosenGoal === 'lose_weight' ? 1.8 : 1.6),
      )

      const { error: profileError } = await admin.from('profiles').upsert(
        {
          user_id: user.id,
          height_cm: heightCm || validHeight,
          weight_kg: weightKg || validWeight,
          age_years: ageYears || validAge,
          goal: chosenGoal,
          sex_for_equation: sexForEquation || 'male',
          activity_level: chosenActivity,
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
