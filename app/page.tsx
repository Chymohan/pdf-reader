'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/store'
import dynamic from 'next/dynamic'

const AppShell = dynamic(() => import('@/components/AppShell').then((mod) => mod.AppShell), {
  ssr: false,
})

export default function Home() {
  const { setAvailableVoices } = useAppStore()

  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices()
      if (voices.length > 0) setAvailableVoices(voices)
    }

    loadVoices()
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices)
  }, [setAvailableVoices])

  return <AppShell />
}
