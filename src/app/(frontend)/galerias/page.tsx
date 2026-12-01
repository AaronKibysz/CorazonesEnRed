import { Images } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'

import config from '@payload-config'

import { ImagenMedia } from '../../../components/shared/ImagenMedia'
import { EncabezadoSeccion, EstadoVacio, Ruta } from '../../../components/shared'
import { fechaLarga } from '../../../lib/fechas'

export const metadata: Metadata = {
  title: 'Galerías',
  description: 'Fotografías y videos de las campañas solidarias.',
}

export default async function PaginaGalerias() {
  const payload = await getPayload({ config })
  const { docs: galerias } = await payload.find({
    collection: 'galleries',
    where: { estado: { equals: 'publicado' } },
    sort: '-fecha',
    depth: 2,
    limit: 50,
    overrideAccess: false,
  })

  return (
    <div className="container-page py-10 lg:py-14">
      <Ruta elementos={[{ etiqueta: 'Inicio', href: '/' }, { etiqueta: 'Galerías' }]} className="mb-6" />

      <EncabezadoSeccion
        nivel="h1"
        antetitulo="Imágenes"
        titulo="Galerías"
        descripcion="Fotografías y videos de las campañas, contados por quienes las hacen."
      />

      {galerias.length === 0 ? (
        <EstadoVacio
          titulo="No hay galerías publicadas"
          descripcion="Próximamente compartiremos imágenes de nuestras campañas."
          icono={Images}
        />
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {galerias.map((galeria, i) => {
            const portada = galeria.portada ?? galeria.items?.[0]?.media ?? null
            const total = galeria.items?.length ?? 0
            return (
              <li key={galeria.id}>
                <Link
                  href={`/galerias/${galeria.id}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xs transition-all duration-200 hover:border-neutral-300 hover:shadow-md"
                >
                  <ImagenMedia
                    media={portada}
                    variante="mediana"
                    alt={galeria.titulo}
                    priority={i < 3}
                    contenedorClassName="h-52 overflow-hidden"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  <div className="flex flex-col p-5">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 font-medium capitalize">
                        {galeria.tipo ?? 'fotos'}
                      </span>
                      {galeria.fecha ? (
                        <span>
                          {fechaLarga(galeria.fecha)}
                        </span>
                      ) : null}
                    </div>
                    <h2 className="mt-2 font-display text-lg font-bold text-foreground transition-colors group-hover:text-brand-700">
                      {galeria.titulo}
                    </h2>
                    {galeria.descripcion ? (
                      <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{galeria.descripcion}</p>
                    ) : null}
                    <span className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-brand-600">
                      {total} {total === 1 ? 'archivo' : 'archivos'}
                      <span aria-hidden className="transition-transform duration-200 group-hover:translate-x-1">
                        →
                      </span>
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
