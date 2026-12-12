import type React from 'react'
import Link from 'next/link'

export type LegalSection = { heading: string; content: React.ReactNode }

type LegalPageProps = {
  title: string
  eyebrow: string
  description: string
  sections: LegalSection[]
}

export function LegalPage({ title, eyebrow, description, sections }: LegalPageProps) {
  return (
    <main className="fitmenu-shell min-h-screen bg-[#090b0a] text-[#f4f7f2]">
      <div className="mx-auto min-h-screen max-w-5xl px-5 pb-16 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#293029] py-5 sm:py-6">
          <Link href="/" className="flex items-center gap-2.5 text-xl font-black tracking-[-0.04em]" aria-label="FitMenu home">
            <img src="/fitmenu-logo.jpeg" alt="FitMenu Logo" className="size-8 rounded-lg object-cover ring-1 ring-[#b7ff2a]/40" />
            <span>Fit<span className="text-[#b7ff2a]">Menu</span></span>
          </Link>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-[#aeb7aa]" aria-label="Company pages">
            <Link href="/about" className="transition hover:text-[#b7ff2a]">About</Link>
            <Link href="/privacy" className="transition hover:text-[#b7ff2a]">Privacy</Link>
            <Link href="/terms" className="transition hover:text-[#b7ff2a]">Terms</Link>
          </nav>
        </header>

        <article className="mx-auto max-w-3xl py-12 sm:py-16">
          <header className="border-b border-[#293029] pb-8 sm:pb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b7ff2a]">{eyebrow}</p>
            <h1 className="mt-3 text-4xl font-black tracking-[-0.05em] sm:text-5xl">{title}</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#b5c0b4]">{description}</p>
          </header>

          <div className="divide-y divide-[#293029]">
            {sections.map(({ heading, content }) => (
              <section key={heading} className="grid gap-3 py-7 sm:grid-cols-[minmax(9rem,0.65fr)_minmax(0,1.35fr)] sm:gap-8">
                <h2 className="text-base font-bold text-[#f4f7f2]">{heading}</h2>
                <div className="text-sm leading-7 text-[#b5c0b4]">{content}</div>
              </section>
            ))}
          </div>

          <footer className="mt-8 border-t border-[#293029] pt-6">
            <Link href="/" className="inline-flex min-h-10 items-center text-sm font-semibold text-[#b7ff2a] underline decoration-[#566d33] underline-offset-4 transition hover:text-[#d1ff78]">Back to FitMenu Home</Link>
          </footer>
        </article>
      </div>
    </main>
  )
}
