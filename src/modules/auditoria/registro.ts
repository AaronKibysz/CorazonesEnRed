import type { Payload, PayloadRequest } from 'payload'

export type ResultadoAuditoria = 'ok' | 'denegado' | 'error'

export type RegistroAuditoria = {
  accion: string
  entidad: string
  registroId?: string | number | null
  usuarioId?: number | null
  oficinaId?: number | null
  anteriores?: unknown
  nuevos?: unknown
  resultado?: ResultadoAuditoria
  req?: PayloadRequest
}

/** Campos que nunca deben quedar en el historial, aunque cambien. */
const CAMPOS_SENSIBLES = new Set([
  'password',
  'salt',
  'hash',
  'loginAttempts',
  'lockUntil',
  'resetPasswordToken',
  'resetPasswordExpiration',
  'tokenHash',
])

export function sanitizarParaAuditoria(valor: unknown): Record<string, unknown> | null {
  if (!valor || typeof valor !== 'object') return null
  const limpio: Record<string, unknown> = {}
  for (const [clave, contenido] of Object.entries(valor)) {
    if (CAMPOS_SENSIBLES.has(clave)) continue
    limpio[clave] = contenido
  }
  return limpio
}

export async function registrarAuditoria(payload: Payload, registro: RegistroAuditoria): Promise<void> {
  await payload.create({
    collection: 'audit-logs',
    overrideAccess: true,
    req: registro.req,
    data: {
      accion: registro.accion,
      entidad: registro.entidad,
      registroId: registro.registroId != null ? String(registro.registroId) : undefined,
      usuario: registro.usuarioId ?? undefined,
      oficina: registro.oficinaId ?? undefined,
      valoresAnteriores: sanitizarParaAuditoria(registro.anteriores) ?? undefined,
      valoresNuevos: sanitizarParaAuditoria(registro.nuevos) ?? undefined,
      resultado: registro.resultado ?? 'ok',
    },
  })
}
