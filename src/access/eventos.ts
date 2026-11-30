import type { PayloadRequest, Where } from 'payload'

import { actorDe, esRegional, relacionId } from './actor'

/**
 * Oficina responsable de un evento, derivada del documento (o consultada si solo se tiene el id).
 */
export async function oficinaResponsableDeEvento(
  req: PayloadRequest,
  eventoId: number | null,
): Promise<number | null> {
  if (!eventoId) return null
  try {
    const evento = await req.payload.findByID({
      collection: 'events',
      id: eventoId,
      depth: 0,
      overrideAccess: true,
    })
    return relacionId((evento as unknown as Record<string, unknown>)?.oficinaResponsable)
  } catch {
    return null
  }
}

/**
 * El actor es administrador regional o administrador de la oficina responsable del evento.
 */
export function esResponsableDelEvento(
  req: PayloadRequest,
  oficinaResponsableId: number | null,
): boolean {
  const actor = actorDe(req)
  if (!actor) return false
  if (actor.rol === 'admin_regional') return true
  return actor.rol === 'admin_oficina' && actor.oficinaId !== null && actor.oficinaId === oficinaResponsableId
}

/**
 * El actor es administrador de una oficina participante aceptada del evento.
 * Requiere que se le pase la oficina del actor y la lista de participaciones aceptadas;
 * esta función solo compara, la consulta de participaciones se hace en el llamador.
 */
export function esParticipanteAceptado(
  actorOficinaId: number | null,
  oficinasParticipantesAceptadas: number[],
): boolean {
  if (actorOficinaId === null) return false
  return oficinasParticipantesAceptadas.includes(actorOficinaId)
}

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

/**
 * Condición de escritura para eventos: solo la oficina responsable o regional.
 */
export function condicionEscrituraEvento(req: PayloadRequest, oficinaResponsableId: number | null): boolean {
  return esResponsableDelEvento(req, oficinaResponsableId)
}