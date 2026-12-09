import type { Metadata } from 'next'

import { LegalPage } from '@/components/legal-page'

export const metadata: Metadata = {
  title: 'About FitMenu',
  description: 'Learn about FitMenu and its founder, Enes Çınar Ulus, born December 2011.',
}

const LINKEDIN_PROFILE_URL = 'https://www.linkedin.com/in/enes-%C3%A7%C4%B1nar-ulus-397091455?utm_source=share_via&utm_content=profile&utm_medium=member_android'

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
      <div className="space-y-4">
        <p>
          FitMenu was founded by <strong>Enes Çınar Ulus</strong>, born in December 2011. Drawing on years of experience developing software and internet projects, Enes created FitMenu to make healthy eating and restaurant menu decisions simple and accessible for everyone.
        </p>
        <div className="pt-2">
          <a
            href={LINKEDIN_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2.5 rounded-xl border border-[#303a2c] bg-[#111412] px-4 py-2.5 text-xs font-bold text-[#f4f7f2] transition hover:border-[#b7ff2a] hover:bg-[#151a16] hover:text-[#b7ff2a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b7ff2a]"
          >
            <svg
              className="size-4 shrink-0 fill-[#0a66c2] transition group-hover:fill-[#b7ff2a]"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
            <span>Connect with Enes Çınar Ulus on LinkedIn</span>
            <svg
              className="size-3.5 opacity-70 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
    ),
  },
]

export default function AboutPage() {
  return (
    <LegalPage
      title="About FitMenu"
      eyebrow="FitMenu Story & Vision"
      description="Practical nutrition information should simplify daily choices, not complicate them. FitMenu makes thousands of restaurant menus, calories, and macro breakdowns easy and accessible for everyone."
      sections={sections}
    />
  )
}
