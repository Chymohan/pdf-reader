'use client'

import { useEffect, useRef } from 'react'
import { useAppStore } from '@/store'

export function useAutoScroll(containerRef: React.RefObject<HTMLElement | null>) {
  const { currentLineIndex, settings, playbackState } = useAppStore()
  const lastScrolledIndex = useRef(-1)

  useEffect(() => {
    if (!settings.autoScroll) return
    if (playbackState !== 'playing') return
    if (currentLineIndex === lastScrolledIndex.current) return

    const container = containerRef.current
    if (!container) return

    const lineEl = container.querySelector(`[data-line-index="${currentLineIndex}"]`)
    if (!lineEl) return

    lastScrolledIndex.current = currentLineIndex

    lineEl.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }, [currentLineIndex, settings.autoScroll, playbackState, containerRef])
}

// Scroll to a specific line index imperatively
export function scrollToLine(containerEl: HTMLElement | null, lineIndex: number, behavior: ScrollBehavior = 'smooth') {
  if (!containerEl) return
  const lineEl = containerEl.querySelector(`[data-line-index="${lineIndex}"]`)
  if (!lineEl) return
  lineEl.scrollIntoView({ behavior, block: 'center' })
}
