import { beforeEach, describe, expect, it } from 'vitest'

import {
  comoActor,
  crearOficina,
  crearUsuario,
  limpiarBaseDeDatos,
  obtenerPayload,
} from '../helpers'

describe('participaciones en eventos', () => {
  let oficinaA: Awaited<ReturnType<typeof crearOficina>>
  let oficinaB: Awaited<ReturnType<typeof crearOficina>>
  let oficinaC: Awaited<ReturnType<typeof crearOficina>>
  let adminA: Awaited<ReturnType<typeof crearUsuario>>
  let adminB: Awaited<ReturnType<typeof crearUsuario>>
  let adminC: Awaited<ReturnType<typeof crearUsuario>>
  let regional: Awaited<ReturnType<typeof crearUsuario>>

  beforeEach(async () => {
    await limpiarBaseDeDatos()
    oficinaA = await crearOficina({ nombre: 'Oficina A' })
    oficinaB = await crearOficina({ nombre: 'Oficina B' })
    oficinaC = await crearOficina({ nombre: 'Oficina C' })
    adminA = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaA.id })
    adminB = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaB.id })
    adminC = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaC.id })
    regional = await crearUsuario({ rol: 'admin_regional', oficina: null })
  })

  async function crearEventoResponsableA() {
    const payload = await obtenerPayload()
    return payload.create({
      collection: 'events',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Evento A', slug: `evento-a-${Math.random()}`, oficinaResponsable: oficinaA.id,
        sinFechaInicio: true,
        sinFechaFin: true },
    })
  }

  async function invitar(eventoId: number, oficinaId: number, admin: Awaited<ReturnType<typeof crearUsuario>>) {
    const payload = await obtenerPayload()
    return payload.create({
      collection: 'event-participations',
      user: comoActor(admin),
      overrideAccess: false,
      data: { evento: eventoId, oficina: oficinaId, estado: 'pendiente' },
    })
  }

  it('la oficina responsable invita a otra oficina y queda pendiente', async () => {
    const evento = await crearEventoResponsableA()
    const participacion = await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    const guardada = await payload.findByID({ collection: 'event-participations', id: participacion.id, depth: 0, overrideAccess: true })
    expect(guardada.estado).toBe('pendiente')
    expect(guardada.oficina).toBe(oficinaB.id)
    expect(guardada.oficinaResponsable).toBe(oficinaA.id)
  })

  it('una oficina no puede invitar a otra oficina a un evento del que no es responsable', async () => {
    const evento = await crearEventoResponsableA()
    const payload = await obtenerPayload()
    await expect(
      payload.create({
        collection: 'event-participations',
        user: comoActor(adminB),
        overrideAccess: false,
        data: { evento: evento.id, oficina: oficinaC.id, estado: 'pendiente' },
      }),
    ).rejects.toThrow()
  })

  it('la oficina responsable no puede invitarse a sí misma', async () => {
    const evento = await crearEventoResponsableA()
    const payload = await obtenerPayload()
    await expect(
      payload.create({
        collection: 'event-participations',
        user: comoActor(adminA),
        overrideAccess: false,
        data: { evento: evento.id, oficina: oficinaA.id, estado: 'pendiente' },
      }),
    ).rejects.toThrow()
  })

  it('no se puede invitar dos veces a la misma oficina al mismo evento', async () => {
    const evento = await crearEventoResponsableA()
    await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    await expect(
      payload.create({
        collection: 'event-participations',
        user: comoActor(adminA),
        overrideAccess: false,
        data: { evento: evento.id, oficina: oficinaB.id, estado: 'pendiente' },
      }),
    ).rejects.toThrow()
  })

  it('la oficina invitada acepta la invitación y queda aceptada con fecha de respuesta', async () => {
    const evento = await crearEventoResponsableA()
    const participacion = await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    const aceptada = await payload.update({
      collection: 'event-participations',
      id: participacion.id,
      user: comoActor(adminB),
      overrideAccess: false,
      data: { estado: 'aceptada' },
    })
    expect(aceptada.estado).toBe('aceptada')
    const guardada = await payload.findByID({ collection: 'event-participations', id: participacion.id, depth: 0, overrideAccess: true })
    expect(guardada.fechaRespuesta).toBeTruthy()
  })

  it('la oficina invitada rechaza la invitación con motivo', async () => {
    const evento = await crearEventoResponsableA()
    const participacion = await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    const rechazada = await payload.update({
      collection: 'event-participations',
      id: participacion.id,
      user: comoActor(adminB),
      overrideAccess: false,
      data: { estado: 'rechazada', motivoRechazo: 'No podemos participar' },
    })
    expect(rechazada.estado).toBe('rechazada')
  })

  it('una oficina que no fue invitada no puede aceptar', async () => {
    const evento = await crearEventoResponsableA()
    const participacion = await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    await expect(
      payload.update({
        collection: 'event-participations',
        id: participacion.id,
        user: comoActor(adminC),
        overrideAccess: false,
        data: { estado: 'aceptada' },
      }),
    ).rejects.toThrow()
  })

  it('la oficina responsable no puede aceptar en nombre de la invitada', async () => {
    const evento = await crearEventoResponsableA()
    const participacion = await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    await expect(
      payload.update({
        collection: 'event-participations',
        id: participacion.id,
        user: comoActor(adminA),
        overrideAccess: false,
        data: { estado: 'aceptada' },
      }),
    ).rejects.toThrow()
  })

  it('una participación aceptada puede retirarse por la oficina participante', async () => {
    const evento = await crearEventoResponsableA()
    const participacion = await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    await payload.update({
      collection: 'event-participations',
      id: participacion.id,
      user: comoActor(adminB),
      overrideAccess: false,
      data: { estado: 'aceptada' },
    })
    const retirada = await payload.update({
      collection: 'event-participations',
      id: participacion.id,
      user: comoActor(adminB),
      overrideAccess: false,
      data: { estado: 'retirada' },
    })
    expect(retirada.estado).toBe('retirada')
    const guardada = await payload.findByID({ collection: 'event-participations', id: participacion.id, depth: 0, overrideAccess: true })
    expect(guardada.fechaRetiro).toBeTruthy()
  })

  it('la oficina responsable puede retirar una invitación pendiente', async () => {
    const evento = await crearEventoResponsableA()
    const participacion = await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    const retirada = await payload.update({
      collection: 'event-participations',
      id: participacion.id,
      user: comoActor(adminA),
      overrideAccess: false,
      data: { estado: 'rechazada', motivoRechazo: 'Invitación retirada por el responsable' },
    })
    expect(retirada.estado).toBe('rechazada')
  })

  it('una oficina no lee participaciones de eventos ajenos', async () => {
    const evento = await crearEventoResponsableA()
    await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    const { docs } = await payload.find({
      collection: 'event-participations',
      user: comoActor(adminC),
      overrideAccess: false,
      pagination: false,
    })
    expect(docs).toHaveLength(0)
  })

  it('la oficina invitada lee su propia participación', async () => {
    const evento = await crearEventoResponsableA()
    const participacion = await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    const { docs } = await payload.find({
      collection: 'event-participations',
      user: comoActor(adminB),
      overrideAccess: false,
      pagination: false,
    })
    expect(docs.map((d) => d.id)).toContain(participacion.id)
  })

  it('la oficina responsable lee las participaciones de su evento', async () => {
    const evento = await crearEventoResponsableA()
    const participacion = await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    const { docs } = await payload.find({
      collection: 'event-participations',
      user: comoActor(adminA),
      overrideAccess: false,
      pagination: false,
    })
    expect(docs.map((d) => d.id)).toContain(participacion.id)
  })

  it('nadie elimina participaciones', async () => {
    const evento = await crearEventoResponsableA()
    const participacion = await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    await expect(
      payload.delete({ collection: 'event-participations', id: participacion.id, user: comoActor(regional), overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('una transición inválida se rechaza', async () => {
    const evento = await crearEventoResponsableA()
    const participacion = await invitar(evento.id, oficinaB.id, adminA)
    const payload = await obtenerPayload()
    await payload.update({
      collection: 'event-participations',
      id: participacion.id,
      user: comoActor(adminB),
      overrideAccess: false,
      data: { estado: 'aceptada' },
    })
    // no se puede volver a pendiente
    await expect(
      payload.update({
        collection: 'event-participations',
        id: participacion.id,
        user: comoActor(adminB),
        overrideAccess: false,
        data: { estado: 'pendiente' },
      }),
    ).rejects.toThrow()
  })
})
