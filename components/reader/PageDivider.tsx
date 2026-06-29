'use client'

import { FileText } from 'lucide-react'

interface PageDividerProps {
  pageNumber: number
}

export function PageDivider({ pageNumber }: PageDividerProps) {
  return (
    <div
      className="flex items-center gap-3 my-8"
      role="separator"
      aria-label={`Page ${pageNumber}`}
    >
      <div className="flex-1 h-px bg-border/60" />
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-elevated border border-border text-xs text-text-muted select-none">
        <FileText className="w-3 h-3" aria-hidden="true" />
        <span>Page {pageNumber}</span>
      </div>
      <div className="flex-1 h-px bg-border/60" />
    </div>
  )
}
