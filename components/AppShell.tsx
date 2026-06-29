'use client'

import { useRef, useCallback, useEffect } from 'react'
import { useAppStore } from '@/store'
import { useTTS } from '@/hooks/useTTS'
import { useKeyboard } from '@/hooks/useKeyboard'
import { useBookmarks } from '@/hooks/useBookmarks'
import { useFullscreen } from '@/hooks/useFullscreen'
import { ToastProvider } from '@/components/ui/Toast'
import { Sidebar } from '@/components/sidebar/Sidebar'
import { ReaderArea } from '@/components/reader/ReaderArea'
import { Toolbar } from '@/components/toolbar/Toolbar'
import { AudioControls } from '@/components/controls/AudioControls'
import { SearchOverlay } from '@/components/toolbar/SearchOverlay'
import { WelcomeScreen } from '@/components/reader/WelcomeScreen'
import { cn } from '@/utils/cn'

export function AppShell() {
  const shellRef = useRef<HTMLDivElement>(null)
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen(shellRef)

  const {
    activePdfId,
    allLines,
    sidebarOpen,
    toggleSidebar,
    setSidebarOpen,
    toggleSearch,
    settings,
  } = useAppStore()

  useEffect(() => {
    // If screen is mobile/tablet, collapse sidebar on mount
    if (window.innerWidth < 1024) {
      setSidebarOpen(false)
    }
  }, [setSidebarOpen])


  const lines = activePdfId ? allLines[activePdfId] ?? [] : []
  const hasPDF = !!activePdfId && lines.length > 0

  const tts = useTTS(lines)
  const { toggleBookmark } = useBookmarks()

  const keyboardHandlers = useCallback(
    () => ({
      onTogglePlay: tts.togglePlay,
      onNext: tts.next,
      onPrev: tts.prev,
      onStop: tts.stop,
      onSkipForward: () => tts.skipForward(10),
      onSkipBackward: () => tts.skipBackward(10),
      onRepeat: tts.repeatLine,
      onToggleSearch: toggleSearch,
      onBookmark: toggleBookmark,
      onToggleFullscreen: toggleFullscreen,
      onToggleSidebar: toggleSidebar,
    }),
    [tts, toggleSearch, toggleBookmark, toggleFullscreen, toggleSidebar]
  )

  useKeyboard(keyboardHandlers())

  const modeClass = {
    normal: '',
    dark: '',
    focus: 'mode-focus',
    fullscreen: '',
    sepia: 'mode-sepia',
    kindle: 'mode-kindle',
    large: 'mode-large',
  }[settings.readingMode] ?? ''

  return (
    <ToastProvider>
      <div
        ref={shellRef}
        className={cn(
          'relative flex h-dvh w-full overflow-hidden bg-void text-text-primary',
          modeClass
        )}
      >
        {/* Sidebar */}
        <div className="absolute inset-y-0 left-0 z-30 lg:static">
          <Sidebar tts={tts} />
        </div>

        {/* Backdrop overlay for mobile when sidebar is open */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-void/60 backdrop-blur-sm lg:hidden cursor-pointer"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}


        {/* Main content */}
        <div className="flex flex-1 min-w-0 flex-col overflow-hidden">
          {/* Toolbar */}
          <Toolbar
            tts={tts}
            onToggleFullscreen={toggleFullscreen}
            isFullscreen={isFullscreen}
          />

          {/* Search overlay */}
          <SearchOverlay />

          {/* Reader or Welcome */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {hasPDF ? (
              <ReaderArea lines={lines} tts={tts} />
            ) : (
              <WelcomeScreen />
            )}
          </div>
        </div>

        {/* Floating audio controls */}
        {hasPDF && <AudioControls tts={tts} />}
      </div>
    </ToastProvider>
  )
}
