'use client'

import { cn } from '@/utils/cn'

interface WaveAnimationProps {
  active: boolean
  bars?: number
  className?: string
  color?: string
}

export function WaveAnimation({ active, bars = 5, className, color }: WaveAnimationProps) {
  return (
    <div
      className={cn('flex items-center gap-[3px]', className)}
      aria-hidden="true"
      style={{ height: 20 }}
    >
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className={cn('wave-bar rounded-sm', !active && 'opacity-30')}
          style={{
            animationPlayState: active ? 'running' : 'paused',
            animationDelay: `${i * 0.15}s`,
            height: '100%',
            background: color ?? 'var(--accent, #6366F1)',
          }}
        />
      ))}
    </div>
  )
}
