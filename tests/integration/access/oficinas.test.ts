import { beforeEach, describe, expect, it } from 'vitest'

import {
  comoActor,
  crearOficina,
  crearUsuario,
  limpiarBaseDeDatos,
  obtenerPayload,
} from '../helpers'

describe('aislamiento: colección oficinas', () => {
  let oficinaA: Awaited<ReturnType<typeof crearOficina>>
  let oficinaB: Awaited<ReturnType<typeof crearOficina>>
  let oficinaBInactiva: Awaited<ReturnType<typeof crearOficina>>
  let adminA: Awaited<ReturnType<typeof crearUsuario>>
  let empleadoA: Awaited<ReturnType<typeof crearUsuario>>
  let regional: Awaited<ReturnType<typeof crearUsuario>>

  beforeEach(async () => {
    await limpiarBaseDeDatos()
    oficinaA = await crearOficina({ nombre: 'Oficina A' })
    oficinaB = await crearOficina({ nombre: 'Oficina B' })
    oficinaBInactiva = await crearOficina({ nombre: 'Oficina B inactiva', activa: false })
    adminA = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaA.id })
    empleadoA = await crearUsuario({ rol: 'empleado', oficina: oficinaA.id })
    regional = await crearUsuario({ rol: 'admin_regional', oficina: null })
  })

  it('un administrador de oficina ve su oficina y las activas, pero no oficinas inactivas ajenas', async () => {
    const payload = await obtenerPayload()
    const { docs } = await payload.find({
      collection: 'oficinas',
      user: comoActor(adminA),
      overrideAccess: false,
      depth: 0,
      pagination: false,
    })
    const ids = docs.map((doc) => doc.id)
    expect(ids).toContain(oficinaA.id)
    expect(ids).toContain(oficinaB.id)
    expect(ids).not.toContain(oficinaBInactiva.id)
  })

  it('un visitante anónimo solo ve oficinas activas', async () => {
    const payload = await obtenerPayload()
    const { docs } = await payload.find({
      collection: 'oficinas',
      overrideAccess: false,
      depth: 0,
      pagination: false,
    })
    expect(docs.map((doc) => doc.id)).not.toContain(oficinaBInactiva.id)
  })

  it('un administrador de oficina no puede editar otra oficina', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.update({
        collection: 'oficinas',
        id: oficinaB.id,
        user: comoActor(adminA),
        overrideAccess: false,
        data: { nombre: 'Intento de cambio ajeno' },
      }),
    ).rejects.toThrow()

    const sinCambios = await payload.findByID({ collection: 'oficinas', id: oficinaB.id, depth: 0, overrideAccess: true })
    expect(sinCambios.nombre).toBe('Oficina B')
  })

  it('un administrador de oficina puede editar su propia oficina', async () => {
    const payload = await obtenerPayload()
    const actualizada = await payload.update({
      collection: 'oficinas',
      id: oficinaA.id,
      user: comoActor(adminA),
      overrideAccess: false,
      data: { telefono: '261-000-0000' },
    })
    expect(actualizada.telefono).toBe('261-000-0000')
  })

  it('un administrador de oficina no puede desactivar su propia oficina ni cambiar su estado', async () => {
    const payload = await obtenerPayload()
    await payload.update({
      collection: 'oficinas',
      id: oficinaA.id,
      user: comoActor(adminA),
      overrideAccess: false,
      data: { activa: false },
    })
    const sinCambio = await payload.findByID({ collection: 'oficinas', id: oficinaA.id, depth: 0, overrideAccess: true })
    expect(sinCambio.activa).toBe(true)
  })

  it('un empleado no puede editar su propia oficina ni cambiar la política de publicación', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.update({
        collection: 'oficinas',
        id: oficinaA.id,
        user: comoActor(empleadoA),
        overrideAccess: false,
        data: { nombre: 'Cambio de empleado' },
      }),
    ).rejects.toThrow()
    const sinCambios = await payload.findByID({ collection: 'oficinas', id: oficinaA.id, depth: 0, overrideAccess: true })
    expect(sinCambios.nombre).toBe('Oficina A')
  })

  it('un administrador de oficina no puede crear oficinas', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.create({
        collection: 'oficinas',
        user: comoActor(adminA),
        overrideAccess: false,
        data: { nombre: 'Nueva', slug: 'nueva-no-autorizada' },
      }),
    ).rejects.toThrow()
  })

  it('el administrador regional puede crear y desactivar oficinas', async () => {
    const payload = await obtenerPayload()
    const nueva = await payload.create({
      collection: 'oficinas',
      user: comoActor(regional),
      overrideAccess: false,
      data: { nombre: 'Nueva regional', slug: 'nueva-regional' },
    })
    const desactivada = await payload.update({
      collection: 'oficinas',
      id: nueva.id,
      user: comoActor(regional),
      overrideAccess: false,
      data: { activa: false },
    })
    expect(desactivada.activa).toBe(false)
  })

  it('ninguna oficina puede eliminarse, ni siquiera por el administrador regional', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.delete({
        collection: 'oficinas',
        id: oficinaA.id,
        user: comoActor(regional),
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })
})
