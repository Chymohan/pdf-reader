'use client'

import { useState } from 'react'
import {
  PanelLeftClose, PanelLeft, Search, Bookmark,
  BookmarkCheck, Maximize, Minimize, StickyNote,
  Sun, Moon, Eye, Type, Download,
} from 'lucide-react'
import { useAppStore } from '@/store'
import { useBookmarks } from '@/hooks/useBookmarks'
import { useExport } from '@/hooks/useExport'
import { IconButton } from '@/components/ui/Button'
import { ProgressBar } from '@/components/reader/ProgressBar'
import { SettingsModal } from '@/components/modals/SettingsModal'
import { NotesModal } from '@/components/modals/NotesModal'
import { cn } from '@/utils/cn'
import { truncate } from '@/utils/format'
import type { useTTS } from '@/hooks/useTTS'

interface ToolbarProps {
  tts: ReturnType<typeof useTTS>
  onToggleFullscreen: () => void
  isFullscreen: boolean
}

export function Toolbar({ tts, onToggleFullscreen, isFullscreen }: ToolbarProps) {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [notesOpen, setNotesOpen] = useState(false)

  const {
    sidebarOpen,
    toggleSidebar,
    toggleSearch,
    activePdfId,
    pdfs,
    currentLineIndex,
    currentPage,
    allLines,
    settings,
    updateSettings,
  } = useAppStore()

  const { isCurrentLineBookmarked, toggleBookmark } = useBookmarks()
  const { exportProgress } = useExport()

  const pdf = pdfs.find((p) => p.id === activePdfId)
  const lines = activePdfId ? allLines[activePdfId] ?? [] : []
  const total = lines.length
  const progress = total > 0 ? Math.round((currentLineIndex / total) * 100) : 0

  const isDark = settings.readingMode === 'dark' || settings.readingMode === 'normal' ||
    settings.readingMode === 'focus' || settings.readingMode === 'fullscreen' || settings.readingMode === 'large'

  const toggleDarkMode = () => {
    updateSettings({
      readingMode: isDark ? 'sepia' : 'dark',
    })
  }

  return (
    <>
      <header
        className="shrink-0 glass border-b border-border/60 z-20"
        role="banner"
      >
        <div className="flex flex-wrap items-center gap-2 px-3 py-2 min-h-[3rem]">
          {/* Sidebar toggle */}
          <IconButton
            label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            size="sm"
            onClick={toggleSidebar}
            active={sidebarOpen}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeft className="w-4 h-4" />
            )}
          </IconButton>

          {/* Doc title + progress */}
          {pdf ? (
            <div className="flex-1 min-w-[180px] flex items-center gap-2 ml-1">
              <div className="min-w-0">
                <p className="text-sm font-medium text-text-primary truncate leading-tight">
                  {truncate(pdf.name, 40)}
                </p>
                <p className="text-[11px] text-text-muted leading-tight">
                  Page {currentPage} of {pdf.pageCount} · Line {currentLineIndex + 1}/{total} · {progress}%
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center">
              <span className="text-sm font-semibold text-text-primary tracking-tight ml-1">Lexis</span>
            </div>
          )}

          {/* Right-side actions */}
          <div className="flex flex-wrap items-center justify-end gap-0.5 sm:flex-nowrap">
            {pdf && (
              <>
                <IconButton
                  label="Search (Ctrl+F)"
                  size="sm"
                  onClick={toggleSearch}
                >
                  <Search className="w-4 h-4" />
                </IconButton>

                <IconButton
                  label={isCurrentLineBookmarked ? 'Remove bookmark' : 'Add bookmark (B)'}
                  size="sm"
                  active={isCurrentLineBookmarked}
                  onClick={toggleBookmark}
                >
                  {isCurrentLineBookmarked ? (
                    <BookmarkCheck className="w-4 h-4 text-accent" />
                  ) : (
                    <Bookmark className="w-4 h-4" />
                  )}
                </IconButton>

                <IconButton
                  label="Notes"
                  size="sm"
                  onClick={() => setNotesOpen(true)}
                >
                  <StickyNote className="w-4 h-4" />
                </IconButton>
              </>
            )}

            <div className="w-px h-5 bg-border/60 mx-1" aria-hidden="true" />

            <IconButton
              label={isDark ? 'Sepia mode' : 'Dark mode'}
              size="sm"
              onClick={toggleDarkMode}
            >
              {isDark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </IconButton>

            <IconButton
              label="Focus mode"
              size="sm"
              active={settings.readingMode === 'focus'}
              onClick={() =>
                updateSettings({
                  readingMode: settings.readingMode === 'focus' ? 'dark' : 'focus',
                })
              }
            >
              <Eye className="w-4 h-4" />
            </IconButton>

            <IconButton
              label="Reader settings"
              size="sm"
              onClick={() => setSettingsOpen(true)}
            >
              <Type className="w-4 h-4" />
            </IconButton>

            {pdf && (
              <IconButton
                label="Export progress"
                size="sm"
                onClick={exportProgress}
              >
                <Download className="w-4 h-4" />
              </IconButton>
            )}

            <IconButton
              label={isFullscreen ? 'Exit fullscreen (F)' : 'Fullscreen (F)'}
              size="sm"
              onClick={onToggleFullscreen}
            >
              {isFullscreen ? (
                <Minimize className="w-4 h-4" />
              ) : (
                <Maximize className="w-4 h-4" />
              )}
            </IconButton>
          </div>
        </div>

        {/* Progress bar */}
        {pdf && <ProgressBar />}
      </header>

      {/* Modals */}
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <NotesModal open={notesOpen} onClose={() => setNotesOpen(false)} />
    </>
  )
}
