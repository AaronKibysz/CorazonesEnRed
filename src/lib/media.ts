import type { Media } from '../payload-types'

/** Relación de Payload: id o documento expandido. */
export type RelacionMedia = number | Media | null | undefined

/**
 * Resuelve la URL de un archivo multimedia de Payload.
 * Prefiere la variante solicitada cuando existe; si no, la original.
 */
export function urlMedia(
  media: RelacionMedia,
  variante?: 'miniatura' | 'mediana',
): string | null {
  if (!media || typeof media === 'number') return null
  if (variante) {
    const urlVariante = media.sizes?.[variante]?.url
    if (urlVariante) return urlVariante
  }
  return media.url ?? null
}

/** Texto alternativo del archivo (o cadena vacía si no tiene). */
export function altMedia(media: RelacionMedia, respaldo = ''): string {
  if (!media || typeof media === 'number') return respaldo
  return media.alt ?? respaldo
}

/** Dimensiones de la variante o del archivo original. */
export function dimensionesMedia(
  media: RelacionMedia,
  variante?: 'miniatura' | 'mediana',
): { width?: number; height?: number } {
  if (!media || typeof media === 'number') return {}
  const fuente = variante ? media.sizes?.[variante] ?? media : media
  return { width: fuente.width ?? undefined, height: fuente.height ?? undefined }
}
