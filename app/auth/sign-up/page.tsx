import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth-form'

export const metadata: Metadata = {
  title: 'Create Account - FitMenu',
  description: 'Create a FitMenu account to unlock personalized nutrition and photo analysis.',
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
