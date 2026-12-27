import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal-page'
import { SITE_URL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy Policy | FitMenu',
  description: 'How FitMenu protects and handles your account and photo data. Contact: gymcalai3@gmail.com.',
  alternates: { canonical: `${SITE_URL}/privacy` },
  openGraph: {
    title: 'Privacy Policy | FitMenu',
    description: 'How FitMenu protects and handles your account and photo data.',
    url: `${SITE_URL}/privacy`,
    siteName: 'FitMenu',
    images: [
      {
        url: `${SITE_URL}/fitmenu-logo.jpeg`,
        width: 1024,
        height: 1024,
        alt: 'FitMenu Privacy Policy',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy | FitMenu',
    description: 'How FitMenu protects and handles your account and photo data.',
    images: [`${SITE_URL}/fitmenu-logo.jpeg`],
  },
}

const sections = [
  {
    heading: 'Information We Collect',
    content: 'When you create an account, we store your email address and profile targets. When you upload a photo for meal analysis, the image is compressed in your browser, sent temporarily to our AI analysis endpoint, and is not retained or permanently stored on our servers.',
  },
  {
    heading: 'Photo Analysis Privacy',
    content: 'Photos uploaded for meal analysis are processed exclusively for nutrition estimation. We do not use your meal photos for advertising, facial recognition, or selling to third parties.',
  },
  {
    heading: 'Account and Payment Data',
    content: 'Authentication is securely managed through Supabase. Subscription billing and payment transactions are handled securely by Polar. We do not store full credit card numbers on our servers.',
  },
  {
    heading: 'Your Rights & Contact Support',
    content: (
      <p>
        You may delete your diary entries or account at any time. For questions regarding privacy or support requests, please contact our support team at{' '}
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

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      eyebrow="Trust & Transparency"
      description="We respect your privacy. Here is how your data is handled when using FitMenu and FitMenu Pro."
      sections={sections}
    />
  )
}
