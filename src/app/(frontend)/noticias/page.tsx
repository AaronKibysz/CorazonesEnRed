import { getPayload } from 'payload'

import config from '@payload-config'

export const metadata = { title: 'Noticias' }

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
  return (
    <section>
      <h1 className="mb-6 text-3xl font-bold text-rose-700">Noticias</h1>
      {docs.length === 0 ? (
        <p className="text-slate-600">No hay noticias publicadas.</p>
      ) : (
        <ul className="space-y-4">
          {docs.map((n: any) => (
            <li key={n.id} className="rounded-lg border border-slate-200 p-4">
              <h2 className="text-xl font-semibold text-rose-700">{n.titulo}</h2>
              {n.descripcion ? <p className="mt-1 text-slate-600">{n.descripcion}</p> : null}
              {n.fecha ? <p className="mt-1 text-xs text-slate-500">{new Date(n.fecha).toLocaleDateString('es-AR')}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}