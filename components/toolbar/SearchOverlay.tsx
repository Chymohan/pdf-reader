'use client'

import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, X, ChevronUp, ChevronDown } from 'lucide-react'
import { useSearch } from '@/hooks/useSearch'
import { IconButton } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

export function SearchOverlay() {
  const {
    query,
    matches,
    activeMatchIndex,
    searchOpen,
    setQuery,
    toggleSearch,
    nextMatch,
    prevMatch,
    clearSearch,
    matchCount,
  } = useSearch()

  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [searchOpen])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      clearSearch()
      toggleSearch()
    } else if (e.key === 'Enter') {
      e.shiftKey ? prevMatch() : nextMatch()
    }
  }

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          key="search"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="shrink-0 border-b border-border/60 bg-surface/80 backdrop-blur-sm px-3 py-2 z-20"
          role="search"
          aria-label="Search document"
        >
          <div className="flex items-center gap-2 max-w-2xl mx-auto">
            {/* Input */}
            <div className="flex-1 flex items-center gap-2 bg-elevated rounded-xl px-3 h-8 border border-border focus-within:border-accent transition-colors">
              <Search className="w-3.5 h-3.5 text-text-muted shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search in document…"
                className="flex-1 bg-transparent text-sm text-text-primary placeholder-text-muted focus:outline-none"
                aria-label="Search query"
                aria-live="polite"
              />
              {query && (
                <button
                  onClick={clearSearch}
                  aria-label="Clear search"
                  className="text-text-muted hover:text-text-primary transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Match count */}
            {query && (
              <span
                className={cn(
                  'text-xs tabular-nums whitespace-nowrap shrink-0',
                  matchCount > 0 ? 'text-text-secondary' : 'text-red-400'
                )}
                aria-live="polite"
                aria-atomic="true"
              >
                {matchCount > 0
                  ? `${activeMatchIndex + 1} / ${matchCount}`
                  : 'No results'}
              </span>
            )}

            {/* Prev / Next */}
            <div className="flex items-center gap-0.5">
              <IconButton
                label="Previous match (Shift+Enter)"
                size="sm"
                onClick={prevMatch}
                disabled={matchCount === 0}
              >
                <ChevronUp className="w-4 h-4" />
              </IconButton>
              <IconButton
                label="Next match (Enter)"
                size="sm"
                onClick={nextMatch}
                disabled={matchCount === 0}
              >
                <ChevronDown className="w-4 h-4" />
              </IconButton>
            </div>

            {/* Close */}
            <IconButton
              label="Close search (Esc)"
              size="sm"
              onClick={() => {
                clearSearch()
                toggleSearch()
              }}
            >
              <X className="w-4 h-4" />
            </IconButton>
          </div>

          {/* Keyboard hint */}
          <p className="text-center text-[10px] text-text-muted/50 mt-1">
            Enter — next · Shift+Enter — previous · Esc — close
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
