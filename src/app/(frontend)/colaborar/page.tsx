import { getPayload } from 'payload'

import config from '@payload-config'

export const metadata = { title: 'Dónde colaborar' }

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
  return (
    <section>
      <h1 className="mb-6 text-3xl font-bold text-rose-700">Dónde colaborar</h1>
      <p className="mb-6 text-slate-600">Puntos de recepción de donaciones físicas.</p>
      {docs.length === 0 ? (
        <p className="text-slate-600">No hay puntos de recepción activos.</p>
      ) : (
        <ul className="space-y-4">
          {docs.map((p: any) => (
            <li key={p.id} className="rounded-lg border border-slate-200 p-4">
              <h2 className="text-lg font-semibold text-rose-700">{p.nombre}</h2>
              {p.ubicacion?.nombre ? <p className="text-sm text-slate-600">{p.ubicacion.nombre}</p> : null}
              {p.contacto ? <p className="text-sm">{p.contacto}</p> : null}
              {p.responsable ? <p className="text-sm">Responsable: {p.responsable}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}