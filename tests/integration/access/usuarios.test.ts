import { beforeEach, describe, expect, it } from 'vitest'

import {
  comoActor,
  crearOficina,
  crearUsuario,
  limpiarBaseDeDatos,
  obtenerPayload,
  recargarUsuario,
} from '../helpers'

describe('aislamiento y roles: colección users', () => {
  let oficinaA: Awaited<ReturnType<typeof crearOficina>>
  let oficinaB: Awaited<ReturnType<typeof crearOficina>>
  let adminA: Awaited<ReturnType<typeof crearUsuario>>
  let empleadoA: Awaited<ReturnType<typeof crearUsuario>>
  let empleadoB: Awaited<ReturnType<typeof crearUsuario>>
  let adminB: Awaited<ReturnType<typeof crearUsuario>>
  let regional: Awaited<ReturnType<typeof crearUsuario>>

  beforeEach(async () => {
    await limpiarBaseDeDatos()
    oficinaA = await crearOficina({ nombre: 'Oficina A' })
    oficinaB = await crearOficina({ nombre: 'Oficina B' })
    adminA = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaA.id })
    empleadoA = await crearUsuario({ rol: 'empleado', oficina: oficinaA.id })
    empleadoB = await crearUsuario({ rol: 'empleado', oficina: oficinaB.id })
    adminB = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaB.id })
    regional = await crearUsuario({ rol: 'admin_regional', oficina: null })
  })

  it('un empleado no puede cambiar su propio rol', async () => {
    const payload = await obtenerPayload()
    await payload
      .update({
        collection: 'users',
        id: empleadoA.id,
        user: comoActor(empleadoA),
        overrideAccess: false,
        data: { rol: 'admin_regional' },
      })
      .catch(() => undefined)

    expect((await recargarUsuario(empleadoA.id)).rol).toBe('empleado')
  })

  it('un empleado no puede cambiar su propia oficina', async () => {
    const payload = await obtenerPayload()
    await payload
      .update({
        collection: 'users',
        id: empleadoA.id,
        user: comoActor(empleadoA),
        overrideAccess: false,
        data: { oficina: oficinaB.id },
      })
      .catch(() => undefined)

    const recargado = await recargarUsuario(empleadoA.id)
    expect(recargado.oficina).toBe(oficinaA.id)
  })

  it('un empleado no puede desactivarse ni reactivarse a sí mismo', async () => {
    const payload = await obtenerPayload()
    await payload
      .update({
        collection: 'users',
        id: empleadoA.id,
        user: comoActor(empleadoA),
        overrideAccess: false,
        data: { activo: false },
      })
      .catch(() => undefined)

    expect((await recargarUsuario(empleadoA.id)).activo).toBe(true)
  })

  it('un administrador de oficina no ve usuarios de otra oficina', async () => {
    const payload = await obtenerPayload()
    const { docs } = await payload.find({
      collection: 'users',
      user: comoActor(adminA),
      overrideAccess: false,
      depth: 0,
      pagination: false,
    })
    const ids = docs.map((doc) => doc.id)
    expect(ids).toContain(empleadoA.id)
    expect(ids).not.toContain(empleadoB.id)
    expect(ids).not.toContain(adminB.id)
    expect(ids).not.toContain(regional.id)
  })

  it('un administrador de oficina no puede modificar un usuario de otra oficina', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.update({
        collection: 'users',
        id: empleadoB.id,
        user: comoActor(adminA),
        overrideAccess: false,
        data: { activo: false },
      }),
    ).rejects.toThrow()
    expect((await recargarUsuario(empleadoB.id)).activo).toBe(true)
  })

  it('un administrador de oficina puede desactivar a un empleado de su oficina', async () => {
    const payload = await obtenerPayload()
    const actualizado = await payload.update({
      collection: 'users',
      id: empleadoA.id,
      user: comoActor(adminA),
      overrideAccess: false,
      data: { activo: false },
    })
    expect(actualizado.activo).toBe(false)
  })

  it('un administrador de oficina no puede asignar rol de administrador a un empleado', async () => {
    const payload = await obtenerPayload()
    await payload
      .update({
        collection: 'users',
        id: empleadoA.id,
        user: comoActor(adminA),
        overrideAccess: false,
        data: { rol: 'admin_oficina' },
      })
      .catch(() => undefined)

    expect((await recargarUsuario(empleadoA.id)).rol).toBe('empleado')
  })

  it('un administrador de oficina no puede mover un empleado a otra oficina', async () => {
    const payload = await obtenerPayload()
    await payload
      .update({
        collection: 'users',
        id: empleadoA.id,
        user: comoActor(adminA),
        overrideAccess: false,
        data: { oficina: oficinaB.id },
      })
      .catch(() => undefined)

    expect((await recargarUsuario(empleadoA.id)).oficina).toBe(oficinaA.id)
  })

  it('un administrador de oficina no puede crear usuarios directamente', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.create({
        collection: 'users',
        user: comoActor(adminA),
        overrideAccess: false,
        data: {
          email: 'directo@prueba.local',
          password: 'Contraseña-de-prueba-2026',
          nombre: 'Directo',
          apellido: 'No permitido',
          rol: 'empleado',
          oficina: oficinaA.id,
        },
      }),
    ).rejects.toThrow()
  })

  it('el administrador regional puede cambiar la oficina y el rol de cualquier usuario', async () => {
    const payload = await obtenerPayload()
    const actualizado = await payload.update({
      collection: 'users',
      id: empleadoB.id,
      user: comoActor(regional),
      overrideAccess: false,
      data: { oficina: oficinaA.id, rol: 'admin_oficina' },
      depth: 0,
    })
    expect(actualizado.oficina).toBe(oficinaA.id)
    expect(actualizado.rol).toBe('admin_oficina')
  })

  it('ningún usuario puede eliminar cuentas, ni siquiera el administrador regional', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.delete({
        collection: 'users',
        id: empleadoA.id,
        user: comoActor(regional),
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('todo usuario interno debe pertenecer a una oficina salvo el administrador regional', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.create({
        collection: 'users',
        user: comoActor(regional),
        overrideAccess: false,
        data: {
          email: 'sin-oficina@prueba.local',
          password: 'Contraseña-de-prueba-2026',
          nombre: 'Sin',
          apellido: 'Oficina',
          rol: 'empleado',
        },
      }),
    ).rejects.toThrow()
  })
})
