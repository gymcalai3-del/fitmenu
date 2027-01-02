'use client'

import { useEffect, useState, useMemo, type FormEvent } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  Flame,
  Plus,
  Target,
  Trash2,
  TrendingDown,
  TrendingUp,
  Activity,
  Sparkles,
  Utensils,
  Dumbbell,
  Scale,
  Zap,
  Info,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

export type DiaryGoal = 'lose_weight' | 'maintain' | 'build_muscle'
export type EquationSex = 'female' | 'male'
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'high' | 'very_high'
export type MedicalFlag =
  | 'pregnancy'
  | 'breastfeeding'
  | 'eating_disorder_or_concern'
  | 'kidney_disease'
  | 'liver_disease'
  | 'diabetes_or_glucose_lowering_medicine'
  | 'cancer_or_active_treatment'
  | 'malabsorption_or_gastrointestinal_disease'
  | 'bariatric_surgery'
  | 'unintentional_weight_change'
  | 'other_medical_diet'

export type DiaryEntryInput =
  | { type: 'entry'; source: 'archive'; menuItemId: string }
  | {
      type: 'entry'
      source: 'manual' | 'photo'
      mealName: string
      calories: number
      proteinG?: number
      carbsG?: number
      fatG?: number
    }

export type ProfileInput = {
  type: 'profile'
  heightCm: number
  weightKg: number
  ageYears: number
  goal: DiaryGoal
  sexForEquation: EquationSex | null
  activityLevel: ActivityLevel
  medicalFlags: MedicalFlag[]
}

export type DiaryProfile = {
  height_cm: number | null
  weight_kg: number | null
  age_years: number | null
  goal: DiaryGoal | null
  sex_for_equation: EquationSex | null
  activity_level: ActivityLevel | null
  medical_flags: MedicalFlag[]
  calorie_target: number | null
  protein_target_g: number | null
  daily_calorie_target_kcal?: number | null
  protein_g?: number | null
  fat_g?: number | null
  carbohydrate_g?: number | null
  status?: 'estimate' | 'professional_guidance_required'
  message_tr?: string
  caution_tr?: string
}

export type DiaryEntry = {
  id: string
  meal_name: string
  restaurant: string
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  created_at: string
}

export type DailyDiaryResponse = {
  date: string
  profile: DiaryProfile | null
  entries: DiaryEntry[]
  totals: { calories: number; proteinG: number; carbsG: number; fatG: number }
}

type ProDailyDiaryProps = {
  isPro: boolean
  email: string | null
  data?: DailyDiaryResponse
  loading: boolean
  error: string
  saving: boolean
  onSaveProfile: (profile: ProfileInput) => Promise<void>
  onLogEntry: (entry: DiaryEntryInput) => Promise<void>
  onDeleteEntry: (id: string) => Promise<void>
}

const goalDetails: Record<
  DiaryGoal,
  { label: string; desc: string; icon: typeof TrendingDown; badge: string; color: string }
> = {
  lose_weight: {
    label: 'Fat Loss & Cutting',
    desc: 'Controlled calorie deficit (-450 kcal), high protein retention',
    icon: TrendingDown,
    badge: 'Fat Loss (Deficit)',
    color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  maintain: {
    label: 'Maintenance & Performance',
    desc: 'Energy balance, stable lean mass, and metabolic vitality',
    icon: Scale,
    badge: 'Maintenance (Balance)',
    color: 'text-blue-700 bg-blue-50 border-blue-200',
  },
  build_muscle: {
    label: 'Muscle Gain & Hypertrophy',
    desc: 'Clean calorie surplus (+350 kcal), muscle building protein',
    icon: Dumbbell,
    badge: 'Muscle Growth (Surplus)',
    color: 'text-amber-700 bg-amber-50 border-amber-200',
  },
}

const activityLabels: Record<ActivityLevel, { label: string; sub: string }> = {
  sedentary: { label: 'Sedentary / Desk Job', sub: '0–1 light workouts/week (BMR × 1.2)' },
  light: { label: 'Lightly Active', sub: '1–3 days exercise or walks/week (BMR × 1.375)' },
  moderate: { label: 'Moderately Active', sub: '3–5 days training/week (BMR × 1.55)' },
  high: { label: 'High Activity', sub: '6–7 days intense training/week (BMR × 1.725)' },
  very_high: { label: 'Athlete / Physical Labor', sub: '2x daily training or intense physical work (BMR × 1.9)' },
}

const medicalFlagOptions: Array<{ value: MedicalFlag; label: string }> = [
  { value: 'pregnancy', label: 'Pregnancy' },
  { value: 'breastfeeding', label: 'Breastfeeding Period' },
  { value: 'eating_disorder_or_concern', label: 'History of eating concerns' },
  { value: 'kidney_disease', label: 'Kidney condition' },
  { value: 'liver_disease', label: 'Liver condition' },
  { value: 'diabetes_or_glucose_lowering_medicine', label: 'Diabetes / Insulin medication' },
  { value: 'cancer_or_active_treatment', label: 'Active cancer treatment' },
  { value: 'malabsorption_or_gastrointestinal_disease', label: 'Digestive / GI sensitivity' },
  { value: 'bariatric_surgery', label: 'Bariatric surgery history' },
  { value: 'unintentional_weight_change', label: 'Unintentional rapid weight change' },
  { value: 'other_medical_diet', label: 'Special clinical diet requirements' },
]

export function ProDailyDiary({
  isPro,
  email,
  data,
  loading,
  error,
  saving,
  onSaveProfile,
  onLogEntry,
  onDeleteEntry,
}: ProDailyDiaryProps) {
  const [height, setHeight] = useState('175')
  const [weight, setWeight] = useState('75')
  const [age, setAge] = useState('28')
  const [goal, setGoal] = useState<DiaryGoal>('lose_weight')
  const [sexForEquation, setSexForEquation] = useState<EquationSex | 'neither' | ''>('male')
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate')
  const [selectedMedicalFlags, setSelectedMedicalFlags] = useState<MedicalFlag[]>([])
  const [editing, setEditing] = useState(false)

  // Quick meal logging fields
  const [mealName, setMealName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const profile = data?.profile
    if (!profile) return
    if (profile.height_cm) setHeight(String(profile.height_cm))
    if (profile.weight_kg) setWeight(String(profile.weight_kg))
    if (profile.age_years) setAge(String(profile.age_years))
    if (profile.goal) setGoal(profile.goal)
    if (profile.sex_for_equation) setSexForEquation(profile.sex_for_equation)
    if (profile.activity_level) setActivityLevel(profile.activity_level)
    if (profile.medical_flags) setSelectedMedicalFlags(profile.medical_flags)
  }, [data?.profile])

  // Real-time calculation preview during form editing
  const previewTargets = useMemo(() => {
    const h = Number(height) || 175
    const w = Number(weight) || 75
    const a = Number(age) || 28
    const s = sexForEquation === 'female' ? -161 : 5
    const bmr = 10 * w + 6.25 * h - 5 * a + s
    const actMult: Record<ActivityLevel, number> = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      high: 1.725,
      very_high: 1.9,
    }
    const tdee = bmr * (actMult[activityLevel] ?? 1.55)
    let cal = Math.round(tdee)
    if (goal === 'lose_weight') cal = Math.round(Math.max(1200, tdee - 450))
    else if (goal === 'build_muscle') cal = Math.round(tdee + 350)

    const prot = Math.round(w * (goal === 'build_muscle' ? 2.0 : goal === 'lose_weight' ? 1.8 : 1.6))
    const ft = Math.round((cal * 0.25) / 9)
    const cb = Math.round(Math.max(50, (cal - prot * 4 - ft * 9) / 4))

    return { calories: cal, protein: prot, carbs: cb, fat: ft, tdee: Math.round(tdee) }
  }, [height, weight, age, sexForEquation, activityLevel, goal])

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    try {
      await onSaveProfile({
        type: 'profile',
        heightCm: Number(height) || 175,
        weightKg: Number(weight) || 75,
        ageYears: Number(age) || 28,
        goal,
        sexForEquation: sexForEquation === 'female' || sexForEquation === 'male' ? sexForEquation : 'male',
        activityLevel,
        medicalFlags: selectedMedicalFlags,
      })
      setEditing(false)
      setMessage('Your daily calorie and macronutrient targets have been updated successfully.')
    } catch (saveError) {
      setMessage(saveError instanceof Error ? saveError.message : 'Could not save your nutrition goals.')
    }
  }

  async function addManualMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    if (!mealName.trim() || !calories) return
    try {
      await onLogEntry({
        type: 'entry',
        source: 'manual',
        mealName: mealName.trim(),
        calories: Number(calories),
        proteinG: protein ? Number(protein) : undefined,
        carbsG: carbs ? Number(carbs) : undefined,
        fatG: fat ? Number(fat) : undefined,
      })
      setMealName('')
      setCalories('')
      setProtein('')
      setCarbs('')
      setFat('')
      setMessage('Meal logged to your daily routine.')
    } catch (saveError) {
      setMessage(saveError instanceof Error ? saveError.message : 'Error logging meal.')
    }
  }

  async function removeEntry(id: string) {
    try {
      await onDeleteEntry(id)
    } catch (deleteError) {
      setMessage(deleteError instanceof Error ? deleteError.message : 'Could not remove meal.')
    }
  }

  const profile = data?.profile

  // Robust target resolution: NEVER NULL when goal or profile exists
  const activeGoal = profile?.goal ?? goal ?? 'lose_weight'
  const calorieTarget =
    profile?.calorie_target ??
    profile?.daily_calorie_target_kcal ??
    previewTargets.calories ??
    2000

  const proteinTarget =
    profile?.protein_target_g ??
    profile?.protein_g ??
    previewTargets.protein ??
    130

  const carbsTarget = profile?.carbohydrate_g ?? previewTargets.carbs ?? 200
  const fatTarget = profile?.fat_g ?? previewTargets.fat ?? 55

  const caloriesLogged = data?.totals.calories ?? 0
  const proteinLogged = Math.round(data?.totals.proteinG ?? 0)
  const carbsLogged = Math.round(data?.totals.carbsG ?? 0)
  const fatLogged = Math.round(data?.totals.fatG ?? 0)

  const remainingCalories = Math.max(0, calorieTarget - caloriesLogged)
  const isOverCalories = caloriesLogged > calorieTarget
  const calorieProgress = Math.min(100, Math.round((caloriesLogged / Math.max(1, calorieTarget)) * 100))

  const proteinProgress = Math.min(100, Math.round((proteinLogged / Math.max(1, proteinTarget)) * 100))
  const carbsProgress = Math.min(100, Math.round((carbsLogged / Math.max(1, carbsTarget)) * 100))
  const fatProgress = Math.min(100, Math.round((fatLogged / Math.max(1, fatTarget)) * 100))

  const activeGoalInfo = goalDetails[activeGoal] || goalDetails.maintain

  const dayLabel = data?.date
    ? new Date(`${data.date}T12:00:00Z`).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      })
    : 'Today'

  return (
    <section
      id="daily-diary"
      className="my-8 scroll-mt-6 rounded-[2rem] border border-[#d5ded4] bg-white p-5 sm:p-8 shadow-xs text-[#17251c] max-w-full overflow-hidden"
      aria-labelledby="daily-diary-heading"
    >
      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#eef2eb] pb-6">
        <div className="flex items-start gap-3.5">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[#eef7f0] text-[#244b35] ring-1 ring-[#cbe0d0] shadow-2xs">
            <CalendarDays aria-hidden="true" className="size-6" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#244b35]">FitMenu Pro</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#eef7f0] px-2.5 py-0.5 text-[11px] font-semibold text-[#244b35]">
                <CheckCircle2 className="size-3" /> Daily Routine
              </span>
              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${activeGoalInfo.color}`}>
                <activeGoalInfo.icon className="size-3" /> {activeGoalInfo.badge}
              </span>
            </div>
            <h2 id="daily-diary-heading" className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#17251c] truncate">
              Daily Nutrition & Calorie Routine
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#465b4c] font-normal">
              {dayLabel} · Data and targets synchronize automatically every day
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {email && (
            <span className="hidden md:inline-flex rounded-full border border-[#cbe0d0] bg-[#f7f8f4] px-3 py-1 text-xs font-semibold text-[#244b35] truncate max-w-[200px]">
              {email}
            </span>
          )}
          <Button
            type="button"
            variant="outline"
            onClick={() => setEditing((prev) => !prev)}
            className="h-9 rounded-xl border-[#d5ded4] text-xs font-semibold text-[#244b35] hover:bg-[#eef7f0] hover:border-[#244b35]"
          >
            <Target className="mr-1.5 size-3.5" />
            {editing ? 'View Summary' : 'Edit Target'}
          </Button>
        </div>
      </div>

      {!isPro ? (
        <div className="mt-6 rounded-2xl border border-[#d5ded4] bg-[#fbfcf9] p-6 text-sm text-[#465b4c]">
          <div className="flex items-center gap-2 text-base font-bold text-[#17251c]">
            <Sparkles className="size-5 text-[#244b35]" />
            <span>Personalize Your Daily Routine with FitMenu Pro</span>
          </div>
          <p className="mt-2 leading-6 font-normal">
            Calculate intelligent macro and calorie targets tailored to your basal metabolic rate, goal (fat loss, muscle gain, or maintenance), and activity level, and log restaurant meals with one tap.
          </p>
          <a
            href="#pricing"
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#244b35] px-6 text-sm font-semibold text-white transition hover:bg-[#1a3726] shadow-xs"
          >
            Upgrade to FitMenu Pro
          </a>
        </div>
      ) : loading ? (
        <div className="mt-6 rounded-2xl border border-[#d5ded4] bg-[#fbfcf9] p-8 text-center text-sm text-[#465b4c]" role="status">
          <Activity className="mx-auto size-6 animate-pulse text-[#244b35]" />
          <p className="mt-2 font-semibold text-[#17251c]">Loading your daily routine…</p>
        </div>
      ) : editing ? (
        /* Target & Profile Form */
        <form onSubmit={saveProfile} className="mt-6 rounded-2xl border border-[#d5ded4] bg-[#fbfcf9] p-5 sm:p-7 max-w-full">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-[#17251c]">Set Your Goal & Physical Profile</h3>
              <p className="mt-1 text-xs sm:text-sm text-[#465b4c] font-normal">
                Personalized calorie & protein targets are calculated using the clinical Mifflin–St Jeor formula and activity multiplier.
              </p>
            </div>
            <span className="rounded-full bg-[#eef7f0] px-3 py-1 text-xs font-semibold text-[#244b35]">
              Live Preview: ~{previewTargets.calories} kcal
            </span>
          </div>

          {/* Goal Selector Cards */}
          <div className="mt-5">
            <label className="text-xs font-bold text-[#35412c]">Primary Goal</label>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['lose_weight', 'maintain', 'build_muscle'] as DiaryGoal[]).map((g) => {
                const details = goalDetails[g]
                const isSelected = goal === g
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGoal(g)}
                    className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'border-[#244b35] bg-[#eef7f0] shadow-xs ring-2 ring-[#244b35]/20'
                        : 'border-[#d5ded4] bg-white hover:border-[#244b35]/50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <details.icon className={`size-4 ${isSelected ? 'text-[#244b35]' : 'text-[#60685d]'}`} />
                      <span className="text-sm font-bold text-[#17251c]">{details.label}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-4 text-[#465b4c] font-normal">{details.desc}</p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Metric Inputs */}
          <div className="mt-5 grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            <label className="grid gap-1.5 text-xs font-bold text-[#35412c]">
              Height (cm)
              <input
                required
                type="number"
                min="100"
                max="240"
                step="1"
                value={height}
                onChange={(event) => setHeight(event.target.value)}
                className="h-11 rounded-xl border border-[#d5ded4] bg-white px-3.5 text-sm font-normal text-[#17251c] outline-none transition focus:border-[#244b35] focus:ring-2 focus:ring-[#244b35]/15"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-bold text-[#35412c]">
              Weight (kg)
              <input
                required
                type="number"
                min="30"
                max="280"
                step="0.1"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
                className="h-11 rounded-xl border border-[#d5ded4] bg-white px-3.5 text-sm font-normal text-[#17251c] outline-none transition focus:border-[#244b35] focus:ring-2 focus:ring-[#244b35]/15"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-bold text-[#35412c]">
              Age
              <input
                required
                type="number"
                min="14"
                max="100"
                step="1"
                value={age}
                onChange={(event) => setAge(event.target.value)}
                className="h-11 rounded-xl border border-[#d5ded4] bg-white px-3.5 text-sm font-normal text-[#17251c] outline-none transition focus:border-[#244b35] focus:ring-2 focus:ring-[#244b35]/15"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-bold text-[#35412c]">
              Biological Sex (Equation Factor)
              <select
                value={sexForEquation}
                onChange={(event) => setSexForEquation(event.target.value as EquationSex)}
                className="h-11 rounded-xl border border-[#d5ded4] bg-white px-3.5 text-sm font-normal text-[#17251c] outline-none transition focus:border-[#244b35] focus:ring-2 focus:ring-[#244b35]/15"
              >
                <option value="male">Male Formula (+5)</option>
                <option value="female">Female Formula (-161)</option>
              </select>
            </label>

            <label className="grid gap-1.5 text-xs font-bold text-[#35412c] sm:col-span-2">
              Daily Activity Level
              <select
                required
                value={activityLevel}
                onChange={(event) => setActivityLevel(event.target.value as ActivityLevel)}
                className="h-11 rounded-xl border border-[#d5ded4] bg-white px-3.5 text-sm font-normal text-[#17251c] outline-none transition focus:border-[#244b35] focus:ring-2 focus:ring-[#244b35]/15"
              >
                {Object.entries(activityLabels).map(([key, val]) => (
                  <option key={key} value={key}>
                    {val.label} · {val.sub}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Special Health Considerations */}
          <fieldset className="mt-5 rounded-xl border border-[#d5ded4] bg-white p-4">
            <legend className="px-1 text-xs font-bold text-[#35412c]">Special Health or Dietary Considerations (Optional)</legend>
            <p className="mb-3 text-xs leading-5 text-[#60685d] font-normal">
              When clinical conditions are selected, the system adds customized dietitian guidance notes.
            </p>
            <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {medicalFlagOptions.map(({ value, label }) => (
                <label key={value} className="flex min-h-8 items-center gap-2 rounded-lg px-2 text-xs text-[#35412c] hover:bg-[#f7f8f4] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedMedicalFlags.includes(value)}
                    onChange={(event) =>
                      setSelectedMedicalFlags((current) =>
                        event.target.checked ? [...current, value] : current.filter((flag) => flag !== value),
                      )
                    }
                    className="size-4 accent-[#244b35]"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              disabled={saving}
              className="min-h-11 rounded-xl bg-[#244b35] px-6 font-semibold text-white hover:bg-[#1a3726] shadow-xs disabled:opacity-60"
            >
              {saving ? 'Calculating & Saving…' : 'Update My Targets'}
            </Button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="min-h-11 px-4 text-sm font-semibold text-[#465b4c] hover:text-[#17251c]"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        /* Professional Dashboard View */
        <div className="mt-6 space-y-6 max-w-full">
          {/* Main Hero Metric Card */}
          <div className="rounded-2xl border border-[#d5ded4] bg-gradient-to-br from-[#fbfcf9] to-[#f4f7f2] p-5 sm:p-7 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#60685d]">
                  <Flame className="size-4 text-[#244b35]" />
                  <span>Daily Calorie Balance</span>
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#17251c]">
                    {caloriesLogged.toLocaleString()}
                  </span>
                  <span className="text-base font-semibold text-[#60685d]">/ {calorieTarget.toLocaleString()} kcal</span>
                </div>
                <p className="mt-1 text-xs font-normal text-[#465b4c]">
                  Goal: <span className="font-semibold text-[#17251c]">{activeGoalInfo.label}</span>
                </p>
              </div>

              <div className="sm:text-right">
                <div className="inline-block rounded-2xl bg-white px-4 py-3 border border-[#d5ded4] shadow-2xs">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#60685d]">Remaining Calories</p>
                  <p className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${isOverCalories ? 'text-red-600' : 'text-[#244b35]'}`}>
                    {isOverCalories ? `+${(caloriesLogged - calorieTarget).toLocaleString()} kcal Over` : `${remainingCalories.toLocaleString()} kcal`}
                  </p>
                </div>
              </div>
            </div>

            {/* Calorie Progress Bar */}
            <div className="mt-5">
              <div className="flex justify-between text-xs font-semibold text-[#465b4c] mb-1.5">
                <span>Completed: {calorieProgress}%</span>
                <span>{isOverCalories ? 'Target Exceeded' : `${remainingCalories.toLocaleString()} kcal remaining`}</span>
              </div>
              <div
                className="h-3.5 overflow-hidden rounded-full bg-[#e3eae1]"
                role="progressbar"
                aria-label="Daily Calorie Goal Progress"
                aria-valuemin={0}
                aria-valuemax={calorieTarget}
                aria-valuenow={Math.min(caloriesLogged, calorieTarget)}
              >
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    isOverCalories ? 'bg-amber-600' : 'bg-[#244b35]'
                  }`}
                  style={{ width: `${calorieProgress}%` }}
                />
              </div>
            </div>

            {/* 3 Macro Cards */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Protein */}
              <div className="rounded-xl border border-[#cbe0d0] bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#1e4830]">Protein</span>
                  <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    {proteinProgress}%
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold text-[#17251c]">{proteinLogged}</span>
                  <span className="text-xs font-semibold text-[#60685d]">/ {proteinTarget} g</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-100">
                  <div className="h-full rounded-full bg-emerald-600 transition-all duration-500" style={{ width: `${proteinProgress}%` }} />
                </div>
              </div>

              {/* Carbs */}
              <div className="rounded-xl border border-[#d5ded4] bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#60685d]">Carbohydrates</span>
                  <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                    {carbsProgress}%
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold text-[#17251c]">{carbsLogged}</span>
                  <span className="text-xs font-semibold text-[#60685d]">/ {carbsTarget} g</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-amber-100">
                  <div className="h-full rounded-full bg-amber-500 transition-all duration-500" style={{ width: `${carbsProgress}%` }} />
                </div>
              </div>

              {/* Fat */}
              <div className="rounded-xl border border-[#d5ded4] bg-white p-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#60685d]">Healthy Fats</span>
                  <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                    {fatProgress}%
                  </span>
                </div>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold text-[#17251c]">{fatLogged}</span>
                  <span className="text-xs font-semibold text-[#60685d]">/ {fatTarget} g</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-rose-100">
                  <div className="h-full rounded-full bg-rose-500 transition-all duration-500" style={{ width: `${fatProgress}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Meal Entry Form - Fully Responsive & Overflow Proof */}
          <div className="rounded-2xl border border-[#d5ded4] bg-[#fbfcf9] p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center gap-2 text-[#244b35]">
              <Zap aria-hidden="true" className="size-5" />
              <h3 className="font-bold text-base text-[#17251c]">Quick Meal & Calorie Log</h3>
            </div>
            <p className="mt-1 text-xs text-[#465b4c] font-normal">
              Type the meal name and calorie count to log it to your daily routine. Macronutrients are optional.
            </p>

            <form onSubmit={addManualMeal} className="mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 items-end">
                <label className="grid gap-1.5 text-xs font-bold text-[#35412c] sm:col-span-2 lg:col-span-1 xl:col-span-2 min-w-0">
                  Meal Name
                  <input
                    required
                    maxLength={160}
                    value={mealName}
                    onChange={(event) => setMealName(event.target.value)}
                    placeholder="e.g. Grilled Chicken & Quinoa Salad"
                    className="h-11 w-full rounded-xl border border-[#d5ded4] bg-white px-3 text-sm text-[#17251c] outline-none transition focus:border-[#244b35] focus:ring-2 focus:ring-[#244b35]/15"
                  />
                </label>

                <label className="grid gap-1.5 text-xs font-bold text-[#35412c] min-w-0">
                  Calories (kcal)
                  <input
                    required
                    type="number"
                    min="1"
                    max="6000"
                    step="1"
                    value={calories}
                    onChange={(event) => setCalories(event.target.value)}
                    placeholder="e.g. 450"
                    className="h-11 w-full rounded-xl border border-[#d5ded4] bg-white px-3 text-sm text-[#17251c] outline-none transition focus:border-[#244b35] focus:ring-2 focus:ring-[#244b35]/15"
                  />
                </label>

                <label className="grid gap-1.5 text-xs font-bold text-[#35412c] min-w-0">
                  Protein (g)
                  <input
                    type="number"
                    min="0"
                    max="500"
                    step="1"
                    value={protein}
                    onChange={(event) => setProtein(event.target.value)}
                    placeholder="Optional"
                    className="h-11 w-full rounded-xl border border-[#d5ded4] bg-white px-3 text-sm text-[#17251c] outline-none transition focus:border-[#244b35] focus:ring-2 focus:ring-[#244b35]/15"
                  />
                </label>

                <label className="grid gap-1.5 text-xs font-bold text-[#35412c] min-w-0">
                  Carbs (g)
                  <input
                    type="number"
                    min="0"
                    max="500"
                    step="1"
                    value={carbs}
                    onChange={(event) => setCarbs(event.target.value)}
                    placeholder="Optional"
                    className="h-11 w-full rounded-xl border border-[#d5ded4] bg-white px-3 text-sm text-[#17251c] outline-none transition focus:border-[#244b35] focus:ring-2 focus:ring-[#244b35]/15"
                  />
                </label>

                <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-1 xl:col-span-1">
                  <Button
                    type="submit"
                    disabled={saving || !mealName.trim() || !calories}
                    className="h-11 w-full rounded-xl bg-[#244b35] px-4 font-semibold text-white hover:bg-[#1a3726] shadow-xs disabled:opacity-50 shrink-0"
                  >
                    <Plus className="mr-1.5 size-4" /> Add Meal
                  </Button>
                </div>
              </div>
            </form>
          </div>

          {/* Today's Logged Meals */}
          <div className="rounded-2xl border border-[#d5ded4] bg-white p-5 sm:p-6 shadow-2xs">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Utensils className="size-4 text-[#244b35]" />
                <h3 className="font-bold text-base text-[#17251c]">Today&apos;s Logged Meals</h3>
              </div>
              <span className="rounded-full bg-[#eef7f0] px-3 py-1 text-xs font-semibold text-[#244b35]">
                {data?.entries.length ?? 0} {data?.entries.length === 1 ? 'meal' : 'meals'}
              </span>
            </div>

            {!data?.entries.length ? (
              <div className="rounded-xl border border-dashed border-[#d5ded4] bg-[#fbfcf9] p-8 text-center text-sm text-[#60685d]">
                <Utensils className="mx-auto size-6 text-[#94a398] mb-2" />
                <p className="font-semibold text-[#17251c]">No meals logged yet today.</p>
                <p className="mt-1 text-xs text-[#60685d] font-normal">
                  Use the quick input above or browse restaurant menus to track your nutrition with one click.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {data.entries.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#eef2eb] bg-[#fbfcf9] p-3.5 sm:px-4 sm:py-3 hover:border-[#244b35]/40 transition shadow-2xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-white border border-[#d5ded4] px-2 py-0.5 text-[10px] font-semibold text-[#465b4c] uppercase">
                          {entry.restaurant || 'Meal'}
                        </span>
                        <p className="truncate text-sm font-semibold text-[#17251c]">{entry.meal_name}</p>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#60685d]">
                        <span className="font-bold text-[#244b35]">{entry.calories.toLocaleString()} kcal</span>
                        {entry.protein_g > 0 && <span>· {Math.round(entry.protein_g)}g protein</span>}
                        {entry.carbs_g > 0 && <span>· {Math.round(entry.carbs_g)}g carbs</span>}
                        {entry.fat_g > 0 && <span>· {Math.round(entry.fat_g)}g fat</span>}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void removeEntry(entry.id)}
                      aria-label={`Delete ${entry.meal_name}`}
                      className="grid size-9 shrink-0 place-items-center rounded-lg text-[#859487] hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#244b35] transition"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {message && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#eef7f0] border border-[#cbe0d0] p-3 text-xs sm:text-sm font-bold text-[#244b35]" role="status">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {error && !editing && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-xs sm:text-sm font-bold text-red-700" role="alert">
          <Info className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </section>
  )
}
