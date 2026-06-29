'use client'

import { useState } from 'react'
import { Plus, Download } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useNotes } from '@/hooks/useNotes'
import { useAppStore } from '@/store'
import { truncate } from '@/utils/format'
import { cn } from '@/utils/cn'

interface NotesModalProps {
  open: boolean
  onClose: () => void
}

export function NotesModal({ open, onClose }: NotesModalProps) {
  const [newContent, setNewContent] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const { notes, createNote, editNote, deleteNote, downloadNotes } = useNotes()
  const { currentLineIndex, currentPage, allLines, activePdfId } = useAppStore()

  const lines = activePdfId ? allLines[activePdfId] ?? [] : []
  const currentLine = lines[currentLineIndex]

  const handleAdd = () => {
    if (!newContent.trim()) return
    createNote(newContent.trim(), currentLine?.text)
    setNewContent('')
    setIsAdding(false)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Notes"
      description={currentLine ? `Current line: "${truncate(currentLine.text, 60)}"` : undefined}
      size="md"
    >
      <div className="flex flex-col gap-4">
        {/* Add note */}
        {!isAdding ? (
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-center"
            onClick={() => setIsAdding(true)}
            icon={<Plus className="w-4 h-4" />}
          >
            Add note for current line
          </Button>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="rounded-xl bg-elevated border border-border p-3">
              <p className="text-xs text-text-muted mb-1.5">
                Page {currentPage} · Line {currentLineIndex + 1}
              </p>
              {currentLine && (
                <p className="text-xs text-text-muted/70 italic border-l-2 border-accent/40 pl-2 mb-2 line-clamp-2">
                  {currentLine.text}
                </p>
              )}
              <textarea
                autoFocus
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                placeholder="Write your note here…"
                rows={4}
                className="w-full bg-transparent text-sm text-text-primary placeholder-text-muted focus:outline-none resize-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleAdd()
                  if (e.key === 'Escape') { setIsAdding(false); setNewContent('') }
                }}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="primary" size="sm" onClick={handleAdd} disabled={!newContent.trim()}>
                Save Note
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setIsAdding(false); setNewContent('') }}
              >
                Cancel
              </Button>
              <p className="text-xs text-text-muted self-center ml-auto">Ctrl+Enter to save</p>
            </div>
          </div>
        )}

        {/* Existing notes */}
        {notes.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-text-muted uppercase tracking-wider">
                {notes.length} Note{notes.length !== 1 ? 's' : ''}
              </p>
              <Button
                variant="ghost"
                size="xs"
                onClick={downloadNotes}
                icon={<Download className="w-3.5 h-3.5" />}
              >
                Export MD
              </Button>
            </div>
            <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="rounded-xl bg-elevated border border-border p-3 group"
                >
                  <p className="text-[10px] text-text-muted mb-1">
                    Page {note.pageNumber} · Line {note.lineIndex + 1}
                  </p>
                  <p className="text-[11px] text-text-muted/60 italic border-l-2 border-border pl-2 mb-2 line-clamp-1">
                    {truncate(note.highlightedText, 70)}
                  </p>
                  <p className="text-sm text-text-secondary leading-snug">{note.content}</p>
                  <div className="flex gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => deleteNote(note.id)}
                      className="text-[11px] text-red-400/70 hover:text-red-400 transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {notes.length === 0 && !isAdding && (
          <p className="text-sm text-text-muted text-center py-4">
            No notes for this document yet.
          </p>
        )}
      </div>
    </Modal>
  )
}
