import { Building2, Mail, MapPin, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import config from '@payload-config'

import { EncabezadoSeccion, EstadoVacio, Ruta, Tarjeta } from '../../../components/shared'
import type { Oficina } from '../../../payload-types'

export const metadata: Metadata = {
  title: 'Nuestra red',
  description: 'Oficinas de RED RE/MAX Mendoza Solidaria.',
}

export default async function PaginaOficinas() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'oficinas',
    where: { activa: { equals: true } },
    sort: 'nombre',
    depth: 0,
    limit: 100,
    overrideAccess: false,
  })
  const oficinas = docs as Oficina[]

  return (
    <div className="container-page py-10 lg:py-14">
      <Ruta elementos={[{ etiqueta: 'Inicio', href: '/' }, { etiqueta: 'Nuestra red' }]} className="mb-6" />

      <EncabezadoSeccion
        nivel="h1"
        antetitulo="Corazones en RED"
        titulo="Nuestra red de oficinas"
        descripcion="Cada oficina sostiene campañas, puntos de recepción e iniciativas en su territorio."
      />

      {oficinas.length === 0 ? (
        <EstadoVacio titulo="No hay oficinas activas" icono={Building2} />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {oficinas.map((oficina) => (
            <li key={oficina.id}>
              <Tarjeta className="flex h-full flex-col p-6 transition-colors hover:border-brand-300">
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600"
                  >
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-bold text-foreground">{oficina.nombre}</h2>
                    {oficina.ciudad ? (
                      <p className="mt-0.5 flex items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin aria-hidden className="h-3.5 w-3.5" />
                        {[oficina.direccion, oficina.ciudad].filter(Boolean).join(', ')}
                        {oficina.provincia ? ` · ${oficina.provincia}` : ''}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm text-muted-foreground">
                  {oficina.telefono ? (
                    <p className="flex items-center gap-2">
                      <Phone aria-hidden className="h-4 w-4 text-blue-brand-600" />
                      <a href={`tel:${oficina.telefono.replace(/\s/g, '')}`} className="hover:text-foreground">
                        {oficina.telefono}
                      </a>
                    </p>
                  ) : null}
                  {oficina.emailInstitucional ? (
                    <p className="flex items-center gap-2">
                      <Mail aria-hidden className="h-4 w-4 text-blue-brand-600" />
                      <a
                        href={`mailto:${oficina.emailInstitucional}`}
                        className="truncate hover:text-foreground"
                      >
                        {oficina.emailInstitucional}
                      </a>
                    </p>
                  ) : null}
                </div>
              </Tarjeta>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
