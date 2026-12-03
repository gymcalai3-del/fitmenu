import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'

export const metadata: Metadata = {
  title: 'Sign In - FitMenu',
  description: 'Sign in to your FitMenu account to access Pro features and meal tracking.',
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
