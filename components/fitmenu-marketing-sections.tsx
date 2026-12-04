import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Check, Sparkles, Award, Code, Lightbulb, Compass, MessageSquare } from 'lucide-react'
import { FitMenuPricingPlans } from '@/components/fitmenu-pricing-plans'
import { archiveMenuItemCount } from '@/lib/archive-menu-data'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

const founderPortrait = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/60-Y1B6jK58TY0x2yHJOEvztRNNvs8qi3.jpeg'

const featureRows = [
  { feature: 'Restaurant menus, calories, and basic macros', free: 'Browse free', pro: 'Browse free' },
  { feature: 'Advanced nutrition details and serving sizes', free: '—', pro: 'Unlock more published nutrition details' },
  { feature: 'Daily calorie and protein diary', free: '—', pro: 'Set targets and log meals from menus or manually' },
  { feature: 'Analyze a meal photo', free: '—', pro: 'Get an estimated nutrition breakdown from a compressed photo' },
]

export function FitMenuHero() {
  return (
    <section id="top" className="grid gap-8 pb-12 pt-6 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-12 lg:pb-16 lg:pt-10">
      <div className="py-2 sm:py-4 space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#2b3927] bg-[#121811] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#b7ff2a]">
          <Sparkles aria-hidden="true" className="size-3.5" />
          <span>Akıllı Beslenme Platformu</span>
        </div>

        <h1 className="font-heading max-w-2xl text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-6xl lg:text-6xl text-white">
          Hedefine uygun yemeği <span className="font-light text-[#b7ff2a]">kolayca keşfet.</span>
        </h1>

        <p className="max-w-xl text-base font-normal leading-relaxed text-[#aebda9] sm:text-lg">
          Restoran menülerindeki kalori ve makroları ücretsiz karşılaştırın. FitMenu Pro ile yemek fotoğrafından anında yapay zeka kalori analizi yapın ve günlük hedeflerinizi yönetin.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href="#menu"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#b7ff2a] px-6 text-sm font-bold text-[#0A0A0A] transition duration-300 hover:scale-[1.02] hover:bg-[#cbfb59] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
            style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            Menüleri İncele <ArrowRight aria-hidden="true" className="size-4" />
          </a>
          <Link
            href="/about"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/[0.1] bg-[#121612] px-5 text-sm font-semibold text-[#e1e9df] transition duration-300 hover:border-[#b7ff2a]/40 hover:text-white"
            style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            Kurucumuz & Hikayemiz
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 text-xs text-[#8c9c89]">
          <span className="rounded-full border border-white/[0.06] bg-[#121711] px-3.5 py-1.5">
            {String(archiveMenuItemCount).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}+ restoran menüsü
          </span>
          <span className="rounded-full border border-white/[0.06] bg-[#121711] px-3.5 py-1.5">
            Fotoğraftan AI Analiz
          </span>
        </div>
      </div>

      <div className="luxury-card relative overflow-hidden p-6 sm:p-8 lg:p-10 shadow-[0_32px_100px_rgba(0,0,0,0.5)]">
        <div className="absolute -right-20 -top-20 size-72 rounded-full bg-[#b7ff2a]/[0.05] blur-3xl pointer-events-none" aria-hidden="true" />
        <div className="relative space-y-6">
          <div className="flex items-center justify-between gap-3">
            <p className="font-heading text-xs font-bold uppercase tracking-[0.18em] text-[#b7ff2a]">
              Şeffaf Besin Değerleri
            </p>
            <span className="rounded-full border border-[#2e3e29] bg-[#151e13] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#b7ff2a]">
              Ücretsiz Keşif
            </span>
          </div>

          <article className="rounded-2xl border border-white/[0.06] bg-[#0A0A0A]/80 p-5 sm:p-6 backdrop-blur-sm">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#8e9f89]">Beslenme Özeti</p>
            <h2 className="mt-2 font-heading text-2xl font-black tracking-[-0.03em] text-white sm:text-3xl">
              Kalori & Makro Karşılaştırma
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#9fb09c]">
              Binlerce restoran tabağının kalori, protein, karbonhidrat ve yağ değerlerini saniyeler içinde karşılaştırın.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-white/[0.06] bg-[#121712] p-3">
                <p className="text-[10px] uppercase tracking-wider text-[#7e8e7c]">Kalori</p>
                <p className="mt-1 font-heading text-xs font-bold text-white">Anında Gör</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#121712] p-3">
                <p className="text-[10px] uppercase tracking-wider text-[#7e8e7c]">Makrolar</p>
                <p className="mt-1 font-heading text-xs font-bold text-white">Net Dağılım</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#121712] p-3">
                <p className="text-[10px] uppercase tracking-wider text-[#7e8e7c]">Restoran</p>
                <p className="mt-1 font-heading text-xs font-bold text-white">Geniş Arşiv</p>
              </div>
            </div>
          </article>

          <div className="flex items-center gap-3.5 rounded-2xl border border-[#2b3a27] bg-[#141d13]/70 p-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#b7ff2a]/15 font-heading text-sm font-extrabold text-[#b7ff2a]">
              AI
            </span>
            <p className="text-xs sm:text-sm font-medium leading-relaxed text-[#d1ded0]">
              Fotoğraf yükleyin, FitMenu AI öğününüzün kalori ve vitamin değerlerini anında çıkarsın.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export function FitMenuFounderBanner() {
  return (
    <section className="my-14 rounded-[2rem] border border-[#243120] bg-gradient-to-br from-[#0e140d] via-[#111710] to-[#0A0A0A] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.6)] sm:p-10">
      <div className="grid items-center gap-8 lg:grid-cols-[220px_1fr] lg:gap-10">
        <div className="flex flex-col items-center text-center">
          <div className="relative size-40 overflow-hidden rounded-2xl border-2 border-[#33462b] bg-[#151d13] shadow-md">
            <Image
              src={founderPortrait}
              alt="Enes Çınar Ulus - FitMenu Kurucusu"
              fill
              className="object-cover object-top"
              sizes="160px"
            />
          </div>
          <div className="mt-3 flex items-center gap-1.5 rounded-full border border-[#2a3a25] bg-[#141d13] px-3 py-1 text-[11px] font-bold text-[#b7ff2a]">
            <Award className="size-3" />
            <span>Kurucu</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#8e9f89]">
              FitMenu Arkasındaki Hikaye
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-white">
              ENES ÇINAR ULUS
            </h2>
          </div>

          <div className="rounded-2xl border border-[#2b3d26] bg-[#141c12] p-5 shadow-inner">
            <p className="text-base sm:text-lg font-medium leading-relaxed text-white">
              &ldquo;15 yaşındaki genç girişimci <strong className="text-[#b7ff2a] font-bold">ENES ÇINAR ULUS</strong> yapmıştır, yıllardır yazılım ve internetten para kazanma şekline uğraşmış, deneme yanılma ile büyük bir tecrübe edinmiştir.&rdquo;
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <p className="text-xs sm:text-sm text-[#9eb09b] max-w-xl">
              Yapay zeka ve restoran menülerini bir araya getiren FitMenu hakkında daha fazla bilgi almak için hakkımızda sayfasını ziyaret edebilir veya AI asistanımıza sorularınızı iletebilirsiniz.
            </p>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-xl bg-[#b7ff2a] px-4 py-2 text-xs font-bold text-[#0A0A0A] transition hover:bg-[#cbfb59]"
            >
              Hakkında Detayları <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export function FitMenuPricing() {
  return (
    <section id="pricing" className="my-14 scroll-mt-6 rounded-[2rem] border border-white/[0.08] bg-[#0F140E] p-6 text-white shadow-2xl sm:p-10" aria-labelledby="pricing-heading">
      <div className="flex flex-col gap-5 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-heading text-xs font-extrabold uppercase tracking-[0.18em] text-[#b7ff2a]">
            Üyelik Planları
          </p>
          <h2 id="pricing-heading" className="mt-2 font-heading text-3xl font-black tracking-[-0.03em] sm:text-4xl text-white">
            Ücretsiz Başlayın. Pro ile Güçlendirin.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#9cb099]">
            Ücretsiz planda restoran menüleri ve temel makrolar her zaman elinizin altında. Pro ile fotoğraf analizi, detaylı vitaminler ve günlük takip kilidini açın.
          </p>
        </div>
        <Link
          href="/pro"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#b7ff2a] underline decoration-[#4c6629] underline-offset-4 transition hover:text-[#d4ff86] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
        >
          Pro Paneli <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      <ul className="mt-8 grid items-stretch gap-5 lg:grid-cols-3">
        <li className="list-none h-full flex flex-col">
          <Card className="luxury-card relative flex h-full flex-col justify-between p-6 sm:p-7 text-white shadow-sm border border-white/[0.08] bg-[#121712]">
            <CardHeader className="p-0">
              <div className="flex flex-col gap-3 self-stretch">
                <span className="font-heading text-xs font-bold uppercase tracking-[0.15em] text-[#8e9f89]">
                  FitMenu Free
                </span>
                <CardTitle className="font-heading text-2xl font-bold tracking-tight text-white">
                  Her Zaman Ücretsiz
                </CardTitle>
                <CardDescription className="text-sm font-normal text-[#9eb09a]">
                  Menü aramak ve kalori değerlerini karşılaştırmak için abonelik gerekmez.
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col flex-1 gap-5 p-0 mt-6">
              <div className="flex items-baseline gap-1">
                <span className="font-heading text-4xl sm:text-5xl font-black text-white tracking-[-0.03em]">
                  $0
                </span>
                <span className="text-[#8e9f89] text-sm font-medium">
                  / sonsuza kadar
                </span>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-[#151c14] px-3.5 py-2.5 text-xs leading-5 text-[#a8b8a5]">
                <p className="font-medium">Kredi kartı gerekmez. Anında arama ve menü karşılaştırma.</p>
              </div>

              <Separator className="bg-white/[0.08] my-1" />

              <ul className="flex flex-col gap-3 flex-1 text-sm text-[#b4c4b1]">
                {featureRows.filter((row) => row.free !== '—').map((row) => (
                  <li key={row.feature} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-[#273820] text-[#b7ff2a] border border-[#3e5633]">
                      <Check className="size-2.5" strokeWidth={3.5} />
                    </span>
                    <span className="leading-snug">{row.feature}</span>
                  </li>
                ))}
              </ul>

              <a
                href="#menu"
                className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#161e14] text-white hover:border-[#b7ff2a]/40 hover:bg-[#1a2417] text-sm font-bold transition duration-300"
              >
                Menüleri İncele <ArrowRight className="size-4" />
              </a>
            </CardContent>
          </Card>
        </li>
        <FitMenuPricingPlans />
      </ul>
    </section>
  )
}
