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

const founderPortrait = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/my-zm3qOvtqye7CC4pBc74MK9pTeDLcbs.jpeg'
const founderLinkedIn = 'https://www.linkedin.com/in/enes-%C3%A7%C4%B1nar-ulus-397091455?utm_source=share_via&utm_content=profile&utm_medium=member_android'
const founderTikTok = 'https://www.tiktok.com/@ciko.build?_r=1&_t=ZS-9CAFUV1piuf'
const founderInstagram = 'https://www.instagram.com/ciko.build?fqnt=MTh1anp3ZzhraW43dw=='
const founderYouTube = 'https://www.youtube.com/@ciko.build01?si=LEWrJhULauyWZE6v'

const fitMenuStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'FitMenu',
  url: SITE_URL,
  logo: `${SITE_URL}/fitmenu-logo.jpeg`,
  image: `${SITE_URL}/fitmenu-logo.jpeg`,
  description: 'FitMenu is a restaurant nutrition and meal analysis platform founded by young entrepreneur Enes Çınar Ulus, born December 2011.',
  founder: {
    '@type': 'Person',
    name: 'Enes Çınar Ulus',
    birthDate: '2011-12',
    jobTitle: 'Founder and Developer',
    description: 'Enes Çınar Ulus is a young entrepreneur born in December 2011 and the founder of the FitMenu platform.',
    image: [
      founderPortrait,
      `${SITE_URL}/images/enes-cinar-ulus.jpeg`,
      `${SITE_URL}/images/founder.jpeg`,
    ],
    sameAs: [
      founderTikTok,
      founderInstagram,
      founderYouTube,
      founderLinkedIn,
    ],
  },
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'FitMenu | Restaurant Nutrition Facts & AI Meal Photo Analysis',
  description: 'Compare calories and macros across restaurant menus, and analyze meal photos with AI. Founder: Enes Çınar Ulus, born December 2011.',
  applicationName: 'FitMenu',
  authors: [{ name: 'Enes Çınar Ulus' }],
  creator: 'Enes Çınar Ulus',
  keywords: ['FitMenu', 'restaurant calories', 'nutrition facts', 'macro calculator', 'Enes Çınar Ulus', 'December 2011', 'nutrition calculator', 'restaurant macros'],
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
    title: 'FitMenu | Restaurant Nutrition Facts & AI Meal Photo Analysis',
    description: 'Compare calories and macros across restaurant menus, and analyze meal photos with AI. Founder: Enes Çınar Ulus, born December 2011.',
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
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FitMenu | Restaurant Nutrition Facts & AI Meal Photo Analysis',
    description: 'Compare calories and macros across restaurant menus, and analyze meal photos with AI.',
    images: ['/fitmenu-logo.jpeg'],
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f7f8f4',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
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
