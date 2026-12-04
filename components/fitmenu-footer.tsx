import Link from 'next/link'

export function FitMenuFooter() {
  return (
    <footer className="mt-16 border-t border-white/[0.08] pt-8 pb-10 text-xs text-[#8e9f89]">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-heading font-bold text-white text-sm">
            Fit<span className="text-[#b7ff2a]">Menu</span>
          </p>
          <p className="text-[11px] text-[#788874]">
            15 yaşındaki genç girişimci <strong className="text-white font-semibold">Enes Çınar Ulus</strong> tarafından geliştirilmiştir.
          </p>
        </div>
        <nav aria-label="Sayfa bağlantıları" className="flex flex-wrap gap-x-6 gap-y-2 font-medium">
          <Link href="/about" className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">
            Hakkında & Kurucu
          </Link>
          <Link href="/privacy" className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">
            Gizlilik Politikası
          </Link>
          <Link href="/terms" className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">
            Kullanım Şartları
          </Link>
        </nav>
      </div>
    </footer>
  )
}
