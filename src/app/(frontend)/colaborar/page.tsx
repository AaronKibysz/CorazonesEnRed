import { HandHeart, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import config from '@payload-config'

import { ListadoPuntos, type PuntoColaboracion } from '../../../components/public/ListadoPuntos'
import { EncabezadoSeccion, EstadoVacio, Ruta } from '../../../components/shared'

export const metadata: Metadata = {
  title: 'Dónde colaborar',
  description: 'Puntos de recepción de donaciones de RED RE/MAX Mendoza Solidaria.',
}

export default async function PaginaColaborar() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'reception-points',
    where: { activo: { equals: true } },
    sort: 'nombre',
    depth: 1,
    limit: 100,
    overrideAccess: false,
  })
  const puntos = docs as unknown as PuntoColaboracion[]

  return (
    <div className="container-page py-10 lg:py-14">
      <Ruta elementos={[{ etiqueta: 'Inicio', href: '/' }, { etiqueta: 'Dónde colaborar' }]} className="mb-6" />

      <EncabezadoSeccion
        nivel="h1"
        antetitulo="Colaborá"
        titulo="Dónde colaborar"
        descripcion="Encontrá el punto de recepción más cercano para dejar tu donación. Filtrá por tipo, buscá por dirección o ciudad."
      />

      {puntos.length === 0 ? (
        <EstadoVacio
          titulo="No hay puntos de recepción activos"
          descripcion="Próximamente habilitaremos nuevos puntos de donación en toda la red."
          icono={HandHeart}
        />
      ) : (
        <ListadoPuntos puntos={puntos} />
      )}

      <section aria-label="Cómo colaborar" className="mt-14 rounded-2xl border border-border bg-surface-alt p-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-display text-sm font-bold text-brand-700">
              1
            </span>
            <h2 className="mt-3 font-display text-base font-bold text-foreground">Elegí un punto</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Buscá el punto de recepción más cercano a tu casa o trabajo.
            </p>
          </div>
          <div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-display text-sm font-bold text-brand-700">
              2
            </span>
            <h2 className="mt-3 font-display text-base font-bold text-foreground">Revisá lo que necesitan</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Cada campaña indica los artículos que recibe y sus condiciones.
            </p>
          </div>
          <div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-display text-sm font-bold text-brand-700">
              3
            </span>
            <h2 className="mt-3 font-display text-base font-bold text-foreground">Dejá tu donación</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              Acercate dentro del horario indicado. ¡Gracias por sumarte!
            </p>
          </div>
        </div>
        <p className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin aria-hidden className="h-4 w-4 text-brand-500" />
          ¿No encontrás un punto cerca? Consultá en tu oficina RE/MAX más cercana.
        </p>
      </section>
    </div>
  )
}
