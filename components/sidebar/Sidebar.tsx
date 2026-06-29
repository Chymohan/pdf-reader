'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Library, BookMarked, StickyNote, BarChart2, X } from 'lucide-react'
import { useAppStore } from '@/store'
import { LibraryPanel } from './LibraryPanel'
import { BookmarksPanel } from './BookmarksPanel'
import { NotesPanel } from './NotesPanel'
import { StatsPanel } from './StatsPanel'
import { cn } from '@/utils/cn'
import type { useTTS } from '@/hooks/useTTS'

type Tab = 'library' | 'bookmarks' | 'notes' | 'stats'

const TABS: { id: Tab; label: string; icon: React.ElementType; ariaLabel: string }[] = [
  { id: 'library', label: 'Library', icon: Library, ariaLabel: 'Library panel' },
  { id: 'bookmarks', label: 'Bookmarks', icon: BookMarked, ariaLabel: 'Bookmarks panel' },
  { id: 'notes', label: 'Notes', icon: StickyNote, ariaLabel: 'Notes panel' },
  { id: 'stats', label: 'Stats', icon: BarChart2, ariaLabel: 'Statistics panel' },
]

interface SidebarProps {
  tts: ReturnType<typeof useTTS>
}

export function Sidebar({ tts }: SidebarProps) {
  const [activeTab, setActiveTab] = useState<Tab>('library')
  const { sidebarOpen, setSidebarOpen } = useAppStore()

  return (
    <AnimatePresence initial={false}>
      {sidebarOpen && (
        <motion.aside
          key="sidebar"
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -20, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="h-dvh w-[min(84vw,280px)] shrink-0 overflow-hidden border-r border-border/60 flex flex-col bg-surface z-10 lg:h-full lg:w-[260px]"
          aria-label="Sidebar navigation"
        >
          {/* Brand */}
          <div className="px-4 py-3.5 flex items-center justify-between border-b border-border/40 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-accent/20 border border-accent/30 flex items-center justify-center">
                <svg className="w-3.5 h-3.5 text-accent" fill="none" viewBox="0 0 16 16">
                  <path d="M2 2h8l4 4v8H2V2z" fill="currentColor" opacity="0.8" />
                  <path d="M10 2l4 4h-4V2z" fill="white" opacity="0.5" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-text-primary tracking-tight">Lexis</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 rounded-md text-text-muted hover:text-text-primary hover:bg-elevated transition-colors"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Tab buttons */}
          <div className="flex items-center border-b border-border/40 shrink-0 px-2 pt-1" role="tablist">
            {TABS.map(({ id, icon: Icon, ariaLabel }) => (
              <button
                key={id}
                role="tab"
                aria-selected={activeTab === id}
                aria-label={ariaLabel}
                onClick={() => setActiveTab(id)}
                className={cn(
                  'flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium rounded-t-lg transition-all duration-150',
                  activeTab === id
                    ? 'text-accent'
                    : 'text-text-muted hover:text-text-secondary'
                )}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
              </button>
            ))}
          </div>

          {/* Panel content */}
          <div className="flex-1 overflow-hidden" role="tabpanel">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 6 }}
                transition={{ duration: 0.15 }}
                className="h-full"
              >
                {activeTab === 'library' && <LibraryPanel tts={tts} />}
                {activeTab === 'bookmarks' && <BookmarksPanel tts={tts} />}
                {activeTab === 'notes' && <NotesPanel tts={tts} />}
                {activeTab === 'stats' && <StatsPanel />}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
