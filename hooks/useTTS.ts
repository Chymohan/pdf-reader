'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useAppStore } from '@/store'
import { getTTSEngine, destroyTTSEngine } from '@/lib/tts-engine'
import type { TextLine } from '@/types'

export function useTTS(lines: TextLine[]) {
  const {
    voiceSettings,
    playbackState,
    setPlaybackState,
    setCurrentLine,
    setCurrentPage,
    updatePdfProgress,
    activePdfId,
    recordWords,
    startSession,
    endSession,
  } = useAppStore()

  const engineRef = useRef(getTTSEngine(voiceSettings))
  const linesRef = useRef(lines)
  const sessionStartedRef = useRef(false)

  // Keep linesRef in sync
  useEffect(() => {
    linesRef.current = lines
  }, [lines])

  // Update engine settings when voice settings change
  useEffect(() => {
    engineRef.current.updateSettings(voiceSettings)
  }, [voiceSettings])

  // Load lines into engine when lines change
  useEffect(() => {
    if (lines.length === 0) return
    const { currentLineIndex } = useAppStore.getState()
    engineRef.current.load(
      lines.map((l) => l.text),
      currentLineIndex
    )
  }, [lines])

  // Subscribe to engine events
  useEffect(() => {
    const engine = engineRef.current

    const unsubscribe = engine.on((event) => {
      switch (event.type) {
        case 'line-start': {
          const idx = event.lineIndex ?? 0
          const line = linesRef.current[idx]
          if (line) {
            setCurrentLine(idx)
            setCurrentPage(line.pageNumber)
            if (activePdfId) {
              updatePdfProgress(activePdfId, idx, line.pageNumber)
            }
            recordWords(line.wordCount)
          }
          break
        }
        case 'start':
          setPlaybackState('playing')
          break
        case 'pause':
          setPlaybackState('paused')
          break
        case 'resume':
          setPlaybackState('playing')
          break
        case 'stop':
          setPlaybackState('stopped')
          if (sessionStartedRef.current) {
            endSession()
            sessionStartedRef.current = false
          }
          break
        case 'end':
          setPlaybackState('idle')
          if (sessionStartedRef.current) {
            endSession()
            sessionStartedRef.current = false
          }
          break
        case 'error':
          console.warn('TTS error:', event.error)
          break
      }
    })

    return unsubscribe
  }, [activePdfId, endSession, recordWords, setCurrentLine, setCurrentPage, setPlaybackState, updatePdfProgress])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      destroyTTSEngine()
    }
  }, [])

  const play = useCallback(
    (fromIndex?: number) => {
      if (lines.length === 0) return
      const engine = engineRef.current
      const { currentLineIndex } = useAppStore.getState()

      if (!sessionStartedRef.current && activePdfId) {
        startSession(activePdfId)
        sessionStartedRef.current = true
      }

      engine.load(lines.map((l) => l.text), fromIndex ?? currentLineIndex)
      engine.play(fromIndex ?? currentLineIndex)
      setPlaybackState('playing')
    },
    [lines, activePdfId, startSession, setPlaybackState]
  )

  const pause = useCallback(() => {
    engineRef.current.pause()
    setPlaybackState('paused')
  }, [setPlaybackState])

  const resume = useCallback(() => {
    engineRef.current.resume()
    setPlaybackState('playing')
  }, [setPlaybackState])

  const stop = useCallback(() => {
    engineRef.current.stop()
    setPlaybackState('stopped')
    if (sessionStartedRef.current) {
      endSession()
      sessionStartedRef.current = false
    }
  }, [setPlaybackState, endSession])

  const next = useCallback(() => {
    engineRef.current.next()
  }, [])

  const prev = useCallback(() => {
    engineRef.current.prev()
  }, [])

  const skipForward = useCallback((count = 10) => {
    engineRef.current.skipForward(count)
  }, [])

  const skipBackward = useCallback((count = 10) => {
    engineRef.current.skipBackward(count)
  }, [])

  const repeatLine = useCallback(() => {
    engineRef.current.repeatLine()
  }, [])

  const jumpTo = useCallback(
    (index: number) => {
      const wasPlaying = playbackState === 'playing'
      engineRef.current.jumpTo(index)
      if (!wasPlaying) {
        setCurrentLine(index)
        const line = lines[index]
        if (line) setCurrentPage(line.pageNumber)
      }
    },
    [playbackState, setCurrentLine, setCurrentPage, lines]
  )

  const previewVoice = useCallback(
    (text = 'Hello! This is a preview of the selected voice.') => {
      engineRef.current.speakText(text)
    },
    []
  )

  const togglePlay = useCallback(() => {
    if (playbackState === 'playing') {
      pause()
    } else if (playbackState === 'paused') {
      resume()
    } else {
      play()
    }
  }, [playbackState, pause, resume, play])

  return {
    play,
    pause,
    resume,
    stop,
    next,
    prev,
    skipForward,
    skipBackward,
    repeatLine,
    jumpTo,
    togglePlay,
    previewVoice,
    isPlaying: playbackState === 'playing',
    isPaused: playbackState === 'paused',
    isStopped: playbackState === 'stopped' || playbackState === 'idle',
  }
}
