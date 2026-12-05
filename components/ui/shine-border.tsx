import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ShineBorderProps = {
  children: ReactNode
  className?: string
  borderWidth?: number
  duration?: number
  gradient?: string
}

export const ShineBorder = ({ children, className, borderWidth = 1.75, duration = 4 }: ShineBorderProps) => (
  <div className={cn('relative h-full rounded-2xl transition-all', className)} style={{ padding: borderWidth }}>
    <div className="pointer-events-none absolute -inset-px overflow-hidden rounded-2xl opacity-60 blur-[6px]" aria-hidden="true">
      <div
        className="pointer-events-none absolute -inset-[250%] animate-spin motion-reduce:animate-none"
        style={{
          background: 'conic-gradient(from 0deg, #ff0055, #ff5500, #ffcc00, #33ff33, #00ffff, #0077ff, #aa00ff, #ff00aa, #ff0055)',
          animationDuration: `${duration}s`,
          animationTimingFunction: 'linear',
        }}
      />
    </div>
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl" aria-hidden="true">
      <div
        className="pointer-events-none absolute -inset-[250%] animate-spin motion-reduce:animate-none"
        style={{
          background: 'conic-gradient(from 0deg, #ff0055, #ff5500, #ffcc00, #33ff33, #00ffff, #0077ff, #aa00ff, #ff00aa, #ff0055)',
          animationDuration: `${duration}s`,
          animationTimingFunction: 'linear',
        }}
      />
    </div>
    <div className="relative z-10 h-full overflow-hidden rounded-[14px] bg-card text-card-foreground">
      {children}
    </div>
  </div>
)

export default ShineBorder
