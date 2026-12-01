import { Building2, CalendarDays } from 'lucide-react'
import Link from 'next/link'

import { fechaLarga } from '../../lib/fechas'
import type { EventUpdate, News } from '../../payload-types'
import { cn } from '../../lib/utils'
import { ImagenMedia } from '../shared/ImagenMedia'

/** Noticia o novedad normalizada a la forma de la tarjeta editorial. */
export interface EntradaEditorial {
  id: number | string
  titulo: string
  resumen?: string | null
  fecha?: string | null
  imagen: Parameters<typeof ImagenMedia>[0]['media']
  oficina?: { nombre: string } | number | null
  href: string
}

export function entradaDesdeNovedad(n: EventUpdate, oficinaNombre?: string): EntradaEditorial {
  const oficina = typeof n.oficina === 'object' ? n.oficina : null
  const primerArchivo = Array.isArray(n.media) ? n.media[0] : n.media
  return {
    id: n.id,
    titulo: n.titulo,
    resumen: n.descripcionCorta,
    fecha: n.fecha ?? n.createdAt,
    imagen: primerArchivo ?? null,
    oficina: oficina ?? (oficinaNombre ? { nombre: oficinaNombre } : null),
    href: `/novedades/${n.id}`,
  }
}

export function entradaDesdeNoticia(n: News): EntradaEditorial {
  const oficina = typeof n.oficina === 'object' ? n.oficina : null
  return {
    id: n.id,
    titulo: n.titulo,
    resumen: n.descripcion,
    fecha: n.fecha ?? n.createdAt,
    imagen: n.imagenPrincipal,
    oficina,
    href: `/noticias/${n.id}`,
  }
}

interface PropsTarjetaEditorial {
  entrada: EntradaEditorial
  /** Primera entrada: más grande (jerarquía editorial). */
  principal?: boolean
  priority?: boolean
}

/**
 * Tarjeta editorial de publicación: imagen, título, fecha, oficina y resumen.
 * Composición distinta a las tarjetas de campaña (ritmo visual).
 */
export function TarjetaEditorial({ entrada, principal = false, priority }: PropsTarjetaEditorial) {
  const oficina = typeof entrada.oficina === 'object' ? entrada.oficina : null
  const fecha = entrada.fecha ? fechaLarga(entrada.fecha) : null

  return (
    <Link
      href={entrada.href}
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xs transition-all duration-200 hover:border-neutral-300 hover:shadow-md',
        principal && 'sm:col-span-2 sm:flex-row',
      )}
    >
      <div className={cn('relative', principal ? 'sm:w-1/2' : '')}>
        <ImagenMedia
          media={entrada.imagen}
          variante="mediana"
          alt={entrada.titulo}
          priority={priority}
          contenedorClassName={cn('overflow-hidden', principal ? 'h-56 sm:h-full sm:min-h-64' : 'h-44')}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes={principal ? '(max-width: 640px) 100vw, 50vw' : '(max-width: 640px) 100vw, 33vw'}
        />
      </div>
      <div className={cn('flex flex-col p-5', principal && 'sm:w-1/2 sm:justify-center')}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {fecha ? (
            <span className="flex items-center gap-1.5">
              <CalendarDays aria-hidden className="h-3.5 w-3.5 text-brand-500" />
              {fecha}
            </span>
          ) : null}
          {oficina?.nombre ? (
            <span className="flex items-center gap-1.5">
              <Building2 aria-hidden className="h-3.5 w-3.5 text-blue-brand-600" />
              {oficina.nombre}
            </span>
          ) : null}
        </div>
        <h3
          className={cn(
            'mt-2 font-display font-bold text-foreground transition-colors group-hover:text-brand-700',
            principal ? 'text-h3 sm:text-h2' : 'text-lg',
          )}
        >
          {entrada.titulo}
        </h3>
        {entrada.resumen ? (
          <p className={cn('mt-2 text-sm leading-relaxed text-muted-foreground', !principal && 'line-clamp-3')}>
            {entrada.resumen}
          </p>
        ) : null}
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">
          Leer más
          <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
        </span>
      </div>
    </Link>
  )
}
