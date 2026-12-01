import { Building2, CalendarDays, ChevronLeft, MapPin } from 'lucide-react'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'

import { ImagenMedia } from '../../../../components/shared/ImagenMedia'
import { InsigniaEstadoEvento } from '../../../../components/shared/InsigniasEstado'
import { Ruta } from '../../../../components/shared/Ruta'
import { fechaLarga } from '../../../../lib/fechas'
import type { Event } from '../../../../payload-types'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const evento = await buscarEvento(slug)
  if (!evento) return { title: 'Evento' }
  return {
    title: evento.nombre,
    description: evento.resumenBreve ?? undefined,
  }
}

async function buscarEvento(slug: string): Promise<Event | undefined> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'events',
    where: {
      and: [
        { slug: { equals: slug } },
        { estadoPublicacion: { equals: 'publicado' } },
        { visibilidadPublica: { equals: true } },
      ],
    },
    depth: 2,
    limit: 1,
    overrideAccess: false,
  })
  return docs[0]
}

export default async function PaginaEvento({ params }: Props) {
  const { slug } = await params
  const evento = await buscarEvento(slug)
  if (!evento) notFound()

  const oficina = typeof evento.oficinaResponsable === 'object' ? evento.oficinaResponsable : null
  const categoria = typeof evento.categoria === 'object' ? evento.categoria : null

  return (
    <article>
      {/* Cabecera editorial con fotografía */}
      <header className="relative overflow-hidden bg-neutral-950">
        <div aria-hidden className="absolute inset-0">
          <ImagenMedia
            media={evento.portada}
            variante="mediana"
            alt=""
            contenedorClassName="absolute inset-0"
            className="object-cover opacity-45"
            sizes="100vw"
            priority
          />
          <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-neutral-950/75 to-neutral-950/40" />
        </div>
        <div className="container-page relative pt-8 pb-14 sm:pb-16">
          <Ruta
            elementos={[
              { etiqueta: 'Inicio', href: '/' },
              { etiqueta: 'Eventos', href: '/eventos' },
              { etiqueta: evento.nombre },
            ]}
            className="mb-8 [&_span]:text-neutral-400 [&_a]:text-neutral-300"
          />
          <div className="max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <InsigniaEstadoEvento estado={evento.estadoEvento} />
              {categoria ? (
                <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  {categoria.nombre}
                </span>
              ) : null}
            </div>
            <h1 className="font-display text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl lg:text-h1">
              {evento.nombre}
            </h1>
            {evento.resumenBreve ? (
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-neutral-300">
                {evento.resumenBreve}
              </p>
            ) : null}
          </div>
        </div>
      </header>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-3 lg:py-14">
        {/* Contenido principal */}
        <div className="lg:col-span-2">
          {evento.descripcionCompleta ? (
            <div className="prose prose-neutral max-w-none prose-headings:font-display prose-headings:font-bold prose-a:text-brand-600 prose-img:rounded-xl">
              <RichText data={evento.descripcionCompleta} />
            </div>
          ) : (
            <p className="text-muted-foreground">Esta campaña aún no tiene descripción detallada.</p>
          )}

          {Array.isArray(evento.hitos) && evento.hitos.length > 0 ? (
            <section aria-labelledby="cronograma" className="mt-10">
              <h2 id="cronograma" className="font-display text-h3 font-bold text-foreground">
                Cronograma
              </h2>
              <ol className="mt-4 space-y-3 border-l-2 border-brand-200 pl-5">
                {evento.hitos.map((hito, idx) => (
                  <li key={idx} className="relative">
                    <span
                      aria-hidden
                      className="absolute top-1.5 -left-[1.4rem] h-2.5 w-2.5 rounded-full bg-brand-500 ring-4 ring-brand-100"
                    />
                    <p className="font-semibold text-foreground">{hito.titulo}</p>
                    <p className="text-sm text-muted-foreground">
                      {hito.fecha ? new Date(hito.fecha).toLocaleDateString('es-AR') : ''}
                      {hito.hora ? ` · ${hito.hora}` : ''}
                    </p>
                    {hito.descripcion ? (
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{hito.descripcion}</p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {evento.preguntasFrecuentes?.length ? (
            <section aria-labelledby="faq" className="mt-10">
              <h2 id="faq" className="font-display text-h3 font-bold text-foreground">
                Preguntas frecuentes
              </h2>
              <dl className="mt-4 space-y-4">
                {evento.preguntasFrecuentes.map((faq, idx) => (
                  <div key={idx} className="rounded-lg border border-border bg-surface-alt p-4">
                    <dt className="font-semibold text-foreground">{faq.pregunta}</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{faq.respuesta}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}
        </div>

        {/* Barra lateral de datos */}
        <aside className="lg:col-span-1">
          <div className="sticky top-24 rounded-xl border border-border bg-surface p-5 shadow-xs">
            <h2 className="font-display text-sm font-semibold tracking-wide text-muted-foreground uppercase">
              Datos de la campaña
            </h2>
            <dl className="mt-4 space-y-4 text-sm">
              <div className="flex gap-3">
                <CalendarDays aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                <div>
                  <dt className="font-medium text-foreground">Fechas</dt>
                  <dd className="text-muted-foreground">
                    {evento.fechaInicio
                      ? fechaLarga(evento.fechaInicio)
                      : evento.sinFechaInicio
                        ? 'Fecha a confirmar'
                        : 'Sin definir'}
                    {evento.fechaFin ? ` — ${fechaLarga(evento.fechaFin)}` : ''}
                  </dd>
                </div>
              </div>
              {oficina ? (
                <div className="flex gap-3">
                  <Building2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-blue-brand-600" />
                  <div>
                    <dt className="font-medium text-foreground">Oficina responsable</dt>
                    <dd className="text-muted-foreground">{oficina.nombre}</dd>
                  </div>
                </div>
              ) : null}
              {Array.isArray(evento.lugares) && evento.lugares.length > 0 ? (
                <div className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-blue-brand-600" />
                  <div>
                    <dt className="font-medium text-foreground">Lugares</dt>
                    <dd className="text-muted-foreground">
                      {evento.lugares
                        .map((l) => (typeof l === 'object' ? l.nombre : ''))
                        .filter(Boolean)
                        .join(', ')}
                    </dd>
                  </div>
                </div>
              ) : null}
            </dl>
            <Link
              href="/colaborar"
              className="mt-6 flex h-11 items-center justify-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Quiero colaborar
            </Link>
            <Link
              href="/eventos"
              className="mt-3 flex h-10 items-center justify-center gap-1 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ChevronLeft aria-hidden className="h-4 w-4" />
              Volver a eventos
            </Link>
          </div>
        </aside>
      </div>
    </article>
  )
}
