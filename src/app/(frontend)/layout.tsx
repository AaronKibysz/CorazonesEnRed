import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import '../globals.css'

export const metadata: Metadata = {
  title: {
    default: 'Corazones en RED',
    template: '%s · Corazones en RED',
  },
  description: 'Iniciativas solidarias de RED RE/MAX Mendoza Solidaria.',
  openGraph: {
    title: 'Corazones en RED',
    description: 'Iniciativas solidarias de RED RE/MAX Mendoza Solidaria.',
    locale: 'es_AR',
    type: 'website',
  },
}

export default function LayoutPublico({ children }: { children: ReactNode }) {
  return (
    <html lang="es-AR">
      <body className="min-h-screen bg-white text-slate-800 antialiased">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <a href="/" className="flex items-center gap-3" aria-label="Inicio - Corazones en RED">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logos/logo.jpeg" alt="Logo RED RE/MAX Mendoza Solidaria" className="h-10 w-auto" />
              <span className="text-lg font-semibold text-rose-700">Corazones en RED</span>
            </a>
            <nav aria-label="Principal" className="hidden gap-6 text-sm font-medium md:flex">
              <a href="/eventos" className="hover:text-rose-700">Eventos</a>
              <a href="/novedades" className="hover:text-rose-700">Novedades</a>
              <a href="/noticias" className="hover:text-rose-700">Noticias</a>
              <a href="/galerias" className="hover:text-rose-700">Galerías</a>
              <a href="/oficinas" className="hover:text-rose-700">Oficinas</a>
              <a href="/colaborar" className="hover:text-rose-700">Dónde colaborar</a>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-slate-600">
            <p>© RED RE/MAX Mendoza Solidaria. Todos los derechos reservados.</p>
          </div>
        </footer>
      </body>
    </html>
  )
}