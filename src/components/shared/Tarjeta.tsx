import type { HTMLAttributes } from 'react'

import { cn } from '../../lib/utils'

/** Tarjeta base del sistema: superficie con borde sutil y radio coherente. */
export function Tarjeta({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-surface shadow-xs transition-shadow duration-200',
        className,
      )}
      {...props}
    />
  )
}


