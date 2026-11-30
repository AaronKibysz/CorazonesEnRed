import { RichText } from '@payloadcms/richtext-lexical/react'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@payload-config'

export default async function PaginaEvento({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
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
  const evento = docs[0]
  if (!evento) notFound()

  return (
    <article className="prose max-w-none">
      <h1 className="text-3xl font-bold text-rose-700">{evento.nombre}</h1>
      {evento.resumenBreve ? <p className="text-lg text-slate-600">{evento.resumenBreve}</p> : null}
      {evento.descripcionCompleta ? (
        <div className="mt-6">
          <RichText data={evento.descripcionCompleta} />
        </div>
      ) : null}
      <dl className="mt-6 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
        {evento.fechaInicio ? (
          <>
            <dt className="font-semibold">Inicio</dt>
            <dd>{new Date(evento.fechaInicio).toLocaleDateString('es-AR')}</dd>
          </>
        ) : evento.sinFechaInicio ? (
          <>
            <dt className="font-semibold">Inicio</dt>
            <dd>Fecha a confirmar</dd>
          </>
        ) : null}
        {evento.fechaFin ? (
          <>
            <dt className="font-semibold">Fin</dt>
            <dd>{new Date(evento.fechaFin).toLocaleDateString('es-AR')}</dd>
          </>
        ) : null}
        {(evento.oficinaResponsable as any)?.nombre ? (
          <>
            <dt className="font-semibold">Oficina responsable</dt>
            <dd>{(evento.oficinaResponsable as any).nombre}</dd>
          </>
        ) : null}
      </dl>
      {Array.isArray(evento.hitos) && evento.hitos.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-rose-700">Cronograma</h2>
          <ol className="mt-3 space-y-2">
            {evento.hitos.map((hito: any, idx: number) => (
              <li key={idx} className="rounded border border-slate-200 p-3">
                <p className="font-medium">{hito.titulo}</p>
                <p className="text-sm text-slate-600">
                  {hito.fecha ? new Date(hito.fecha).toLocaleDateString('es-AR') : ''}
                  {hito.hora ? ` ${hito.hora}` : ''}
                </p>
                {hito.descripcion ? <p className="text-sm">{hito.descripcion}</p> : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      {evento.preguntasFrecuentes?.length ? (
        <section className="mt-8">
          <h2 className="text-2xl font-semibold text-rose-700">Preguntas frecuentes</h2>
          <dl className="mt-3 space-y-3">
            {evento.preguntasFrecuentes.map((faq: any, idx: number) => (
              <div key={idx}>
                <dt className="font-medium">{faq.pregunta}</dt>
                <dd className="text-slate-600">{faq.respuesta}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      <p className="mt-8">
        <a href="/eventos" className="text-rose-700 hover:underline">← Volver a eventos</a>
      </p>
    </article>
  )
}