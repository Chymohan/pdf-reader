'use client'

import { type InputHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  displayValue?: string
}

export function Slider({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
  displayValue,
  className,
  ...props
}: SliderProps) {
  const percentage = ((value - (min ?? 0)) / ((max ?? 1) - (min ?? 0))) * 100

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-center justify-between">
        <label className="text-xs text-text-muted font-medium">{label}</label>
        <span className="text-xs text-accent font-mono tabular-nums">
          {displayValue ?? value.toFixed(2)}
        </span>
      </div>
      <div className="relative h-1.5 group">
        <div className="absolute inset-0 rounded-full bg-border overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent to-accent-light rounded-full transition-all duration-75"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <input
          type="range"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
          aria-label={label}
          {...props}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg border-2 border-accent pointer-events-none transition-all duration-75"
          style={{ left: `calc(${percentage}% - 6px)` }}
        />
      </div>
    </div>
  )
}
