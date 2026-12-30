import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getArchiveRestaurant, getArchiveRestaurantItems, archiveRestaurantOptions } from '@/lib/archive-menu-data'
import { SITE_URL } from '@/lib/site'

export const dynamicParams = true
export const revalidate = 604800

export function generateStaticParams() {
  return archiveRestaurantOptions.map((restaurant) => ({
    restaurantSlug: restaurant.slug,
  }))
}

type Props = { params: Promise<{ restaurantSlug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { restaurantSlug } = await params
  const restaurant = getArchiveRestaurant(restaurantSlug)
  const items = getArchiveRestaurantItems(restaurantSlug).filter((item) => item.calories !== null && item.calories <= 500)
  if (!restaurant || !items.length) return {}
  const title = `${restaurant.name} Menu Items at 500 Calories or Less | FitMenu`
  const description = `Find ${restaurant.name} menu items with 500 calories or less. Compare published calories, protein, carbs, and fat on FitMenu.`
  const url = `${SITE_URL}/restaurants/${restaurant.slug}/under-500-calories`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      images: [
        {
          url: `${SITE_URL}/fitmenu-logo.jpeg`,
          width: 1024,
          height: 1024,
          alt: `${restaurant.name} Under 500 Calories on FitMenu`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${SITE_URL}/fitmenu-logo.jpeg`],
    },
  }
}

export default async function Under500CaloriesPage({ params }: Props) {
  const { restaurantSlug } = await params
  const restaurant = getArchiveRestaurant(restaurantSlug)
  const items = getArchiveRestaurantItems(restaurantSlug).filter((item) => item.calories !== null && item.calories <= 500).sort((a, b) => (a.calories ?? 0) - (b.calories ?? 0))
  if (!restaurant || !items.length) notFound()

  return <main className="min-h-screen bg-[#090b0a] text-[#f4f7f2]"><div className="mx-auto max-w-4xl px-5 pb-12 sm:px-8">
    <header className="flex items-center justify-between gap-4 border-b border-[#293029] py-5">
      <Link href="/" className="flex items-center gap-2.5 text-xl font-black" aria-label="FitMenu home">
        <img src="/fitmenu-logo.jpeg" alt="FitMenu Logo" className="size-8 rounded-lg object-cover ring-1 ring-[#b7ff2a]/40" />
        <span>Fit<span className="text-[#b7ff2a]">Menu</span></span>
      </Link>
      <Link href="/#menu" className="text-sm font-semibold text-[#d4ff86] underline underline-offset-4">Search meals</Link>
    </header>
    <nav aria-label="Breadcrumb" className="mt-6 text-sm text-[#aeb7aa]"><Link href="/" className="underline">Home</Link><span aria-hidden="true"> / </span><Link href={`/restaurants/${restaurant.slug}`} className="underline">{restaurant.name}</Link><span aria-hidden="true"> / </span><span>500 calories or less</span></nav>
    <section className="mt-8 rounded-3xl border border-[#293029] bg-[#151816] p-6 sm:p-9"><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b7ff2a]">Restaurant nutrition guide</p><h1 className="mt-3 text-balance text-3xl font-black tracking-[-0.05em] sm:text-5xl">{restaurant.name} menu items at 500 calories or less</h1><p className="mt-4 leading-7 text-[#b8c0b5]">Explore {items.length.toLocaleString('en-US')} {restaurant.name} menu items with 500 calories or less in our nutrition dataset. Select an item to see its available nutrition facts.</p><p className="mt-4 text-sm leading-6 text-[#aeb7aa]">Calories are per listed item, not a complete meal. Menu offerings and nutrition values may change; check with the restaurant for current information.</p></section>
    <section className="mt-8" aria-labelledby="items-heading"><h2 id="items-heading" className="mb-4 text-2xl font-black">{restaurant.name} lower-calorie options</h2><ul className="grid gap-3 sm:grid-cols-2">{items.map((item) => <li key={item.seoSlug}><Link href={`/restaurants/${restaurant.slug}/${item.seoSlug}`} className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[#293029] bg-[#111412] p-4 hover:border-[#718d3e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"><span className="font-bold">{item.title}</span><span className="text-sm text-[#aeb7aa]">{item.calories} calories{item.protein !== null ? ` · ${item.protein}g protein` : ''}</span></Link></li>)}</ul></section>
    <p className="mt-8 text-sm"><Link href={`/restaurants/${restaurant.slug}`} className="text-[#d4ff86] underline underline-offset-4">View all {restaurant.name} menu nutrition</Link></p>
  </div></main>
}
