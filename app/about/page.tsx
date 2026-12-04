import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Sparkles, Award, Code, Lightbulb, Compass, ShieldCheck, HeartPulse } from 'lucide-react'
import { FitMenuFooter } from '@/components/fitmenu-footer'

export const metadata: Metadata = {
  title: 'Hakkında & Kurucumuz | FitMenu - Enes Çınar Ulus',
  description: '15 yaşındaki genç girişimci ENES ÇINAR ULUS yapmıştır, yıllardır yazılım ve internetten para kazanma şekline uğraşmış, deneme yanılma ile büyük bir tecrübe edinmiştir.',
}

const founderPortrait = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/60-Y1B6jK58TY0x2yHJOEvztRNNvs8qi3.jpeg'

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#0A0A0A] text-[#F8F9FA] selection:bg-[#b7ff2a] selection:text-[#0A0A0A]">
      {/* Background ambient lighting */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 size-[650px] rounded-full bg-[#b7ff2a]/[0.035] blur-[140px]" />
        <div className="absolute top-[45%] -right-40 size-[500px] rounded-full bg-[#1e3a1f]/[0.07] blur-[160px]" />
      </div>

      <div className="relative mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
        {/* Navigation Bar */}
        <header className="flex items-center justify-between border-b border-white/[0.08] pb-6">
          <Link
            href="/"
            className="group flex items-center gap-2 text-sm font-semibold text-[#a5b4a2] transition hover:text-[#b7ff2a]"
            style={{ transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            <ArrowLeft className="size-4 transition-transform duration-300 group-hover:-translate-x-1" />
            <span>FitMenu Ana Sayfa</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="font-heading text-lg font-black tracking-[-0.04em] text-white">
              Fit<span className="text-[#b7ff2a]">Menu</span>
            </span>
          </div>
        </header>

        {/* Editorial Hero Section */}
        <section className="py-12 sm:py-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2a3826] bg-[#121811] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#b7ff2a]">
            <Sparkles className="size-3.5" />
            <span>Hikayemiz & Vizyonumuz</span>
          </div>

          <h1 className="mt-5 font-heading text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl lg:text-6xl text-white">
            Beslenmeyi <span className="font-light text-[#b7ff2a]">şeffaf, akıllı</span> ve ulaşılabilir kılmak.
          </h1>

          <p className="mt-6 max-w-3xl text-lg font-normal leading-relaxed text-[#aebda9] sm:text-xl">
            FitMenu; restoran menülerindeki karmaşık besin değerlerini tek bir noktada toplayarak, yapay zeka destekli fotoğraf analizi ve kalori takibiyle herkesin hedeflerine kolayca ulaşmasını sağlar.
          </p>
        </section>

        {/* Founder Feature Spotlight */}
        <section className="my-10 rounded-[2rem] border border-[#232f1f] bg-[#0F140E] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.6)] sm:p-10 lg:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-[280px_1fr] lg:gap-12">
            {/* Founder Avatar & Badge */}
            <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
              <div className="relative group">
                <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-[#b7ff2a]/30 to-[#416828]/20 blur-lg transition duration-500 group-hover:opacity-100" />
                <div className="relative size-52 sm:size-60 overflow-hidden rounded-2xl border-2 border-[#33462b] bg-[#182216]">
                  <Image
                    src={founderPortrait}
                    alt="Enes Çınar Ulus - FitMenu Kurucusu"
                    fill
                    className="object-cover object-top transition duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 208px, 240px"
                    priority
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-full border border-[#2e3e29] bg-[#141d13] px-3.5 py-1 text-xs font-bold text-[#b7ff2a]">
                <Award className="size-3.5" />
                <span>Kurucu & Geliştirici</span>
              </div>
            </div>

            {/* Founder Bio Text & Statement */}
            <div className="space-y-5">
              <div className="space-y-1">
                <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#8e9f89]">
                  FitMenu Kurucusu
                </p>
                <h2 className="font-heading text-3xl font-black tracking-[-0.03em] text-white sm:text-4xl">
                  ENES ÇINAR ULUS
                </h2>
                <p className="text-sm font-medium text-[#b7ff2a]">Genç Girişimci & Yazılımcı</p>
              </div>

              {/* Exact user quote highlighted in high-contrast editorial card */}
              <div className="rounded-2xl border border-[#2e3f28] bg-[#141b13]/80 p-5 sm:p-6 shadow-inner">
                <p className="text-base sm:text-lg font-medium leading-relaxed text-white">
                  &ldquo;15 yaşındaki genç girişimci <strong className="text-[#b7ff2a] font-bold">ENES ÇINAR ULUS</strong> yapmıştır, yıllardır yazılım ve internetten para kazanma şekline uğraşmış, deneme yanılma ile büyük bir tecrübe edinmiştir.&rdquo;
                </p>
              </div>

              <p className="text-sm sm:text-base leading-relaxed text-[#aab8a5]">
                FitMenu, sporcuların, fitness meraklılarının ve sağlıklı yaşamak isteyen herkesin dışarıda yemek yerken ne tükettiğini tam olarak bilmesi amacıyla ortaya çıktı. Yıllar süren deneme yanılma, yazılım geliştirme tutkusu ve girişimcilik tecrübesiyle hayata geçirilen bu proje, Türkiye ve dünyadaki binlerce menüyü yapay zeka ile bir araya getiriyor.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
                <div className="rounded-xl border border-white/[0.06] bg-[#141a13] p-3 text-center sm:text-left">
                  <Code className="size-4 text-[#b7ff2a] mb-1 mx-auto sm:mx-0" />
                  <p className="font-heading text-sm font-bold text-white">Yazılım & AI</p>
                  <p className="text-[11px] text-[#899785]">Derin Geliştirme</p>
                </div>
                <div className="rounded-xl border border-white/[0.06] bg-[#141a13] p-3 text-center sm:text-left">
                  <Lightbulb className="size-4 text-[#b7ff2a] mb-1 mx-auto sm:mx-0" />
                  <p className="font-heading text-sm font-bold text-white">Girişimcilik</p>
                  <p className="text-[11px] text-[#899785]">15 Yaşında Vizyon</p>
                </div>
                <div className="col-span-2 sm:col-span-1 rounded-xl border border-white/[0.06] bg-[#141a13] p-3 text-center sm:text-left">
                  <Compass className="size-4 text-[#b7ff2a] mb-1 mx-auto sm:mx-0" />
                  <p className="font-heading text-sm font-bold text-white">Tecrübe</p>
                  <p className="text-[11px] text-[#899785]">Deneme & Yanılma</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* What FitMenu Does - Editorial Grid */}
        <section className="my-16 space-y-6">
          <div className="space-y-2">
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#b7ff2a]">
              Platform Özellikleri
            </p>
            <h2 className="font-heading text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl">
              FitMenu Neler Sunar?
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="luxury-card p-6 sm:p-8 space-y-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#1a2517] text-[#b7ff2a] border border-[#2b3c25]">
                <HeartPulse className="size-5" />
              </div>
              <h3 className="font-heading text-xl font-bold tracking-tight text-white">
                Ücretsiz Restoran Menü Veritabanı
              </h3>
              <p className="text-sm leading-relaxed text-[#a7b5a3]">
                Zincir ve popüler restoranların menülerindeki kalori, protein, karbonhidrat, yağ, lif ve şeker değerlerini hiçbir ücret ödemeden arayın, karşılaştırın ve hedefinize uygun yemeği saniyeler içinde seçin.
              </p>
            </div>

            <div className="luxury-card p-6 sm:p-8 space-y-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#1a2517] text-[#b7ff2a] border border-[#2b3c25]">
                <Sparkles className="size-5" />
              </div>
              <h3 className="font-heading text-xl font-bold tracking-tight text-white">
                FitMenu Pro: Fotoğraftan AI Kalori Analizi
              </h3>
              <p className="text-sm leading-relaxed text-[#a7b5a3]">
                Yediğiniz yemeğin fotoğrafını çekip yükleyin; gelişmiş yapay zeka modelimiz porsiyonu, besin içeriğini, makroları ve vitamin dağılımını sizin için anında hesaplayıp günlüğünüze kaydetsin.
              </p>
            </div>

            <div className="luxury-card p-6 sm:p-8 space-y-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#1a2517] text-[#b7ff2a] border border-[#2b3c25]">
                <ShieldCheck className="size-5" />
              </div>
              <h3 className="font-heading text-xl font-bold tracking-tight text-white">
                Şeffaflık & Güvenlik
              </h3>
              <p className="text-sm leading-relaxed text-[#a7b5a3]">
                Besin değerleri resmi yayınlanan kaynaklardan derlenir. Fotoğraf analizleri tarayıcınızda optimize edilir ve gizliliğiniz her zaman en üst düzeyde korunur.
              </p>
            </div>

            <div className="luxury-card p-6 sm:p-8 space-y-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#1a2517] text-[#b7ff2a] border border-[#2b3c25]">
                <Compass className="size-5" />
              </div>
              <h3 className="font-heading text-xl font-bold tracking-tight text-white">
                7/24 AI Beslenme & Kurucu Asistanı
              </h3>
              <p className="text-sm leading-relaxed text-[#a7b5a3]">
                Sağ alttaki akıllı sohbet balonundan yapay zeka asistanımıza kurucumuz Enes Çınar Ulus veya beslenme önerileri hakkında aklınıza gelen her şeyi sorabilirsiniz.
              </p>
            </div>
          </div>
        </section>

        {/* Back Link & Footer */}
        <div className="pt-6 border-t border-white/[0.08] flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#b7ff2a] underline decoration-[#4b6727] underline-offset-4 transition hover:text-[#d4ff86]"
          >
            ← FitMenu Ana Sayfasına Dön
          </Link>
          <Link
            href="/pro"
            className="rounded-xl bg-[#b7ff2a] px-4 py-2 text-xs font-bold text-[#0A0A0A] transition hover:bg-[#cbfb59]"
          >
            FitMenu Pro&apos;yu Keşfet
          </Link>
        </div>

        <FitMenuFooter />
      </div>
    </main>
  )
}
