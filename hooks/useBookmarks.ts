'use client'

import { useCallback } from 'react'
import { useAppStore } from '@/store'
import { uid } from '@/utils/format'
import type { Bookmark } from '@/types'

const BOOKMARK_COLORS = ['#6366F1', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#F97316']

export function useBookmarks() {
  const {
    bookmarks,
    addBookmark,
    removeBookmark,
    updateBookmark,
    activePdfId,
    currentLineIndex,
    currentPage,
    allLines,
  } = useAppStore()

  const pdfBookmarks = activePdfId
    ? bookmarks.filter((b) => b.pdfId === activePdfId)
    : []

  const isCurrentLineBookmarked = pdfBookmarks.some(
    (b) => b.lineIndex === currentLineIndex
  )

  const toggleBookmark = useCallback(() => {
    if (!activePdfId) return

    const existing = bookmarks.find(
      (b) => b.pdfId === activePdfId && b.lineIndex === currentLineIndex
    )

    if (existing) {
      removeBookmark(existing.id)
      return
    }

    const lines = allLines[activePdfId] ?? []
    const line = lines[currentLineIndex]
    const label = line ? line.text.slice(0, 60) + (line.text.length > 60 ? '…' : '') : `Page ${currentPage}`
    const color = BOOKMARK_COLORS[pdfBookmarks.length % BOOKMARK_COLORS.length]

    const bookmark: Bookmark = {
      id: uid(),
      pdfId: activePdfId,
      pageNumber: currentPage,
      lineIndex: currentLineIndex,
      label,
      createdAt: Date.now(),
      color,
    }

    addBookmark(bookmark)
  }, [activePdfId, bookmarks, currentLineIndex, currentPage, allLines, pdfBookmarks.length, addBookmark, removeBookmark])

  const renameBookmark = useCallback(
    (id: string, label: string) => {
      updateBookmark(id, label)
    },
    [updateBookmark]
  )

  const deleteBookmark = useCallback(
    (id: string) => {
      removeBookmark(id)
    },
    [removeBookmark]
  )

  return {
    bookmarks: pdfBookmarks,
    allBookmarks: bookmarks,
    isCurrentLineBookmarked,
    toggleBookmark,
    renameBookmark,
    deleteBookmark,
  }
}
