'use client'

import { useCallback } from 'react'
import { useAppStore } from '@/store'
import { formatMinutes } from '@/utils/format'

export function useExport() {
  const { activePdfId, pdfs, notes, bookmarks, stats, allLines } = useAppStore()

  const exportProgress = useCallback(() => {
    const pdf = pdfs.find((p) => p.id === activePdfId)
    if (!pdf) return

    const data = {
      document: pdf.name,
      progress: `${pdf.readingProgress}%`,
      currentPage: pdf.currentPage,
      totalPages: pdf.pageCount,
      currentLine: pdf.currentLineIndex,
      totalLines: pdf.totalLines,
      lastRead: pdf.lastReadAt ? new Date(pdf.lastReadAt).toLocaleString() : 'Never',
      totalReadingTime: formatMinutes(stats.totalMinutes),
      wordsRead: stats.totalWordsRead.toLocaleString(),
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${pdf.name}-progress.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [activePdfId, pdfs, stats])

  const exportNotes = useCallback(() => {
    const pdf = pdfs.find((p) => p.id === activePdfId)
    if (!pdf) return

    const pdfNotes = notes.filter((n) => n.pdfId === activePdfId)
    if (pdfNotes.length === 0) return

    const lines = [
      `# Notes: ${pdf.name}`,
      `Exported on ${new Date().toLocaleDateString()}`,
      '',
      ...pdfNotes.map(
        (n) =>
          `## Page ${n.pageNumber}, Line ${n.lineIndex + 1}\n\n> ${n.highlightedText}\n\n${n.content}\n\n---`
      ),
    ].join('\n')

    const blob = new Blob([lines], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${pdf.name}-notes.md`
    a.click()
    URL.revokeObjectURL(url)
  }, [activePdfId, pdfs, notes])

  const exportBookmarks = useCallback(() => {
    const pdf = pdfs.find((p) => p.id === activePdfId)
    if (!pdf) return

    const pdfBookmarks = bookmarks.filter((b) => b.pdfId === activePdfId)
    if (pdfBookmarks.length === 0) return

    const lines = [
      `# Bookmarks: ${pdf.name}`,
      '',
      ...pdfBookmarks.map(
        (b) => `- **Page ${b.pageNumber}**: ${b.label} *(Line ${b.lineIndex + 1})*`
      ),
    ].join('\n')

    const blob = new Blob([lines], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${pdf.name}-bookmarks.md`
    a.click()
    URL.revokeObjectURL(url)
  }, [activePdfId, pdfs, bookmarks])

  return { exportProgress, exportNotes, exportBookmarks }
}
