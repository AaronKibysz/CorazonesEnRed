import type { LucideIcon } from 'lucide-react'
import { Inbox } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '../../lib/utils'

interface PropsEstadoVacio {
  titulo: string
  descripcion?: string
  icono?: LucideIcon
  accion?: ReactNode
  className?: string
}

/** Estado vacío diseñado: icono, título, descripción y acción opcional. */
export function EstadoVacio({ titulo, descripcion, icono: Icono = Inbox, accion, className }: PropsEstadoVacio) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-surface-alt px-6 py-14 text-center',
        className,
      )}
    >
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
        <Icono aria-hidden className="h-6 w-6" />
      </span>
      <h3 className="text-h3 font-semibold text-foreground">{titulo}</h3>
      {descripcion ? (
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{descripcion}</p>
      ) : null}
      {accion ? <div className="mt-5">{accion}</div> : null}
    </div>
  )
}
