import { Newspaper } from 'lucide-react'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import config from '@payload-config'

import {
  entradaDesdeNoticia,
  TarjetaEditorial,
} from '../../../components/public/TarjetaEditorial'
import { EncabezadoSeccion, EstadoVacio, Ruta } from '../../../components/shared'
import type { News } from '../../../payload-types'

export const metadata: Metadata = {
  title: 'Noticias',
  description: 'Noticias institucionales de RED RE/MAX Mendoza Solidaria.',
}

export default async function PaginaNoticias() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'news',
    where: { estadoPublicacion: { equals: 'publicado' } },
    sort: '-fecha',
    depth: 1,
    limit: 50,
    overrideAccess: false,
  })
  const entradas = (docs as News[]).map((n) => entradaDesdeNoticia(n))

  return (
    <div className="container-page py-10 lg:py-14">
      <Ruta elementos={[{ etiqueta: 'Inicio', href: '/' }, { etiqueta: 'Noticias' }]} className="mb-6" />

      <EncabezadoSeccion
        nivel="h1"
        antetitulo="Institucional"
        titulo="Noticias"
        descripcion="Comunicados y noticias de la red."
      />

      {entradas.length === 0 ? (
        <EstadoVacio
          titulo="No hay noticias publicadas"
          descripcion="Próximamente publicaremos novedades institucionales."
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
