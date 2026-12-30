import Link from 'next/link'
import type { ArchiveMenuItem } from '@/lib/menu-types'
import { SITE_URL } from '@/lib/site'

function safeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

function NutritionValue({ label, value, unit }: { label: string; value: number | null; unit: string }) {
  if (value === null) return null
  return <div className="flex items-center justify-between gap-4 border-b border-[#293029] py-2.5 last:border-b-0"><dt className="text-sm text-[#aeb7aa]">{label}</dt><dd className="text-sm font-bold">{value.toLocaleString('en-US')} {unit}</dd></div>
}

function PageHeader() {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-[#293029] py-5">
      <Link href="/" className="flex items-center gap-2.5 text-xl font-black tracking-[-0.04em]" aria-label="FitMenu home">
        <img src="/fitmenu-logo.jpeg" alt="FitMenu Logo" className="size-8 rounded-lg object-cover ring-1 ring-[#b7ff2a]/40" />
        <span>Fit<span className="text-[#b7ff2a]">Menu</span></span>
      </Link>
      <Link href="/#menu" className="text-sm font-semibold text-[#d4ff86] underline underline-offset-4">Search meals</Link>
    </header>
  )
}

function PageFooter() {
  return <footer className="mt-10 border-t border-[#293029] py-6 text-xs leading-5 text-[#879087]">Nutrition values reflect published menu data when available. Portions, recipes, and restaurant offerings may vary. Information is for general reference and is not medical advice. <Link href="/about" className="text-[#d4ff86] underline underline-offset-4">About FitMenu and its founder, Enes Çınar Ulus</Link>.</footer>
}

export function RestaurantSeoPage({ restaurant, items }: { restaurant: { name: string; slug: string }; items: ArchiveMenuItem[] }) {
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: SITE_URL,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: restaurant.name,
          item: `${SITE_URL}/restaurants/${restaurant.slug}`,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Restaurant',
      name: restaurant.name,
      url: `${SITE_URL}/restaurants/${restaurant.slug}`,
      hasMenu: {
        '@type': 'Menu',
        name: `${restaurant.name} menu nutrition`,
        hasMenuSection: {
          '@type': 'MenuSection',
          name: 'Menu items',
          hasMenuItem: items.slice(0, 100).map((item) => ({
            '@type': 'MenuItem',
            name: item.title,
            url: `${SITE_URL}/restaurants/${restaurant.slug}/${item.seoSlug}`,
          })),
        },
      },
    },
  ]

  return <main className="min-h-screen bg-[#090b0a] text-[#f4f7f2]"><div className="mx-auto max-w-4xl px-5 pb-10 sm:px-8"><PageHeader /><nav aria-label="Breadcrumb" className="mt-6 text-sm text-[#aeb7aa]"><Link href="/" className="underline underline-offset-4">Home</Link><span aria-hidden="true"> / </span><span>{restaurant.name}</span></nav><section className="mt-8 rounded-3xl border border-[#293029] bg-[#151816] p-6 sm:p-9"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b7ff2a]">Restaurant nutrition guide</p><h1 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-5xl">{restaurant.name} calories and menu nutrition</h1><p className="mt-4 max-w-2xl leading-7 text-[#b8c0b5]">Browse {items.length.toLocaleString('en-US')} published {restaurant.name} menu items and their available calorie and macro information. Choose a dish below for its own nutrition page.</p><p className="mt-4 text-xs text-[#879087]">Nutrition details are shown only when reported in the underlying menu dataset; missing values are not estimated.</p>{items.some((item) => item.calories !== null && item.calories <= 500) && <Link href={`/restaurants/${restaurant.slug}/under-500-calories`} className="mt-5 inline-block text-sm font-bold text-[#d4ff86] underline underline-offset-4">Browse {restaurant.name} items at 500 calories or less</Link>}</section><section className="mt-8" aria-labelledby="restaurant-items-heading"><div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#91a45c]">Menu index</p><h2 id="restaurant-items-heading" className="mt-1 text-2xl font-black">{restaurant.name} menu items</h2></div><span className="text-sm text-[#aeb7aa]">{items.length.toLocaleString('en-US')} dishes</span></div>{items.length ? <ul className="grid gap-3 sm:grid-cols-2">{items.map((item) => <li key={item.id}><Link href={`/restaurants/${restaurant.slug}/${item.seoSlug}`} className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[#293029] bg-[#111412] p-4 transition hover:border-[#718d3e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"><span className="font-bold leading-5">{item.title}</span><span className="text-sm text-[#aeb7aa]">{item.calories === null ? 'Calories not reported' : `${item.calories.toLocaleString('en-US')} kcal`}{item.protein === null ? '' : ` · ${item.protein}g protein`}</span></Link></li>)}</ul> : <p className="rounded-2xl border border-[#293029] bg-[#111412] p-5 text-sm text-[#aeb7aa]">No menu items are currently listed for this restaurant.</p>}</section><PageFooter /></div><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }} /></main>
}

export function MenuItemSeoPage({ restaurant, item }: { restaurant: { name: string; slug: string }; item: ArchiveMenuItem }) {
  const nutrition = {
    '@type': 'NutritionInformation',
    ...(item.calories === null ? {} : { calories: `${item.calories} calories` }),
    ...(item.protein === null ? {} : { proteinContent: `${item.protein} g` }),
    ...(item.carbs === null ? {} : { carbohydrateContent: `${item.carbs} g` }),
    ...(item.fat === null ? {} : { fatContent: `${item.fat} g` }),
    ...(item.fiber === null ? {} : { fiberContent: `${item.fiber} g` }),
    ...(item.sugar === null ? {} : { sugarContent: `${item.sugar} g` }),
    ...(item.saturatedFat === null ? {} : { saturatedFatContent: `${item.saturatedFat} g` }),
    ...(item.sodium === null ? {} : { sodiumContent: `${item.sodium} mg` }),
  }
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: SITE_URL,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: restaurant.name,
          item: `${SITE_URL}/restaurants/${restaurant.slug}`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: item.title,
          item: `${SITE_URL}/restaurants/${restaurant.slug}/${item.seoSlug}`,
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'MenuItem',
      name: item.title,
      url: `${SITE_URL}/restaurants/${restaurant.slug}/${item.seoSlug}`,
      provider: { '@type': 'Restaurant', name: restaurant.name },
      ...(Object.keys(nutrition).length > 1 ? { nutrition } : {}),
      ...(item.servingSize ? { description: `Serving size: ${item.servingSize}` } : {}),
    },
  ]
  const publishedValues = [
    ['Calories', item.calories, 'kcal'],
    ['Protein', item.protein, 'g'],
    [item.carbsLabel, item.carbs, 'g'],
    ['Total fat', item.fat, 'g'],
    ['Fiber', item.fiber, 'g'],
    ['Sugar', item.sugar, 'g'],
    ['Saturated fat', item.saturatedFat, 'g'],
    ['Sodium', item.sodium, 'mg'],
  ] as const

  return <main className="min-h-screen bg-[#090b0a] text-[#f4f7f2]"><div className="mx-auto max-w-3xl px-5 pb-10 sm:px-8"><PageHeader /><nav aria-label="Breadcrumb" className="mt-6 text-sm text-[#aeb7aa]"><Link href="/" className="underline underline-offset-4">Home</Link><span aria-hidden="true"> / </span><Link href={`/restaurants/${restaurant.slug}`} className="underline underline-offset-4">{restaurant.name}</Link><span aria-hidden="true"> / </span><span>{item.title}</span></nav><article className="mt-8 rounded-3xl border border-[#293029] bg-[#151816] p-6 sm:p-9"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b7ff2a]">{restaurant.name} menu nutrition</p><h1 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-5xl">{item.title} calories and nutrition</h1><p className="mt-4 leading-7 text-[#b8c0b5]">Published nutrition information for {item.title} from {restaurant.name}. The values below are available from the menu data; they are not personalized estimates.</p>{item.servingSize && <p className="mt-3 text-sm text-[#d8ded5]">Listed serving: <strong>{item.servingSize}</strong></p>}<section className="mt-7 rounded-2xl border border-[#293029] bg-[#0b0e0c] px-4 py-2 sm:px-5" aria-labelledby="nutrition-heading"><h2 id="nutrition-heading" className="py-3 text-lg font-black">Nutrition facts</h2><dl>{publishedValues.map(([label, value, unit]) => <NutritionValue key={label} label={label} value={value} unit={unit} />)}</dl>{publishedValues.every(([, value]) => value === null) && <p className="pb-4 text-sm text-[#aeb7aa]">No calorie or macro values are reported for this item in the current menu dataset.</p>}</section><p className="mt-5 text-sm leading-6 text-[#aeb7aa]">Restaurant recipes, serving sizes, and menu offerings can change. Check with the restaurant for current ingredient and allergen information. FitMenu does not independently verify restaurant nutrition figures.</p><Link href={`/restaurants/${restaurant.slug}`} className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[#b7ff2a] px-5 font-bold text-[#111312] hover:bg-[#d1ff78]">See all {restaurant.name} menu items</Link></article><PageFooter /></div><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }} /></main>
}
