'use client'

import { useState } from 'react'
import { Volume2, Mic, Play, X } from 'lucide-react'
import { useAppStore } from '@/store'
import { Slider } from '@/components/ui/Slider'
import { IconButton, Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'
import type { useTTS } from '@/hooks/useTTS'

interface VoiceSettingsPanelProps {
  onClose: () => void
  tts: ReturnType<typeof useTTS>
}

export function VoiceSettingsPanel({ onClose, tts }: VoiceSettingsPanelProps) {
  const { voiceSettings, availableVoices, updateVoiceSettings } = useAppStore()
  const [previewText] = useState('Hello! This is how your selected voice sounds.')

  // Group voices by language
  const groupedVoices = availableVoices.reduce<Record<string, SpeechSynthesisVoice[]>>((acc, v) => {
    const lang = v.lang.split('-')[0].toUpperCase()
    if (!acc[lang]) acc[lang] = []
    acc[lang].push(v)
    return acc
  }, {})

  const langCodes = Object.keys(groupedVoices).sort()

  return (
    <div className="glass rounded-2xl shadow-glass border border-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Mic className="w-4 h-4 text-accent" />
          <span className="text-sm font-semibold text-text-primary">Voice Settings</span>
        </div>
        <IconButton label="Close" size="sm" onClick={onClose}>
          <X className="w-4 h-4" />
        </IconButton>
      </div>

      <div className="p-4 flex flex-col gap-5">
        {/* Voice selector */}
        <div className="flex flex-col gap-2">
          <label className="text-xs text-text-muted font-medium">Voice</label>
          <div className="relative">
            <select
              value={voiceSettings.voiceURI}
              onChange={(e) => updateVoiceSettings({ voiceURI: e.target.value })}
              className={cn(
                'w-full appearance-none bg-elevated border border-border rounded-xl',
                'px-3 py-2 pr-8 text-sm text-text-primary',
                'focus:outline-none focus:border-accent transition-colors cursor-pointer'
              )}
              aria-label="Select voice"
            >
              <option value="">Default voice</option>
              {langCodes.map((lang) => (
                <optgroup key={lang} label={lang}>
                  {groupedVoices[lang].map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} {v.localService ? '(Local)' : '(Network)'}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-4 h-4 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="flex flex-col gap-4">
          <Slider
            label="Speed"
            value={voiceSettings.rate}
            onChange={(v) => updateVoiceSettings({ rate: v })}
            min={0.5}
            max={2.0}
            step={0.05}
            displayValue={`${voiceSettings.rate.toFixed(2)}×`}
          />
          <Slider
            label="Pitch"
            value={voiceSettings.pitch}
            onChange={(v) => updateVoiceSettings({ pitch: v })}
            min={0.5}
            max={2.0}
            step={0.05}
            displayValue={voiceSettings.pitch.toFixed(2)}
          />
          <Slider
            label="Volume"
            value={voiceSettings.volume}
            onChange={(v) => updateVoiceSettings({ volume: v })}
            min={0}
            max={1}
            step={0.05}
            displayValue={`${Math.round(voiceSettings.volume * 100)}%`}
          />
        </div>

        {/* Preview */}
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => tts.previewVoice(previewText)}
          icon={<Play className="w-3.5 h-3.5" />}
        >
          Preview Voice
        </Button>

        {/* Speed presets */}
        <div className="flex flex-col gap-1.5">
          <span className="text-xs text-text-muted">Speed presets</span>
          <div className="flex gap-2">
            {[0.75, 1.0, 1.25, 1.5, 1.75].map((rate) => (
              <button
                key={rate}
                onClick={() => updateVoiceSettings({ rate })}
                className={cn(
                  'flex-1 py-1.5 rounded-lg text-xs font-mono font-medium border transition-all',
                  voiceSettings.rate === rate
                    ? 'bg-accent/15 border-accent text-accent'
                    : 'bg-elevated border-border text-text-muted hover:border-accent/40 hover:text-text-primary'
                )}
              >
                {rate}×
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
