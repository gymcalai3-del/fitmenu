import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'
import { SITE_URL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Create Account - FitMenu',
  description: 'Create a FitMenu account to unlock personalized nutrition and photo analysis.',
  alternates: { canonical: `${SITE_URL}/auth/sign-up` },
  openGraph: {
    title: 'Create Account - FitMenu',
    description: 'Create a FitMenu account to unlock personalized nutrition and photo analysis.',
    url: `${SITE_URL}/auth/sign-up`,
    siteName: 'FitMenu',
    images: [
      {
        url: `${SITE_URL}/fitmenu-logo.jpeg`,
        width: 1024,
        height: 1024,
        alt: 'FitMenu Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Create Account - FitMenu',
    description: 'Create a FitMenu account to unlock personalized nutrition and photo analysis.',
    images: [`${SITE_URL}/fitmenu-logo.jpeg`],
  },
}

type SignUpPageProps = {
  searchParams: Promise<{ next?: string }>
}

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const resolved = await searchParams
  const nextPath = resolved.next?.startsWith('/') && !resolved.next.startsWith('//')
    ? resolved.next
    : '/'

  return <AuthForm mode="sign-up" nextPath={nextPath} />
}
