'use client'

import { useState, useCallback, useEffect } from 'react'

export function useFullscreen(elementRef?: React.RefObject<HTMLElement | null>) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const enter = useCallback(async () => {
    try {
      const el = elementRef?.current ?? document.documentElement
      await el.requestFullscreen()
    } catch {
      // Fullscreen not supported or denied
    }
  }, [elementRef])

  const exit = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      }
    } catch {
      // ignore
    }
  }, [])

  const toggle = useCallback(async () => {
    if (isFullscreen) await exit()
    else await enter()
  }, [isFullscreen, enter, exit])

  return { isFullscreen, enter, exit, toggle }
}
