import { getPayload } from 'payload'

import config from '@payload-config'

export const metadata = {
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
    <section>
      <h1 className="mb-6 text-3xl font-bold text-rose-700">Eventos solidarios</h1>
      {eventos.length === 0 ? (
        <p className="text-slate-600">No hay eventos publicados por el momento.</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {eventos.map((evento: any) => (
            <li key={evento.id} className="rounded-lg border border-slate-200 p-4 shadow-sm">
              <a href={`/eventos/${evento.slug}`} className="block">
                <h2 className="text-xl font-semibold text-rose-700 hover:underline">{evento.nombre}</h2>
              </a>
              {evento.resumenBreve ? (
                <p className="mt-2 text-sm text-slate-600">{evento.resumenBreve}</p>
              ) : null}
              {evento.fechaInicio ? (
                <p className="mt-2 text-xs text-slate-500">
                  {new Date(evento.fechaInicio).toLocaleDateString('es-AR')}
                  {evento.fechaFin ? ` — ${new Date(evento.fechaFin).toLocaleDateString('es-AR')}` : ''}
                </p>
              ) : evento.sinFechaInicio ? (
                <p className="mt-2 text-xs text-slate-500">Fecha a confirmar</p>
              ) : null}
              {evento.oficinaResponsable?.nombre ? (
                <p className="mt-1 text-xs text-slate-500">Responsable: {evento.oficinaResponsable.nombre}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}