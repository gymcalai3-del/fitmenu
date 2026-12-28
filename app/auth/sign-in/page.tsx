import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'
import { SITE_URL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Sign In - FitMenu',
  description: 'Sign in to your FitMenu account to access Pro features and meal tracking.',
  alternates: { canonical: `${SITE_URL}/auth/sign-in` },
  openGraph: {
    title: 'Sign In - FitMenu',
    description: 'Sign in to your FitMenu account to access Pro features and meal tracking.',
    url: `${SITE_URL}/auth/sign-in`,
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
    title: 'Sign In - FitMenu',
    description: 'Sign in to your FitMenu account to access Pro features and meal tracking.',
    images: [`${SITE_URL}/fitmenu-logo.jpeg`],
  },
}

type SignInPageProps = {
  searchParams: Promise<{ next?: string }>
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const resolved = await searchParams
  const nextPath = resolved.next?.startsWith('/') && !resolved.next.startsWith('//')
    ? resolved.next
    : '/'

  return <AuthForm mode="sign-in" nextPath={nextPath} />
}
