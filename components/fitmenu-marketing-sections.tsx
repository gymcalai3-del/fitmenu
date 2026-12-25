import { ArrowDown, ArrowRight, Check, Sparkles } from 'lucide-react'
import { FitMenuPricingPlans } from '@/components/fitmenu-pricing-plans'
import { archiveMenuItemCount } from '@/lib/archive-menu-data'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

const featureRows = [
  { feature: 'Restaurant menus, calories, and basic macros', free: 'Browse free', pro: 'Browse free' },
  { feature: 'AI meal photo analysis & calorie estimates', free: '1 free scan / week', pro: 'Up to 10 scans / day' },
  { feature: 'Advanced nutrition details and serving sizes', free: '—', pro: 'Unlock all published nutrition details' },
  { feature: 'Daily calorie and protein diary', free: '—', pro: 'Set targets and log meals from menus or photos' },
]

export function FitMenuHero() {
  return (
    <section id="top" className="grid gap-4 pb-6 pt-0 sm:gap-7 sm:pb-10 sm:pt-4 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-10 lg:pb-14 lg:pt-8">
      <div className="py-0 sm:py-4">
        <p className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#35412c] bg-[#151a16] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#b7ff2a] sm:mb-4 sm:gap-2 sm:px-3 sm:py-1.5 sm:text-[11px] sm:tracking-[0.16em]">
          <Sparkles aria-hidden="true" className="size-3 sm:size-3.5" /> Eat smarter, wherever you are
        </p>
        <h1 className="max-w-2xl text-[1.85rem] font-black leading-[1.05] tracking-[-0.04em] sm:text-5xl sm:leading-[1.02] lg:text-6xl lg:leading-[0.98]">
          See the calories and protein in any restaurant meal, <span className="text-[#b7ff2a]">in seconds.</span>
        </h1>
        <p className="mt-2.5 max-w-xl text-[13px] leading-relaxed text-[#b5c0b4] sm:mt-4 sm:text-base sm:leading-7">
          Search 21,618+ restaurant meals or analyze your plate with AI in seconds. Start free, upgrade anytime for daily tracking and unlimited scans.
        </p>
        <div className="mt-3.5 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
          <a href="#menu" className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#b7ff2a] px-4 text-xs font-black text-[#111312] transition hover:bg-[#d1ff78] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090b0a] focus-visible:ring-[#b7ff2a] sm:min-h-12 sm:px-5 sm:text-sm">
            Find a meal <ArrowRight aria-hidden="true" data-icon="inline-end" />
          </a>
          <span className="inline-flex items-center rounded-xl border border-[#303a2c] bg-[#111412] px-2.5 py-1.5 text-[11px] font-semibold text-[#d6dfd2] sm:px-3 sm:py-2 sm:text-xs">
            {String(archiveMenuItemCount).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} meals indexed
          </span>
        </div>
      </div>

      {/* Smart Meal Swap Comparison Card */}
      <div className="relative overflow-hidden rounded-2xl border border-[#e2e8dc] bg-[#f8faf6] p-3.5 text-[#111312] shadow-[0_24px_70px_rgba(0,0,0,0.18)] sm:rounded-[1.75rem] sm:p-7">
        <div className="flex flex-col gap-2 sm:gap-3.5">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cbe1a8] bg-[#ecf8d6] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#34510c] sm:px-3 sm:py-1 sm:text-[11px]">
              <Sparkles aria-hidden="true" className="size-3 text-[#4c7514]" /> Smart Swap Example
            </span>
            <span className="text-xs font-bold text-[#62705e]">Chick-fil-A</span>
          </div>

          {/* Top Box: Standard Order */}
          <div className="rounded-xl border border-[#fed7d7] bg-[#fff5f5] p-2.5 shadow-xs transition sm:rounded-2xl sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#dc2626] sm:text-xs">
                <span className="size-1.5 rounded-full bg-[#ef4444] sm:size-2" aria-hidden="true" /> Standard Order
              </span>
              <span className="text-[10px] font-semibold text-[#8b4c47] sm:text-[11px]">High calorie</span>
            </div>
            <h3 className="mt-1 text-sm font-bold text-[#1f2937] sm:mt-2 sm:text-lg">
              Chick-fil-A Sandwich + Medium Fries
            </h3>
            <p className="mt-1 text-xs font-semibold text-[#4b5563] sm:mt-2 sm:text-sm">
              <span className="font-extrabold text-[#111827]">960 kcal</span> <span className="text-[#9ca3af]">•</span> <span className="font-extrabold text-[#111827]">32g</span> Protein
            </p>
          </div>

          {/* Middle Divider: Savings Badge */}
          <div className="relative my-0.5 flex items-center justify-center">
            <div className="absolute inset-x-0 h-px bg-[#d8e1d3]" aria-hidden="true" />
            <div className="relative flex items-center gap-1.5 rounded-full border border-[#84cc16] bg-[#172207] px-3 py-0.5 text-[10px] font-extrabold text-[#c4ff47] shadow-md sm:px-3.5 sm:py-1 sm:text-xs">
              <ArrowDown aria-hidden="true" className="size-3 shrink-0 stroke-[2.5] sm:size-3.5" />
              <span>-640 kcal saved • +6g Protein</span>
            </div>
          </div>

          {/* Bottom Box: FitMenu Smart Pick */}
          <div className="rounded-xl border-2 border-[#84cc16] bg-[#f0f9e4] p-2.5 shadow-[0_8px_28px_rgba(132,204,22,0.18)] transition sm:rounded-2xl sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#284407] sm:text-xs">
                <Check aria-hidden="true" className="size-3.5 stroke-[3] text-[#3f6d0c] sm:size-4" /> FitMenu Smart Pick
              </span>
              <span className="rounded-full bg-[#284407] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#c4ff47] sm:px-2.5 sm:text-[10px]">
                Better Choice
              </span>
            </div>
            <h3 className="mt-1 text-sm font-black text-[#111827] sm:mt-2 sm:text-lg">
              12-ct Grilled Nuggets + Side Salad
            </h3>
            <div className="mt-1 flex items-baseline gap-1.5 sm:mt-2 sm:gap-2">
              <span className="text-xl font-black text-[#1b3404] sm:text-3xl">320</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#4d6b1d] sm:text-xs">kcal</span>
              <span className="text-[#a3b88b]">•</span>
              <span className="text-xl font-black text-[#1b3404] sm:text-3xl">38g</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#4d6b1d] sm:text-xs">Protein</span>
            </div>
          </div>

          {/* Footer CTA */}
          <div className="pt-0.5 text-center sm:pt-1">
            <a
              href="#menu"
              className="group inline-flex items-center justify-center gap-1.5 text-xs font-extrabold text-[#34510c] transition hover:text-[#182804] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#84cc16]"
            >
              <span>Find more high-protein swaps</span>
              <ArrowRight aria-hidden="true" className="size-3.5 transition group-hover:translate-x-1" />
            </a>
          </div>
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
        <li className="list-none h-full flex flex-col">
          <Card className="relative flex h-full flex-col justify-between rounded-2xl border border-[#daddd6] dark:border-border bg-white dark:bg-card p-6 sm:p-7 text-[#17251c] dark:text-card-foreground shadow-sm">
            <CardHeader className="p-0">
              <div className="flex flex-col gap-3 self-stretch">
                <span className="text-xs font-black uppercase tracking-[0.15em] text-[#60685d] dark:text-muted-foreground">
                  FitMenu Free
                </span>
                <CardTitle className="text-2xl font-black tracking-tight text-[#17251c] dark:text-foreground">
                  Free forever
                </CardTitle>
                <CardDescription className="text-sm font-normal text-[#555c54] dark:text-muted-foreground">
                  Everything you need to find a meal that fits—without a subscription.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col flex-1 gap-5 p-0 mt-6">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl sm:text-5xl font-black text-[#17251c] dark:text-foreground tracking-[-0.06em]">
                  $0
                </span>
                <span className="text-muted-foreground text-sm font-semibold">
                  / forever
                </span>
              </div>

              <div className="rounded-xl border border-transparent bg-[#f7f8f5] dark:bg-muted/30 px-3 py-2 text-xs leading-5 text-[#555c54] dark:text-muted-foreground">
                <p className="font-medium">No credit card required. Free search & menu browsing.</p>
              </div>

              <Separator className="bg-[#daddd6] dark:bg-border my-1" />

              <ul className="flex flex-col gap-3 flex-1 text-sm text-[#363c35] dark:text-muted-foreground">
                {featureRows.filter((row) => row.free !== '—').map((row) => (
                  <li key={row.feature} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#52731c] text-white">
                      <Check className="size-2.5" strokeWidth={3.5} />
                    </span>
                    <span className="leading-snug">{row.feature}: <strong>{row.free}</strong></span>
                  </li>
                ))}
              </ul>

              <a
                href="#menu"
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#c9d0c4] bg-[#f7f8f5] dark:bg-muted/40 text-[#17251c] dark:text-foreground hover:bg-[#eaece5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#577c18] text-sm font-black transition"
              >
                Browse menu free <ArrowRight className="size-4" />
              </a>
            </CardContent>
          </Card>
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
