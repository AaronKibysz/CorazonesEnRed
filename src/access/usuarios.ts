import type { PayloadRequest, Where } from 'payload'

import { actorDe, relacionId } from './actor'

type DocumentoUsuario = Record<string, unknown> | null | undefined

/**
 * Un administrador de oficina puede gestionar solo empleados de su propia oficina.
 * Un administrador regional puede gestionar cualquier usuario.
 */
export function puedeGestionarUsuario(req: PayloadRequest, doc: DocumentoUsuario): boolean {
  const actor = actorDe(req)
  if (!actor) return false
  if (actor.rol === 'admin_regional') return true
  if (actor.rol === 'admin_oficina') {
    return (
      !!doc &&
      actor.oficinaId !== null &&
      relacionId(doc.oficina) === actor.oficinaId &&
      doc.rol === 'empleado'
    )
  }
  return false
}

export function condicionLectura(req: PayloadRequest): true | false | Where {
  const actor = actorDe(req)
  if (!actor) return false
  if (actor.rol === 'admin_regional') return true
  if (actor.rol === 'admin_oficina' && actor.oficinaId !== null) {
    return {
      or: [{ id: { equals: actor.id } }, { oficina: { equals: actor.oficinaId } }],
    }
  }
  return { id: { equals: actor.id } }
}

export function condicionEdicion(req: PayloadRequest): true | false | Where {
  const actor = actorDe(req)
  if (!actor) return false
  if (actor.rol === 'admin_regional') return true
  if (actor.rol === 'admin_oficina' && actor.oficinaId !== null) {
    return {
      or: [
        { id: { equals: actor.id } },
        {
          and: [{ oficina: { equals: actor.oficinaId } }, { rol: { equals: 'empleado' } }],
        },
      ],
    }
  }
  return { id: { equals: actor.id } }
}
