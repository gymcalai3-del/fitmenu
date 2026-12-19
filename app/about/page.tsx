import type { Metadata } from 'next'
import Image from 'next/image'
import { LegalPage } from '@/components/legal-page'
import { SITE_URL } from '@/lib/site'

const FOUNDER_PHOTO_BLOB = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/my-zm3qOvtqye7CC4pBc74MK9pTeDLcbs.jpeg'
const FOUNDER_PHOTO_LOCAL = '/images/enes-cinar-ulus.jpeg'

const TIKTOK_PROFILE_URL = 'https://www.tiktok.com/@ciko.build?_r=1&_t=ZS-9CAFUV1piuf'
const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/ciko.build?fqnt=MTh1anp3ZzhraW43dw=='
const YOUTUBE_PROFILE_URL = 'https://www.youtube.com/@ciko.build01?si=LEWrJhULauyWZE6v'
const LINKEDIN_PROFILE_URL = 'https://www.linkedin.com/in/enes-%C3%A7%C4%B1nar-ulus-7bb036425?utm_source=share_via&utm_content=profile&utm_medium=member_android'

export const metadata: Metadata = {
  title: 'About FitMenu | Founder Enes Çınar Ulus (born December 2011)',
  description: 'Learn about FitMenu and its founder, Enes Çınar Ulus (born December 2011). FitMenu provides restaurant calorie comparisons and AI meal photo analysis.',
  openGraph: {
    title: 'About FitMenu | Founder Enes Çınar Ulus (born December 2011)',
    description: 'Learn about FitMenu and its founder, Enes Çınar Ulus (born December 2011). FitMenu provides restaurant calorie comparisons and AI meal photo analysis.',
    url: `${SITE_URL}/about`,
    siteName: 'FitMenu',
    images: [
      {
        url: FOUNDER_PHOTO_BLOB,
        width: 1200,
        height: 1200,
        alt: 'Enes Çınar Ulus - Founder of FitMenu (Born December 2011)',
      },
      {
        url: `${SITE_URL}/fitmenu-logo.jpeg`,
        width: 1024,
        height: 1024,
        alt: 'FitMenu Logo',
      },
    ],
    type: 'profile',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About FitMenu | Founder Enes Çınar Ulus (born December 2011)',
    description: 'Learn about FitMenu and its founder, Enes Çınar Ulus (born December 2011).',
    images: [FOUNDER_PHOTO_BLOB],
  },
}

const aboutStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: 'About FitMenu',
  url: `${SITE_URL}/about`,
  description: 'FitMenu was founded by Enes Çınar Ulus (born December 2011) to simplify restaurant calories, macros, and healthy dining decisions with AI-powered meal analysis.',
  mainEntity: {
    '@type': 'Person',
    name: 'Enes Çınar Ulus',
    alternateName: ['Enes Cinar Ulus', 'ciko.build', 'cikobuild'],
    birthDate: '2011-12',
    jobTitle: 'Founder and Developer',
    description: 'Enes Çınar Ulus is a young entrepreneur born in December 2011 and the creator and lead developer of FitMenu.',
    image: {
      '@type': 'ImageObject',
      url: FOUNDER_PHOTO_BLOB,
      contentUrl: FOUNDER_PHOTO_BLOB,
      caption: 'Enes Çınar Ulus - Founder and Creator of FitMenu',
      author: 'FitMenu',
    },
    worksFor: {
      '@type': 'Organization',
      name: 'FitMenu',
      url: SITE_URL,
      logo: `${SITE_URL}/fitmenu-logo.jpeg`,
    },
    sameAs: [
      TIKTOK_PROFILE_URL,
      INSTAGRAM_PROFILE_URL,
      YOUTUBE_PROFILE_URL,
      LINKEDIN_PROFILE_URL,
    ],
  },
}

const sections = [
  {
    heading: 'What is FitMenu?',
    content: (
      <p>
        FitMenu enables users to easily explore and compare restaurant menu items and nutritional values against their personal nutrition goals. With over 22,000 restaurant menu items, it brings together published nutritional information including protein, carbs, fat, fiber, sugar, and sodium under one platform.
      </p>
    ),
  },
  {
    heading: 'FitMenu Pro',
    content: (
      <p>
        FitMenu Pro provides an AI-powered visual analysis tool that quickly estimates calories, macronutrients, and meal balance directly from a food photo. Photo analysis provides estimated nutrition metrics to make your daily calorie and macro tracking fast and effortless.
      </p>
    ),
  },
  {
    heading: 'The Founder',
    content: (
      <div className="space-y-6">
        {/* Founder Card with Photo & Social Media Links */}
        <div className="overflow-hidden rounded-2xl border border-[#303a2c] bg-[#111412] p-5 shadow-lg sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative size-28 shrink-0 overflow-hidden rounded-2xl border-2 border-[#b7ff2a]/40 bg-[#1a201a] shadow-md sm:size-32">
              <img
                src={FOUNDER_PHOTO_LOCAL}
                alt="Enes Çınar Ulus - Founder of FitMenu (Born December 2011)"
                title="Enes Çınar Ulus - FitMenu Founder"
                className="size-full object-cover"
                loading="eager"
              />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#35412c] bg-[#171d15] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#b7ff2a]">
                Founder & Developer
              </div>
              <h3 className="text-xl font-black tracking-tight text-[#f4f7f2] sm:text-2xl">
                Enes Çınar Ulus
              </h3>
              <p className="text-xs font-semibold text-[#8ca080]">
                Born December 2011 · Software Developer & Entrepreneur
              </p>
              <p className="text-xs leading-relaxed text-[#b5c0b4]">
                Creator of FitMenu, dedicated to making healthy eating and restaurant nutrition data transparent, instant, and accessible for everyone.
              </p>
            </div>
          </div>

          {/* Social Media Links */}
          <div className="mt-6 border-t border-[#293029] pt-4">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8ca080]">
              Follow & Connect
            </p>
            <div className="flex flex-wrap gap-2.5">
              {/* TikTok */}
              <a
                href={TIKTOK_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-xl border border-[#303a2c] bg-[#151a16] px-3.5 py-2 text-xs font-bold text-[#f4f7f2] transition hover:border-[#b7ff2a] hover:bg-[#1a211b] hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
                aria-label="Enes Çınar Ulus on TikTok (@ciko.build)"
              >
                <svg
                  className="size-4 shrink-0 fill-current text-[#ff0050] transition group-hover:text-[#b7ff2a]"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.81 4.48 6.27 6.27 0 0 0 1.87-4.47V8.6a8.18 8.18 0 0 0 4.91 1.63v-3.54h-1z" />
                </svg>
                <span>TikTok @ciko.build</span>
                <svg
                  className="size-3 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href={INSTAGRAM_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-xl border border-[#303a2c] bg-[#151a16] px-3.5 py-2 text-xs font-bold text-[#f4f7f2] transition hover:border-[#b7ff2a] hover:bg-[#1a211b] hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
                aria-label="Enes Çınar Ulus on Instagram (@ciko.build)"
              >
                <svg
                  className="size-4 shrink-0 fill-current text-[#e1306c] transition group-hover:text-[#b7ff2a]"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
                <span>Instagram @ciko.build</span>
                <svg
                  className="size-3 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href={YOUTUBE_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-xl border border-[#303a2c] bg-[#151a16] px-3.5 py-2 text-xs font-bold text-[#f4f7f2] transition hover:border-[#b7ff2a] hover:bg-[#1a211b] hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
                aria-label="Enes Çınar Ulus on YouTube (@ciko.build01)"
              >
                <svg
                  className="size-4 shrink-0 fill-current text-[#ff0000] transition group-hover:text-[#b7ff2a]"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <span>YouTube @ciko.build01</span>
                <svg
                  className="size-3 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href={LINKEDIN_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 rounded-xl border border-[#303a2c] bg-[#151a16] px-3.5 py-2 text-xs font-bold text-[#f4f7f2] transition hover:border-[#b7ff2a] hover:bg-[#1a211b] hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
                aria-label="Enes Çınar Ulus on LinkedIn"
              >
                <svg
                  className="size-4 shrink-0 fill-[#0a66c2] transition group-hover:fill-[#b7ff2a]"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                <span>LinkedIn Profile</span>
                <svg
                  className="size-3 opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-[#b5c0b4]">
          FitMenu was founded by <strong>Enes Çınar Ulus</strong>, born in December 2011. Drawing on years of passionate self-taught experience developing software, web applications, and artificial intelligence solutions, Enes created FitMenu to eliminate guesswork from restaurant dining and daily nutrition tracking.
        </p>
      </div>
    ),
  },
]

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutStructuredData).replace(/</g, '\\u003c') }}
      />
      <LegalPage
        title="About FitMenu"
        eyebrow="FitMenu Story & Vision"
        description="Practical nutrition information should simplify daily choices, not complicate them. FitMenu makes thousands of restaurant menus, calories, and macro breakdowns easy and accessible for everyone."
        sections={sections}
      />
    </>
  )
}
