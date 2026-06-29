'use client'

import { useAppStore } from '@/store'

export function ProgressBar() {
  const { activePdfId, pdfs, currentLineIndex, allLines } = useAppStore()

  const pdf = pdfs.find((p) => p.id === activePdfId)
  const lines = activePdfId ? allLines[activePdfId] ?? [] : []
  const total = lines.length
  const progress = total > 0 ? Math.round((currentLineIndex / total) * 100) : 0

  if (!pdf) return null

  return (
    <div
      className="h-0.5 w-full bg-border/40 relative"
      role="progressbar"
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Reading progress: ${progress}%`}
    >
      <div
        className="h-full bg-gradient-to-r from-accent to-accent-light transition-all duration-500 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
