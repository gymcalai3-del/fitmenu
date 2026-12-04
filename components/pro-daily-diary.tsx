'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { CalendarDays, Flame, Plus, Target, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

type DiaryGoal = 'lose_weight' | 'maintain' | 'build_muscle'
type EquationSex = 'female' | 'male'
type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'high' | 'very_high'
type MedicalFlag = 'pregnancy' | 'breastfeeding' | 'eating_disorder_or_concern' | 'kidney_disease' | 'liver_disease' | 'diabetes_or_glucose_lowering_medicine' | 'cancer_or_active_treatment' | 'malabsorption_or_gastrointestinal_disease' | 'bariatric_surgery' | 'unintentional_weight_change' | 'other_medical_diet'
export type DiaryEntryInput =
  | { type: 'entry'; source: 'archive'; menuItemId: string }
  | { type: 'entry'; source: 'manual' | 'photo'; mealName: string; calories: number; proteinG?: number; carbsG?: number; fatG?: number }
export type ProfileInput = { type: 'profile'; heightCm: number; weightKg: number; ageYears: number; goal: DiaryGoal; sexForEquation: EquationSex | null; activityLevel: ActivityLevel; medicalFlags: MedicalFlag[] }

type DiaryProfile = {
  height_cm: number | null
  weight_kg: number | null
  age_years: number | null
  goal: DiaryGoal | null
  sex_for_equation: EquationSex | null
  activity_level: ActivityLevel | null
  medical_flags: MedicalFlag[]
  calorie_target: number | null
  protein_target_g: number | null
  daily_calorie_target_kcal: number | null
  protein_g: number | null
  fat_g: number | null
  carbohydrate_g: number | null
  status: 'estimate' | 'professional_guidance_required'
  message_tr: string
  caution_tr?: string
  macro_calorie_check_kcal?: number
  macro_energy_percent?: { protein: number; fat: number; carbohydrate: number }
  method?: string
  disclaimer?: string
}
type DiaryEntry = {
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

const goalLabels: Record<DiaryGoal, string> = {
  lose_weight: 'Lose weight',
  maintain: 'Maintain weight',
  build_muscle: 'Build muscle',
}

const medicalFlagOptions: Array<{ value: MedicalFlag; label: string }> = [
  { value: 'pregnancy', label: 'Pregnancy' },
  { value: 'breastfeeding', label: 'Breastfeeding' },
  { value: 'eating_disorder_or_concern', label: 'Eating disorder or concern' },
  { value: 'kidney_disease', label: 'Kidney disease' },
  { value: 'liver_disease', label: 'Liver disease' },
  { value: 'diabetes_or_glucose_lowering_medicine', label: 'Diabetes or glucose-lowering medicine' },
  { value: 'cancer_or_active_treatment', label: 'Cancer or active treatment' },
  { value: 'malabsorption_or_gastrointestinal_disease', label: 'Digestive or malabsorption condition' },
  { value: 'bariatric_surgery', label: 'Bariatric surgery' },
  { value: 'unintentional_weight_change', label: 'Unintentional weight change' },
  { value: 'other_medical_diet', label: 'Other medical diet needs' },
]

export function ProDailyDiary({ isPro, email, data, loading, error, saving, onSaveProfile, onLogEntry, onDeleteEntry }: ProDailyDiaryProps) {
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [age, setAge] = useState('')
  const [goal, setGoal] = useState<DiaryGoal>('maintain')
  const [sexForEquation, setSexForEquation] = useState<EquationSex | 'neither' | ''>('')
  const [activityLevel, setActivityLevel] = useState<ActivityLevel | ''>('')
  const [selectedMedicalFlags, setSelectedMedicalFlags] = useState<MedicalFlag[]>([])
  const [editing, setEditing] = useState(false)
  const [mealName, setMealName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const profile = data?.profile
    if (!profile) return
    setHeight(profile.height_cm ? String(profile.height_cm) : '')
    setWeight(profile.weight_kg ? String(profile.weight_kg) : '')
    setAge(profile.age_years ? String(profile.age_years) : '')
    setGoal(profile.goal ?? 'maintain')
    setSexForEquation(profile.sex_for_equation ?? '')
    setActivityLevel(profile.activity_level ?? '')
    setSelectedMedicalFlags(profile.medical_flags ?? [])
  }, [data?.profile])

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    try {
      if (!activityLevel) throw new Error('Choose your activity level to calculate a personal estimate.')
      await onSaveProfile({ type: 'profile', heightCm: Number(height), weightKg: Number(weight), ageYears: Number(age), goal, sexForEquation: sexForEquation === 'female' || sexForEquation === 'male' ? sexForEquation : null, activityLevel, medicalFlags: selectedMedicalFlags })
      setEditing(false)
      setMessage('Your daily targets are ready.')
    } catch (saveError) {
      setMessage(saveError instanceof Error ? saveError.message : 'Your targets could not be saved.')
    }
  }

  async function addManualMeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    try {
      await onLogEntry({ type: 'entry', source: 'manual', mealName, calories: Number(calories), proteinG: protein ? Number(protein) : undefined, carbsG: carbs ? Number(carbs) : undefined, fatG: fat ? Number(fat) : undefined })
      setMealName('')
      setCalories('')
      setProtein('')
      setCarbs('')
      setFat('')
      setMessage('Added to today’s diary.')
    } catch (saveError) {
      setMessage(saveError instanceof Error ? saveError.message : 'This meal could not be added.')
    }
  }

  async function removeEntry(id: string) {
    try {
      await onDeleteEntry(id)
    } catch (deleteError) {
      setMessage(deleteError instanceof Error ? deleteError.message : 'This meal could not be removed.')
    }
  }

  const profile = data?.profile
  const caloriesLogged = data?.totals.calories ?? 0
  const calorieTarget = profile?.daily_calorie_target_kcal ?? null
  const remaining = calorieTarget === null ? 0 : Math.max(0, calorieTarget - caloriesLogged)
  const progress = calorieTarget && calorieTarget > 0 ? Math.min(100, (caloriesLogged / calorieTarget) * 100) : 0
  const dayLabel = data?.date ? new Date(`${data.date}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }) : 'Today'

  return (
    <section id="daily-diary" className="my-8 scroll-mt-6 rounded-[1.75rem] border border-[#35412c] bg-[#111412] p-5 sm:p-7" aria-labelledby="daily-diary-heading">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white text-[#247449]"><CalendarDays aria-hidden="true" className="size-5" /></span>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b7ff2a]">FitMenu Pro</p>
            <h2 id="daily-diary-heading" className="mt-1 text-2xl font-black tracking-[-0.04em]">Your daily food diary</h2>
            <p className="mt-1 text-sm text-[#aeb7aa]">{dayLabel} · totals reset automatically each day at midnight UTC</p>
          </div>
        </div>
        {email && <span className="rounded-full border border-[#566d33] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#b7ff2a]">Pro member</span>}
      </div>

      {!isPro ? (
        <div className="mt-5 rounded-2xl border border-[#35412c] bg-[#0b0e0c] p-4 text-sm text-[#c5cec0]">
          <p className="font-semibold text-[#f4f7f2]">Plan your day with FitMenu Pro.</p>
          <p className="mt-1 leading-6 text-[#aeb7aa]">Set your personal targets, log menu meals or calories, and see what remains for today.</p>
          <a href="#pricing" className="mt-3 inline-flex min-h-10 items-center font-bold text-[#b7ff2a] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">Explore FitMenu Pro</a>
        </div>
      ) : loading ? (
        <p className="mt-5 text-sm text-[#aeb7aa]" role="status">Loading your daily diary…</p>
      ) : !profile || !profile.activity_level || editing ? (
        <form onSubmit={saveProfile} className="mt-5 rounded-2xl border border-[#293029] bg-[#0b0e0c] p-4 sm:p-5">
          <h3 className="text-base font-black">{profile ? 'Update your targets' : 'Set your daily targets'}</h3>
          <p className="mt-1 text-sm leading-6 text-[#aeb7aa]">Add your body measurements, equation choice, daily activity, and goal for an individualized estimate based on Mifflin–St Jeor.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <label className="grid gap-1.5 text-xs font-semibold text-[#d8ded5]">Height (cm)<input required type="number" min="100" max="230" step="1" value={height} onChange={(event) => setHeight(event.target.value)} className="h-11 rounded-xl border border-[#303830] bg-[#111412] px-3 text-sm text-white outline-none focus:border-[#8eaf42] focus:ring-2 focus:ring-[#b7ff2a]/25" /></label>
            <label className="grid gap-1.5 text-xs font-semibold text-[#d8ded5]">Weight (kg)<input required type="number" min="20" max="300" step="0.1" value={weight} onChange={(event) => setWeight(event.target.value)} className="h-11 rounded-xl border border-[#303830] bg-[#111412] px-3 text-sm text-white outline-none focus:border-[#8eaf42] focus:ring-2 focus:ring-[#b7ff2a]/25" /></label>
            <label className="grid gap-1.5 text-xs font-semibold text-[#d8ded5]">Age (years)<input required type="number" min="1" max="100" step="1" value={age} onChange={(event) => setAge(event.target.value)} className="h-11 rounded-xl border border-[#303830] bg-[#111412] px-3 text-sm text-white outline-none focus:border-[#8eaf42] focus:ring-2 focus:ring-[#b7ff2a]/25" /></label>
            <label className="grid gap-1.5 text-xs font-semibold text-[#d8ded5]">Equation option<select required value={sexForEquation} onChange={(event) => setSexForEquation(event.target.value as EquationSex | 'neither' | '')} className="h-11 rounded-xl border border-[#303830] bg-[#111412] px-3 text-sm text-white outline-none focus:border-[#8eaf42]"><option value="">Choose an option</option><option value="female">Female equation</option><option value="male">Male equation</option><option value="neither">Neither / prefer not to select</option></select><span className="text-[11px] leading-4 text-[#aeb7aa]">This choice only selects the Mifflin–St Jeor equation coefficient. If neither applies, FitMenu will not show a numerical target.</span></label>
            <label className="grid gap-1.5 text-xs font-semibold text-[#d8ded5]">Activity level<select required value={activityLevel} onChange={(event) => setActivityLevel(event.target.value as ActivityLevel | '')} className="h-11 rounded-xl border border-[#303830] bg-[#111412] px-3 text-sm text-white outline-none focus:border-[#8eaf42]"><option value="">Choose activity</option><option value="sedentary">Sedentary · little exercise</option><option value="light">Light · 1–3 light sessions/week</option><option value="moderate">Moderate · 3–5 sessions/week</option><option value="high">High · 6–7 hard sessions or active work</option><option value="very_high">Very high · intense training/physical work</option></select></label>
            <label className="grid gap-1.5 text-xs font-semibold text-[#d8ded5]">Your goal<select value={goal} onChange={(event) => setGoal(event.target.value as DiaryGoal)} className="h-11 rounded-xl border border-[#303830] bg-[#111412] px-3 text-sm text-white outline-none focus:border-[#8eaf42]"><option value="lose_weight">Lose weight · small deficit</option><option value="maintain">Maintain weight</option><option value="build_muscle">Build muscle · small surplus</option></select></label>
          </div>
          <fieldset className="mt-4 rounded-xl border border-[#293029] p-3">
            <legend className="px-1 text-xs font-semibold text-[#d8ded5]">Health or special nutrition needs</legend>
            <p className="mb-3 text-xs leading-5 text-[#aeb7aa]">If any apply, FitMenu will not give an automatic calorie or macro target and will recommend professional guidance.</p>
            <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">{medicalFlagOptions.map(({ value, label }) => <label key={value} className="flex min-h-9 items-center gap-2 rounded-lg px-2 text-xs text-[#d8ded5] hover:bg-white/5"><input type="checkbox" checked={selectedMedicalFlags.includes(value)} onChange={(event) => setSelectedMedicalFlags((current) => event.target.checked ? [...current, value] : current.filter((flag) => flag !== value))} className="size-4 accent-[#2c8b55]" />{label}</label>)}</div>
          </fieldset>
          {error && <p className="mt-3 text-sm text-[#ffb2a9]" role="alert">{error}</p>}
          <Button type="submit" disabled={saving} className="mt-4 min-h-11 rounded-xl bg-[#b7ff2a] px-5 font-bold text-[#111312] hover:bg-[#d1ff78] disabled:opacity-60">{saving ? 'Saving…' : 'Calculate my targets'}</Button>
          {profile && <button type="button" onClick={() => setEditing(false)} className="ml-3 min-h-11 px-3 text-sm font-semibold text-[#aeb7aa] underline underline-offset-4">Cancel</button>}
          <p className="mt-3 max-w-3xl text-xs leading-5 text-[#aeb7aa]">Targets are approximate starting estimates for healthy adults only, not medical advice. Under 18 or selected health conditions? No automated calorie or macro targets will be shown; discuss personal needs with a qualified clinician or dietitian.</p>
        </form>

      ) : (
        <>
          <div className="mt-5 rounded-2xl border border-[#293029] bg-[#0b0e0c] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div><p className="text-sm font-bold text-[#d8ded5]">Calories today</p><p className="mt-1 text-xs text-[#aeb7aa]">{goalLabels[profile.goal ?? 'maintain']} · {caloriesLogged.toLocaleString()} / {calorieTarget?.toLocaleString() ?? '—'} kcal</p></div>
              <div className="text-right"><p className="text-2xl font-black tracking-tight text-[#b7ff2a]">{calorieTarget === null ? 'No target' : caloriesLogged > calorieTarget ? `${(caloriesLogged - calorieTarget).toLocaleString()} over` : `${remaining.toLocaleString()} kcal left`}</p><p className="mt-1 text-xs text-[#aeb7aa]">Daily target {calorieTarget?.toLocaleString() ?? 'not available'} kcal</p></div>
            </div>
            {profile.status === 'estimate' && <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#293029]" role="progressbar" aria-label="Daily calorie goal progress" aria-valuemin={0} aria-valuemax={calorieTarget ?? 0} aria-valuenow={Math.min(caloriesLogged, calorieTarget ?? 0)}><div className="h-full rounded-full bg-[#b7ff2a] transition-[width]" style={{ width: `${progress}%` }} /></div>}
            <p className={`mt-3 rounded-xl border px-3 py-2 text-xs leading-5 ${profile.status === 'estimate' ? 'border-[#2d704c] bg-[#102219] text-[#d5f7e2]' : 'border-[#806b35] bg-[#251f12] text-[#ffe7a5]'}`} role="status">
              {profile.status === 'estimate'
                ? 'Estimated daily energy and macronutrient targets calculated based on your personal profile and activity level.'
                : 'Automated target calculation is unavailable for the selected health considerations. Please consult a registered healthcare provider or dietitian.'}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#293029] bg-[#111412] p-3"><p className="text-xs text-[#aeb7aa]">Protein</p><p className="mt-1 font-black">{Math.round(data?.totals.proteinG ?? 0)} / {profile.protein_g ?? '—'} g</p></div>
              <div className="rounded-xl border border-[#293029] bg-[#111412] p-3"><p className="text-xs text-[#aeb7aa]">Carbs</p><p className="mt-1 font-black">{Math.round(data?.totals.carbsG ?? 0)} / {profile.carbohydrate_g ?? '—'} g</p></div>
              <div className="rounded-xl border border-[#293029] bg-[#111412] p-3"><p className="text-xs text-[#aeb7aa]">Fat</p><p className="mt-1 font-black">{Math.round(data?.totals.fatG ?? 0)} / {profile.fat_g ?? '—'} g</p></div>
              <div className="rounded-xl border border-[#293029] bg-[#111412] p-3"><p className="text-xs text-[#aeb7aa]">Activity</p><p className="mt-1 font-black">{profile.activity_level?.replace('_', ' ') ?? '—'}</p></div>
            </div>
            <button type="button" onClick={() => setEditing(true)} className="mt-3 inline-flex min-h-9 items-center gap-2 text-xs font-semibold text-[#b7ff2a] underline underline-offset-4"><Target aria-hidden="true" className="size-3.5" />Edit your details and goals</button>
          </div>

          <form onSubmit={addManualMeal} className="mt-4 rounded-2xl border border-[#293029] bg-[#0b0e0c] p-4 sm:p-5">
            <div className="flex items-center gap-2"><Flame aria-hidden="true" className="size-4 text-[#b7ff2a]" /><h3 className="font-black">Quick calorie entry</h3></div>
            <p className="mt-1 text-xs text-[#aeb7aa]">Add a meal when you already know its calories. Macros are optional.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_auto] sm:items-end">
              <label className="grid gap-1.5 text-xs font-semibold text-[#d8ded5]">Meal name<input required maxLength={160} value={mealName} onChange={(event) => setMealName(event.target.value)} placeholder="e.g. Homemade lunch" className="h-11 rounded-xl border border-[#303830] bg-[#111412] px-3 text-sm text-white outline-none focus:border-[#8eaf42]" /></label>
              <label className="grid gap-1.5 text-xs font-semibold text-[#d8ded5]">Calories<input required type="number" min="1" max="8000" step="1" value={calories} onChange={(event) => setCalories(event.target.value)} placeholder="kcal" className="h-11 rounded-xl border border-[#303830] bg-[#111412] px-3 text-sm text-white outline-none focus:border-[#8eaf42]" /></label>
              <label className="grid gap-1.5 text-xs font-semibold text-[#d8ded5]">Protein (g)<input type="number" min="0" max="1500" step="1" value={protein} onChange={(event) => setProtein(event.target.value)} placeholder="Optional" className="h-11 rounded-xl border border-[#303830] bg-[#111412] px-3 text-sm text-white outline-none focus:border-[#8eaf42]" /></label>
              <label className="grid gap-1.5 text-xs font-semibold text-[#d8ded5]">Carbs (g)<input type="number" min="0" max="1500" step="1" value={carbs} onChange={(event) => setCarbs(event.target.value)} placeholder="Optional" className="h-11 rounded-xl border border-[#303830] bg-[#111412] px-3 text-sm text-white outline-none focus:border-[#8eaf42]" /></label>
              <label className="grid gap-1.5 text-xs font-semibold text-[#d8ded5]">Fat (g)<input type="number" min="0" max="1500" step="1" value={fat} onChange={(event) => setFat(event.target.value)} placeholder="Optional" className="h-11 rounded-xl border border-[#303830] bg-[#111412] px-3 text-sm text-white outline-none focus:border-[#8eaf42]" /></label>
              <Button type="submit" disabled={saving} className="h-11 rounded-xl bg-[#b7ff2a] px-4 font-bold text-[#111312] hover:bg-[#d1ff78] disabled:opacity-60"><Plus data-icon="inline-start" />Add</Button>
            </div>
          </form>

          <div className="mt-4">
            <div className="mb-2 flex items-end justify-between gap-4"><h3 className="font-black">Today&apos;s meals</h3><span className="text-xs text-[#aeb7aa]">{data?.entries.length ?? 0} logged</span></div>
            {!data?.entries.length ? <p className="rounded-xl border border-dashed border-[#35412c] p-5 text-center text-sm text-[#aeb7aa]">Your diary is empty. Add a meal from the menu or enter calories above.</p> : <ul className="flex flex-col gap-2">{data.entries.map((entry) => <li key={entry.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#293029] bg-[#0b0e0c] px-4 py-3"><div className="min-w-0"><p className="truncate text-sm font-bold">{entry.meal_name}</p><p className="mt-0.5 truncate text-xs text-[#aeb7aa]">{entry.restaurant} · {entry.calories.toLocaleString()} kcal · {Math.round(Number(entry.protein_g))}g protein</p></div><button type="button" onClick={() => void removeEntry(entry.id)} aria-label={`Remove ${entry.meal_name} from today's diary`} className="grid size-9 shrink-0 place-items-center rounded-lg text-[#aeb7aa] hover:bg-[#291816] hover:text-[#ffb2a9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"><Trash2 aria-hidden="true" className="size-4" /></button></li>)}</ul>}
          </div>
        </>
      )}
      {message && <p className="mt-3 text-sm text-[#c5cec0]" role="status">{message}</p>}
      {error && profile && !editing && <p className="mt-3 text-sm text-[#ffb2a9]" role="alert">{error}</p>}
    </section>
  )
}
