import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

import type { SiteSetting } from '../../payload-types'
import { ImagenMedia } from '../shared/ImagenMedia'

type Hero = NonNullable<SiteSetting['hero']>

/**
 * Hero editorial: composición dividida con fotografía protagonista.
 * El contenido se administra desde el CMS (site-settings → Hero de inicio).
 */
export function HeroInicio({ hero }: { hero: Partial<Hero> }) {
  return (
    <section aria-labelledby="titulo-hero" className="relative overflow-hidden bg-neutral-950">
      {/* Fotografía de fondo con degradado para legibilidad */}
      <div aria-hidden className="absolute inset-0">
        {hero.imagen ? (
          <ImagenMedia
            media={hero.imagen}
            variante="mediana"
            alt=""
            contenedorClassName="absolute inset-0"
            className="object-cover object-center opacity-55"
            sizes="100vw"
            priority
          />
        ) : (
          <div className="absolute inset-0 bg-linear-to-br from-neutral-900 via-neutral-950 to-brand-950" />
        )}
        <div className="absolute inset-0 bg-linear-to-r from-neutral-950/90 via-neutral-950/70 to-neutral-950/30" />
      </div>

      <div className="container-page relative py-20 sm:py-24 lg:py-32">
        <div className="max-w-2xl">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-white uppercase backdrop-blur-sm">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            RED RE/MAX Mendoza Solidaria
          </p>
          <h1
            id="titulo-hero"
            className="font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-white sm:text-5xl lg:text-display"
          >
            {hero.titulo ?? 'Corazones en RED'}
          </h1>
          {hero.subtitulo ? (
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-neutral-300">{hero.subtitulo}</p>
          ) : null}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={hero.enlaceBoton ?? '/eventos'}
              className="inline-flex h-12 items-center gap-2 rounded-md bg-brand-600 px-6 text-sm font-semibold text-white shadow-lg transition-colors duration-150 hover:bg-brand-700"
            >
              {hero.textoBoton ?? 'Ver eventos'}
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
            <Link
              href="/colaborar"
              className="inline-flex h-12 items-center rounded-md border border-white/30 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition-colors duration-150 hover:bg-white/20"
            >
              Encontrar un punto de donación
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
