import type { PayloadRequest, Where } from 'payload'

import { actorDe, esRegional } from './actor'

/**
 * Condición de lectura para eventos:
 * - anónimo/interno: eventos publicados y públicos.
 * - admin/empleado de la oficina responsable: también sus borradores/programados.
 */
export function condicionLecturaEventos(req: PayloadRequest): true | false | Where {
  if (esRegional(req)) return true
  const actor = actorDe(req)
  const publico: Where = {
    and: [{ estadoPublicacion: { equals: 'publicado' } }, { visibilidadPublica: { equals: true } }],
  }
  if (!actor || !actor.oficinaId) return publico
  if (actor.rol === 'admin_oficina' || actor.rol === 'empleado') {
    return { or: [publico, { oficinaResponsable: { equals: actor.oficinaId } }] }
  }
  return publico
}