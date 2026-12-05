import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">404</p>
        <h1 className="text-balance text-3xl font-black">Page not found</h1>
        <p className="text-sm leading-6 text-muted-foreground">The page you are looking for is not available.</p>
        <Link href="/" className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">Back to FitMenu</Link>
      </div>
    </main>
  )
}
