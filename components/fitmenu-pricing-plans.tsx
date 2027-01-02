import { ArrowRight, Check, Flame, Sparkles } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ShineBorder } from '@/components/ui/shine-border'

const monthlyPrice = 5.99
const annualPrice = 34.99
const annualSavings = monthlyPrice * 12 - annualPrice
const annualDiscount = Math.round((annualSavings / (monthlyPrice * 12)) * 100)

const features = [
  'Advanced macro filters (Protein, Carbs, Fat)',
  'Personalized daily calorie and macro estimates',
  'Restaurant and manual meal diary',
  'AI meal photo nutrition estimates',
  'Up to 10 photo analyses per day',
]

type BillingPlan = 'monthly' | 'yearly'

function PricePlanCard({ billing, isPro }: { billing: BillingPlan; isPro?: boolean }) {
  const isYearly = billing === 'yearly'
  const checkoutHref = isPro ? '/pro' : `/api/pro/checkout?billing=${billing}`
  const actionLabel = isPro
    ? 'Go to Pro Dashboard'
    : isYearly
      ? 'Choose annual plan'
      : 'Start 3-day free trial'

  if (isYearly) {
    return (
      <li className="relative list-none [perspective:1000px] h-full flex flex-col">
        <ShineBorder
          borderWidth={2}
          duration={4}
          className="w-full flex-1"
        >
          <Card className="relative flex h-full flex-col justify-between rounded-2xl border-0 ring-0 bg-[#f1f7e7] dark:bg-card p-6 sm:p-7 text-[#17251c] dark:text-card-foreground shadow-none">
            <CardHeader className="p-0">
              <div className="flex flex-col gap-3 self-stretch">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-[0.15em] text-[#28583d] dark:text-[#b7ff2a]">
                    FitMenu Pro · Annual
                  </span>
                  <Badge className="py-1 px-3 text-xs font-bold leading-5 w-fit h-7 flex items-center gap-1.5 bg-[#b7ff2a] text-[#111312] border-0 hover:bg-[#b7ff2a]">
                    <Flame className="size-3.5 fill-[#111312]" /> Recommend
                  </Badge>
                </div>
                <CardTitle className="text-2xl font-black tracking-tight text-[#17251c] dark:text-foreground">
                  A year of Pro
                </CardTitle>
                <CardDescription className="text-sm font-normal text-[#455449] dark:text-muted-foreground">
                  Scale your health with full Pro access, personalized targets, and photo analysis.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col flex-1 gap-5 p-0 mt-6">
              <div className="flex items-baseline gap-1">
                <span className="text-4xl sm:text-5xl font-black text-[#17251c] dark:text-foreground tracking-[-0.06em]">
                  ${annualPrice.toFixed(2)}
                </span>
                <span className="text-muted-foreground text-sm font-semibold">
                  / year
                </span>
              </div>

              <div className="rounded-xl border border-[#d9e6c2] bg-white/80 dark:bg-muted/40 px-3 py-2 text-xs leading-5 text-[#344b12] dark:text-muted-foreground">
                <p className="font-bold">About ${(annualPrice / 12).toFixed(2)}/month, billed once yearly.</p>
                <p className="mt-0.5">{annualDiscount}% savings compared to monthly billing.</p>
              </div>

              <Separator className="bg-[#daddd6] dark:bg-border my-1" />

              <ul className="flex flex-col gap-3 flex-1 text-sm text-[#363c35] dark:text-muted-foreground">
                {features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#52731c] text-white">
                      <Check className="size-2.5" strokeWidth={3.5} />
                    </span>
                    <span className="leading-snug">{feature}</span>
                  </li>
                ))}
              </ul>

              <a
                href={checkoutHref}
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#b7ff2a] px-5 text-sm font-black text-[#111312] transition hover:bg-[#d1ff78] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#577c18] shadow-md shadow-[#b7ff2a]/20"
              >
                {actionLabel} <ArrowRight className="size-4" />
              </a>
            </CardContent>
          </Card>
        </ShineBorder>
      </li>
    )
  }

  return (
    <li className="relative list-none [perspective:1000px] h-full flex flex-col">
      <Card className="relative flex h-full flex-col justify-between rounded-2xl border border-[#daddd6] dark:border-border bg-white dark:bg-card p-6 sm:p-7 text-[#17251c] dark:text-card-foreground shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
        <CardHeader className="p-0">
          <div className="flex flex-col gap-3 self-stretch">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-[0.15em] text-[#60685d] dark:text-muted-foreground">
                FitMenu Pro · Monthly
              </span>
            </div>
            <CardTitle className="text-2xl font-black tracking-tight text-[#17251c] dark:text-foreground">
              Pro, month to month
            </CardTitle>
            <CardDescription className="text-sm font-normal text-[#455449] dark:text-muted-foreground">
              Flexible monthly subscription. Try Pro free with our 3-day trial.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col flex-1 gap-5 p-0 mt-6">
          <div className="flex items-baseline gap-1">
            <span className="text-4xl sm:text-5xl font-black text-[#17251c] dark:text-foreground tracking-[-0.06em]">
              ${monthlyPrice.toFixed(2)}
            </span>
            <span className="text-muted-foreground text-sm font-semibold">
              / month
            </span>
          </div>

          <div className="rounded-xl border border-transparent bg-[#f7f8f5] dark:bg-muted/30 px-3 py-2 text-xs leading-5 text-[#555c54] dark:text-muted-foreground">
            <p className="font-medium">Try Pro free for 3 days, then $5.99/month. Cancel anytime.</p>
          </div>

          <Separator className="bg-[#daddd6] dark:bg-border my-1" />

          <ul className="flex flex-col gap-3 flex-1 text-sm text-[#363c35] dark:text-muted-foreground">
            {features.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#52731c] text-white">
                  <Check className="size-2.5" strokeWidth={3.5} />
                </span>
                <span className="leading-snug">{feature}</span>
              </li>
            ))}
          </ul>

          <a
            href={checkoutHref}
            className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#c9d0c4] bg-white text-[#17251c] hover:border-[#789a37] hover:bg-[#f7f8f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#577c18] text-sm font-black transition"
          >
            {actionLabel} <ArrowRight className="size-4" />
          </a>
        </CardContent>
      </Card>
    </li>
  )
}

export function FitMenuPricingPlans({ isPro }: { isPro?: boolean } = {}) {
  return (
    <>
      <PricePlanCard billing="yearly" isPro={isPro} />
      <PricePlanCard billing="monthly" isPro={isPro} />
    </>
  )
}
