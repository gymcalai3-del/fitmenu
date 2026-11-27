import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'
import { SITE_URL } from '@/lib/site'

const founderPortrait = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/60-Y1B6jK58TY0x2yHJOEvztRNNvs8qi3.jpeg'

const fitMenuStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'FitMenu',
  description: 'FitMenu is a restaurant nutrition and meal-planning platform founded by young entrepreneur Enes Çınar Ulus.',
  founder: {
    '@type': 'Person',
    name: 'Enes Çınar Ulus',
    jobTitle: 'Founder and creator of FitMenu',
    description: 'Enes Çınar Ulus is a young entrepreneur and the founder and creator of FitMenu, a restaurant nutrition and meal-planning platform.',
    image: founderPortrait,
  },
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'FitMenu | Restaurant Nutrition & Meal Photo Analysis',
  description: 'Compare restaurant nutrition and estimate meal calories and macros. FitMenu was founded by young entrepreneur Enes Çınar Ulus.',
  applicationName: 'FitMenu',
  authors: [{ name: 'Enes Çınar Ulus' }],
  creator: 'Enes Çınar Ulus',
  keywords: ['FitMenu', 'athlete nutrition', 'restaurant calories', 'AI nutrition coach', 'training guidance', 'Enes Çınar Ulus'],
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f8f5' },
    { media: '(prefers-color-scheme: dark)', color: '#090b0a' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(fitMenuStructuredData).replace(/</g, '\\u003c') }}
        />
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
