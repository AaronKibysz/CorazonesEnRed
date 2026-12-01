'use client'

import { Menu, X } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { cn } from '../../lib/utils'

const ENLACES = [
  { href: '/', etiqueta: 'Inicio' },
  { href: '/eventos', etiqueta: 'Eventos' },
  { href: '/novedades', etiqueta: 'Novedades' },
  { href: '/noticias', etiqueta: 'Noticias' },
  { href: '/galerias', etiqueta: 'Galería' },
  { href: '/oficinas', etiqueta: 'Nuestra red' },
  { href: '/sobre-nosotros', etiqueta: 'Sobre nosotros' },
]

function esActivo(ruta: string, href: string): boolean {
  if (href === '/') return ruta === '/'
  return ruta === href || ruta.startsWith(`${href}/`)
}

/**
 * Cabecera del portal: sticky sutil, navegación completa en escritorio
 * y hoja lateral (sheet) accesible en móvil.
 */
export function SitioHeader() {
  const ruta = usePathname()
  const [abierto, setAbierto] = useState(false)
  const [desplazado, setDesplazado] = useState(false)

  // Cierra el menú móvil al navegar.
  useEffect(() => {
    setAbierto(false)
  }, [ruta])

  // Sombra sutil solo después de desplazar (sin saltos de layout).
  useEffect(() => {
    const alDesplazar = () => setDesplazado(window.scrollY > 8)
    alDesplazar()
    window.addEventListener('scroll', alDesplazar, { passive: true })
    return () => window.removeEventListener('scroll', alDesplazar)
  }, [])

  // Bloquea el scroll del cuerpo con el menú abierto.
  useEffect(() => {
    document.body.style.overflow = abierto ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [abierto])

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-shadow duration-200',
        desplazado ? 'border-border shadow-sm' : 'border-transparent',
      )}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Inicio — Corazones en RED">
          <Image
            src="/logos/logo.jpeg"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 rounded-md object-cover"
            priority
          />
          <span className="font-display text-base leading-tight font-bold text-foreground">
            Corazones <span className="text-brand-600">en RED</span>
          </span>
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {ENLACES.map((el) => (
            <Link
              key={el.href}
              href={el.href}
              aria-current={esActivo(ruta, el.href) ? 'page' : undefined}
              className={cn(
                'rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150',
                esActivo(ruta, el.href)
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-foreground',
              )}
            >
              {el.etiqueta}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/colaborar"
            className="hidden h-10 items-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors duration-150 hover:bg-brand-700 sm:inline-flex"
          >
            Dónde colaborar
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-neutral-700 transition-colors hover:bg-neutral-100 lg:hidden"
            aria-expanded={abierto}
            aria-controls="menu-movil"
            aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setAbierto((v) => !v)}
          >
            {abierto ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menú móvil: hoja lateral */}
      <div
        id="menu-movil"
        hidden={!abierto}
        className="fixed inset-0 top-16 z-40 lg:hidden"
      >
        <div
          className="absolute inset-0 bg-neutral-950/40 animate-fade-in"
          aria-hidden
          onClick={() => setAbierto(false)}
        />
        <nav
          aria-label="Menú móvil"
          className="absolute top-0 right-0 left-0 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-white px-4 py-4 shadow-lg animate-fade-in-up"
        >
          <ul className="space-y-1">
            {ENLACES.map((el) => (
              <li key={el.href}>
                <Link
                  href={el.href}
                  aria-current={esActivo(ruta, el.href) ? 'page' : undefined}
                  className={cn(
                    'block rounded-md px-3 py-3 text-base font-medium transition-colors',
                    esActivo(ruta, el.href)
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-neutral-700 hover:bg-neutral-100',
                  )}
                >
                  {el.etiqueta}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/colaborar"
            className="mt-4 flex h-11 items-center justify-center rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Dónde colaborar
          </Link>
        </nav>
      </div>
    </header>
  )
}
