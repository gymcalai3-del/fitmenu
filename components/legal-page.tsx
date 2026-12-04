import Link from 'next/link'

export type LegalSection = { heading: string; content: string }

type LegalPageProps = {
  title: string
  eyebrow: string
  description: string
  sections: LegalSection[]
}

export function LegalPage({ title, eyebrow, description, sections }: LegalPageProps) {
  return (
    <main className="min-h-screen bg-[#0A0A0A] text-[#F8F9FA]">
      <div className="mx-auto min-h-screen max-w-5xl px-5 pb-16 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] py-5 sm:py-6">
          <Link href="/" className="font-heading text-xl font-black tracking-[-0.03em] text-white" aria-label="FitMenu home">
            Fit<span className="text-[#b7ff2a]">Menu</span>
          </Link>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-[#9daea0]" aria-label="Company pages">
            <Link href="/about" className="transition hover:text-[#b7ff2a]">Hakkında</Link>
            <Link href="/privacy" className="transition hover:text-[#b7ff2a]">Gizlilik</Link>
            <Link href="/terms" className="transition hover:text-[#b7ff2a]">Kullanım Şartları</Link>
          </nav>
        </header>

        <article className="mx-auto max-w-3xl py-12 sm:py-16">
          <header className="border-b border-white/[0.08] pb-8 sm:pb-10">
            <p className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#b7ff2a]">{eyebrow}</p>
            <h1 className="mt-3 font-heading text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl text-white">{title}</h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#aebda9]">{description}</p>
          </header>

          <div className="divide-y divide-white/[0.08]">
            {sections.map(({ heading, content }) => (
              <section key={heading} className="grid gap-3 py-8 sm:grid-cols-[minmax(9rem,0.65fr)_minmax(0,1.35fr)] sm:gap-8">
                <h2 className="font-heading text-base font-bold text-white">{heading}</h2>
                <p className="text-sm leading-relaxed text-[#aebda9]">{content}</p>
              </section>
            ))}
          </div>

          <footer className="mt-8 border-t border-white/[0.08] pt-6">
            <Link
              href="/"
              className="inline-flex min-h-10 items-center text-sm font-bold text-[#b7ff2a] underline decoration-[#4c6629] underline-offset-4 transition hover:text-[#d4ff86]"
            >
              ← FitMenu Ana Sayfasına Dön
            </Link>
          </footer>
        </article>
      </div>
    </main>
  )
}
