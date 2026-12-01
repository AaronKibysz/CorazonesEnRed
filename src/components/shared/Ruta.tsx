import { ChevronRight } from 'lucide-react'
import Link from 'next/link'

import { cn } from '../../lib/utils'

interface ElementoRuta {
  etiqueta: string
  href?: string
}

/** Migas de pan (breadcrumbs) con navegación semántica. */
export function Ruta({ elementos, className }: { elementos: ElementoRuta[]; className?: string }) {
  return (
    <nav aria-label="Ruta de navegación" className={cn('text-sm text-muted-foreground', className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {elementos.map((el, i) => {
          const ultimo = i === elementos.length - 1
          return (
            <li key={`${el.etiqueta}-${i}`} className="flex items-center gap-1.5">
              {el.href && !ultimo ? (
                <Link href={el.href} className="transition-colors hover:text-brand-600">
                  {el.etiqueta}
                </Link>
              ) : (
                <span aria-current={ultimo ? 'page' : undefined} className="font-medium text-foreground">
                  {el.etiqueta}
                </span>
              )}
              {!ultimo ? <ChevronRight aria-hidden className="h-3.5 w-3.5 text-neutral-400" /> : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
