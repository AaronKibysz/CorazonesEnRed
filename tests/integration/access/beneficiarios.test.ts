import { beforeEach, describe, expect, it } from 'vitest'

import {
  comoActor,
  crearOficina,
  crearUsuario,
  limpiarBaseDeDatos,
  obtenerPayload,
} from '../helpers'

describe('beneficiarios', () => {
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

  it('un administrador de oficina puede crear beneficiarios', async () => {
    const payload = await obtenerPayload()
    const b = await payload.create({
      collection: 'beneficiaries',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Merendero A', tipo: 'merendero' },
    })
    expect(b.nombre).toBe('Merendero A')
  })

  it('un visitante anónimo no puede crear beneficiarios', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.create({
        collection: 'beneficiaries',
        overrideAccess: false,
        data: { nombre: 'Anon', tipo: 'organizacion' },
      }),
    ).rejects.toThrow()
  })

  it('nadie elimina beneficiarios', async () => {
    const payload = await obtenerPayload()
    const b = await payload.create({
      collection: 'beneficiaries',
      user: comoActor(regional),
      overrideAccess: false,
      data: { nombre: 'B', tipo: 'organizacion' },
    })
    await expect(
      payload.delete({ collection: 'beneficiaries', id: b.id, user: comoActor(regional), overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('información interna solo la leen administradores', async () => {
    const payload = await obtenerPayload()
    const b = await payload.create({
      collection: 'beneficiaries',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Secreto', tipo: 'organizacion', informacionInterna: 'dato interno' },
    })
    const anon = await payload.findByID({ collection: 'beneficiaries', id: b.id, depth: 0, overrideAccess: false })
    expect(anon.informacionInterna).toBeUndefined()
  })
})

describe('beneficiarios de evento', () => {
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

  async function crearEventoA() {
    const payload = await obtenerPayload()
    return payload.create({
      collection: 'events',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Evento A', slug: `ea-${Math.random()}`, oficinaResponsable: oficinaA.id,
        sinFechaInicio: true,
        sinFechaFin: true },
    })
  }

  it('solo la oficina responsable vincula un beneficiario a su evento', async () => {
    const payload = await obtenerPayload()
    const evento = await crearEventoA()
    const benef = await payload.create({
      collection: 'beneficiaries',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Benef', tipo: 'organizacion' },
    })
    const vinculo = await payload.create({
      collection: 'event-beneficiaries',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { evento: evento.id, beneficiario: benef.id },
    })
    expect((vinculo.evento as any)?.id ?? vinculo.evento).toBe(evento.id)

    // otra oficina no puede vincular al mismo evento
    const benefB = await payload.create({
      collection: 'beneficiaries',
      user: comoActor(adminB),
      overrideAccess: false,
      data: { nombre: 'Benef B', tipo: 'organizacion' },
    })
    await expect(
      payload.create({
        collection: 'event-beneficiaries',
        user: comoActor(adminB),
        overrideAccess: false,
        data: { evento: evento.id, beneficiario: benefB.id },
      }),
    ).rejects.toThrow()
  })

  it('nadie elimina la vinculación beneficiario-evento', async () => {
    const payload = await obtenerPayload()
    const evento = await crearEventoA()
    const benef = await payload.create({
      collection: 'beneficiaries',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Benef', tipo: 'organizacion' },
    })
    const vinculo = await payload.create({
      collection: 'event-beneficiaries',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { evento: evento.id, beneficiario: benef.id },
    })
    await expect(
      payload.delete({ collection: 'event-beneficiaries', id: vinculo.id, user: comoActor(regional), overrideAccess: false }),
    ).rejects.toThrow()
  })
})
