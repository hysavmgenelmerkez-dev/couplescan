import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'CoupleScan - Discover Your Vibe Together',
  description: 'Upload your pics, get the full tea on your compatibility fr no cap',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
