'use client'

import { useEffect, useRef, useState } from 'react'
import { useAppStore } from '@/store'

export function useReadingTimer() {
  const { playbackState } = useAppStore()
  const [elapsed, setElapsed] = useState(0) // seconds
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startTimeRef = useRef<number | null>(null)
  const accumulatedRef = useRef(0)

  useEffect(() => {
    if (playbackState === 'playing') {
      startTimeRef.current = Date.now()
      intervalRef.current = setInterval(() => {
        if (startTimeRef.current) {
          const sessionElapsed = (Date.now() - startTimeRef.current) / 1000
          setElapsed(accumulatedRef.current + sessionElapsed)
        }
      }, 1000)
    } else if (playbackState === 'paused') {
      if (startTimeRef.current) {
        accumulatedRef.current += (Date.now() - startTimeRef.current) / 1000
        startTimeRef.current = null
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    } else if (playbackState === 'stopped' || playbackState === 'idle') {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      accumulatedRef.current = 0
      startTimeRef.current = null
      setElapsed(0)
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [playbackState])

  const minutes = Math.floor(elapsed / 60)
  const seconds = Math.floor(elapsed % 60)

  return {
    elapsed,
    formatted: `${minutes}:${seconds.toString().padStart(2, '0')}`,
    isActive: playbackState === 'playing',
  }
}
