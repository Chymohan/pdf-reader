import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type {
  PDFDocument,
  ExtractedPage,
  TextLine,
  ReaderSettings,
  VoiceSettings,
  PlaybackState,
  Bookmark,
  Note,
  SearchMatch,
  ReadingStats,
  ReadingSession,
} from '@/types'

// ─── Default Values ───────────────────────────────────────────────────────────

const DEFAULT_READER_SETTINGS: ReaderSettings = {
  readingMode: 'dark',
  fontSize: 18,
  lineHeight: 1.9,
  fontFamily: 'serif',
  autoScroll: true,
  autoHighlightParagraph: false,
  showLineNumbers: false,
  showProgress: true,
}

const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  voiceURI: '',
  rate: 0.95,
  pitch: 1.0,
  volume: 1.0,
}

const DEFAULT_STATS: ReadingStats = {
  totalMinutes: 0,
  totalWordsRead: 0,
  avgWordsPerMinute: 0,
  currentStreak: 0,
  longestStreak: 0,
  dailyStats: {},
  lastReadDate: '',
}

// ─── Full Store Type ──────────────────────────────────────────────────────────

interface AppStore {
  // Library
  pdfs: PDFDocument[]
  activePdfId: string | null
  extractedPages: Record<string, ExtractedPage[]>
  allLines: Record<string, TextLine[]>
  addPdf: (pdf: PDFDocument) => void
  removePdf: (id: string) => void
  setActivePdf: (id: string) => void
  setExtracted: (pdfId: string, pages: ExtractedPage[], lines: TextLine[]) => void
  updatePdfProgress: (pdfId: string, lineIndex: number, page: number) => void

  // Reader
  settings: ReaderSettings
  currentLineIndex: number
  currentPage: number
  sidebarOpen: boolean
  updateSettings: (settings: Partial<ReaderSettings>) => void
  setCurrentLine: (index: number) => void
  setCurrentPage: (page: number) => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void


  // TTS
  playbackState: PlaybackState
  voiceSettings: VoiceSettings
  availableVoices: SpeechSynthesisVoice[]
  setPlaybackState: (state: PlaybackState) => void
  updateVoiceSettings: (settings: Partial<VoiceSettings>) => void
  setAvailableVoices: (voices: SpeechSynthesisVoice[]) => void

  // Bookmarks
  bookmarks: Bookmark[]
  addBookmark: (bookmark: Bookmark) => void
  removeBookmark: (id: string) => void
  updateBookmark: (id: string, label: string) => void

  // Notes
  notes: Note[]
  addNote: (note: Note) => void
  updateNote: (id: string, content: string) => void
  removeNote: (id: string) => void

  // Search
  query: string
  matches: SearchMatch[]
  activeMatchIndex: number
  searchOpen: boolean
  setQuery: (q: string) => void
  setMatches: (matches: SearchMatch[]) => void
  setActiveMatchIndex: (i: number) => void
  toggleSearch: () => void

  // Stats
  stats: ReadingStats
  currentSession: ReadingSession | null
  startSession: (pdfId: string) => void
  endSession: () => void
  recordWords: (count: number) => void
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // ── Library ─────────────────────────────────────────────────────────────
      pdfs: [],
      activePdfId: null,
      extractedPages: {},
      allLines: {},

      addPdf: (pdf) =>
        set((s) => ({ pdfs: [pdf, ...s.pdfs.filter((p) => p.id !== pdf.id)] })),

      removePdf: (id) =>
        set((s) => {
          const pdfs = s.pdfs.filter((p) => p.id !== id)
          const extractedPages = { ...s.extractedPages }
          const allLines = { ...s.allLines }
          delete extractedPages[id]
          delete allLines[id]
          return {
            pdfs,
            extractedPages,
            allLines,
            activePdfId: s.activePdfId === id ? (pdfs[0]?.id ?? null) : s.activePdfId,
          }
        }),

      setActivePdf: (id) =>
        set((s) => {
          const pdf = s.pdfs.find((p) => p.id === id)
          return {
            activePdfId: id,
            currentLineIndex: pdf?.currentLineIndex ?? 0,
            currentPage: pdf?.currentPage ?? 1,
          }
        }),

      setExtracted: (pdfId, pages, lines) =>
        set((s) => ({
          extractedPages: { ...s.extractedPages, [pdfId]: pages },
          allLines: { ...s.allLines, [pdfId]: lines },
          pdfs: s.pdfs.map((p) =>
            p.id === pdfId ? { ...p, totalLines: lines.length } : p
          ),
        })),

      updatePdfProgress: (pdfId, lineIndex, page) =>
        set((s) => {
          const pdf = s.pdfs.find((p) => p.id === pdfId)
          if (!pdf) return {}
          const totalLines = s.allLines[pdfId]?.length ?? 1
          const readingProgress = Math.round((lineIndex / totalLines) * 100)
          return {
            pdfs: s.pdfs.map((p) =>
              p.id === pdfId
                ? { ...p, currentLineIndex: lineIndex, currentPage: page, readingProgress, lastReadAt: Date.now() }
                : p
            ),
          }
        }),

      // ── Reader ───────────────────────────────────────────────────────────────
      settings: DEFAULT_READER_SETTINGS,
      currentLineIndex: 0,
      currentPage: 1,
      sidebarOpen: true,

      updateSettings: (settings) =>
        set((s) => ({ settings: { ...s.settings, ...settings } })),

      setCurrentLine: (index) => set({ currentLineIndex: index }),
      setCurrentPage: (page) => set({ currentPage: page }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),


      // ── TTS ─────────────────────────────────────────────────────────────────
      playbackState: 'idle',
      voiceSettings: DEFAULT_VOICE_SETTINGS,
      availableVoices: [],

      setPlaybackState: (state) => set({ playbackState: state }),

      updateVoiceSettings: (settings) =>
        set((s) => ({ voiceSettings: { ...s.voiceSettings, ...settings } })),

      setAvailableVoices: (voices) => set({ availableVoices: voices }),

      // ── Bookmarks ────────────────────────────────────────────────────────────
      bookmarks: [],

      addBookmark: (bookmark) =>
        set((s) => ({
          bookmarks: [bookmark, ...s.bookmarks.filter((b) => b.id !== bookmark.id)],
        })),

      removeBookmark: (id) =>
        set((s) => ({ bookmarks: s.bookmarks.filter((b) => b.id !== id) })),

      updateBookmark: (id, label) =>
        set((s) => ({
          bookmarks: s.bookmarks.map((b) => (b.id === id ? { ...b, label } : b)),
        })),

      // ── Notes ────────────────────────────────────────────────────────────────
      notes: [],

      addNote: (note) =>
        set((s) => ({ notes: [note, ...s.notes.filter((n) => n.id !== note.id)] })),

      updateNote: (id, content) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, content, updatedAt: Date.now() } : n
          ),
        })),

      removeNote: (id) =>
        set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

      // ── Search ───────────────────────────────────────────────────────────────
      query: '',
      matches: [],
      activeMatchIndex: 0,
      searchOpen: false,

      setQuery: (q) => set({ query: q }),
      setMatches: (matches) =>
        set((s) => {
          const prev = s.matches
          const same =
            prev.length === matches.length &&
            prev.every((m, i) => m.lineIndex === matches[i]?.lineIndex && m.matchStart === matches[i]?.matchStart && m.matchEnd === matches[i]?.matchEnd)
          if (same) return {} as any
          return { matches, activeMatchIndex: 0 }
        }),
      setActiveMatchIndex: (i) => set({ activeMatchIndex: i }),
      toggleSearch: () => set((s) => ({ searchOpen: !s.searchOpen })),

      // ── Stats ────────────────────────────────────────────────────────────────
      stats: DEFAULT_STATS,
      currentSession: null,

      startSession: (pdfId) => {
        const session: ReadingSession = {
          id: crypto.randomUUID(),
          pdfId,
          startTime: Date.now(),
          linesRead: 0,
          wordsRead: 0,
        }
        set({ currentSession: session })

        // Update streak
        const today = new Date().toISOString().split('T')[0]
        const { stats } = get()
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
        const isStreak = stats.lastReadDate === yesterday || stats.lastReadDate === today
        set((s) => ({
          stats: {
            ...s.stats,
            lastReadDate: today,
            currentStreak: isStreak ? s.stats.currentStreak + (s.stats.lastReadDate === today ? 0 : 1) : 1,
            longestStreak: Math.max(s.stats.longestStreak, isStreak ? s.stats.currentStreak + 1 : 1),
          },
        }))
      },

      endSession: () => {
        const { currentSession } = get()
        if (!currentSession) return
        const endTime = Date.now()
        const durationMs = endTime - currentSession.startTime
        const minutes = durationMs / 60000
        const today = new Date().toISOString().split('T')[0]

        set((s) => {
          const prevDaily = s.stats.dailyStats[today] ?? { date: today, minutes: 0, wordsRead: 0, pdfIds: [] }
          const totalWords = s.stats.totalWordsRead + (currentSession.wordsRead ?? 0)
          const totalMins = s.stats.totalMinutes + minutes
          return {
            currentSession: null,
            stats: {
              ...s.stats,
              totalMinutes: totalMins,
              totalWordsRead: totalWords,
              avgWordsPerMinute: totalMins > 0 ? Math.round(totalWords / totalMins) : 0,
              dailyStats: {
                ...s.stats.dailyStats,
                [today]: {
                  ...prevDaily,
                  minutes: prevDaily.minutes + minutes,
                  wordsRead: prevDaily.wordsRead + (currentSession.wordsRead ?? 0),
                  pdfIds: Array.from(new Set([...prevDaily.pdfIds, currentSession.pdfId])),
                },
              },
            },
          }
        })
      },

      recordWords: (count) =>
        set((s) => {
          if (!s.currentSession) return {}
          return {
            currentSession: {
              ...s.currentSession,
              wordsRead: (s.currentSession.wordsRead ?? 0) + count,
              linesRead: (s.currentSession.linesRead ?? 0) + 1,
            },
          }
        }),
    }),
    {
      name: 'pdf-reader-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        pdfs: state.pdfs.map((p) => ({ ...p, dataUrl: undefined })), // don't persist binary data
        activePdfId: state.activePdfId,
        settings: state.settings,
        voiceSettings: state.voiceSettings,
        bookmarks: state.bookmarks,
        notes: state.notes,
        stats: state.stats,
        sidebarOpen: state.sidebarOpen,
        currentLineIndex: state.currentLineIndex,
        currentPage: state.currentPage,
      }),
    }
  )
)
