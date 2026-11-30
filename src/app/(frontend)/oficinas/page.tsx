import { getPayload } from 'payload'

import config from '@payload-config'

export const metadata = { title: 'Oficinas' }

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
  return (
    <section>
      <h1 className="mb-6 text-3xl font-bold text-rose-700">Nuestra red de oficinas</h1>
      {docs.length === 0 ? (
        <p className="text-slate-600">No hay oficinas activas.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {docs.map((o: any) => (
            <li key={o.id} className="rounded-lg border border-slate-200 p-4">
              <h2 className="text-lg font-semibold text-rose-700">{o.nombre}</h2>
              <p className="text-sm text-slate-600">
                {[o.direccion, o.ciudad, o.provincia].filter(Boolean).join(', ')}
              </p>
              {o.emailInstitucional ? <p className="text-sm">{o.emailInstitucional}</p> : null}
              {o.telefono ? <p className="text-sm">{o.telefono}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}