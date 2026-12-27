import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal-page'
import { SITE_URL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Terms of Use | FitMenu',
  description: 'Terms and conditions for using FitMenu and FitMenu Pro services. Support: gymcalai3@gmail.com.',
  alternates: { canonical: `${SITE_URL}/terms` },
  openGraph: {
    title: 'Terms of Use | FitMenu',
    description: 'Terms and conditions for using FitMenu and FitMenu Pro services.',
    url: `${SITE_URL}/terms`,
    siteName: 'FitMenu',
    images: [
      {
        url: `${SITE_URL}/fitmenu-logo.jpeg`,
        width: 1024,
        height: 1024,
        alt: 'FitMenu Terms of Use',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terms of Use | FitMenu',
    description: 'Terms and conditions for using FitMenu and FitMenu Pro services.',
    images: [`${SITE_URL}/fitmenu-logo.jpeg`],
  },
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
  {
    heading: 'Support & Inquiries',
    content: (
      <p>
        If you have questions, feedback, or need assistance with your subscription or account, please contact us at{' '}
        <a
          href="mailto:gymcalai3@gmail.com"
          className="font-semibold text-[#b7ff2a] underline decoration-[#566d33] underline-offset-4 transition hover:text-[#d1ff78]"
        >
          gymcalai3@gmail.com
        </a>
        .
      </p>
    ),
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
