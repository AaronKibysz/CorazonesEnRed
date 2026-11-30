import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: {
    default: 'Corazones en RED',
    template: '%s · Corazones en RED',
  },
  description: 'Iniciativas solidarias de RED RE/MAX Mendoza Solidaria.',
}

export default function LayoutPublico({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR">
      <body>{children}</body>
    </html>
  )
}
