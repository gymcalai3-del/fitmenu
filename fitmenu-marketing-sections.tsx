import { ArrowRight, Check, Sparkles } from 'lucide-react'
import { FitMenuPricingPlans } from '@/components/fitmenu-pricing-plans'
import { archiveMenuItemCount } from '@/lib/archive-menu-data'

const featureRows = [
  { feature: 'Restaurant menus, calories, and basic macros', free: 'Browse free', pro: 'Browse free' },
  { feature: 'Advanced nutrition details and serving sizes', free: '—', pro: 'Unlock more published nutrition details' },
  { feature: 'Daily calorie and protein diary', free: '—', pro: 'Set targets and log meals from menus or manually' },
  { feature: 'Analyze a meal photo', free: '—', pro: 'Get an estimated nutrition breakdown from a compressed photo' },
]

export function FitMenuHero() {
  return (
    <section id="top" className="grid gap-7 pb-10 pt-5 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-10 lg:pb-14 lg:pt-8">
      <div className="py-2 sm:py-5">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#35412c] bg-[#151a16] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#b7ff2a]">
          <Sparkles aria-hidden="true" className="size-3.5" /> Eat smarter, wherever you are
        </p>
        <h1 className="max-w-2xl text-[2.75rem] font-black leading-[0.98] tracking-[-0.07em] sm:text-6xl lg:text-7xl">
          Find food that fits <span className="text-[#b7ff2a]">your goals.</span>
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-[#b5c0b4] sm:text-lg">
          Browse restaurant calories and basic macros for free. FitMenu Pro adds a daily food diary, personalized calorie and macro estimates, advanced menu nutrition, and meal photo estimates.
        </p>
        <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold text-[#d6dfd2]">
          <span className="rounded-full border border-[#303a2c] bg-[#111412] px-3 py-2">{String(archiveMenuItemCount).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} menu items to explore</span>
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#menu" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#b7ff2a] px-5 text-sm font-black text-[#111312] transition hover:bg-[#d1ff78] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090b0a] focus-visible:ring-[#b7ff2a]">
            Find a meal <ArrowRight aria-hidden="true" data-icon="inline-end" />
          </a>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[1.75rem] border border-[#303a2c] bg-[#111412] p-5 shadow-[0_28px_90px_rgba(0,0,0,0.28)] sm:p-7 lg:p-9">
        <div className="absolute -right-16 -top-16 size-64 rounded-full bg-[#b7ff2a]/[0.06] blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d4ff86]">Menu nutrition, at a glance</p><span className="rounded-full border border-[#35412c] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#b7ff2a]">Free to explore</span></div>
          <article className="rounded-2xl border border-[#293029] bg-[#0b0e0c] p-5 sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#91a45c]">Your shortlist</p>
            <h2 className="mt-2 text-2xl font-black tracking-[-0.04em] sm:text-3xl">Find the meal that fits.</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#aeb7aa]">Compare calories, protein, carbs, fat and published nutrition details across thousands of restaurant menu items.</p>
            <div className="mt-5 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-[#293029] bg-[#111412] p-3"><p className="text-[10px] uppercase tracking-wider text-[#aeb7aa]">Calories</p><p className="mt-1 text-sm font-black">Browse free</p></div>
              <div className="rounded-xl border border-[#293029] bg-[#111412] p-3"><p className="text-[10px] uppercase tracking-wider text-[#aeb7aa]">Macros</p><p className="mt-1 text-sm font-black">Compare free</p></div>
              <div className="rounded-xl border border-[#293029] bg-[#111412] p-3"><p className="text-[10px] uppercase tracking-wider text-[#aeb7aa]">Restaurant</p><p className="mt-1 text-sm font-black">Choose yours</p></div>
            </div>
          </article>
          <div className="flex items-center gap-3 rounded-xl border border-[#35412c] bg-[#151a16] p-4"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#b7ff2a]/10 text-sm font-black text-[#b7ff2a]">22k</span><p className="text-sm font-semibold leading-5 text-[#d8ded5]">Menu meals and published nutrition data, ready to browse for free.</p></div>
        </div>
      </div>
    </section>
  )
}

export function FitMenuPricing() {
  return (
    <section id="pricing" className="my-10 scroll-mt-6 rounded-[1.75rem] bg-[#f7f8f5] p-5 text-[#111312] shadow-xl shadow-black/10 sm:p-8 lg:p-10" aria-labelledby="pricing-heading">
      <div className="flex flex-col gap-5 border-b border-[#daddd6] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#526d23]">Your next better choice starts here</p>
          <h2 id="pricing-heading" className="mt-2 text-3xl font-black tracking-[-0.055em] sm:text-4xl">Start free. Get more from every meal with Pro.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#555c54]">Free includes restaurant menus, calories and basic macros. Pro unlocks advanced nutrition, daily tracking, personalized targets and photo estimates.</p>
        </div>
        <a href="/pro" className="inline-flex min-h-10 w-fit items-center gap-2 text-sm font-bold text-[#344b12] underline decoration-[#a6bd75] underline-offset-4 transition hover:text-[#111312] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#577c18]">
          Pro dashboard <ArrowRight aria-hidden="true" data-icon="inline-end" />
        </a>
      </div>

      <ul className="mt-6 grid items-stretch gap-4 lg:grid-cols-3">
        <li className="list-none">
          <article className="flex h-full flex-col rounded-2xl border border-[#daddd6] bg-white p-5">
            <p className="text-xs font-black uppercase tracking-[0.15em] text-[#60685d]">FitMenu Free</p>
            <p className="mt-2 text-3xl font-black tracking-[-0.05em]">$0 <span className="text-sm font-semibold text-[#60685d]">forever</span></p>
            <p className="mt-2 text-sm leading-6 text-[#555c54]">Everything you need to find a meal that fits—without a subscription.</p>
            <ul className="mt-4 flex flex-col gap-3 text-sm text-[#363c35]">
              {featureRows.filter((row) => row.free !== '—').map((row) => <li key={row.feature} className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#52731c]" /><span>{row.feature}: <strong>{row.free}</strong></span></li>)}
            </ul>
          </article>
        </li>
        <FitMenuPricingPlans />
      </ul>

      <div className="hidden">
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <caption className="sr-only">Features available in FitMenu Free and Pro plans</caption>
          <thead>
            <tr className="border-b-2 border-[#cdd2c8] text-xs font-black uppercase tracking-[0.12em] text-[#50574e]">
              <th scope="col" className="w-[55%] px-3 py-4">Feature</th>
              <th scope="col" className="px-3 py-4">Free</th>
              <th scope="col" className="px-3 py-4 text-[#344b12]">FitMenu Pro <span className="ml-1 normal-case tracking-normal">$5.99/mo or $34.99/yr</span></th>
            </tr>
          </thead>
          <tbody>
            {featureRows.map((row) => (
              <tr key={row.feature} className="border-b border-[#daddd6] last:border-b-0">
                <th scope="row" className="px-3 py-4 font-semibold text-[#21251f]">{row.feature}</th>
                <td className="px-3 py-4 text-[#555c54]">{row.free === '—' ? <span aria-label="Available with FitMenu Pro">—</span> : row.free}</td>
                <td className="px-3 py-4 font-semibold text-[#21251f]">{row.pro}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#daddd6] pt-5">
          <p className="text-xs leading-5 text-[#62685f]">Secure checkout and subscription management are handled by Polar.</p>
          <a href="/api/pro/checkout" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#111312] px-5 text-sm font-bold text-white transition hover:bg-[#2e3b21] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#577c18]">
            Unlock FitMenu Pro <ArrowRight aria-hidden="true" data-icon="inline-end" />
          </a>
        </div>
      </div>
      <p className="mt-5 text-center text-[11px] leading-5 text-[#62685f] sm:text-left">Photo nutrition values are estimates, not laboratory measurements or medical advice.</p>
    </section>
  )
}
