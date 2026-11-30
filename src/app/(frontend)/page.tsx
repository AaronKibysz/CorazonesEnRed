import { getPayload } from 'payload'

import config from '@payload-config'

export default async function PaginaInicio() {
  const payload = await getPayload({ config })
  const settings = (await payload.findGlobal({ slug: 'site-settings', depth: 1 })) as any
  const hero = settings?.hero ?? {}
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
    limit: 6,
    overrideAccess: false,
  })

  return (
    <>
      <section className="rounded-2xl bg-rose-50 px-6 py-12 text-center">
        <h1 className="text-4xl font-bold text-rose-700">{hero.titulo ?? 'Corazones en RED'}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-700">
          {hero.subtitulo ?? 'Iniciativas solidarias de RED RE/MAX Mendoza Solidaria.'}
        </p>
        <a
          href={hero.enlaceBoton ?? '/eventos'}
          className="mt-6 inline-block rounded-full bg-rose-700 px-6 py-3 text-white hover:bg-rose-800"
        >
          {hero.textoBoton ?? 'Ver eventos'}
        </a>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-semibold text-rose-700">Próximos eventos</h2>
        {eventos.length === 0 ? (
          <p className="text-slate-600">No hay eventos publicados por el momento.</p>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {eventos.map((evento: any) => (
              <li key={evento.id} className="rounded-lg border border-slate-200 p-4 shadow-sm">
                <a href={`/eventos/${evento.slug}`} className="block">
                  <h3 className="text-lg font-semibold text-rose-700 hover:underline">{evento.nombre}</h3>
                </a>
                {evento.resumenBreve ? <p className="mt-2 text-sm text-slate-600">{evento.resumenBreve}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}