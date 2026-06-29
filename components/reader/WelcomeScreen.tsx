'use client'

import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion } from 'framer-motion'
import { BookOpen, Upload, FileText, Zap, Headphones, BookMarked } from 'lucide-react'
import { usePDFLoader } from '@/hooks/usePDFLoader'
import { useAppStore } from '@/store'
import { cn } from '@/utils/cn'
import { formatBytes, formatRelativeTime, truncate } from '@/utils/format'

export function WelcomeScreen() {
  const { loadFromFile, loadPDFById, loading, progress, progressLabel, error, clearError } = usePDFLoader()
  const { pdfs } = useAppStore()

  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted[0]) loadFromFile(accepted[0])
    },
    [loadFromFile]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
    disabled: loading,
  })

  const recentPdfs = pdfs.slice(0, 5)

  return (
    <div className="h-full overflow-y-auto flex flex-col items-center justify-between px-3 py-6 sm:px-4 sm:py-8 lg:py-12">
      <div className="flex-1 w-full max-w-xl flex flex-col items-center justify-center py-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full flex flex-col items-center gap-6 sm:gap-8 lg:gap-10"
        >
        {/* Logo + headline */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-14 h-14 rounded-2xl bg-accent/15 border border-accent/25 flex items-center justify-center shadow-accent-glow">
            <BookOpen className="w-7 h-7 text-accent" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-text-primary tracking-tight">
              Lexis PDF Reader
            </h1>
            <p className="text-text-muted text-sm mt-1">
              Upload a PDF to read aloud with natural text-to-speech
            </p>
          </div>
        </div>

        {/* Drop zone */}
        <div className="w-full">
          {loading ? (
            <LoadingState progress={progress} label={progressLabel} />
          ) : (
            <div
              {...getRootProps()}
              className={cn(
                'relative w-full rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer',
                'flex flex-col items-center justify-center gap-4 p-6 sm:p-8 lg:p-10',
                isDragActive
                  ? 'border-accent bg-accent/8 shadow-accent-glow'
                  : 'border-border bg-surface/50 hover:border-accent/50 hover:bg-surface'
              )}
            >
              <input {...getInputProps()} aria-label="Upload PDF" />

              <motion.div
                animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className={cn(
                  'w-12 h-12 rounded-xl flex items-center justify-center transition-colors',
                  isDragActive ? 'bg-accent/20' : 'bg-elevated'
                )}
              >
                <Upload className={cn('w-6 h-6', isDragActive ? 'text-accent' : 'text-text-muted')} />
              </motion.div>

              <div className="text-center">
                <p className="text-text-primary font-medium text-sm">
                  {isDragActive ? 'Drop your PDF here' : 'Drag & drop a PDF here'}
                </p>
                <p className="text-text-muted text-xs mt-1">
                  or{' '}
                  <span className="text-accent hover:text-accent-light underline underline-offset-2">
                    browse files
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs text-text-secondary">
                <span className="flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5" /> PDF only
                </span>
                <span className="w-1 h-1 rounded-full bg-border" />
                <span>Works offline</span>
                <span className="w-1 h-1 rounded-full bg-border" />
                <span>No upload to server</span>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-between"
            >
              <p className="text-sm text-red-400">{error}</p>
              <button onClick={clearError} className="text-red-400/60 hover:text-red-400 text-xs ml-4">
                Dismiss
              </button>
            </motion.div>
          )}
        </div>

        {/* Recent PDFs */}
        {recentPdfs.length > 0 && !loading && (
          <div className="w-full">
            <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-3">
              Recent Documents
            </p>
            <div className="flex flex-col gap-2">
              {recentPdfs.map((pdf, i) => (
                <motion.button
                  key={pdf.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  onClick={() => loadPDFById(pdf.id)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface hover:bg-elevated border border-border hover:border-accent/30 transition-all group text-left"
                >
                  <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-text-primary font-medium truncate group-hover:text-accent transition-colors">
                      {truncate(pdf.name, 48)}
                    </p>
                    <p className="text-xs text-text-muted mt-0.5">
                      {pdf.pageCount} pages · {formatBytes(pdf.size)}
                      {pdf.lastReadAt && ` · ${formatRelativeTime(pdf.lastReadAt)}`}
                    </p>
                  </div>
                  {pdf.readingProgress > 0 && (
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="text-xs text-accent font-mono">{pdf.readingProgress}%</span>
                      <div className="w-12 h-1 bg-border rounded-full overflow-hidden">
                        <div
                          className="h-full bg-accent rounded-full"
                          style={{ width: `${pdf.readingProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Feature pills */}
        {!loading && (
          <div className="flex flex-wrap gap-2 justify-center">
            {[
              { icon: Headphones, label: 'Text-to-Speech' },
              { icon: BookMarked, label: 'Bookmarks & Notes' },
              { icon: Zap, label: 'Offline Ready' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-elevated border border-border text-xs text-text-secondary"
              >
                <Icon className="w-3.5 h-3.5 text-accent" />
                {label}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>

      {/* Footer */}
      {!loading && (
        <footer className="mt-12 pt-6 border-t border-border/40 w-full max-w-5xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-secondary shrink-0">
          <div className="flex flex-col items-center sm:items-start gap-1">
            <p>© {new Date().getFullYear()} Lexis PDF Reader. All rights reserved.</p>
            <p className="text-[10px] text-text-secondary/70">Your files never leave your device. All processing is offline and secure.</p>
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="text-text-secondary hover:text-text-primary transition-colors">Privacy</a>
            <span className="w-1.5 h-1.5 rounded-full bg-border/60" />
            <a href="#" className="text-text-secondary hover:text-text-primary transition-colors">Terms</a>
            <span className="w-1.5 h-1.5 rounded-full bg-border/60" />
            <a href="#" className="text-text-secondary hover:text-text-primary transition-colors">Feedback</a>
          </div>
        </footer>
      )}
    </div>
  )
}

function LoadingState({ progress, label }: { progress: number; label: string }) {
  return (
    <div className="w-full rounded-2xl border border-border bg-surface p-10 flex flex-col items-center gap-5">
      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        >
          <BookOpen className="w-6 h-6 text-accent" />
        </motion.div>
      </div>

      <div className="w-full flex flex-col gap-2">
        <div className="flex justify-between text-xs text-text-muted">
          <span>{label}</span>
          <span className="font-mono text-accent">{progress}%</span>
        </div>
        <div className="progress-bar-track h-1.5 w-full">
          <motion.div
            className="progress-bar-fill h-full"
            animate={{ width: `${progress}%` }}
            transition={{ ease: 'easeOut', duration: 0.3 }}
          />
        </div>
      </div>
    </div>
  )
}
