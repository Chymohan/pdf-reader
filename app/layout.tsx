import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Lexis — PDF Reader',
  description: 'A premium PDF reader with text-to-speech, bookmarks, notes and more.',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.svg',
    apple: '/apple-touch-icon.png',
  },
  keywords: ['pdf reader', 'text to speech', 'tts', 'read aloud', 'pdf'],
}

export const viewport: Viewport = {
  themeColor: '#0F0F11',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
