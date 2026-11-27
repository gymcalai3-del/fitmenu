import type { Metadata } from 'next'

import { LegalPage } from '@/components/legal-page'

export const metadata: Metadata = {
  title: 'About FitMenu',
  description: 'Learn how FitMenu helps people make informed restaurant and at-home meal choices.',
}

const sections = [
  { heading: 'What FitMenu does', content: 'FitMenu helps people compare restaurant meals with their nutrition goals. The Free plan includes restaurant menus and all published nutrition values available in our menu source, including protein, carbohydrates, fat, fiber, sugar, saturated fat, and sodium when reported. Nutrition data can vary by portion and may not include every nutrient.' },
  { heading: 'FitMenu Pro', content: 'FitMenu Pro is focused on one feature: estimating calories, macros, selected vitamins, and general meal balance from a photo. Images are resized to a maximum 1600 px edge and compressed as JPEG before analysis. Photo-based nutrition values are approximate, not laboratory measurements or medical advice. The monthly plan is $5.99 per month after a 3-day free trial; the annual plan is $34.99 per year with no free trial.' },
  { heading: 'Founder', content: 'FitMenu was founded and created by young entrepreneur Enes Çınar Ulus. He built FitMenu to make restaurant nutrition information easier to use when choosing meals.' },
]

export default function AboutPage() {
  return <LegalPage title="About FitMenu" eyebrow="Our purpose" description="Practical nutrition information should make everyday choices clearer—not harder. FitMenu brings restaurant menus, meal planning, and straightforward guidance together in one place." sections={sections} />
}
