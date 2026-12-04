import Link from 'next/link'
import type { ArchiveMenuItem } from '@/lib/archive-menu-data'
import { SITE_URL } from '@/lib/site'

function safeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

function NutritionValue({ label, value, unit }: { label: string; value: number | null; unit: string }) {
  if (value === null) return null
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] py-2.5 last:border-b-0">
      <dt className="text-sm text-[#9dafa0]">{label}</dt>
      <dd className="text-sm font-bold text-white">{value.toLocaleString('en-US')} {unit}</dd>
    </div>
  )
}

function PageHeader() {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-white/[0.08] py-5">
      <Link href="/" className="font-heading text-xl font-black tracking-[-0.03em] text-white" aria-label="FitMenu home">
        Fit<span className="text-[#b7ff2a]">Menu</span>
      </Link>
      <Link href="/#menu" className="text-sm font-semibold text-[#b7ff2a] underline underline-offset-4">
        Ücretsiz Menüleri İncele
      </Link>
    </header>
  )
}

function PageFooter() {
  return (
    <footer className="mt-12 border-t border-white/[0.08] py-6 text-xs leading-5 text-[#879685]">
      Besin değerleri restoranların resmi yayınladığı menü verilerini yansıtır. Porsiyon ve tarifler değişebilir. Tıbbi tavsiye niteliğinde değildir.{' '}
      <Link href="/about" className="text-[#b7ff2a] underline underline-offset-4">
        FitMenu ve kurucusu Enes Çınar Ulus hakkında
      </Link>.
    </footer>
  )
}

export function RestaurantSeoPage({ restaurant, items }: { restaurant: { name: string; slug: string }; items: ArchiveMenuItem[] }) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: restaurant.name,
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
  }

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-[#F8F9FA]">
      <div className="mx-auto max-w-4xl px-5 pb-12 sm:px-8">
        <PageHeader />
        <nav aria-label="Breadcrumb" className="mt-6 text-sm text-[#9dafa0]">
          <Link href="/" className="underline underline-offset-4">Ana Sayfa</Link>
          <span aria-hidden="true"> / </span>
          <span>{restaurant.name}</span>
        </nav>
        <section className="mt-8 rounded-3xl border border-white/[0.08] bg-[#0F140E] p-6 sm:p-9 shadow-lg">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#b7ff2a]">Restoran Besin Rehberi</p>
          <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl text-white">
            {restaurant.name} Kalori ve Menü Değerleri
          </h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-[#aebda9]">
            {items.length.toLocaleString('en-US')} adet yayınlanmış {restaurant.name} menüsünü ve kalori/makro değerlerini inceleyin.
          </p>
        </section>

        <section className="mt-8" aria-labelledby="restaurant-items-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-heading text-xs font-bold uppercase tracking-[0.16em] text-[#b7ff2a]">Menü Listesi</p>
              <h2 id="restaurant-items-heading" className="mt-1 font-heading text-2xl font-bold text-white">
                {restaurant.name} Yemekleri
              </h2>
            </div>
            <span className="text-sm text-[#9dafa0]">{items.length.toLocaleString('en-US')} ürün</span>
          </div>

          {items.length ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/restaurants/${restaurant.slug}/${item.seoSlug}`}
                    className="luxury-card flex h-full flex-col justify-between gap-3 p-4 transition"
                  >
                    <span className="font-heading font-bold leading-5 text-white">{item.title}</span>
                    <span className="text-sm text-[#9dafa0]">
                      {item.calories === null ? 'Kalori belirtilmemiş' : `${item.calories.toLocaleString('en-US')} kcal`}
                      {item.protein === null ? '' : ` · ${item.protein}g protein`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl border border-white/[0.08] bg-[#121612] p-5 text-sm text-[#9dafa0]">
              Bu restoran için henüz menü öğesi eklenmemiştir.
            </p>
          )}
        </section>
        <PageFooter />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }} />
    </main>
  )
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
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'MenuItem',
    name: item.title,
    url: `${SITE_URL}/restaurants/${restaurant.slug}/${item.seoSlug}`,
    provider: { '@type': 'Restaurant', name: restaurant.name },
    ...(Object.keys(nutrition).length > 1 ? { nutrition } : {}),
    ...(item.servingSize ? { description: `Serving size: ${item.servingSize}` } : {}),
  }
  const publishedValues = [
    ['Kalori', item.calories, 'kcal'],
    ['Protein', item.protein, 'g'],
    [item.carbsLabel ?? 'Karbonhidrat', item.carbs, 'g'],
    ['Toplam Yağ', item.fat, 'g'],
    ['Lif', item.fiber, 'g'],
    ['Şeker', item.sugar, 'g'],
    ['Doymuş Yağ', item.saturatedFat, 'g'],
    ['Sodyum', item.sodium, 'mg'],
  ] as const

  return (
    <main className="min-h-screen bg-[#0A0A0A] text-[#F8F9FA]">
      <div className="mx-auto max-w-3xl px-5 pb-12 sm:px-8">
        <PageHeader />
        <nav aria-label="Breadcrumb" className="mt-6 text-sm text-[#9dafa0]">
          <Link href="/" className="underline underline-offset-4">Ana Sayfa</Link>
          <span aria-hidden="true"> / </span>
          <Link href={`/restaurants/${restaurant.slug}`} className="underline underline-offset-4">{restaurant.name}</Link>
          <span aria-hidden="true"> / </span>
          <span>{item.title}</span>
        </nav>
        <article className="mt-8 rounded-3xl border border-white/[0.08] bg-[#0F140E] p-6 sm:p-9 shadow-lg">
          <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#b7ff2a]">{restaurant.name} Besin Değerleri</p>
          <h1 className="mt-3 font-heading text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl text-white">{item.title} Kalori ve Besin Değeri</h1>
          <p className="mt-4 leading-relaxed text-[#aebda9]">{restaurant.name} için resmi {item.title} besin değerleri.</p>
          {item.servingSize && (
            <p className="mt-3 text-sm text-[#d8ded5]">Porsiyon: <strong>{item.servingSize}</strong></p>
          )}
          <section className="mt-7 rounded-2xl border border-white/[0.08] bg-[#0A0A0A] px-4 py-2 sm:px-5" aria-labelledby="nutrition-heading">
            <h2 id="nutrition-heading" className="py-3 font-heading text-lg font-bold text-white">Besin Tablosu</h2>
            <dl>
              {publishedValues.map(([label, value, unit]) => (
                <NutritionValue key={label} label={label} value={value} unit={unit} />
              ))}
            </dl>
          </section>
          <Link href={`/restaurants/${restaurant.slug}`} className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[#b7ff2a] px-5 font-bold text-[#0A0A0A] hover:bg-[#cbfb59]">
            Tüm {restaurant.name} Menüsünü Gör
          </Link>
        </article>
        <PageFooter />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(structuredData) }} />
    </main>
  )
}
