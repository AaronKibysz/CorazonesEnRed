import { cn } from '../../lib/utils'

/** Esqueleto de carga (skeleton) para estados de carga coherentes. */
export function Esqueleto({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('animate-pulse rounded-md bg-neutral-100', className)} {...props} />
}

/** Esqueleto de tarjeta de campaña. */
export function EsqueletoTarjeta() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <Esqueleto className="h-44 w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Esqueleto className="h-4 w-24" />
        <Esqueleto className="h-6 w-3/4" />
        <Esqueleto className="h-4 w-full" />
        <Esqueleto className="h-4 w-2/3" />
      </div>
    </div>
  )
}
