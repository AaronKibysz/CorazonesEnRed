import { CalendarDays, Building2 } from 'lucide-react'
import Link from 'next/link'

import { fechaCorta } from '../../lib/fechas'
import type { Event } from '../../payload-types'
import { cn } from '../../lib/utils'
import { InsigniaEstadoEvento } from '../shared/InsigniasEstado'
import { ImagenMedia } from '../shared/ImagenMedia'

interface PropsTarjetaCampana {
  evento: Event
  /** Variante destacada: composición horizontal y mayor protagonismo. */
  destacada?: boolean
  /** Prioridad de carga (para la primera tarjeta visible). */
  priority?: boolean
}

function formatearFechas(evento: Event): string | null {
  if (evento.fechaInicio) {
    const inicio = fechaCorta(evento.fechaInicio)
    if (evento.fechaFin) return `${inicio} — ${fechaCorta(evento.fechaFin)}`
    return inicio
  }
  if (evento.sinFechaInicio) return 'Fecha a confirmar'
  return null
}

/** Tarjeta de campaña con fotografía, estado y metadatos esenciales. */
export function TarjetaCampana({ evento, destacada = false, priority }: PropsTarjetaCampana) {
  const fechas = formatearFechas(evento)
  const oficina = typeof evento.oficinaResponsable === 'object' ? evento.oficinaResponsable : null

  const imagen = (
    <ImagenMedia
      media={evento.portada}
      variante="mediana"
      alt={evento.nombre}
      priority={priority}
      contenedorClassName={cn(
        'overflow-hidden',
        destacada ? 'h-56 sm:h-full sm:min-h-72' : 'h-48',
      )}
      className="object-cover transition-transform duration-500 group-hover:scale-105"
      sizes={destacada ? '(max-width: 1024px) 100vw, 50vw' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'}
    />
  )

  const cuerpo = (
    <div className={cn('flex flex-col p-5', destacada && 'sm:justify-center')}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <InsigniaEstadoEvento estado={evento.estadoEvento} />
        {evento.categoria && typeof evento.categoria === 'object' ? (
          <span className="text-xs font-medium text-blue-brand-700">{evento.categoria.nombre}</span>
        ) : null}
      </div>
      <h3
        className={cn(
          'font-display font-bold text-foreground transition-colors group-hover:text-brand-700',
          destacada ? 'text-h2' : 'text-lg',
        )}
      >
        {evento.nombre}
      </h3>
      {evento.resumenBreve ? (
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {evento.resumenBreve}
        </p>
      ) : null}
      <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
        {fechas ? (
          <p className="flex items-center gap-2">
            <CalendarDays aria-hidden className="h-3.5 w-3.5 text-brand-500" />
            {fechas}
          </p>
        ) : null}
        {oficina?.nombre ? (
          <p className="flex items-center gap-2">
            <Building2 aria-hidden className="h-3.5 w-3.5 text-blue-brand-600" />
            {oficina.nombre}
          </p>
        ) : null}
      </div>
      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">
        Ver campaña
        <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">→</span>
      </span>
    </div>
  )

  return (
    <Link
      href={`/eventos/${evento.slug}`}
      className={cn(
        'group flex overflow-hidden rounded-xl border border-border bg-surface shadow-xs transition-all duration-200 hover:border-neutral-300 hover:shadow-md',
        destacada ? 'flex-col sm:col-span-2 sm:flex-row' : 'flex-col',
      )}
    >
      <div className={cn(destacada && 'sm:w-1/2 sm:min-h-72')}>{imagen}</div>
      <div className={cn(destacada && 'sm:w-1/2')}>{cuerpo}</div>
    </Link>
  )
}
