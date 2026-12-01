import { Insignia } from './Insignia'

/** Mapea estados de publicación de Payload a insignias con significado visual. */
const MAPA_ESTADOS: Record<string, { etiqueta: string; variante: 'brand' | 'azul' | 'neutral' | 'exito' | 'advertencia' | 'peligro' }> = {
  borrador: { etiqueta: 'Borrador', variante: 'neutral' },
  pendiente_revision: { etiqueta: 'Pendiente de revisión', variante: 'advertencia' },
  cambios_solicitados: { etiqueta: 'Cambios solicitados', variante: 'advertencia' },
  rechazado: { etiqueta: 'Rechazado', variante: 'peligro' },
  programado: { etiqueta: 'Programado', variante: 'azul' },
  publicado: { etiqueta: 'Publicado', variante: 'exito' },
  retirado: { etiqueta: 'Retirado', variante: 'neutral' },
}

/** Estados de evento. */
const MAPA_EVENTO: Record<string, { etiqueta: string; variante: 'brand' | 'azul' | 'neutral' | 'exito' | 'advertencia' | 'peligro' }> = {
  planificacion: { etiqueta: 'En planificación', variante: 'azul' },
  activo: { etiqueta: 'Activo', variante: 'exito' },
  finalizado: { etiqueta: 'Finalizado', variante: 'neutral' },
  suspendido: { etiqueta: 'Suspendido', variante: 'peligro' },
  cancelado: { etiqueta: 'Cancelado', variante: 'peligro' },
}

/** Insignia para estados de publicación (noticias, novedades, galerías). */
export function InsigniaEstadoPublicacion({ estado }: { estado?: string | null }) {
  if (!estado) return null
  const info = MAPA_ESTADOS[estado] ?? { etiqueta: estado, variante: 'neutral' as const }
  return <Insignia variante={info.variante}>{info.etiqueta}</Insignia>
}

/** Insignia para estados de evento. */
export function InsigniaEstadoEvento({ estado }: { estado?: string | null }) {
  if (!estado) return null
  const info = MAPA_EVENTO[estado] ?? { etiqueta: estado, variante: 'neutral' as const }
  return <Insignia variante={info.variante}>{info.etiqueta}</Insignia>
}
