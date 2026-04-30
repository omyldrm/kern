import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'kern.',
  description: 'find your people. wear your world.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}
