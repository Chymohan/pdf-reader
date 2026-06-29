'use client'

import { useState } from 'react'
import { BookMarked, Trash2, Pencil, Check } from 'lucide-react'
import { useBookmarks } from '@/hooks/useBookmarks'
import { useAppStore } from '@/store'
import { IconButton } from '@/components/ui/Button'
import { cn } from '@/utils/cn'
import { truncate } from '@/utils/format'
import type { useTTS } from '@/hooks/useTTS'

interface BookmarksPanelProps {
  tts: ReturnType<typeof useTTS>
}

export function BookmarksPanel({ tts }: BookmarksPanelProps) {
  const { bookmarks, deleteBookmark, renameBookmark } = useBookmarks()
  const { setCurrentLine, setCurrentPage, currentLineIndex } = useAppStore()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')

  const handleJump = (lineIndex: number, pageNumber: number) => {
    tts.jumpTo(lineIndex)
    setCurrentLine(lineIndex)
    setCurrentPage(pageNumber)
  }

  const startEdit = (id: string, label: string) => {
    setEditingId(id)
    setEditValue(label)
  }

  const saveEdit = (id: string) => {
    if (editValue.trim()) renameBookmark(id, editValue.trim())
    setEditingId(null)
  }

  return (
    <div className="h-full flex flex-col">
      <div className="px-3 py-2.5 border-b border-border/30 shrink-0">
        <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
          Bookmarks
        </span>
        {bookmarks.length > 0 && (
          <span className="ml-2 text-[10px] text-text-muted bg-elevated px-1.5 py-0.5 rounded-full">
            {bookmarks.length}
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-1">
        {bookmarks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 px-4 text-center">
            <div className="w-10 h-10 rounded-xl bg-elevated flex items-center justify-center">
              <BookMarked className="w-5 h-5 text-text-muted" />
            </div>
            <div>
              <p className="text-sm text-text-secondary font-medium">No bookmarks</p>
              <p className="text-xs text-text-muted mt-0.5">
                Press B while reading to bookmark a line
              </p>
            </div>
          </div>
        ) : (
          bookmarks.map((bm) => {
            const isActive = bm.lineIndex === currentLineIndex
            return (
              <div
                key={bm.id}
                className={cn(
                  'group flex items-start gap-2 px-3 py-2.5 transition-all hover:bg-elevated/70',
                  isActive && 'bg-accent/8'
                )}
              >
                {/* Color dot */}
                <div
                  className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                  style={{ background: bm.color }}
                  aria-hidden="true"
                />

                <div className="flex-1 min-w-0">
                  {editingId === bm.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        autoFocus
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(bm.id)
                          if (e.key === 'Escape') setEditingId(null)
                        }}
                        className="flex-1 bg-elevated border border-accent rounded-md px-2 py-0.5 text-xs text-text-primary focus:outline-none"
                      />
                      <IconButton
                        label="Save"
                        size="xs"
                        variant="primary"
                        onClick={() => saveEdit(bm.id)}
                      >
                        <Check className="w-3 h-3" />
                      </IconButton>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleJump(bm.lineIndex, bm.pageNumber)}
                      className="w-full text-left"
                    >
                      <p className={cn(
                        'text-xs font-medium leading-snug',
                        isActive ? 'text-accent' : 'text-text-secondary hover:text-text-primary'
                      )}>
                        {truncate(bm.label, 50)}
                      </p>
                      <p className="text-[10px] text-text-muted mt-0.5">
                        Page {bm.pageNumber} · Line {bm.lineIndex + 1}
                      </p>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <IconButton
                    label="Edit bookmark"
                    size="xs"
                    onClick={() => startEdit(bm.id, bm.label)}
                  >
                    <Pencil className="w-3 h-3" />
                  </IconButton>
                  <IconButton
                    label="Delete bookmark"
                    size="xs"
                    variant="danger"
                    onClick={() => deleteBookmark(bm.id)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </IconButton>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
