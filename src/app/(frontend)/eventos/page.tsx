import { HandHeart } from 'lucide-react'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import config from '@payload-config'

import { TarjetaCampana } from '../../../components/public/TarjetaCampana'
import { EncabezadoSeccion, EstadoVacio, Ruta } from '../../../components/shared'

export const metadata: Metadata = {
  title: 'Eventos',
  description: 'Eventos solidarios de RED RE/MAX Mendoza Solidaria.',
}

export default async function PaginaEventos() {
  const payload = await getPayload({ config })
  const { docs: eventos } = await payload.find({
    collection: 'events',
    where: {
      and: [
        { estadoPublicacion: { equals: 'publicado' } },
        { visibilidadPublica: { equals: true } },
      ],
    },
    sort: '-fechaInicio',
    depth: 1,
    limit: 50,
    overrideAccess: false,
  })

  return (
    <div className="container-page py-10 lg:py-14">
      <Ruta elementos={[{ etiqueta: 'Inicio', href: '/' }, { etiqueta: 'Eventos' }]} className="mb-6" />

      <EncabezadoSeccion
        nivel="h1"
        antetitulo="Campañas"
        titulo="Eventos solidarios"
        descripcion="Conocé las campañas activas de la red, sus fechas y las oficinas que las sostienen."
      />

      {eventos.length === 0 ? (
        <EstadoVacio
          titulo="No hay eventos publicados por el momento"
          descripcion="Estamos preparando nuevas iniciativas solidarias."
          icono={HandHeart}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {eventos.map((evento, i) => (
            <TarjetaCampana key={evento.id} evento={evento} priority={i < 3} />
          ))}
        </div>
      )}
    </div>
  )
}
