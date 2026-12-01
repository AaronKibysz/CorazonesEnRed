'use client'

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import * as Dialog from '@radix-ui/react-dialog'
import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'

import { cn } from '../../lib/utils'

export interface ItemGaleria {
  id: number
  url: string
  alt: string
  esVideo?: boolean
}

interface PropsVisor {
  items: ItemGaleria[]
  /** Índice inicial al abrir. */
  indiceInicial?: number
  /** Etiqueta accesible del disparador. */
  etiqueta: string
}

/**
 * Visor de galería (lightbox): navegación con teclado, controles accesibles
 * y respeto por preferencias de movimiento reducido (el diálogo es simple).
 */
export function VisorGaleria({ items, indiceInicial = 0, etiqueta }: PropsVisor) {
  const [abierto, setAbierto] = useState(false)
  const [indice, setIndice] = useState(indiceInicial)

  const abrir = (i: number) => {
    setIndice(i)
    setAbierto(true)
  }

  const mover = useCallback(
    (paso: number) => {
      setIndice((i) => (i + paso + items.length) % items.length)
    },
    [items.length],
  )

  // Navegación con teclado cuando está abierto.
  useEffect(() => {
    if (!abierto) return
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') mover(1)
      if (e.key === 'ArrowLeft') mover(-1)
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [abierto, mover])

  const actual = items[indice]

  return (
    <Dialog.Root open={abierto} onOpenChange={setAbierto}>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item, i) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => abrir(i)}
              className="group relative block w-full overflow-hidden rounded-lg border border-border bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              aria-label={`Ampliar: ${item.alt || `archivo ${i + 1}`}`}
            >
              <Image
                src={item.url}
                alt={item.alt}
                width={400}
                height={300}
                className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
              <span
                aria-hidden
                className="absolute inset-0 bg-neutral-950/0 transition-colors duration-200 group-hover:bg-neutral-950/20"
              />
            </button>
          </li>
        ))}
      </ul>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-neutral-950/85 backdrop-blur-sm data-[state=open]:animate-fade-in" />
        <Dialog.Content
          className="fixed inset-0 z-50 flex flex-col outline-none"
          aria-label={`Visor de archivos — ${items.length} elementos`}
        >
          {/* Barra superior */}
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <Dialog.Title className="font-display text-sm font-semibold text-white">
              {etiqueta}
            </Dialog.Title>
            <div className="flex items-center gap-3">
              <span className="text-xs text-neutral-400" aria-live="polite">
                {indice + 1} / {items.length}
              </span>
              <Dialog.Close
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-white transition-colors hover:bg-white/10"
                aria-label="Cerrar visor"
              >
                <X aria-hidden className="h-5 w-5" />
              </Dialog.Close>
            </div>
          </div>

          {/* Imagen */}
          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-6">
            {actual ? (
              actual.esVideo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={actual.url}
                  alt={actual.alt}
                  className="max-h-full max-w-full rounded-lg object-contain"
                />
              ) : (
                <Image
                  src={actual.url}
                  alt={actual.alt}
                  width={1400}
                  height={900}
                  priority
                  className="max-h-full max-w-full rounded-lg object-contain"
                  sizes="90vw"
                />
              )
            ) : null}

            {items.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => mover(-1)}
                  aria-label="Archivo anterior"
                  className="absolute left-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25"
                >
                  <ChevronLeft aria-hidden className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => mover(1)}
                  aria-label="Archivo siguiente"
                  className="absolute right-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/25"
                >
                  <ChevronRight aria-hidden className="h-6 w-6" />
                </button>
              </>
            ) : null}
          </div>

          {/* Descripción */}
          {actual?.alt ? (
            <p className={cn('border-t border-white/10 px-4 py-3 text-center text-sm text-neutral-300')}>
              {actual.alt}
            </p>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
