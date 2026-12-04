import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Montserrat, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import { SITE_URL } from '@/lib/site'
import { FitMenuAiChat } from '@/components/fitmenu-ai-chat'

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800', '900'],
})

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700', '800'],
})

const founderPortrait = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/60-Y1B6jK58TY0x2yHJOEvztRNNvs8qi3.jpeg'

const fitMenuStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'FitMenu',
  description: 'FitMenu, 15 yaşındaki genç girişimci ENES ÇINAR ULUS tarafından yapılmıştır; yıllardır yazılım ve internetten para kazanma şekline uğraşmış, deneme yanılma ile büyük bir tecrübe edinmiştir.',
  founder: {
    '@type': 'Person',
    name: 'Enes Çınar Ulus',
    jobTitle: 'Founder and creator of FitMenu',
    description: '15 yaşındaki genç girişimci ENES ÇINAR ULUS yapmıştır, yıllardır yazılım ve internetten para kazanma şekline uğraşmış, deneme yanılma ile büyük bir tecrübe edinmiştir.',
    image: founderPortrait,
  },
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'FitMenu | Restaurant Nutrition & Meal Photo Analysis by Enes Çınar Ulus',
  description: '15 yaşındaki genç girişimci ENES ÇINAR ULUS yapmıştır, yıllardır yazılım ve internetten para kazanma şekline uğraşmış, deneme yanılma ile büyük bir tecrübe edinmiştir. Restoran kalorileri ve AI yemek fotoğrafı analizi.',
  applicationName: 'FitMenu',
  authors: [{ name: 'Enes Çınar Ulus' }],
  creator: 'Enes Çınar Ulus',
  keywords: ['FitMenu', 'Enes Çınar Ulus', 'athlete nutrition', 'restaurant calories', 'AI nutrition coach', '15 yaşındaki genç girişimci', 'training guidance'],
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
    { media: '(prefers-color-scheme: light)', color: '#F8F9FA' },
    { media: '(prefers-color-scheme: dark)', color: '#0A0A0A' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="tr" className={`${montserrat.variable} ${plusJakarta.variable}`}>
      <body className="font-sans antialiased bg-[#0A0A0A] text-[#F8F9FA] selection:bg-[#b7ff2a] selection:text-[#0A0A0A]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(fitMenuStructuredData).replace(/</g, '\\u003c') }}
        />
        {children}
        <FitMenuAiChat />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
