import { HeartHandshake, Mail, MapPin, Phone } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import type { SiteSetting } from '../../payload-types'

type Ajustes = Partial<SiteSetting>

const ENLACESSeccion = [
  { href: '/eventos', etiqueta: 'Eventos solidarios' },
  { href: '/novedades', etiqueta: 'Novedades' },
  { href: '/noticias', etiqueta: 'Noticias' },
  { href: '/galerias', etiqueta: 'Galería' },
]

const ENLACESRed = [
  { href: '/oficinas', etiqueta: 'Nuestra red' },
  { href: '/colaborar', etiqueta: 'Dónde colaborar' },
  { href: '/sobre-nosotros', etiqueta: 'Sobre nosotros' },
]

/** Pie institucional completo: marca, navegación, contacto, redes y legal. */
export function SitioFooter({ ajustes }: { ajustes: Ajustes }) {
  const contacto = ajustes.contacto
  const redes = ajustes.redes ?? []
  const pie = ajustes.pie

  return (
    <footer className="border-t border-border bg-neutral-950 text-neutral-300">
      <div className="container-page grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        {/* Marca */}
        <div className="lg:col-span-1">
          <div className="flex items-center gap-2.5">
            <Image
              src="/logos/logo.jpeg"
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 rounded-md object-cover"
            />
            <span className="font-display text-base font-bold text-white">
              Corazones <span className="text-brand-400">en RED</span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-neutral-400">
            {pie?.descripcionInstitucional ??
              'Iniciativas solidarias de RED RE/MAX Mendoza Solidaria.'}
          </p>
          {redes.length > 0 ? (
            <ul className="mt-5 flex flex-wrap gap-2">
              {redes.map((red) => (
                <li key={`${red.nombre}-${red.url}`}>
                  <a
                    href={red.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center rounded-md border border-neutral-800 px-3 text-xs font-medium text-neutral-300 transition-colors hover:border-brand-600 hover:text-white"
                  >
                    {red.nombre}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {/* Navegación */}
        <nav aria-label="Contenidos">
          <h2 className="font-display text-sm font-semibold tracking-wide text-white uppercase">
            Contenidos
          </h2>
          <ul className="mt-4 space-y-2.5">
            {ENLACESSeccion.map((el) => (
              <li key={el.href}>
                <Link href={el.href} className="text-sm text-neutral-400 transition-colors hover:text-white">
                  {el.etiqueta}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="La red">
          <h2 className="font-display text-sm font-semibold tracking-wide text-white uppercase">
            La red
          </h2>
          <ul className="mt-4 space-y-2.5">
            {ENLACESRed.map((el) => (
              <li key={el.href}>
                <Link href={el.href} className="text-sm text-neutral-400 transition-colors hover:text-white">
                  {el.etiqueta}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contacto */}
        <div>
          <h2 className="font-display text-sm font-semibold tracking-wide text-white uppercase">
            Contacto
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-neutral-400">
            {contacto?.email ? (
              <li className="flex items-start gap-2.5">
                <Mail aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <a href={`mailto:${contacto.email}`} className="transition-colors hover:text-white">
                  {contacto.email}
                </a>
              </li>
            ) : null}
            {contacto?.telefono ? (
              <li className="flex items-start gap-2.5">
                <Phone aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                <a href={`tel:${contacto.telefono.replace(/\s/g, '')}`} className="transition-colors hover:text-white">
                  {contacto.telefono}
                </a>
              </li>
            ) : null}
            <li className="flex items-start gap-2.5">
              <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <span>Mendoza, Argentina</span>
            </li>
            <li className="flex items-start gap-2.5">
              <HeartHandshake aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              <Link href="/colaborar" className="transition-colors hover:text-white">
                Sumate a una campaña
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-800">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-neutral-200 sm:flex-row">
          <p>
            © {new Date().getFullYear()} RED RE/MAX Mendoza Solidaria.{' '}
            {pie?.textoLegal ?? 'Todos los derechos reservados.'}
          </p>
          {pie?.enlaceLegal ? (
            <a href={pie.enlaceLegal} className="transition-colors hover:text-neutral-300">
              Información legal
            </a>
          ) : null}
        </div>
      </div>
    </footer>
  )
}
