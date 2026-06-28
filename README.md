# Lexis — Premium PDF Reader

A production-ready PDF reader web app with text-to-speech, bookmarks, notes, search, and reading statistics. Built with Next.js 15, TypeScript, Tailwind CSS, PDF.js, and the Web Speech API.

---

## Features

- **PDF Upload** — Drag & drop or browse. Multiple PDFs. Stored locally in IndexedDB (no server upload).
- **Text-to-Speech** — Natural line-by-line reading with play, pause, resume, stop, next, prev, skip, and repeat.
- **Voice Settings** — Voice selector (all system voices), speed (0.5×–2×), pitch, volume, and presets.
- **Line Highlighting** — Animated current-line indicator with glow effect while speaking.
- **Reading Modes** — Dark, Sepia, Kindle, Focus (dims other lines).
- **Search** — Instant full-text search with highlight, prev/next match navigation.
- **Bookmarks** — Bookmark any line with color coding, rename, delete, and jump-to.
- **Notes** — Add notes to any line, export all notes as Markdown.
- **Statistics** — Session timer, words read, reading speed, streak, daily bar chart.
- **Progress Saving** — Auto-saves page and line position; resumes where you left off.
- **Export** — Export progress as JSON, notes and bookmarks as Markdown.
- **Offline** — All processing is local. Works fully offline after first load.
- **PWA Ready** — Installable on desktop and mobile.
- **Keyboard Shortcuts** — Full keyboard navigation.
- **Accessible** — ARIA labels, focus indicators, screen reader friendly.

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build for Production

```bash
npm run build
npm start
```

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Play / Pause |
| `↓` | Next line |
| `↑` | Previous line |
| `→` | Skip forward 10 lines |
| `←` | Skip backward 10 lines |
| `Escape` | Stop |
| `R` | Repeat current line |
| `B` | Bookmark current line |
| `F` | Toggle fullscreen |
| `[` | Toggle sidebar |
| `Ctrl+F` | Open search |

---

## Project Structure

```
pdf-reader/
├── app/
│   ├── globals.css          # Design tokens, animations, reading modes
│   ├── layout.tsx           # Root layout + PWA metadata
│   └── page.tsx             # Entry point
├── components/
│   ├── AppShell.tsx         # Main layout orchestrator
│   ├── controls/
│   │   ├── AudioControls.tsx      # Floating player bar
│   │   ├── VoiceSettingsPanel.tsx # Voice/speed/pitch controls
│   │   └── WaveAnimation.tsx      # Speaking wave bars
│   ├── modals/
│   │   ├── NotesModal.tsx         # Add/view notes
│   │   └── SettingsModal.tsx      # Reader settings
│   ├── reader/
│   │   ├── LineItem.tsx           # Single line with highlight & search
│   │   ├── PageDivider.tsx        # Page break separator
│   │   ├── ProgressBar.tsx        # Reading progress bar
│   │   ├── ReaderArea.tsx         # Main reading surface
│   │   └── WelcomeScreen.tsx      # Upload / recent docs landing
│   ├── sidebar/
│   │   ├── BookmarksPanel.tsx     # Bookmark list
│   │   ├── LibraryPanel.tsx       # PDF library list
│   │   ├── NotesPanel.tsx         # Notes list
│   │   ├── Sidebar.tsx            # Sidebar shell + tabs
│   │   └── StatsPanel.tsx         # Reading statistics + chart
│   ├── toolbar/
│   │   ├── SearchOverlay.tsx      # Search bar overlay
│   │   └── Toolbar.tsx            # Top toolbar
│   └── ui/
│       ├── Button.tsx             # Button + IconButton
│       ├── Modal.tsx              # Animated modal
│       ├── Slider.tsx             # Range slider
│       └── Toast.tsx              # Toast notifications
├── hooks/
│   ├── useAutoScroll.ts     # Auto-scroll to current line
│   ├── useBookmarks.ts      # Bookmark CRUD
│   ├── useExport.ts         # Export progress/notes/bookmarks
│   ├── useFullscreen.ts     # Fullscreen API
│   ├── useKeyboard.ts       # Global keyboard shortcuts
│   ├── useNotes.ts          # Notes CRUD + Markdown export
│   ├── usePDFLoader.ts      # Upload, extract, cache PDF
│   ├── useReadingTimer.ts   # Session elapsed timer
│   ├── useSearch.ts         # Full-text search
│   └── useTTS.ts            # TTS engine controller
├── lib/
│   ├── idb.ts               # IndexedDB storage (PDF binary + extracted text)
│   ├── pdf-extractor.ts     # PDF.js text extraction + line grouping
│   └── tts-engine.ts        # SpeechSynthesis engine class
├── store/
│   └── index.ts             # Zustand store (all slices persisted)
├── types/
│   └── index.ts             # All TypeScript types
└── utils/
    ├── cn.ts                # clsx + tailwind-merge helper
    └── format.ts            # Bytes, time, date formatters
```

---

## Tech Stack

| Package | Purpose |
|---------|---------|
| Next.js 15 | App Router, SSR/static |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| PDF.js (pdfjs-dist) | PDF text extraction |
| Web Speech API | Text-to-speech (built-in browser) |
| Framer Motion | Animations |
| Zustand | Global state + localStorage persistence |
| React Dropzone | Drag & drop upload |
| IDB | IndexedDB wrapper for PDF storage |
| Lucide React | Icons |

---

## Design System

- **Background:** `#0F0F11` (void black)
- **Surface:** `#1C1C22`
- **Elevated:** `#2A2A35`
- **Accent:** `#6366F1` (indigo)
- **Text Primary:** `#E2E8F0`
- **Font (UI):** Inter
- **Font (Reader):** Lora (serif) / Inter (sans)
- **Effects:** Glassmorphism, soft shadows, smooth Framer Motion transitions

---

## Browser Support

Requires a modern browser with Web Speech API support:
- Chrome 33+ (best TTS voice selection)
- Edge 14+
- Safari 14.1+
- Firefox (limited TTS voices)

> **Note:** TTS voice availability depends on the operating system. Chrome on Windows/macOS typically has the richest voice selection.

---

## License

MIT
