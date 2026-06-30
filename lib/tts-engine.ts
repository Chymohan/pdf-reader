import type { VoiceSettings } from '@/types'

export type TTSEventType =
  | 'start'
  | 'end'
  | 'pause'
  | 'resume'
  | 'stop'
  | 'error'
  | 'boundary'
  | 'line-start'
  | 'line-end'

export interface TTSEvent {
  type: TTSEventType
  lineIndex?: number
  charIndex?: number
  error?: string
}

type TTSListener = (event: TTSEvent) => void

// ─── TTS Engine ───────────────────────────────────────────────────────────────

export class TTSEngine {
  private utterance: SpeechSynthesisUtterance | null = null
  private lines: string[] = []
  private currentIndex: number = 0
  private settings: VoiceSettings
  private listeners: TTSListener[] = []
  private isActive: boolean = false
  private isPaused: boolean = false
  private isStopped: boolean = false

  constructor(settings: VoiceSettings) {
    this.settings = settings
  }

  // ── Event System ─────────────────────────────────────────────────────────────

  on(listener: TTSListener): () => void {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  private emit(event: TTSEvent) {
    this.listeners.forEach((l) => l(event))
  }

  // ── Settings ─────────────────────────────────────────────────────────────────

  updateSettings(settings: Partial<VoiceSettings>) {
    this.settings = { ...this.settings, ...settings }
    // If currently playing, we need to restart current line with new settings
    if (this.isActive && !this.isPaused) {
      const idx = this.currentIndex
      this.stopCurrent()
      this.currentIndex = idx
      this.speakLine(idx)
    }
  }

  // ── Core Playback ─────────────────────────────────────────────────────────────

  load(lines: string[], startIndex = 0) {
    this.lines = lines
    this.currentIndex = startIndex
    this.isActive = false
    this.isPaused = false
    this.isStopped = false
  }

  play(fromIndex?: number) {
    if (typeof fromIndex === 'number') {
      this.currentIndex = fromIndex
    }
    this.isStopped = false
    this.isPaused = false
    this.isActive = true
    window.speechSynthesis.cancel()
    this.speakLine(this.currentIndex)
  }

  pause() {
    if (!this.isActive) return
    this.isPaused = true
    window.speechSynthesis.pause()
    this.emit({ type: 'pause', lineIndex: this.currentIndex })
  }

  resume() {
    if (!this.isPaused) return
    this.isPaused = false
    // Chrome bug: speechSynthesis.resume() is unreliable
    // Re-speak from current line instead
    window.speechSynthesis.cancel()
    this.speakLine(this.currentIndex)
    this.emit({ type: 'resume', lineIndex: this.currentIndex })
  }

  stop() {
    this.isStopped = true
    this.isActive = false
    this.isPaused = false
    this.stopCurrent()
    this.emit({ type: 'stop', lineIndex: this.currentIndex })
  }

  next() {
    if (this.currentIndex < this.lines.length - 1) {
      this.stopCurrent()
      this.currentIndex++
      if (this.isActive) this.speakLine(this.currentIndex)
      else this.emit({ type: 'line-start', lineIndex: this.currentIndex })
    }
  }

  prev() {
    if (this.currentIndex > 0) {
      this.stopCurrent()
      this.currentIndex--
      if (this.isActive) this.speakLine(this.currentIndex)
      else this.emit({ type: 'line-start', lineIndex: this.currentIndex })
    }
  }

  skipForward(count = 5) {
    const next = Math.min(this.currentIndex + count, this.lines.length - 1)
    this.stopCurrent()
    this.currentIndex = next
    if (this.isActive) this.speakLine(this.currentIndex)
    else this.emit({ type: 'line-start', lineIndex: this.currentIndex })
  }

  skipBackward(count = 5) {
    const prev = Math.max(this.currentIndex - count, 0)
    this.stopCurrent()
    this.currentIndex = prev
    if (this.isActive) this.speakLine(this.currentIndex)
    else this.emit({ type: 'line-start', lineIndex: this.currentIndex })
  }

  repeatLine() {
    this.stopCurrent()
    if (this.isActive) this.speakLine(this.currentIndex)
  }

  jumpTo(index: number) {
    const clamped = Math.max(0, Math.min(index, this.lines.length - 1))
    const wasActive = this.isActive
    this.stopCurrent()
    this.currentIndex = clamped
    if (wasActive) this.speakLine(clamped)
    else this.emit({ type: 'line-start', lineIndex: clamped })
  }

  speakText(text: string) {
    this.stopCurrent()
    const utter = this.createUtterance(text)
    utter.onend = () => {}
    window.speechSynthesis.speak(utter)
  }

  get currentLineIndex() {
    return this.currentIndex
  }

  get playing() {
    return this.isActive && !this.isPaused
  }

  get paused() {
    return this.isPaused
  }

  // ── Private ───────────────────────────────────────────────────────────────────

  private stopCurrent() {
    window.speechSynthesis.cancel()
    this.utterance = null
  }

  private speakLine(index: number) {
    if (index >= this.lines.length || this.isStopped) {
      this.isActive = false
      this.emit({ type: 'end', lineIndex: index })
      return
    }

    const text = this.lines[index]
    if (!text?.trim()) {
      // Skip empty lines
      this.currentIndex++
      this.speakLine(this.currentIndex)
      return
    }

    this.emit({ type: 'line-start', lineIndex: index })

    const utter = this.createUtterance(text)

    utter.onstart = () => {
      this.emit({ type: 'start', lineIndex: index })
    }

    utter.onboundary = (e) => {
      this.emit({ type: 'boundary', lineIndex: index, charIndex: e.charIndex })
    }

    utter.onend = () => {
      if (this.isStopped || this.isPaused) return
      this.emit({ type: 'line-end', lineIndex: index })
      this.currentIndex++
      this.speakLine(this.currentIndex)
    }

    utter.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') return
      this.emit({ type: 'error', error: e.error, lineIndex: index })
      // Try to continue on non-fatal errors
      if (e.error !== 'synthesis-failed') {
        this.currentIndex++
        setTimeout(() => this.speakLine(this.currentIndex), 100)
      }
    }

    this.utterance = utter

    // Chrome sometimes doesn't fire if synth is in weird state
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel()
      setTimeout(() => window.speechSynthesis.speak(utter), 50)
    } else {
      window.speechSynthesis.speak(utter)
    }
  }

  private createUtterance(text: string): SpeechSynthesisUtterance {
    const utter = new SpeechSynthesisUtterance(text)
    utter.rate = this.settings.rate
    utter.pitch = this.settings.pitch
    utter.volume = this.settings.volume

    if (this.settings.voiceURI) {
      const voices = window.speechSynthesis.getVoices()
      const voice = voices.find((v) => v.voiceURI === this.settings.voiceURI)
      if (voice) utter.voice = voice
    }

    return utter
  }
}

// ─── Singleton Factory ────────────────────────────────────────────────────────

let engineInstance: TTSEngine | null = null

export function getTTSEngine(settings: VoiceSettings): TTSEngine {
  if (!engineInstance) {
    engineInstance = new TTSEngine(settings)
  }
  return engineInstance
}

export function destroyTTSEngine() {
  if (engineInstance) {
    engineInstance.stop()
    engineInstance = null
  }
}
