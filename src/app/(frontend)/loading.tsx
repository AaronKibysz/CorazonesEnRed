import { Esqueleto, EsqueletoTarjeta } from '../../components/shared/Esqueleto'

/** Estado de carga del portal: secciones con esqueletos coherentes. */
export default function CargandoPagina() {
  return (
    <div className="container-page py-10 lg:py-14" aria-busy="true" aria-live="polite">
      <span className="sr-only">Cargando contenido…</span>
      <Esqueleto className="h-4 w-40" />
      <Esqueleto className="mt-6 h-10 w-72" />
      <Esqueleto className="mt-4 h-5 w-96 max-w-full" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <EsqueletoTarjeta key={i} />
        ))}
      </div>
    </div>
  )
}
