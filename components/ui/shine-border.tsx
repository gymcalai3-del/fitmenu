import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ShineBorderProps = {
  children: ReactNode
  className?: string
  borderWidth?: number
  duration?: number
  gradient?: string
}

export const ShineBorder = ({ children, className }: ShineBorderProps) => (
  <div className={cn('h-full rounded-2xl border border-primary', className)}>
    {children}
  </div>
)

export default ShineBorder
