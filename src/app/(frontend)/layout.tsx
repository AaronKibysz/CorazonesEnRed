import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { getPayload } from 'payload'

import config from '@payload-config'

import { SitioFooter } from '../../components/public/SitioFooter'
import { SitioHeader } from '../../components/public/SitioHeader'
import { claseTipografia } from '../../lib/tipografia'
import type { SiteSetting } from '../../payload-types'
import '../globals.css'

// Sin esto las páginas públicas se prerenderizan en el build y no reflejan lo publicado en el CMS hasta un nuevo deploy.
export const revalidate = 60

export const metadata: Metadata = {
  title: {
    default: 'Corazones en RED — RED RE/MAX Mendoza Solidaria',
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

export default async function LayoutPublico({ children }: { children: ReactNode }) {
  // El global puede no existir todavía (base recién migrada): se tolera.
  let ajustes: Partial<SiteSetting> = {}
  try {
    const payload = await getPayload({ config })
    ajustes = (await payload.findGlobal({ slug: 'site-settings', depth: 0 })) as Partial<SiteSetting>
  } catch {
    ajustes = {}
  }

  return (
    <html lang="es-AR" className={claseTipografia}>
      <body className="flex min-h-screen flex-col bg-background text-foreground antialiased">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:text-white"
        >
          Saltar al contenido
        </a>
        <SitioHeader />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <SitioFooter ajustes={ajustes} />
      </body>
    </html>
  )
}
