import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { cn } from '../../lib/utils'

const variantesBoton = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variante: {
        primario: 'bg-brand-600 text-white shadow-xs hover:bg-brand-700 active:bg-brand-800',
        secundario:
          'bg-blue-brand-700 text-white shadow-xs hover:bg-blue-brand-800 active:bg-blue-brand-900',
        contorno:
          'border border-border-strong bg-white text-neutral-900 hover:bg-neutral-50 active:bg-neutral-100',
        fantasma: 'text-neutral-700 hover:bg-neutral-100 active:bg-neutral-200',
        enlace: 'text-brand-600 underline-offset-4 hover:underline',
        peligro: 'bg-destructive text-white shadow-xs hover:opacity-90',
      },
      tamano: {
        sm: 'h-9 px-3 text-xs',
        md: 'h-10 px-4',
        lg: 'h-12 px-6 text-base',
      },
    },
    defaultVariants: {
      variante: 'primario',
      tamano: 'md',
    },
  },
)

export interface PropsBoton
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof variantesBoton> {
  children?: ReactNode
}

/** Botón del sistema de diseño. En React 19 `ref` es una prop normal. */
export function Boton({ className, variante, tamano, ...props }: PropsBoton) {
  return <button className={cn(variantesBoton({ variante, tamano }), className)} {...props} />
}
