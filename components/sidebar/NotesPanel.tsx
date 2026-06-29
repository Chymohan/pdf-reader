'use client'

import { useState } from 'react'
import { StickyNote, Trash2, Pencil, Check, Download, X } from 'lucide-react'
import { useNotes } from '@/hooks/useNotes'
import { useAppStore } from '@/store'
import { IconButton, Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'
import { truncate } from '@/utils/format'
import type { useTTS } from '@/hooks/useTTS'

interface NotesPanelProps {
  tts: ReturnType<typeof useTTS>
}

export function NotesPanel({ tts }: NotesPanelProps) {
  const { notes, editNote, deleteNote, downloadNotes } = useNotes()
  const { setCurrentLine, setCurrentPage, currentLineIndex } = useAppStore()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')

  const handleJump = (lineIndex: number, pageNumber: number) => {
    tts.jumpTo(lineIndex)
    setCurrentLine(lineIndex)
    setCurrentPage(pageNumber)
  }

  const startEdit = (id: string, content: string) => {
    setEditingId(id)
    setEditValue(content)
  }

  const saveEdit = (id: string) => {
    if (editValue.trim()) editNote(id, editValue.trim())
    setEditingId(null)
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-border/30 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
            Notes
          </span>
          {notes.length > 0 && (
            <span className="text-[10px] text-text-muted bg-elevated px-1.5 py-0.5 rounded-full">
              {notes.length}
            </span>
          )}
        </div>
        {notes.length > 0 && (
          <IconButton
            label="Export notes as Markdown"
            size="xs"
            variant="subtle"
            onClick={downloadNotes}
          >
            <Download className="w-3.5 h-3.5" />
          </IconButton>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-1">
        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 px-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-elevated flex items-center justify-center">
              <StickyNote className="w-5 h-5 text-text-muted" />
            </div>
            <div>
              <p className="text-sm text-text-secondary font-medium">No notes yet</p>
              <p className="text-xs text-text-muted mt-0.5">
                Use the Notes button in the toolbar to add notes
              </p>
            </div>
          </div>
        ) : (
          notes.map((note) => {
            const isActive = note.lineIndex === currentLineIndex
            return (
              <div
                key={note.id}
                className={cn(
                  'group border-b border-border/20 px-3 py-3 transition-all hover:bg-elevated/50',
                  isActive && 'bg-accent/5'
                )}
              >
                {/* Context snippet */}
                <button
                  onClick={() => handleJump(note.lineIndex, note.pageNumber)}
                  className="w-full text-left mb-2"
                >
                  <p className="text-[10px] text-text-muted mb-1">
                    Page {note.pageNumber} · Line {note.lineIndex + 1}
                  </p>
                  <p className="text-[11px] text-text-muted/70 italic leading-snug line-clamp-2 border-l-2 border-border pl-2">
                    {truncate(note.highlightedText, 80)}
                  </p>
                </button>

                {editingId === note.id ? (
                  <div className="flex flex-col gap-1.5">
                    <textarea
                      autoFocus
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      rows={3}
                      className="w-full bg-elevated border border-accent rounded-lg px-2 py-1.5 text-xs text-text-primary focus:outline-none resize-none"
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') setEditingId(null)
                      }}
                    />
                    <div className="flex gap-1">
                      <Button size="xs" variant="primary" onClick={() => saveEdit(note.id)} icon={<Check className="w-3 h-3" />}>
                        Save
                      </Button>
                      <Button size="xs" variant="ghost" onClick={() => setEditingId(null)} icon={<X className="w-3 h-3" />}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs text-text-secondary leading-snug flex-1">
                      {note.content}
                    </p>
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <IconButton
                        label="Edit note"
                        size="xs"
                        onClick={() => startEdit(note.id, note.content)}
                      >
                        <Pencil className="w-3 h-3" />
                      </IconButton>
                      <IconButton
                        label="Delete note"
                        size="xs"
                        variant="danger"
                        onClick={() => deleteNote(note.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </IconButton>
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
