import Image from 'next/image'

import { altMedia, dimensionesMedia, urlMedia, type RelacionMedia } from '../../lib/media'
import { cn } from '../../lib/utils'

interface PropsImagenMedia {
  media: RelacionMedia
  /** Variante de tamaño de Payload (miniatura 320, mediana 800). */
  variante?: 'miniatura' | 'mediana'
  alt?: string
  className?: string
  /** Clases del contenedor relativo (para fill). */
  contenedorClassName?: string
  sizes?: string
  priority?: boolean
}

/**
 * Imagen de Payload optimizada con next/image.
 * Si no hay archivo, renderiza un fondo neutro (nunca una imagen rota).
 */
export function ImagenMedia({
  media,
  variante,
  alt,
  className,
  contenedorClassName,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  priority,
}: PropsImagenMedia) {
  const url = urlMedia(media, variante)
  const textoAlt = alt ?? altMedia(media, '')
  const { width, height } = dimensionesMedia(media, variante)

  if (!url) {
    return (
      <div
        aria-hidden
        className={cn(
          'flex items-center justify-center bg-linear-to-br from-neutral-100 to-neutral-200',
          contenedorClassName ?? className,
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="h-8 w-8 text-neutral-400"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"
          />
        </svg>
      </div>
    )
  }

  if (contenedorClassName) {
    return (
      <div className={cn('relative overflow-hidden', contenedorClassName)}>
        <Image
          src={url}
          alt={textoAlt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn('object-cover', className)}
        />
      </div>
    )
  }

  return (
    <Image
      src={url}
      alt={textoAlt}
      width={width ?? 800}
      height={height ?? 600}
      sizes={sizes}
      priority={priority}
      className={cn('object-cover', className)}
    />
  )
}
