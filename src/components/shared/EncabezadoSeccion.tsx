import type { ReactNode } from 'react'

import { cn } from '../../lib/utils'

interface PropsEncabezadoSeccion {
  antetitulo?: string
  titulo: string
  descripcion?: string
  /** Acción alineada a la derecha (enlace o botón). */
  accion?: ReactNode
  className?: string
  /** Nivel del encabezado semántico (por defecto h2). */
  nivel?: 'h1' | 'h2' | 'h3'
}

/**
 * Encabezado editorial de sección: antetítulo + título + descripción opcional.
 * Da ritmo y jerarquía a las secciones del portal.
 */
export function EncabezadoSeccion({
  antetitulo,
  titulo,
  descripcion,
  accion,
  className,
  nivel = 'h2',
}: PropsEncabezadoSeccion) {
  const Etiqueta = nivel
  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
        className,
      )}
    >
      <div className="max-w-2xl">
        {antetitulo ? <p className="eyebrow mb-2">{antetitulo}</p> : null}
        <Etiqueta className="text-h2 font-bold text-foreground">{titulo}</Etiqueta>
        {descripcion ? (
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">{descripcion}</p>
        ) : null}
      </div>
      {accion ? <div className="shrink-0">{accion}</div> : null}
    </div>
  )
}
