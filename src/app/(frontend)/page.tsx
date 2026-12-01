import { ArrowRight, HandHeart, MapPin, Newspaper } from 'lucide-react'
import Link from 'next/link'
import { getPayload } from 'payload'

import config from '@payload-config'

import { HeroInicio } from '../../components/public/HeroInicio'
import { TarjetaCampana } from '../../components/public/TarjetaCampana'
import {
  entradaDesdeNovedad,
  entradaDesdeNoticia,
  TarjetaEditorial,
} from '../../components/public/TarjetaEditorial'
import { EncabezadoSeccion, EstadoVacio, Tarjeta } from '../../components/shared'

export default async function PaginaInicio() {
  const payload = await getPayload({ config })
  const ajustes = await payload.findGlobal({ slug: 'site-settings', depth: 1 })

  const [eventosRes, novedadesRes, noticiasRes, oficinasRes] = await Promise.all([
    payload.find({
      collection: 'events',
      where: {
        and: [
          { estadoPublicacion: { equals: 'publicado' } },
          { visibilidadPublica: { equals: true } },
        ],
      },
      sort: '-fechaInicio',
      depth: 1,
      limit: 7,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'event-updates',
      where: { estadoPublicacion: { equals: 'publicado' } },
      sort: '-fecha',
      depth: 1,
      limit: 4,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'news',
      where: { estadoPublicacion: { equals: 'publicado' } },
      sort: '-fecha',
      depth: 1,
      limit: 4,
      overrideAccess: false,
    }),
    payload.find({
      collection: 'oficinas',
      where: { activa: { equals: true } },
      sort: 'nombre',
      depth: 0,
      limit: 12,
      overrideAccess: false,
    }),
  ])

  const eventos = eventosRes.docs
  const oficinas = oficinasRes.docs

  // Mezcla ordenada de novedades y noticias para la sección editorial.
  const entradas = [
    ...novedadesRes.docs.map((n) => entradaDesdeNovedad(n)),
    ...noticiasRes.docs.map((n) => entradaDesdeNoticia(n)),
  ]
    .sort((a, b) => new Date(b.fecha ?? 0).getTime() - new Date(a.fecha ?? 0).getTime())
    .slice(0, 5)

  return (
    <>
      <HeroInicio hero={ajustes.hero ?? {}} />

      {/* --- Campañas destacadas: grilla con tarjeta principal -------------- */}
      <section aria-label="Campañas solidarias en curso" className="container-page py-16 lg:py-20">
        <EncabezadoSeccion
          antetitulo="Campañas"
          titulo="Campañas solidarias en curso"
          descripcion="Cada campaña es sostenida por una oficina de la red. Conocé los detalles, sumate y compartí."
          accion={
            <Link
              href="/eventos"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-border-strong bg-white px-4 text-sm font-semibold text-foreground transition-colors hover:bg-neutral-50"
            >
              Ver todas
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          }
        />

        {eventos.length === 0 ? (
          <EstadoVacio
            titulo="No hay campañas publicadas por el momento"
            descripcion="Estamos preparando nuevas iniciativas. Volvé pronto o acercate a una de nuestras oficinas."
            icono={HandHeart}
            accion={
              <Link
                href="/oficinas"
                className="inline-flex h-10 items-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Conocer la red
              </Link>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {eventos.map((evento, i) => (
              <TarjetaCampana key={evento.id} evento={evento} destacada={i === 0} priority={i < 3} />
            ))}
          </div>
        )}
      </section>

      {/* --- Novedades: composición editorial (principal + lista) ----------- */}
      <section aria-label="Lo último de la red" className="bg-surface-alt py-16 lg:py-20">
        <div className="container-page">
          <EncabezadoSeccion
            antetitulo="Novedades"
            titulo="Lo último de la red"
            descripcion="Noticias y avances de las campañas, publicados por las oficinas."
            accion={
              <div className="flex gap-2">
                <Link
                  href="/novedades"
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-border-strong bg-white px-4 text-sm font-semibold text-foreground transition-colors hover:bg-neutral-50"
                >
                  <Newspaper aria-hidden className="h-4 w-4" />
                  Novedades
                </Link>
                <Link
                  href="/noticias"
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-border-strong bg-white px-4 text-sm font-semibold text-foreground transition-colors hover:bg-neutral-50"
                >
                  Noticias
                </Link>
              </div>
            }
          />

          {entradas.length === 0 ? (
            <EstadoVacio
              titulo="Todavía no hay publicaciones"
              descripcion="Las oficinas están preparando contenido nuevo."
              icono={Newspaper}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {entradas.map((entrada, i) => (
                <TarjetaEditorial key={entrada.id} entrada={entrada} principal={i === 0} priority={i < 3} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* --- CTA colaborar --------------------------------------------------- */}
      <section aria-label="Dónde colaborar" className="container-page py-16 lg:py-20">
        <div className="overflow-hidden rounded-2xl bg-linear-to-r from-blue-brand-800 to-blue-brand-950 px-8 py-12 text-white shadow-lg sm:px-12">
          <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="eyebrow mb-2 text-brand-300">Dónde colaborar</p>
              <h2 className="font-display text-h2 font-bold text-white">
                ¿Querés donar? Encontrá el punto más cercano.
              </h2>
              <p className="mt-3 text-neutral-300">
                Puntos de recepción activos en toda la red, con direcciones y horarios actualizados.
              </p>
            </div>
            <Link
              href="/colaborar"
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-md bg-white px-6 text-sm font-semibold text-blue-brand-800 shadow-sm transition-colors hover:bg-neutral-100"
            >
              <MapPin aria-hidden className="h-4 w-4" />
              Ver puntos de recepción
            </Link>
          </div>
        </div>
      </section>

      {/* --- Nuestra red ------------------------------------------------------ */}
      <section aria-label="Nuestra red" className="container-page pb-16 lg:pb-20">
        <EncabezadoSeccion
          antetitulo="Nuestra red"
          titulo="Oficinas que hacen red"
          descripcion="La fuerza de Corazones en RED son sus oficinas y las personas que las forman."
          accion={
            <Link
              href="/oficinas"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-border-strong bg-white px-4 text-sm font-semibold text-foreground transition-colors hover:bg-neutral-50"
            >
              Ver la red completa
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          }
        />

        {oficinas.length === 0 ? (
          <EstadoVacio titulo="Próximamente sumaremos nuevas oficinas" />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {oficinas.map((oficina) => (
              <Tarjeta
                key={oficina.id}
                className="flex h-full flex-col items-center justify-center gap-1.5 p-5 text-center transition-colors hover:border-brand-300 hover:bg-brand-50/40"
              >
                <span className="font-display text-sm font-bold text-foreground">{oficina.nombre}</span>
                {oficina.ciudad ? (
                  <span className="text-xs text-muted-foreground">{oficina.ciudad}</span>
                ) : null}
              </Tarjeta>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
