import { beforeEach, describe, expect, it } from 'vitest'

import {
  comoActor,
  crearOficina,
  crearUsuario,
  limpiarBaseDeDatos,
  obtenerPayload,
} from '../helpers'

describe('ubicaciones y puntos de recepción', () => {
  let oficinaA: Awaited<ReturnType<typeof crearOficina>>
  let oficinaB: Awaited<ReturnType<typeof crearOficina>>
  let adminA: Awaited<ReturnType<typeof crearUsuario>>
  let adminB: Awaited<ReturnType<typeof crearUsuario>>
  let regional: Awaited<ReturnType<typeof crearUsuario>>

  beforeEach(async () => {
    await limpiarBaseDeDatos()
    oficinaA = await crearOficina({ nombre: 'Oficina A' })
    oficinaB = await crearOficina({ nombre: 'Oficina B' })
    adminA = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaA.id })
    adminB = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaB.id })
    regional = await crearUsuario({ rol: 'admin_regional', oficina: null })
  })

  it('un administrador de oficina crea una ubicación de su oficina', async () => {
    const payload = await obtenerPayload()
    const ubicacion = await payload.create({
      collection: 'locations',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Merendero A', tipo: 'merendero' },
    })
    const guardada = await payload.findByID({ collection: 'locations', id: ubicacion.id, depth: 0, overrideAccess: true })
    expect(guardada.oficina).toBe(oficinaA.id)
  })

  it('una ubicación activa es visible para todos', async () => {
    const payload = await obtenerPayload()
    const ubicacion = await payload.create({
      collection: 'locations',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Pública', tipo: 'otro' },
    })
    const anon = await payload.find({ collection: 'locations', overrideAccess: false, depth: 0, pagination: false })
    expect(anon.docs.map((d) => d.id)).toContain(ubicacion.id)
  })

  it('un administrador de oficina no puede crear ubicaciones para otra oficina', async () => {
    const payload = await obtenerPayload()
    const ubicacion = await payload.create({
      collection: 'locations',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Ajena', tipo: 'otro', oficina: oficinaB.id },
    })
    const guardada = await payload.findByID({ collection: 'locations', id: ubicacion.id, depth: 0, overrideAccess: true })
    expect(guardada.oficina).toBe(oficinaA.id)
  })

  it('un administrador de oficina crea un punto de recepción asociado a su oficina', async () => {
    const payload = await obtenerPayload()
    const ubicacion = await payload.create({
      collection: 'locations',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Ubicación A', tipo: 'otro' },
    })
    const punto = await payload.create({
      collection: 'reception-points',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Punto A', ubicacion: ubicacion.id },
    })
    const guardado = await payload.findByID({ collection: 'reception-points', id: punto.id, depth: 0, overrideAccess: true })
    expect(guardado.oficinaAsociada).toBe(oficinaA.id)
  })

  it('un punto activo es visible para todos', async () => {
    const payload = await obtenerPayload()
    const ubicacion = await payload.create({
      collection: 'locations',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Ubicación', tipo: 'otro' },
    })
    const punto = await payload.create({
      collection: 'reception-points',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Punto público', ubicacion: ubicacion.id },
    })
    const anon = await payload.find({ collection: 'reception-points', overrideAccess: false, depth: 0, pagination: false })
    expect(anon.docs.map((d) => d.id)).toContain(punto.id)
  })

  it('nadie elimina ubicaciones ni puntos', async () => {
    const payload = await obtenerPayload()
    const ubicacion = await payload.create({
      collection: 'locations',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'A borrar', tipo: 'otro' },
    })
    await expect(
      payload.delete({ collection: 'locations', id: ubicacion.id, user: comoActor(regional), overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('se puede vincular un punto de recepción a un evento', async () => {
    const payload = await obtenerPayload()
    const evento = await payload.create({
      collection: 'events',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Evento', slug: `ev-${Math.random()}`, oficinaResponsable: oficinaA.id, sinFechaInicio: true, sinFechaFin: true },
    })
    const ubicacion = await payload.create({
      collection: 'locations',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Ubicación', tipo: 'otro' },
    })
    const punto = await payload.create({
      collection: 'reception-points',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Punto', ubicacion: ubicacion.id },
    })
    const vinculo = await payload.create({
      collection: 'event-reception-points',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { evento: evento.id, puntoRecepcion: punto.id },
    })
    const guardado = await payload.findByID({ collection: 'event-reception-points', id: vinculo.id, depth: 0, overrideAccess: true })
    expect(guardado.evento).toBe(evento.id)
    expect(guardado.puntoRecepcion).toBe(punto.id)
  })

  it('no se puede vincular dos veces el mismo punto al mismo evento', async () => {
    const payload = await obtenerPayload()
    const evento = await payload.create({
      collection: 'events',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Evento', slug: `ev2-${Math.random()}`, oficinaResponsable: oficinaA.id, sinFechaInicio: true, sinFechaFin: true },
    })
    const ubicacion = await payload.create({
      collection: 'locations',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Ubicación', tipo: 'otro' },
    })
    const punto = await payload.create({
      collection: 'reception-points',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Punto', ubicacion: ubicacion.id },
    })
    await payload.create({
      collection: 'event-reception-points',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { evento: evento.id, puntoRecepcion: punto.id },
    })
    await expect(
      payload.create({
        collection: 'event-reception-points',
        user: comoActor(adminA),
        overrideAccess: false,
        data: { evento: evento.id, puntoRecepcion: punto.id },
      }),
    ).rejects.toThrow()
  })
})