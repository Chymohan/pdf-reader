'use client'

import { useRef, useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store'
import { useAutoScroll } from '@/hooks/useAutoScroll'
import { LineItem } from './LineItem'
import { PageDivider } from './PageDivider'
import { cn } from '@/utils/cn'
import type { TextLine } from '@/types'
import type { useTTS } from '@/hooks/useTTS'

interface ReaderAreaProps {
  lines: TextLine[]
  tts: ReturnType<typeof useTTS>
}

export function ReaderArea({ lines, tts }: ReaderAreaProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { currentLineIndex, settings, query, matches, activeMatchIndex } = useAppStore()

  useAutoScroll(containerRef)

  // Group lines by page for dividers
  const groupedByPage = useMemo(() => {
    const groups: { page: number; lines: TextLine[] }[] = []
    let currentPage = -1
    let currentGroup: TextLine[] = []

    for (const line of lines) {
      if (line.pageNumber !== currentPage) {
        if (currentGroup.length > 0) groups.push({ page: currentPage, lines: currentGroup })
        currentPage = line.pageNumber
        currentGroup = [line]
      } else {
        currentGroup.push(line)
      }
    }
    if (currentGroup.length > 0) groups.push({ page: currentPage, lines: currentGroup })
    return groups
  }, [lines])

  // Build search match lookup for fast access
  const matchMap = useMemo(() => {
    const map = new Map<number, { matchStart: number; matchEnd: number; isActive: boolean }[]>()
    matches.forEach((m, i) => {
      const arr = map.get(m.lineIndex) ?? []
      arr.push({ matchStart: m.matchStart, matchEnd: m.matchEnd, isActive: i === activeMatchIndex })
      map.set(m.lineIndex, arr)
    })
    return map
  }, [matches, activeMatchIndex])

  const fontClass = settings.fontFamily === 'serif' ? 'font-serif' : 'font-sans'
  const fontSizeStyle = { fontSize: `${settings.fontSize}px`, lineHeight: settings.lineHeight }

  const modeClass = {
    sepia: 'bg-sepia text-sepia-text',
    kindle: 'bg-kindle text-kindle-text',
    normal: 'bg-void text-text-primary',
    dark: 'bg-void text-text-primary',
    focus: 'bg-void text-text-primary',
    large: 'bg-void text-text-primary',
    fullscreen: 'bg-void text-text-primary',
  }[settings.readingMode] ?? 'bg-void text-text-primary'

  return (
    <div
      ref={containerRef}
      className={cn('reader-area h-full px-3 py-4 sm:px-4 sm:py-6 lg:px-6 lg:py-8', modeClass)}
      role="main"
      aria-label="Reading area"
    >
      <div
        className={cn('mx-auto w-full max-w-2xl lg:max-w-3xl', fontClass)}
        style={fontSizeStyle}
      >
        {groupedByPage.map(({ page, lines: pageLines }, groupIndex) => (
          <div key={page}>
            {groupIndex > 0 && <PageDivider pageNumber={page} />}
            <div className="flex flex-col">
              {pageLines.map((line) => (
                <LineItem
                  key={line.id}
                  line={line}
                  isActive={line.lineIndex === currentLineIndex}
                  isPlaying={line.lineIndex === currentLineIndex && tts.isPlaying}
                  showLineNumber={settings.showLineNumbers}
                  searchMatches={matchMap.get(line.lineIndex)}
                  onClick={() => tts.jumpTo(line.lineIndex)}
                  readingMode={settings.readingMode}
                />
              ))}
            </div>
          </div>
        ))}

        {/* Bottom padding so last line isn't under audio controls */}
        <div className="h-36" aria-hidden="true" />
      </div>
    </div>
  )
}
