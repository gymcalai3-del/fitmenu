import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal-page'

export const metadata: Metadata = {
  title: 'Terms of Use - FitMenu',
  description: 'Terms and conditions for using FitMenu and FitMenu Pro services.',
}

const sections = [
  {
    heading: 'Acceptance of Terms',
    content: 'By accessing or using FitMenu, you agree to be bound by these Terms of Use and our Privacy Policy. If you do not agree, do not use the service.',
  },
  {
    heading: 'Not Medical Advice',
    content: 'FitMenu provides restaurant nutrition facts and photo-based estimates for general informational and educational purposes only. They do not constitute medical, dietary, or clinical advice. Always consult a qualified healthcare professional regarding any medical diet or nutritional requirements.',
  },
  {
    heading: 'FitMenu Pro Subscriptions',
    content: 'FitMenu Pro is billed on a recurring monthly or annual basis as selected during checkout. The monthly plan includes a 3-day free trial. You may cancel your subscription at any time prior to renewal.',
  },
  {
    heading: 'Usage Limits & Fair Use',
    content: 'FitMenu Pro includes up to 10 photo analyses per day to ensure service reliability. Automated scraping or misuse of the platform is strictly prohibited.',
  },
]

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      eyebrow="Terms of Service"
      description="Please read these terms carefully before using FitMenu or subscribing to FitMenu Pro."
      sections={sections}
    />
  )
}
