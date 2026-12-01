import type { HTMLAttributes } from 'react'

import { cn } from '../../lib/utils'

type Variante = 'brand' | 'azul' | 'neutral' | 'exito' | 'advertencia' | 'peligro'

const variantes: Record<Variante, string> = {
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
  azul: 'bg-blue-brand-50 text-blue-brand-700 ring-blue-brand-200',
  neutral: 'bg-neutral-100 text-neutral-700 ring-neutral-200',
  exito: 'bg-success-surface text-success ring-success/20',
  advertencia: 'bg-warning-surface text-warning ring-warning/20',
  peligro: 'bg-brand-50 text-brand-800 ring-brand-200',
}

export interface PropsInsignia extends HTMLAttributes<HTMLSpanElement> {
  variante?: Variante
}

/** Insignia (badge) para estados, categorías y metadatos. */
export function Insignia({ className, variante = 'neutral', ...props }: PropsInsignia) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        variantes[variante],
        className,
      )}
      {...props}
    />
  )
}
