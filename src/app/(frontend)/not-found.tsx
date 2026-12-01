import { Compass } from 'lucide-react'
import Link from 'next/link'

import { EstadoVacio } from '../../components/shared/EstadoVacio'

/** Página no encontrada del portal. */
export default function NoEncontrado() {
  return (
    <div className="container-page py-20">
      <EstadoVacio
        titulo="No encontramos esa página"
        descripcion="El contenido puede haberse movido o ya no estar disponible. Explorá nuestras campañas desde el inicio."
        icono={Compass}
        accion={
          <Link
            href="/"
            className="inline-flex h-10 items-center rounded-md bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Volver al inicio
          </Link>
        }
      />
    </div>
  )
}
