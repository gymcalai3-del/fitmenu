import Link from 'next/link'

export function FitMenuFooter() {
  return (
    <footer className="mt-14 border-t border-[#293029] pt-6 text-xs text-[#879188]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="font-medium tracking-tight">FitMenu · Founder: Enes Çınar Ulus (born December 2011)</span>
        <nav aria-label="Legal and company information" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/about" className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">About</Link>
          <Link href="/privacy" className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">Privacy Policy</Link>
          <Link href="/terms" className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">Terms of Service</Link>
        </nav>
      </div>
    </footer>
  )
}

