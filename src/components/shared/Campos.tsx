import type { InputHTMLAttributes } from 'react'

import { cn } from '../../lib/utils'

const clasesCampo =
  'w-full rounded-md border border-border-strong bg-white px-3.5 py-2.5 text-sm text-foreground placeholder:text-neutral-400 transition-colors duration-150 focus:border-brand-500 focus:outline-2 focus:outline-offset-1 focus:outline-ring disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500'

export interface PropsCampo extends InputHTMLAttributes<HTMLInputElement> {
  /** Mensaje de ayuda o de error debajo del campo. */
  mensaje?: string
  /** Variante de error: aplica estilo y rol semántico. */
  esError?: boolean
}

export function Input({ className, mensaje, esError, id, ...props }: PropsCampo) {
  const idCampo = id ?? props.name
  const idMensaje = mensaje ? `${idCampo}-mensaje` : undefined
  return (
    <div>
      <input
        id={idCampo}
        aria-invalid={esError || undefined}
        aria-describedby={idMensaje}
        className={cn(clasesCampo, esError && 'border-brand-500 focus:border-brand-600', className)}
        {...props}
      />
      {mensaje ? (
        <p
          id={idMensaje}
          className={cn(
            'mt-1.5 text-xs leading-relaxed',
            esError ? 'text-brand-700' : 'text-muted-foreground',
          )}
        >
          {mensaje}
        </p>
      ) : null}
    </div>
  )
}
