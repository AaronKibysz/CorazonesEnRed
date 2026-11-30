import { getPayload } from 'payload'

import config from '@payload-config'

export const metadata = { title: 'Novedades' }

export default async function PaginaNovedades() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'event-updates',
    where: { estadoPublicacion: { equals: 'publicado' } },
    sort: '-fecha',
    depth: 1,
    limit: 50,
    overrideAccess: false,
  })
  return (
    <section>
      <h1 className="mb-6 text-3xl font-bold text-rose-700">Novedades</h1>
      {docs.length === 0 ? (
        <p className="text-slate-600">No hay novedades publicadas.</p>
      ) : (
        <ul className="space-y-4">
          {docs.map((n: any) => (
            <li key={n.id} className="rounded-lg border border-slate-200 p-4">
              <h2 className="text-xl font-semibold text-rose-700">{n.titulo}</h2>
              {n.descripcionCorta ? <p className="mt-1 text-slate-600">{n.descripcionCorta}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}