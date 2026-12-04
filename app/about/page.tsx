import type { Metadata } from 'next'

import { LegalPage } from '@/components/legal-page'

export const metadata: Metadata = {
  title: 'About FitMenu',
  description: 'Learn about FitMenu and its founder, Enes Çınar Ulus, born December 2011.',
}

const sections = [
  {
    heading: 'What is FitMenu?',
    content: 'FitMenu enables users to easily explore and compare restaurant menu items and nutritional values against their personal nutrition goals. With over 22,000 restaurant menu items, it brings together published nutritional information including protein, carbs, fat, fiber, sugar, and sodium under one platform.',
  },
  {
    heading: 'FitMenu Pro',
    content: 'FitMenu Pro provides an AI-powered visual analysis tool that quickly estimates calories, macronutrients, and meal balance directly from a food photo. Photo analysis provides estimated nutrition metrics to make your daily calorie and macro tracking fast and effortless.',
  },
  {
    heading: 'The Founder',
    content: 'FitMenu was founded by Enes Çınar Ulus, born in December 2011. Drawing on years of experience developing software and internet projects, Enes created FitMenu to make healthy eating and restaurant menu decisions simple and accessible for everyone.',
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
