'use client'

import { memo, useCallback } from 'react'
import { cn } from '@/utils/cn'
import type { TextLine, ReadingMode } from '@/types'

interface SearchMatchRange {
  matchStart: number
  matchEnd: number
  isActive: boolean
}

interface LineItemProps {
  line: TextLine
  isActive: boolean
  isPlaying: boolean
  showLineNumber: boolean
  searchMatches?: SearchMatchRange[]
  onClick: () => void
  readingMode: ReadingMode
}

function highlightText(
  text: string,
  matches?: SearchMatchRange[]
): React.ReactNode {
  if (!matches || matches.length === 0) return text

  const sorted = [...matches].sort((a, b) => a.matchStart - b.matchStart)
  const parts: React.ReactNode[] = []
  let cursor = 0

  for (const match of sorted) {
    if (match.matchStart > cursor) {
      parts.push(text.slice(cursor, match.matchStart))
    }
    parts.push(
      <mark
        key={`${match.matchStart}-${match.matchEnd}`}
        className={cn(
          'search-match',
          match.isActive && 'search-match-active'
        )}
      >
        {text.slice(match.matchStart, match.matchEnd)}
      </mark>
    )
    cursor = match.matchEnd
  }

  if (cursor < text.length) parts.push(text.slice(cursor))
  return parts
}

export const LineItem = memo(function LineItem({
  line,
  isActive,
  isPlaying,
  showLineNumber,
  searchMatches,
  onClick,
  readingMode,
}: LineItemProps) {
  const handleClick = useCallback(() => onClick(), [onClick])

  const isSepia = readingMode === 'sepia'
  const isKindle = readingMode === 'kindle'
  const isLight = isSepia || isKindle

  return (
    <div
      data-line-index={line.lineIndex}
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
      aria-label={`Line ${line.lineIndex + 1}: ${line.text}`}
      aria-current={isActive ? 'true' : undefined}
      className={cn(
        'line-item group flex items-start gap-3 px-3 py-1.5 rounded-lg transition-all duration-150',
        'cursor-pointer select-none',
        isActive
          ? cn(
              'line-current',
              isPlaying && 'line-highlight-playing',
              isLight ? 'bg-amber-500/10 border-l-amber-600' : ''
            )
          : cn(
              isLight
                ? 'hover:bg-black/5'
                : 'hover:bg-white/[0.03]'
            ),
        line.paragraphIndex % 2 === 0 && !isActive ? '' : '',
        line.isHeading && 'mt-5 mb-1'
      )}
    >
      {/* Line number */}
      {showLineNumber && (
        <span
          className={cn(
            'text-[11px] font-mono tabular-nums pt-0.5 w-8 shrink-0 text-right select-none transition-colors',
            isActive
              ? 'text-accent'
              : isLight
              ? 'text-stone-400'
              : 'text-text-muted/40 group-hover:text-text-muted/70'
          )}
          aria-hidden="true"
        >
          {line.lineIndex + 1}
        </span>
      )}

      {/* Text */}
      <span
        className={cn(
          'flex-1 transition-all duration-200',
          line.isHeading && 'font-semibold',
          isActive
            ? isLight
              ? 'text-amber-900'
              : 'text-text-primary'
            : isLight
            ? 'text-stone-700'
            : 'text-text-secondary group-hover:text-text-primary'
        )}
      >
        {highlightText(line.text, searchMatches)}
      </span>

      {/* Playing indicator dot */}
      {isActive && isPlaying && (
        <span className="shrink-0 mt-2" aria-hidden="true">
          <span className="block w-1.5 h-1.5 rounded-full bg-accent animate-pulse-glow" />
        </span>
      )}
    </div>
  )
})
