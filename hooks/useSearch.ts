'use client'

import { useEffect, useCallback, useRef } from 'react'
import { useAppStore } from '@/store'
import { searchLines } from '@/lib/pdf-extractor'

export function useSearch() {
  const query = useAppStore((s) => s.query)
  const matches = useAppStore((s) => s.matches)
  const activeMatchIndex = useAppStore((s) => s.activeMatchIndex)
  const searchOpen = useAppStore((s) => s.searchOpen)

  const setQuery = useAppStore((s) => s.setQuery)
  const setMatches = useAppStore((s) => s.setMatches)
  const setActiveMatchIndex = useAppStore((s) => s.setActiveMatchIndex)
  const toggleSearch = useAppStore((s) => s.toggleSearch)

  const activePdfId = useAppStore((s) => s.activePdfId)
  const allLines = useAppStore((s) => s.allLines)

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const lines = activePdfId ? allLines[activePdfId] ?? [] : []

  // Search when query changes
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    if (!query.trim()) {
      if (matches.length > 0) setMatches([])
      return
    }

    debounceRef.current = setTimeout(() => {
      const results = searchLines(lines, query)
      const same =
        results.length === matches.length &&
        results.every((r, i) => r.lineIndex === matches[i]?.lineIndex && r.matchStart === matches[i]?.matchStart && r.matchEnd === matches[i]?.matchEnd)
      if (!same) setMatches(results)
    }, 200)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query, lines, setMatches])

  const goToMatch = useCallback(
    (index: number) => {
      const match = matches[index]
      if (!match) return
      setActiveMatchIndex(index)
      // Jump reader to that line
      useAppStore.getState().setCurrentLine(match.lineIndex)
      useAppStore.getState().setCurrentPage(match.pageNumber)
    },
    [matches, setActiveMatchIndex]
  )

  const nextMatch = useCallback(() => {
    if (matches.length === 0) return
    const next = (activeMatchIndex + 1) % matches.length
    goToMatch(next)
  }, [matches, activeMatchIndex, goToMatch])

  const prevMatch = useCallback(() => {
    if (matches.length === 0) return
    const prev = (activeMatchIndex - 1 + matches.length) % matches.length
    goToMatch(prev)
  }, [matches, activeMatchIndex, goToMatch])

  const clearSearch = useCallback(() => {
    setQuery('')
    setMatches([])
  }, [setQuery, setMatches])

  return {
    query,
    matches,
    activeMatchIndex,
    searchOpen,
    setQuery,
    toggleSearch,
    nextMatch,
    prevMatch,
    goToMatch,
    clearSearch,
    matchCount: matches.length,
  }
}
