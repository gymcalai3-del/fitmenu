import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#090b0a] px-5 text-[#f4f7f2]">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <Link href="/" className="flex items-center gap-2.5 text-2xl font-black tracking-[-0.04em]" aria-label="FitMenu home">
          <img src="/fitmenu-logo.jpeg" alt="FitMenu Logo" className="size-12 rounded-xl object-cover ring-1 ring-[#b7ff2a]/40" />
          <span>Fit<span className="text-[#b7ff2a]">Menu</span></span>
        </Link>
        <p className="mt-2 text-sm font-bold uppercase tracking-widest text-[#b7ff2a]">404</p>
        <h1 className="text-balance text-3xl font-black">Page not found</h1>
        <p className="text-sm leading-6 text-[#aeb7aa]">The page you are looking for is not available.</p>
        <Link href="/" className="mt-2 rounded-xl bg-[#b7ff2a] px-5 py-3 text-sm font-bold text-[#111312] transition hover:bg-[#d1ff78]">Back to FitMenu</Link>
      </div>
    </main>
  )
}
