'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/store'

interface KeyboardHandlers {
  onTogglePlay: () => void
  onNext: () => void
  onPrev: () => void
  onStop: () => void
  onSkipForward: () => void
  onSkipBackward: () => void
  onRepeat: () => void
  onToggleSearch: () => void
  onBookmark: () => void
  onToggleFullscreen: () => void
  onToggleSidebar: () => void
}

export function useKeyboard(handlers: KeyboardHandlers) {
  const { searchOpen } = useAppStore()

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Don't intercept when typing in inputs
      const target = e.target as HTMLElement
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable

      if (isInput && e.key !== 'Escape') return

      switch (true) {
        // Space → Play/Pause
        case e.key === ' ' && !isInput:
          e.preventDefault()
          handlers.onTogglePlay()
          break

        // Arrow Down → Next line
        case e.key === 'ArrowDown' && !e.ctrlKey && !e.metaKey:
          e.preventDefault()
          handlers.onNext()
          break

        // Arrow Up → Prev line
        case e.key === 'ArrowUp' && !e.ctrlKey && !e.metaKey:
          e.preventDefault()
          handlers.onPrev()
          break

        // Arrow Right → Skip forward
        case e.key === 'ArrowRight' && !e.ctrlKey && !e.metaKey:
          e.preventDefault()
          handlers.onSkipForward()
          break

        // Arrow Left → Skip backward
        case e.key === 'ArrowLeft' && !e.ctrlKey && !e.metaKey:
          e.preventDefault()
          handlers.onSkipBackward()
          break

        // Escape → Stop
        case e.key === 'Escape':
          handlers.onStop()
          break

        // Ctrl/Cmd + F → Search
        case e.key === 'f' && (e.ctrlKey || e.metaKey):
          e.preventDefault()
          handlers.onToggleSearch()
          break

        // B → Bookmark
        case e.key === 'b' && !isInput && !e.ctrlKey && !e.metaKey:
          handlers.onBookmark()
          break

        // F → Fullscreen
        case e.key === 'f' && !isInput && !e.ctrlKey && !e.metaKey:
          handlers.onToggleFullscreen()
          break

        // R → Repeat current line
        case e.key === 'r' && !isInput && !e.ctrlKey && !e.metaKey:
          handlers.onRepeat()
          break

        // [ → Toggle sidebar
        case e.key === '[' && !isInput:
          handlers.onToggleSidebar()
          break

        default:
          break
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handlers, searchOpen])
}
