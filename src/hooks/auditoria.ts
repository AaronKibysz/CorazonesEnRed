import type { CollectionAfterChangeHook } from 'payload'

import { actorDe } from '../access/actor'
import { registrarAuditoria } from '../modules/auditoria/registro'

type OpcionesAuditoria = {
  entidad: string
  oficinaDe: (doc: Record<string, unknown>) => number | null
}

/**
 * Registra creaciones y modificaciones de una colección. Se ejecuta dentro de la
 * misma transacción (req) para que una operación fallida no deje auditoría falsa.
 */
export const auditarCambios =
  ({ entidad, oficinaDe }: OpcionesAuditoria): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, operation, req }) => {
    const actor = actorDe(req)
    const registro = doc as Record<string, unknown>
    await registrarAuditoria(req.payload, {
      accion: operation === 'create' ? 'crear' : 'actualizar',
      entidad,
      registroId: doc.id,
      usuarioId: actor?.id ?? null,
      oficinaId: oficinaDe(registro),
      anteriores: operation === 'update' ? previousDoc : null,
      nuevos: doc,
      req,
    })
    return doc
  }
