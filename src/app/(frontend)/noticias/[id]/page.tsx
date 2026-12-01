import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'

import { DetallePublicacion } from '../../../../components/public/DetallePublicacion'
import type { News } from '../../../../payload-types'

interface Props {
  params: Promise<{ id: string }>
}

async function buscarNoticia(id: string): Promise<News | undefined> {
  const numerico = Number(id)
  if (!Number.isInteger(numerico)) return undefined
  const payload = await getPayload({ config })
  try {
    return await payload.findByID({
      collection: 'news',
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
  const noticia = await buscarNoticia(id)
  if (!noticia) return { title: 'Noticia' }
  return { title: noticia.titulo, description: noticia.descripcion ?? undefined }
}

export default async function PaginaNoticia({ params }: Props) {
  const { id } = await params
  const noticia = await buscarNoticia(id)
  if (!noticia || noticia.estadoPublicacion !== 'publicado') notFound()

  return (
    <DetallePublicacion
      titulo={noticia.titulo}
      descripcion={noticia.descripcion}
      fecha={noticia.fecha ?? noticia.createdAt}
      oficina={typeof noticia.oficina === 'object' ? noticia.oficina : null}
      imagen={noticia.imagenPrincipal}
      contenido={noticia.contenido}
      evento={typeof noticia.evento === 'object' ? noticia.evento : null}
      seccion={{ etiqueta: 'Noticias', href: '/noticias' }}
    />
  )
}
