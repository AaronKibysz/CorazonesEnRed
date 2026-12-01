import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { getPayload } from 'payload'

import config from '@payload-config'

import { ImagenMedia } from '../../../components/shared/ImagenMedia'
import { EncabezadoSeccion, Ruta } from '../../../components/shared'
import type { SiteSetting } from '../../../payload-types'

export const metadata: Metadata = {
  title: 'Sobre nosotros',
  description: 'Conocé quiénes somos y cómo funciona RED RE/MAX Mendoza Solidaria.',
}

export default async function PaginaSobreNosotros() {
  const payload = await getPayload({ config })
  const ajustes = (await payload.findGlobal({ slug: 'site-settings', depth: 1 })) as Partial<SiteSetting>
  const seccion = ajustes.sobreNosotros ?? {}

  return (
    <div className="container-page py-10 lg:py-14">
      <Ruta elementos={[{ etiqueta: 'Inicio', href: '/' }, { etiqueta: 'Sobre nosotros' }]} className="mb-6" />

      <div className="grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <EncabezadoSeccion
            nivel="h1"
            antetitulo="Institucional"
            titulo={seccion.titulo ?? 'Sobre nosotros'}
            descripcion={seccion.resumen ?? undefined}
          />

          {seccion.contenido ? (
            <div className="prose prose-neutral max-w-none prose-headings:font-display prose-headings:font-bold prose-a:text-brand-600">
              <RichText data={seccion.contenido} />
            </div>
          ) : (
            <p className="text-muted-foreground">
              El contenido institucional se administra desde el CMS (Configuración del sitio → Sobre nosotros).
            </p>
          )}
        </div>

        {seccion.imagen ? (
          <aside className="lg:col-span-1">
            <div className="overflow-hidden rounded-xl border border-border">
              <ImagenMedia
                media={seccion.imagen}
                variante="mediana"
                alt=""
                contenedorClassName="h-64 lg:h-80"
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 33vw"
              />
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  )
}
