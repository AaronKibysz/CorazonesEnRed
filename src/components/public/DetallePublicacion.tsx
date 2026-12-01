import { RichText } from '@payloadcms/richtext-lexical/react'
import { Building2, CalendarDays, ChevronLeft } from 'lucide-react'
import Link from 'next/link'

import { fechaLarga } from '../../lib/fechas'
import type { Event, News } from '../../payload-types'
import type { RelacionMedia } from '../../lib/media'
import { ImagenMedia } from '../shared/ImagenMedia'
import { Ruta } from '../shared/Ruta'

interface PropsDetallePublicacion {
  titulo: string
  descripcion?: string | null
  fecha: string
  oficina: { nombre: string } | null
  imagen?: RelacionMedia
  contenido?: News['contenido']
  evento: Pick<Event, 'nombre' | 'slug'> | null
  /** Sección de origen: aparece en la ruta de migas y en el enlace de vuelta. */
  seccion: { etiqueta: string; href: string }
}

/** Cuerpo de una noticia o novedad publicada: cabecera, imagen, contenido y campaña relacionada. */
export function DetallePublicacion({
  titulo,
  descripcion,
  fecha,
  oficina,
  imagen,
  contenido,
  evento,
  seccion,
}: PropsDetallePublicacion) {
  return (
    <article className="container-page max-w-3xl py-10 lg:py-14">
      <Ruta
        elementos={[
          { etiqueta: 'Inicio', href: '/' },
          { etiqueta: seccion.etiqueta, href: seccion.href },
          { etiqueta: titulo },
        ]}
        className="mb-6"
      />

      <header>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays aria-hidden className="h-4 w-4 text-brand-500" />
            {fechaLarga(fecha)}
          </span>
          {oficina ? (
            <span className="flex items-center gap-1.5">
              <Building2 aria-hidden className="h-4 w-4 text-blue-brand-600" />
              {oficina.nombre}
            </span>
          ) : null}
        </div>
        <h1 className="mt-3 font-display text-h1 font-bold text-foreground">{titulo}</h1>
        {descripcion ? (
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{descripcion}</p>
        ) : null}
      </header>

      {imagen ? (
        <div className="mt-8 overflow-hidden rounded-xl border border-border">
          <ImagenMedia
            media={imagen}
            variante="mediana"
            alt={titulo}
            priority
            contenedorClassName="h-64 sm:h-80"
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
      ) : null}

      {contenido ? (
        <div className="prose prose-neutral mt-8 max-w-none prose-headings:font-display prose-headings:font-bold prose-a:text-brand-600 prose-img:rounded-xl">
          <RichText data={contenido} />
        </div>
      ) : null}

      {evento ? (
        <div className="mt-10 rounded-xl border border-border bg-surface-alt p-5">
          <p className="text-sm font-semibold text-foreground">Campaña relacionada</p>
          <Link
            href={`/eventos/${evento.slug}`}
            className="mt-1.5 inline-flex items-center gap-1.5 font-medium text-brand-600 hover:underline"
          >
            {evento.nombre}
            <span aria-hidden>→</span>
          </Link>
        </div>
      ) : null}

      <Link
        href={seccion.href}
        className="mt-10 inline-flex h-10 items-center gap-1 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeft aria-hidden className="h-4 w-4" />
        Volver a {seccion.etiqueta.toLowerCase()}
      </Link>
    </article>
  )
}
