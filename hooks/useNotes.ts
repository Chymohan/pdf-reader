'use client'

import { useCallback } from 'react'
import { useAppStore } from '@/store'
import { uid } from '@/utils/format'
import type { Note } from '@/types'

export function useNotes() {
  const {
    notes,
    addNote,
    updateNote,
    removeNote,
    activePdfId,
    currentLineIndex,
    currentPage,
    allLines,
  } = useAppStore()

  const pdfNotes = activePdfId
    ? notes.filter((n) => n.pdfId === activePdfId)
    : []

  const createNote = useCallback(
    (content: string, highlightedText?: string) => {
      if (!activePdfId) return

      const lines = allLines[activePdfId] ?? []
      const line = lines[currentLineIndex]

      const note: Note = {
        id: uid(),
        pdfId: activePdfId,
        pageNumber: currentPage,
        lineIndex: currentLineIndex,
        content,
        highlightedText: highlightedText ?? line?.text?.slice(0, 100) ?? '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }

      addNote(note)
      return note
    },
    [activePdfId, currentLineIndex, currentPage, allLines, addNote]
  )

  const editNote = useCallback(
    (id: string, content: string) => {
      updateNote(id, content)
    },
    [updateNote]
  )

  const deleteNote = useCallback(
    (id: string) => {
      removeNote(id)
    },
    [removeNote]
  )

  const exportAsMarkdown = useCallback(() => {
    if (!activePdfId) return ''

    const activePdf = useAppStore.getState().pdfs.find((p) => p.id === activePdfId)
    const title = activePdf?.name ?? 'PDF'

    const lines = [
      `# Notes: ${title}`,
      `Exported on ${new Date().toLocaleDateString()}`,
      '',
      ...pdfNotes.map(
        (n) =>
          `## Page ${n.pageNumber} — Line ${n.lineIndex + 1}\n\n` +
          `> ${n.highlightedText}\n\n` +
          `${n.content}\n\n---`
      ),
    ]

    return lines.join('\n')
  }, [activePdfId, pdfNotes])

  const downloadNotes = useCallback(() => {
    const md = exportAsMarkdown()
    if (!md) return
    const blob = new Blob([md], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'notes.md'
    a.click()
    URL.revokeObjectURL(url)
  }, [exportAsMarkdown])

  return {
    notes: pdfNotes,
    allNotes: notes,
    createNote,
    editNote,
    deleteNote,
    exportAsMarkdown,
    downloadNotes,
  }
}
