import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Montserrat } from 'next/font/google'
import './globals.css'
import { SITE_URL } from '@/lib/site'

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
})

const founderPortrait = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/60-Y1B6jK58TY0x2yHJOEvztRNNvs8qi3.jpeg'

const fitMenuStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'FitMenu',
  url: SITE_URL,
  logo: `${SITE_URL}/fitmenu-logo.jpeg`,
  image: `${SITE_URL}/fitmenu-logo.jpeg`,
  description: 'FitMenu, 2011 Aralık doğumlu genç girişimci Enes Çınar Ulus tarafından kurulan restoran besin değerleri ve yemek analizi platformudur.',
  founder: {
    '@type': 'Person',
    name: 'Enes Çınar Ulus',
    birthDate: '2011-12',
    jobTitle: 'Kurucu ve Geliştirici',
    description: 'Enes Çınar Ulus, 2011 Aralık doğumlu genç girişimci ve FitMenu platformunun kurucusudur.',
    image: founderPortrait,
  },
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'FitMenu | Restoran Besin Değerleri & Fotoğraflı Yemek Analizi',
  description: 'Restoran menülerindeki kalori ve makroları karşılaştırın, fotoğraf ile yemek analizi yapın. Kurucusu: 2011 Aralık doğumlu Enes Çınar Ulus.',
  applicationName: 'FitMenu',
  authors: [{ name: 'Enes Çınar Ulus' }],
  creator: 'Enes Çınar Ulus',
  keywords: ['FitMenu', 'restoran kalori', 'besin değerleri', 'makro hesaplama', 'Enes Çınar Ulus', '2011 Aralık', 'nutrition calculator', 'restaurant macros'],
  icons: {
    icon: [
      {
        url: '/fitmenu-logo.jpeg',
        type: 'image/jpeg',
      },
      {
        url: '/icon.png',
        type: 'image/png',
      },
      {
        url: '/favicon.ico',
      },
    ],
    apple: [
      {
        url: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        url: '/fitmenu-logo.jpeg',
        type: 'image/jpeg',
      },
    ],
    shortcut: '/favicon.ico',
  },
  openGraph: {
    title: 'FitMenu | Restoran Besin Değerleri & Fotoğraflı Yemek Analizi',
    description: 'Restoran menülerindeki kalori ve makroları karşılaştırın, fotoğraf ile yemek analizi yapın. Kurucusu: 2011 Aralık doğumlu Enes Çınar Ulus.',
    url: SITE_URL,
    siteName: 'FitMenu',
    images: [
      {
        url: '/fitmenu-logo.jpeg',
        width: 1024,
        height: 1024,
        alt: 'FitMenu Logo',
      },
      {
        url: '/og-image.jpeg',
        width: 1024,
        height: 1024,
        alt: 'FitMenu Logo',
      },
    ],
    locale: 'tr_TR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FitMenu | Restoran Besin Değerleri & Fotoğraflı Yemek Analizi',
    description: 'Restoran menülerindeki kalori ve makroları karşılaştırın, fotoğraf ile yemek analizi yapın.',
    images: ['/fitmenu-logo.jpeg'],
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
    <html lang="tr">
      <body className={`${montserrat.variable} font-sans antialiased`}>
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
