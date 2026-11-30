import { createLocalReq, getPayload, type Payload, type PayloadRequest, type TypedUser } from 'payload'

import config from '../../src/payload.config'
import type { User } from '../../src/payload-types'
import { CONFIG_PRUEBAS } from './config-pruebas'

export type OficinaPrueba = { id: number; slug: string; activa?: boolean | null }
export type UsuarioPrueba = User

let instancia: Promise<Payload> | undefined

export function obtenerPayload(): Promise<Payload> {
  instancia ??= getPayload({ config })
  return instancia
}

export async function limpiarBaseDeDatos(): Promise<void> {
  const payload = await obtenerPayload()
  const colecciones = [
    'notifications',
    'event-beneficiaries',
    'event-reception-points',
    'event-participations',
    'event-updates',
    'news',
    'galleries',
    'events',
    'reception-points',
    'locations',
    'media',
    'beneficiaries',
    'donation-types',
    'event-categories',
    'audit-logs',
    'invitations',
    'users',
    'oficinas',
  ] as const
  for (const collection of colecciones) {
    await payload.delete({
      collection,
      where: { id: { exists: true } },
      overrideAccess: true,
      depth: 0,
    })
  }
}

let secuencia = 0
const siguiente = () => {
  secuencia += 1
  return secuencia
}

export async function crearOficina(
  datos: Partial<{ nombre: string; slug: string; activa: boolean; politicaPublicacion: 'directa' | 'aprobacion' }> = {},
): Promise<OficinaPrueba> {
  const payload = await obtenerPayload()
  const n = siguiente()
  return payload.create({
    collection: 'oficinas',
    overrideAccess: true,
    data: {
      nombre: datos.nombre ?? `Oficina de prueba ${n}`,
      slug: datos.slug ?? `oficina-prueba-${n}`,
      activa: datos.activa ?? true,
      politicaPublicacion: datos.politicaPublicacion ?? 'aprobacion',
    },
  })
}

export async function crearUsuario(
  datos: Partial<{
    email: string
    rol: User['rol']
    oficina: number | null
    activo: boolean
    nombre: string
    apellido: string
  }> = {},
): Promise<UsuarioPrueba> {
  const payload = await obtenerPayload()
  const n = siguiente()
  const rol = datos.rol ?? 'empleado'
  return payload.create({
    collection: 'users',
    overrideAccess: true,
    data: {
      email: datos.email ?? `usuario-${n}@prueba.local`,
      password: CONFIG_PRUEBAS.passwordPrueba,
      nombre: datos.nombre ?? 'Nombre',
      apellido: datos.apellido ?? `Apellido ${n}`,
      rol,
      oficina: datos.oficina === null ? undefined : (datos.oficina ?? undefined),
      activo: datos.activo ?? true,
    },
  })
}

/** Recarga el usuario desde la base para reflejar cambios de rol o activación. */
export async function recargarUsuario(id: number): Promise<UsuarioPrueba> {
  const payload = await obtenerPayload()
  return payload.findByID({ collection: 'users', id, depth: 0, overrideAccess: true })
}

/** Devuelve el usuario en el formato que espera la Local API para actuar como ese usuario. */
export function comoActor(usuario: UsuarioPrueba): TypedUser {
  return { ...usuario, collection: 'users' } as unknown as TypedUser
}

/** Request local autenticado como el usuario indicado (para servicios que reciben req). */
export async function requestComo(usuario: UsuarioPrueba): Promise<PayloadRequest> {
  const payload = await obtenerPayload()
  return createLocalReq({ user: comoActor(usuario) }, payload)
}
