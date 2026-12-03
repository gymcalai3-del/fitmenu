import { ArrowRight, Check, Sparkles } from 'lucide-react'

const monthlyPrice = 5.99
const annualPrice = 34.99
const annualSavings = monthlyPrice * 12 - annualPrice
const annualDiscount = Math.round((annualSavings / (monthlyPrice * 12)) * 100)

const features = [
  'Personalized daily calorie and macro estimates',
  'Restaurant and manual meal diary',
  'AI meal photo nutrition estimates',
  'Up to 10 photo analyses per day',
]

type BillingPlan = 'monthly' | 'yearly'

function PricePlanCard({ billing }: { billing: BillingPlan }) {
  const isYearly = billing === 'yearly'
  const checkoutHref = isYearly ? '/api/pro/checkout?billing=yearly' : '/api/pro/checkout'

  return (
    <li className="relative list-none [perspective:1000px]">
      <article className={`relative flex h-full flex-col overflow-hidden rounded-2xl border p-5 pt-8 text-[#17251c] shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg ${isYearly ? 'border-[#b7d76f] bg-[#f1f7e7] shadow-[#b7ff2a]/20' : 'border-[#daddd6] bg-white'}`}>
        {isYearly && <span className="absolute right-4 top-0 z-10 inline-flex items-center gap-1 rounded-b-lg bg-[#b7ff2a] px-2.5 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-[#17251c] shadow-sm"><Sparkles aria-hidden="true" className="size-3" />Recommended</span>}
        <div className="flex flex-1 flex-col">
          <p className="text-xs font-black uppercase tracking-[0.15em] text-[#28583d]">FitMenu Pro · {isYearly ? 'Annual' : 'Monthly'}</p>
          <h3 className="mt-2 text-lg font-black tracking-tight">{isYearly ? 'A year of Pro' : 'Pro, month to month'}</h3>
          <p className="mt-4 flex items-baseline gap-1" aria-label={isYearly ? '$34.99 per year' : '$5.99 per month'}>
            <span className="text-4xl font-black tracking-[-0.06em]">${isYearly ? annualPrice.toFixed(2) : monthlyPrice.toFixed(2)}</span>
            <span className="text-sm font-semibold text-[#60685d]">/ {isYearly ? 'year' : 'month'}</span>
          </p>
          {isYearly ? <div className="mt-2 rounded-xl border border-[#d9e6c2] bg-white/75 px-3 py-2.5 text-sm leading-5 text-[#344b12]"><p className="font-bold">About ${(annualPrice / 12).toFixed(2)}/month, billed once yearly at $34.99.</p><p className="mt-1">No free trial. Save ${annualSavings.toFixed(2)} per year compared with monthly billing.</p></div> : <p className="mt-2 min-h-[3.75rem] text-sm leading-6 text-[#455449]">Try Pro free for 3 days, then $5.99 per month. Cancel anytime.</p>}
          <ul className="mt-5 flex flex-col gap-3 text-sm text-[#363c35]">{features.map((feature) => <li key={feature} className="flex items-start gap-2"><span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#52731c] text-white"><Check aria-hidden="true" className="size-2.5" strokeWidth={3.5} /></span><span>{feature}</span></li>)}</ul>
          {isYearly && <p className="mt-4 text-sm font-bold text-[#344b12]">{annualDiscount}% savings—don&apos;t miss out on this annual offer.</p>}
          <a href={checkoutHref} className={`mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-black transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${isYearly ? 'bg-[#b7ff2a] text-[#111312] hover:bg-[#d1ff78] focus-visible:ring-[#577c18]' : 'border border-[#c9d0c4] bg-white text-[#17251c] hover:border-[#789a37] hover:bg-[#f7f8f5] focus-visible:ring-[#577c18]'}`}>
            {isYearly ? 'Choose annual plan' : 'Start 3-day free trial'}<ArrowRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </article>
    </li>
  )
}

export function FitMenuPricingPlans() {
  return <><PricePlanCard billing="yearly" /><PricePlanCard billing="monthly" /></>
}
