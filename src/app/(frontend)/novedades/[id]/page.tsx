import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'

import { DetallePublicacion } from '../../../../components/public/DetallePublicacion'
import type { EventUpdate } from '../../../../payload-types'

interface Props {
  params: Promise<{ id: string }>
}

async function buscarNovedad(id: string): Promise<EventUpdate | undefined> {
  const numerico = Number(id)
  if (!Number.isInteger(numerico)) return undefined
  const payload = await getPayload({ config })
  try {
    return await payload.findByID({
      collection: 'event-updates',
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
  const novedad = await buscarNovedad(id)
  if (!novedad) return { title: 'Novedad' }
  return { title: novedad.titulo, description: novedad.descripcionCorta ?? undefined }
}

export default async function PaginaNovedad({ params }: Props) {
  const { id } = await params
  const novedad = await buscarNovedad(id)
  if (!novedad || novedad.estadoPublicacion !== 'publicado') notFound()

  return (
    <DetallePublicacion
      titulo={novedad.titulo}
      descripcion={novedad.descripcionCorta}
      fecha={novedad.fecha ?? novedad.createdAt}
      oficina={typeof novedad.oficina === 'object' ? novedad.oficina : null}
      imagen={novedad.media?.[0]}
      contenido={novedad.contenido}
      evento={typeof novedad.evento === 'object' ? novedad.evento : null}
      seccion={{ etiqueta: 'Novedades', href: '/novedades' }}
    />
  )
}
