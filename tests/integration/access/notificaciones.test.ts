import { beforeEach, describe, expect, it } from 'vitest'

import {
  comoActor,
  crearOficina,
  crearUsuario,
  limpiarBaseDeDatos,
  obtenerPayload,
} from '../helpers'

describe('notificaciones', () => {
  let oficinaA: Awaited<ReturnType<typeof crearOficina>>
  let oficinaB: Awaited<ReturnType<typeof crearOficina>>
  let adminA: Awaited<ReturnType<typeof crearUsuario>>
  let empleadoA: Awaited<ReturnType<typeof crearUsuario>>
  let empleadoB: Awaited<ReturnType<typeof crearUsuario>>
  let regional: Awaited<ReturnType<typeof crearUsuario>>

  beforeEach(async () => {
    await limpiarBaseDeDatos()
    oficinaA = await crearOficina({ nombre: 'Oficina A' })
    oficinaB = await crearOficina({ nombre: 'Oficina B' })
    adminA = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaA.id })
    empleadoA = await crearUsuario({ rol: 'empleado', oficina: oficinaA.id })
    empleadoB = await crearUsuario({ rol: 'empleado', oficina: oficinaB.id })
    regional = await crearUsuario({ rol: 'admin_regional', oficina: null })
  })

  it('un usuario solo ve sus propias notificaciones', async () => {
    const payload = await obtenerPayload()
    await payload.create({
      collection: 'notifications',
      user: comoActor(regional),
      overrideAccess: false,
      data: { usuario: empleadoA.id, titulo: 'Para A', tipo: 'info' },
    })
    await payload.create({
      collection: 'notifications',
      user: comoActor(regional),
      overrideAccess: false,
      data: { usuario: empleadoB.id, titulo: 'Para B', tipo: 'info' },
    })
    const { docs } = await payload.find({
      collection: 'notifications',
      user: comoActor(empleadoA),
      overrideAccess: false,
      depth: 0,
      pagination: false,
    })
    expect(docs.map((d) => d.titulo)).toEqual(['Para A'])
  })

  it('un usuario puede marcar su notificación como leída', async () => {
    const payload = await obtenerPayload()
    const notif = await payload.create({
      collection: 'notifications',
      user: comoActor(regional),
      overrideAccess: false,
      data: { usuario: empleadoA.id, titulo: 'Leer', tipo: 'info' },
    })
    const actualizada = await payload.update({
      collection: 'notifications',
      id: notif.id,
      user: comoActor(empleadoA),
      overrideAccess: false,
      data: { leida: true, leidaEn: new Date().toISOString() },
    })
    expect(actualizada.leida).toBe(true)
  })

  it('un usuario no puede marcar la notificación de otro', async () => {
    const payload = await obtenerPayload()
    const notif = await payload.create({
      collection: 'notifications',
      user: comoActor(regional),
      overrideAccess: false,
      data: { usuario: empleadoA.id, titulo: 'De A', tipo: 'info' },
    })
    await expect(
      payload.update({
        collection: 'notifications',
        id: notif.id,
        user: comoActor(empleadoB),
        overrideAccess: false,
        data: { leida: true },
      }),
    ).rejects.toThrow()
  })

  it('nadie elimina notificaciones', async () => {
    const payload = await obtenerPayload()
    const notif = await payload.create({
      collection: 'notifications',
      user: comoActor(regional),
      overrideAccess: false,
      data: { usuario: empleadoA.id, titulo: 'X', tipo: 'info' },
    })
    await expect(
      payload.delete({ collection: 'notifications', id: notif.id, user: comoActor(regional), overrideAccess: false }),
    ).rejects.toThrow()
  })
})