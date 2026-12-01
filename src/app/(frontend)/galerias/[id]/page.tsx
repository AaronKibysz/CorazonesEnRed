import { ChevronLeft, Images } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'

import { VisorGaleria, type ItemGaleria } from '../../../../components/public/VisorGaleria'
import { Ruta } from '../../../../components/shared/Ruta'
import { fechaLarga } from '../../../../lib/fechas'
import { urlMedia } from '../../../../lib/media'
import type { Gallery } from '../../../../payload-types'

interface Props {
  params: Promise<{ id: string }>
}

async function buscarGaleria(id: string): Promise<Gallery | undefined> {
  const numerico = Number(id)
  if (!Number.isInteger(numerico)) return undefined
  const payload = await getPayload({ config })
  try {
    return await payload.findByID({
      collection: 'galleries',
      id: numerico,
      depth: 2,
      overrideAccess: false,
    })
  } catch {
    return undefined
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const galeria = await buscarGaleria(id)
  if (!galeria) return { title: 'Galería' }
  return { title: galeria.titulo, description: galeria.descripcion ?? undefined }
}

export default async function PaginaGaleria({ params }: Props) {
  const { id } = await params
  const galeria = await buscarGaleria(id)
  if (!galeria || galeria.estado !== 'publicado') notFound()

  const items = (galeria.items ?? [])
    .slice()
    .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
    .map((item): ItemGaleria | null => {
      const media = item.media
      if (typeof media === 'number') return null
      const url = urlMedia(media, 'mediana') ?? urlMedia(media)
      if (!url) return null
      return {
        id: media.id,
        url,
        alt: media.alt ?? galeria.titulo,
        esVideo: media.tipo === 'video',
      }
    })
    .filter((x): x is ItemGaleria => x !== null)

  const oficina = typeof galeria.oficina === 'object' ? galeria.oficina : null

  return (
    <div className="container-page py-10 lg:py-14">
      <Ruta
        elementos={[
          { etiqueta: 'Inicio', href: '/' },
          { etiqueta: 'Galerías', href: '/galerias' },
          { etiqueta: galeria.titulo },
        ]}
        className="mb-6"
      />

      <header className="mb-8 max-w-3xl">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
          <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium capitalize">
            {galeria.tipo ?? 'fotos'}
          </span>
          {galeria.fecha ? (
            <span>
              {fechaLarga(galeria.fecha)}
            </span>
          ) : null}
          {oficina?.nombre ? <span>Por {oficina.nombre}</span> : null}
        </div>
        <h1 className="mt-3 font-display text-h1 font-bold text-foreground">{galeria.titulo}</h1>
        {galeria.descripcion ? (
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{galeria.descripcion}</p>
        ) : null}
      </header>

      {items.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border-strong bg-surface-alt px-6 py-14 text-center">
          <Images aria-hidden className="mb-4 h-8 w-8 text-neutral-400" />
          <p className="font-display text-base font-semibold text-foreground">
            Esta galería aún no tiene archivos
          </p>
        </div>
      ) : (
        <VisorGaleria items={items} etiqueta={galeria.titulo} />
      )}

      <Link
        href="/galerias"
        className="mt-10 inline-flex h-10 items-center gap-1 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft aria-hidden className="h-4 w-4" />
        Volver a galerías
      </Link>
    </div>
  )
}
