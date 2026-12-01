'use client'

import { useEffect } from 'react'

import { Boton } from '../../components/shared/Boton'

/** Error global del portal: mensaje claro y reintento. */
export default function ErrorPagina({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error)
  }, [error])

  return (
    <div className="container-page flex flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow">Error</p>
      <h1 className="mt-3 font-display text-h2 font-bold text-foreground">
        Algo salió mal al cargar esta página
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Puede ser un problema temporal. Intentá de nuevo; si persiste, volvé a la portada.
      </p>
      <div className="mt-8 flex gap-3">
        <Boton onClick={reset}>Reintentar</Boton>
        <Boton variante="contorno" onClick={() => (window.location.href = '/')}>
          Ir a la portada
        </Boton>
      </div>
    </div>
  )
}
