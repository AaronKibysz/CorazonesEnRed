import { getPayload } from 'payload'

import config from '@payload-config'

export const metadata = { title: 'Galerías' }

export default async function PaginaGalerias() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'galleries',
    where: { estado: { equals: 'publicado' } },
    sort: '-fecha',
    depth: 2,
    limit: 50,
    overrideAccess: false,
  })
  return (
    <section>
      <h1 className="mb-6 text-3xl font-bold text-rose-700">Galerías</h1>
      {docs.length === 0 ? (
        <p className="text-slate-600">No hay galerías publicadas.</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((g: any) => (
            <li key={g.id} className="rounded-lg border border-slate-200 p-4">
              <h2 className="text-xl font-semibold text-rose-700">{g.titulo}</h2>
              {g.descripcion ? <p className="mt-1 text-slate-600">{g.descripcion}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}