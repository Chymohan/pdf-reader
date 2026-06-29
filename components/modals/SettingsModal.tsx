'use client'

import { Modal } from '@/components/ui/Modal'
import { Slider } from '@/components/ui/Slider'
import { useAppStore } from '@/store'
import { cn } from '@/utils/cn'
import type { ReadingMode } from '@/types'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
}

const MODES: { id: ReadingMode; label: string; preview: string }[] = [
  { id: 'dark', label: 'Dark', preview: 'bg-void border-border' },
  { id: 'sepia', label: 'Sepia', preview: 'bg-sepia border-amber-300' },
  { id: 'kindle', label: 'Kindle', preview: 'bg-kindle border-stone-300' },
  { id: 'focus', label: 'Focus', preview: 'bg-void border-accent' },
]

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { settings, updateSettings } = useAppStore()

  return (
    <Modal open={open} onClose={onClose} title="Reader Settings" size="sm">
      <div className="flex flex-col gap-5">
        {/* Reading Mode */}
        <div>
          <p className="text-xs text-text-muted font-medium mb-2.5">Reading Mode</p>
          <div className="grid grid-cols-4 gap-2">
            {MODES.map(({ id, label, preview }) => (
              <button
                key={id}
                onClick={() => updateSettings({ readingMode: id })}
                className={cn(
                  'flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all',
                  settings.readingMode === id
                    ? 'border-accent bg-accent/8'
                    : 'border-border hover:border-border/80 bg-elevated'
                )}
                aria-pressed={settings.readingMode === id}
                aria-label={`${label} mode`}
              >
                <div className={cn('w-full h-6 rounded-md border', preview)} />
                <span className="text-[10px] text-text-secondary">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Font Family */}
        <div>
          <p className="text-xs text-text-muted font-medium mb-2.5">Font</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'serif' as const, label: 'Serif', sample: 'Lora' },
              { id: 'sans' as const, label: 'Sans', sample: 'Inter' },
            ].map(({ id, label, sample }) => (
              <button
                key={id}
                onClick={() => updateSettings({ fontFamily: id })}
                className={cn(
                  'py-2 px-3 rounded-xl border-2 transition-all text-left',
                  settings.fontFamily === id
                    ? 'border-accent bg-accent/8'
                    : 'border-border bg-elevated hover:border-border/80'
                )}
                aria-pressed={settings.fontFamily === id}
              >
                <p
                  className={cn('text-base text-text-primary', id === 'serif' ? 'font-serif' : 'font-sans')}
                >
                  Aa
                </p>
                <p className="text-[10px] text-text-muted mt-0.5">{label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Font Size */}
        <Slider
          label="Font Size"
          value={settings.fontSize}
          onChange={(v) => updateSettings({ fontSize: Math.round(v) })}
          min={12}
          max={28}
          step={1}
          displayValue={`${settings.fontSize}px`}
        />

        {/* Line Height */}
        <Slider
          label="Line Spacing"
          value={settings.lineHeight}
          onChange={(v) => updateSettings({ lineHeight: parseFloat(v.toFixed(1)) })}
          min={1.2}
          max={2.5}
          step={0.1}
          displayValue={settings.lineHeight.toFixed(1)}
        />

        {/* Toggles */}
        <div className="flex flex-col gap-3">
          {[
            { key: 'autoScroll' as const, label: 'Auto-scroll to current line' },
            { key: 'showLineNumbers' as const, label: 'Show line numbers' },
            { key: 'showProgress' as const, label: 'Show reading progress' },
            { key: 'autoHighlightParagraph' as const, label: 'Dim other lines (focus)' },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center justify-between cursor-pointer gap-3">
              <span className="text-sm text-text-secondary">{label}</span>
              <div
                role="switch"
                aria-checked={settings[key] as boolean}
                onClick={() => updateSettings({ [key]: !(settings[key] as boolean) })}
                className={cn(
                  'relative w-9 h-5 rounded-full border transition-all cursor-pointer',
                  settings[key]
                    ? 'bg-accent border-accent'
                    : 'bg-elevated border-border'
                )}
              >
                <div
                  className={cn(
                    'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200',
                    settings[key] ? 'left-[18px]' : 'left-0.5'
                  )}
                />
              </div>
            </label>
          ))}
        </div>
      </div>
    </Modal>
  )
}
