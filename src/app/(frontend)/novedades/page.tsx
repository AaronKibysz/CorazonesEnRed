import { Newspaper } from 'lucide-react'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import config from '@payload-config'

import {
  entradaDesdeNovedad,
  TarjetaEditorial,
} from '../../../components/public/TarjetaEditorial'
import { EncabezadoSeccion, EstadoVacio, Ruta } from '../../../components/shared'
import type { EventUpdate } from '../../../payload-types'

export const metadata: Metadata = {
  title: 'Novedades',
  description: 'Avances y novedades de las campañas solidarias.',
}

export default async function PaginaNovedades() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'event-updates',
    where: { estadoPublicacion: { equals: 'publicado' } },
    sort: '-fecha',
    depth: 1,
    limit: 50,
    overrideAccess: false,
  })
  const entradas = (docs as EventUpdate[]).map((n) => entradaDesdeNovedad(n))

  return (
    <div className="container-page py-10 lg:py-14">
      <Ruta elementos={[{ etiqueta: 'Inicio', href: '/' }, { etiqueta: 'Novedades' }]} className="mb-6" />

      <EncabezadoSeccion
        nivel="h1"
        antetitulo="Actualidad"
        titulo="Novedades"
        descripcion="Avances, hitos y noticias de las campañas en curso."
      />

      {entradas.length === 0 ? (
        <EstadoVacio
          titulo="No hay novedades publicadas"
          descripcion="Las oficinas están preparando contenido nuevo."
          icono={Newspaper}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {entradas.map((entrada, i) => (
            <TarjetaEditorial key={entrada.id} entrada={entrada} priority={i < 3} />
          ))}
        </div>
      )}
    </div>
  )
}
