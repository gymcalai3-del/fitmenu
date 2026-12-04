import Link from 'next/link'

export function FitMenuFooter() {
  return (
    <footer className="mt-14 border-t border-[#293029] pt-6 text-xs text-[#879188]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <span className="font-medium tracking-tight">FitMenu · Kurucusu: 2011 Aralık doğumlu Enes Çınar Ulus</span>
        <nav aria-label="Yasal ve kurumsal bilgiler" className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/about" className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">Hakkında</Link>
          <Link href="/privacy" className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">Gizlilik Politikası</Link>
          <Link href="/terms" className="transition hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]">Kullanım Şartları</Link>
        </nav>
      </div>
    </footer>
  )
}
