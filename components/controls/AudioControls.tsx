'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play, Pause, Square, SkipBack, SkipForward,
  ChevronUp, ChevronDown, RotateCcw, Settings2,
} from 'lucide-react'
import { useAppStore } from '@/store'
import { useReadingTimer } from '@/hooks/useReadingTimer'
import { IconButton } from '@/components/ui/Button'
import { WaveAnimation } from './WaveAnimation'
import { VoiceSettingsPanel } from './VoiceSettingsPanel'
import { cn } from '@/utils/cn'
import type { useTTS } from '@/hooks/useTTS'

interface AudioControlsProps {
  tts: ReturnType<typeof useTTS>
}

export function AudioControls({ tts }: AudioControlsProps) {
  const [voiceOpen, setVoiceOpen] = useState(false)
  const { currentLineIndex, allLines, activePdfId, pdfs, settings } = useAppStore()
  const { formatted: timerFormatted, isActive: timerActive } = useReadingTimer()

  const lines = activePdfId ? allLines[activePdfId] ?? [] : []
  const pdf = pdfs.find((p) => p.id === activePdfId)
  const total = lines.length
  const progress = total > 0 ? Math.round((currentLineIndex / total) * 100) : 0
  const currentLine = lines[currentLineIndex]

  const isLight = settings.readingMode === 'sepia' || settings.readingMode === 'kindle'

  return (
    <>
      {/* Voice settings panel */}
      <AnimatePresence>
        {voiceOpen && (
          <div className="fixed bottom-24 left-0 right-0 z-40 flex justify-center px-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[340px] pointer-events-auto"
            >
              <VoiceSettingsPanel onClose={() => setVoiceOpen(false)} tts={tts} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main floating bar */}
      <div className="fixed bottom-3 left-0 right-0 z-30 flex justify-center px-2 sm:px-4 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[560px] pointer-events-auto"
          role="region"
          aria-label="Audio controls"
        >
        <div className="glass rounded-2xl shadow-glass overflow-hidden">
          {/* Progress bar */}
          <div className="h-0.5 w-full bg-white/5">
            <div
              className="h-full bg-gradient-to-r from-accent to-accent-light transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="px-3 py-2.5 flex flex-col gap-2 sm:px-4 sm:py-3 sm:flex-row sm:items-center sm:gap-3">
            {/* Wave + current text preview */}
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <WaveAnimation active={tts.isPlaying} bars={5} className="shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-text-primary truncate leading-tight">
                  {currentLine?.text ?? 'Ready to read'}
                </p>
                <p className="text-[10px] text-text-muted mt-0.5 tabular-nums">
                  {timerActive ? timerFormatted : `${progress}%`}
                  {pdf && ` · ${currentLineIndex + 1}/${total}`}
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-center gap-0.5 shrink-0 sm:justify-end">
              <IconButton
                label="Skip back 10 lines"
                size="sm"
                onClick={() => tts.skipBackward(10)}
              >
                <SkipBack className="w-3.5 h-3.5" />
              </IconButton>

              <IconButton
                label="Previous line"
                size="sm"
                onClick={tts.prev}
              >
                <ChevronUp className="w-4 h-4" />
              </IconButton>

              {/* Play / Pause */}
              <button
                onClick={tts.togglePlay}
                aria-label={tts.isPlaying ? 'Pause' : 'Play'}
                className={cn(
                  'w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-150',
                  'bg-accent hover:bg-accent-dim shadow-accent-glow',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-void'
                )}
              >
                {tts.isPlaying ? (
                  <Pause className="w-4 h-4 text-white fill-white" />
                ) : (
                  <Play className="w-4 h-4 text-white fill-white translate-x-0.5" />
                )}
              </button>

              <IconButton
                label="Next line"
                size="sm"
                onClick={tts.next}
              >
                <ChevronDown className="w-4 h-4" />
              </IconButton>

              <IconButton
                label="Skip forward 10 lines"
                size="sm"
                onClick={() => tts.skipForward(10)}
              >
                <SkipForward className="w-3.5 h-3.5" />
              </IconButton>

              <div className="w-px h-5 bg-border/60 mx-1" aria-hidden="true" />

              <IconButton
                label="Repeat line"
                size="sm"
                onClick={tts.repeatLine}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </IconButton>

              <IconButton
                label="Stop"
                size="sm"
                onClick={tts.stop}
                className={!tts.isStopped ? 'text-red-400 hover:text-red-300 hover:bg-red-500/10' : ''}
              >
                <Square className="w-3.5 h-3.5" />
              </IconButton>

              <IconButton
                label="Voice settings"
                size="sm"
                active={voiceOpen}
                onClick={() => setVoiceOpen((v) => !v)}
              >
                <Settings2 className="w-3.5 h-3.5" />
              </IconButton>
            </div>
          </div>
        </div>
        </motion.div>
      </div>
    </>
  )
}
