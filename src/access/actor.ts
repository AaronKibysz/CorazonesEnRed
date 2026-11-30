import type { PayloadRequest } from 'payload'

import type { User } from '../payload-types'

export type Rol = User['rol']

export type Actor = {
  id: number
  rol: Rol
  oficinaId: number | null
}

export function relacionId(valor: unknown): number | null {
  if (typeof valor === 'number') return valor
  if (valor && typeof valor === 'object' && 'id' in valor && typeof valor.id === 'number') {
    return valor.id
  }
  return null
}

/**
 * Devuelve el usuario interno autenticado y activo. Los usuarios desactivados
 * se tratan como anónimos aunque conserven una sesión vigente.
 */
export function actorDe(req: PayloadRequest): Actor | null {
  if (!req.user || req.user.collection !== 'users') return null
  const usuario = req.user as User
  if (!usuario.activo) return null
  return {
    id: usuario.id,
    rol: usuario.rol,
    oficinaId: relacionId(usuario.oficina),
  }
}

export function esRegional(req: PayloadRequest): boolean {
  return actorDe(req)?.rol === 'admin_regional'
}

export function esAdminOficina(req: PayloadRequest): boolean {
  return actorDe(req)?.rol === 'admin_oficina'
}

export function esInternoActivo(req: PayloadRequest): boolean {
  return actorDe(req) !== null
}
