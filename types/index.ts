// ============================================================
// PDF & Document Types
// ============================================================

export interface PDFDocument {
  id: string
  name: string
  size: number
  pageCount: number
  uploadedAt: number
  lastReadAt?: number
  currentPage: number
  currentLineIndex: number
  totalLines: number
  readingProgress: number // 0-100
  dataUrl?: string // stored in IDB
}

export interface ExtractedPage {
  pageNumber: number
  lines: TextLine[]
  rawText: string
}

export interface TextLine {
  id: string
  text: string
  pageNumber: number
  lineIndex: number // global index across all pages
  localIndex: number // index within the page
  paragraphIndex: number
  isHeading: boolean
  wordCount: number
}

// ============================================================
// TTS / Reader Types
// ============================================================

export type ReadingMode = 'normal' | 'focus' | 'fullscreen' | 'dark' | 'sepia' | 'kindle' | 'large'

export type PlaybackState = 'idle' | 'playing' | 'paused' | 'stopped'

export interface VoiceSettings {
  voiceURI: string
  rate: number // 0.5 – 2.0
  pitch: number // 0 – 2
  volume: number // 0 – 1
}

export interface ReaderSettings {
  readingMode: ReadingMode
  fontSize: number // px
  lineHeight: number
  fontFamily: 'sans' | 'serif'
  autoScroll: boolean
  autoHighlightParagraph: boolean
  showLineNumbers: boolean
  showProgress: boolean
}

// ============================================================
// Bookmark Types
// ============================================================

export interface Bookmark {
  id: string
  pdfId: string
  pageNumber: number
  lineIndex: number
  label: string
  createdAt: number
  color: string
}

// ============================================================
// Note Types
// ============================================================

export interface Note {
  id: string
  pdfId: string
  pageNumber: number
  lineIndex: number
  content: string
  createdAt: number
  updatedAt: number
  highlightedText: string
}

// ============================================================
// Stats Types
// ============================================================

export interface ReadingSession {
  id: string
  pdfId: string
  startTime: number
  endTime?: number
  linesRead: number
  wordsRead: number
}

export interface ReadingStats {
  totalMinutes: number
  totalWordsRead: number
  avgWordsPerMinute: number
  currentStreak: number
  longestStreak: number
  dailyStats: Record<string, DailyStats> // key: "YYYY-MM-DD"
  lastReadDate: string
}

export interface DailyStats {
  date: string
  minutes: number
  wordsRead: number
  pdfIds: string[]
}

// ============================================================
// Search Types
// ============================================================

export interface SearchMatch {
  lineIndex: number
  pageNumber: number
  lineText: string
  matchStart: number
  matchEnd: number
}

// ============================================================
// Store Slices (for Zustand)
// ============================================================

export interface LibrarySlice {
  pdfs: PDFDocument[]
  activePdfId: string | null
  extractedPages: Record<string, ExtractedPage[]> // pdfId → pages
  allLines: Record<string, TextLine[]> // pdfId → flat lines
  addPdf: (pdf: PDFDocument) => void
  removePdf: (id: string) => void
  setActivePdf: (id: string) => void
  setExtracted: (pdfId: string, pages: ExtractedPage[], lines: TextLine[]) => void
  updatePdfProgress: (pdfId: string, lineIndex: number, page: number) => void
}

export interface ReaderSlice {
  settings: ReaderSettings
  currentLineIndex: number
  currentPage: number
  sidebarOpen: boolean
  updateSettings: (settings: Partial<ReaderSettings>) => void
  setCurrentLine: (index: number) => void
  setCurrentPage: (page: number) => void
  toggleSidebar: () => void
}

export interface TTSSlice {
  playbackState: PlaybackState
  voiceSettings: VoiceSettings
  availableVoices: SpeechSynthesisVoice[]
  setPlaybackState: (state: PlaybackState) => void
  updateVoiceSettings: (settings: Partial<VoiceSettings>) => void
  setAvailableVoices: (voices: SpeechSynthesisVoice[]) => void
}

export interface BookmarkSlice {
  bookmarks: Bookmark[]
  addBookmark: (bookmark: Bookmark) => void
  removeBookmark: (id: string) => void
  updateBookmark: (id: string, label: string) => void
}

export interface NoteSlice {
  notes: Note[]
  addNote: (note: Note) => void
  updateNote: (id: string, content: string) => void
  removeNote: (id: string) => void
}

export interface SearchSlice {
  query: string
  matches: SearchMatch[]
  activeMatchIndex: number
  searchOpen: boolean
  setQuery: (q: string) => void
  setMatches: (matches: SearchMatch[]) => void
  setActiveMatchIndex: (i: number) => void
  toggleSearch: () => void
}

export interface StatsSlice {
  stats: ReadingStats
  currentSession: ReadingSession | null
  startSession: (pdfId: string) => void
  endSession: () => void
  recordWords: (count: number) => void
}
