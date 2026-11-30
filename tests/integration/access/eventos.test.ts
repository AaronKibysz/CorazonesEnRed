import { beforeEach, describe, expect, it } from 'vitest'

import {
  comoActor,
  crearOficina,
  crearUsuario,
  limpiarBaseDeDatos,
  obtenerPayload,
} from '../helpers'

describe('aislamiento y reglas: colección events', () => {
  let oficinaA: Awaited<ReturnType<typeof crearOficina>>
  let oficinaB: Awaited<ReturnType<typeof crearOficina>>
  let adminA: Awaited<ReturnType<typeof crearUsuario>>
  let adminB: Awaited<ReturnType<typeof crearUsuario>>
  let empleadoA: Awaited<ReturnType<typeof crearUsuario>>
  let regional: Awaited<ReturnType<typeof crearUsuario>>

  beforeEach(async () => {
    await limpiarBaseDeDatos()
    oficinaA = await crearOficina({ nombre: 'Oficina A' })
    oficinaB = await crearOficina({ nombre: 'Oficina B' })
    adminA = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaA.id })
    adminB = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaB.id })
    empleadoA = await crearUsuario({ rol: 'empleado', oficina: oficinaA.id })
    regional = await crearUsuario({ rol: 'admin_regional', oficina: null })
  })

  async function crearEvento(admin: Awaited<ReturnType<typeof crearUsuario>>, overrides: Record<string, unknown> = {}) {
    const payload = await obtenerPayload()
    return payload.create({
      collection: 'events',
      user: comoActor(admin),
      overrideAccess: false,
      data: {
        nombre: `Evento ${Math.random().toString(36).slice(2)}`,
        slug: `evento-${Math.random().toString(36).slice(2)}`,
        oficinaResponsable: typeof admin.oficina === 'number' ? admin.oficina : (admin.oficina as any)?.id,
        sinFechaInicio: true,
        sinFechaFin: true,
        ...overrides,
      },
    })
  }

  it('un administrador de oficina crea un evento con su oficina como responsable', async () => {
    const evento = await crearEvento(adminA)
    const payload = await obtenerPayload()
    const guardado = await payload.findByID({ collection: 'events', id: evento.id, depth: 0, overrideAccess: true })
    expect(guardado.oficinaResponsable).toBe(oficinaA.id)
    expect(guardado.estadoPublicacion).toBe('borrador')
  })

  it('un empleado no puede crear eventos', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.create({
        collection: 'events',
        user: comoActor(empleadoA),
        overrideAccess: false,
        data: { nombre: 'X', slug: 'x', oficinaResponsable: oficinaA.id,
        sinFechaInicio: true,
        sinFechaFin: true },
      }),
    ).rejects.toThrow()
  })

  it('un administrador de oficina no puede crear un evento para otra oficina: se fuerza su propia oficina', async () => {
    const payload = await obtenerPayload()
    const evento = await payload.create({
      collection: 'events',
      user: comoActor(adminA),
      overrideAccess: false,
      data: {
        nombre: 'X',
        slug: 'x-otra',
        oficinaResponsable: oficinaB.id,
        sinFechaInicio: true,
        sinFechaFin: true,
      },
    })
    expect((evento.oficinaResponsable as any)?.id ?? evento.oficinaResponsable).toBe(oficinaA.id)
  })

  it('un administrador regional puede crear un evento indicando la oficina responsable', async () => {
    const payload = await obtenerPayload()
    const evento = await payload.create({
      collection: 'events',
      user: comoActor(regional),
      overrideAccess: false,
      data: { nombre: 'Reg', slug: 'reg', oficinaResponsable: oficinaB.id,
        sinFechaInicio: true,
        sinFechaFin: true },
    })
    expect((evento.oficinaResponsable as any)?.id ?? evento.oficinaResponsable).toBe(oficinaB.id)
  })

  it('un administrador de oficina no lee borradores de otra oficina', async () => {
    const eventoB = await crearEvento(adminB)
    const payload = await obtenerPayload()
    const { docs } = await payload.find({
      collection: 'events',
      user: comoActor(adminA),
      overrideAccess: false,
      pagination: false,
    })
    expect(docs.map((d) => d.id)).not.toContain(eventoB.id)
  })

  it('un administrador de oficina lee sus propios borradores', async () => {
    const eventoA = await crearEvento(adminA)
    const payload = await obtenerPayload()
    const { docs } = await payload.find({
      collection: 'events',
      user: comoActor(adminA),
      overrideAccess: false,
      pagination: false,
    })
    expect(docs.map((d) => d.id)).toContain(eventoA.id)
  })

  it('un evento publicado y público es visible para todos, incluidos anónimos', async () => {
    const evento = await crearEvento(adminA, { estadoPublicacion: 'publicado', visibilidadPublica: true })
    const payload = await obtenerPayload()
    const anon = await payload.find({ collection: 'events', overrideAccess: false,
      depth: 0, pagination: false })
    expect(anon.docs.map((d) => d.id)).toContain(evento.id)
  })

  it('un administrador de oficina no puede editar un evento de otra oficina', async () => {
    const eventoB = await crearEvento(adminB)
    const payload = await obtenerPayload()
    await expect(
      payload.update({
        collection: 'events',
        id: eventoB.id,
        user: comoActor(adminA),
        overrideAccess: false,
        data: { nombre: 'Intento ajeno' },
      }),
    ).rejects.toThrow()
    const sinCambios = await payload.findByID({ collection: 'events', id: eventoB.id, depth: 0, overrideAccess: true })
    expect(sinCambios.nombre).toBe(eventoB.nombre)
  })

  it('un administrador de oficina puede editar su propio evento', async () => {
    const eventoA = await crearEvento(adminA)
    const payload = await obtenerPayload()
    const actualizado = await payload.update({
      collection: 'events',
      id: eventoA.id,
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Nuevo nombre' },
    })
    expect(actualizado.nombre).toBe('Nuevo nombre')
  })

  it('un administrador de oficina no puede cambiar la oficina responsable', async () => {
    const eventoA = await crearEvento(adminA)
    const payload = await obtenerPayload()
    await expect(
      payload.update({
        collection: 'events',
        id: eventoA.id,
        user: comoActor(adminA),
        overrideAccess: false,
        data: { oficinaResponsable: oficinaB.id,
        sinFechaInicio: true,
        sinFechaFin: true },
      }),
    ).rejects.toThrow()
    const sinCambios = await payload.findByID({ collection: 'events', id: eventoA.id, depth: 0, overrideAccess: true })
    expect(sinCambios.oficinaResponsable).toBe(oficinaA.id)
  })

  it('un administrador regional puede cambiar la oficina responsable', async () => {
    const eventoA = await crearEvento(adminA)
    const payload = await obtenerPayload()
    const actualizado = await payload.update({
      collection: 'events',
      id: eventoA.id,
      user: comoActor(regional),
      overrideAccess: false,
      data: { oficinaResponsable: oficinaB.id,
        sinFechaInicio: true,
        sinFechaFin: true },
    })
    expect((actualizado.oficinaResponsable as any)?.id ?? actualizado.oficinaResponsable).toBe(oficinaB.id)
  })

  it('un empleado no puede editar eventos aunque sea de su oficina', async () => {
    const eventoA = await crearEvento(adminA)
    const payload = await obtenerPayload()
    await expect(
      payload.update({
        collection: 'events',
        id: eventoA.id,
        user: comoActor(empleadoA),
        overrideAccess: false,
        data: { nombre: 'Cambio de empleado' },
      }),
    ).rejects.toThrow()
  })

  it('nadie elimina eventos (solo desactivar/archivar)', async () => {
    const eventoA = await crearEvento(adminA)
    const payload = await obtenerPayload()
    await expect(
      payload.delete({ collection: 'events', id: eventoA.id, user: comoActor(regional), overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('rechaza fecha de inicio ausente cuando no se confirma "sin fecha"', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.create({
        collection: 'events',
        user: comoActor(adminA),
        overrideAccess: false,
        data: {
          nombre: 'Sin fecha',
          slug: 'sin-fecha',
          oficinaResponsable: oficinaA.id,
          sinFechaInicio: false,
        },
      }),
    ).rejects.toThrow()
  })

  it('permite crear un evento sin fecha de inicio confirmada', async () => {
    const payload = await obtenerPayload()
    const evento = await payload.create({
      collection: 'events',
      user: comoActor(adminA),
      overrideAccess: false,
      data: {
        nombre: 'Sin fecha ok',
        slug: 'sin-fecha-ok',
        oficinaResponsable: oficinaA.id,
        sinFechaInicio: true,
        sinFechaFin: true,
      },
    })
    expect(evento.sinFechaInicio).toBe(true)
  })
})
