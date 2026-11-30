import { beforeEach, describe, expect, it } from 'vitest'

import {
  comoActor,
  crearOficina,
  crearUsuario,
  limpiarBaseDeDatos,
  obtenerPayload,
} from '../helpers'

describe('categorías de eventos y tipos de donación', () => {
  let adminA: Awaited<ReturnType<typeof crearUsuario>>
  let regional: Awaited<ReturnType<typeof crearUsuario>>

  let oficinaA: Awaited<ReturnType<typeof crearOficina>>
  beforeEach(async () => {
    await limpiarBaseDeDatos()
    oficinaA = await crearOficina({ nombre: 'Oficina A' })
    adminA = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaA.id })
    regional = await crearUsuario({ rol: 'admin_regional', oficina: null })
  })

  it('solo el administrador regional crea categorías', async () => {
    const payload = await obtenerPayload()
    const cat = await payload.create({
      collection: 'event-categories',
      user: comoActor(regional),
      overrideAccess: false,
      data: { nombre: 'Campaña', slug: 'campana' },
    })
    expect(cat.nombre).toBe('Campaña')

    await expect(
      payload.create({
        collection: 'event-categories',
        user: comoActor(adminA),
        overrideAccess: false,
        data: { nombre: 'Otra', slug: 'otra' },
      }),
    ).rejects.toThrow()
  })

  it('las categorías inactivas no son visibles para todos', async () => {
    const payload = await obtenerPayload()
    const cat = await payload.create({
      collection: 'event-categories',
      user: comoActor(regional),
      overrideAccess: false,
      data: { nombre: 'Inactiva', slug: 'inactiva', activa: false },
    })
    const anon = await payload.find({ collection: 'event-categories', overrideAccess: false,
      depth: 0, pagination: false })
    expect(anon.docs.map((d) => d.id)).not.toContain(cat.id)
  })

  it('solo el administrador regional crea tipos de donación', async () => {
    const payload = await obtenerPayload()
    const tipo = await payload.create({
      collection: 'donation-types',
      user: comoActor(regional),
      overrideAccess: false,
      data: { nombre: 'Ropa', slug: 'ropa' },
    })
    expect(tipo.nombre).toBe('Ropa')

    await expect(
      payload.create({
        collection: 'donation-types',
        user: comoActor(adminA),
        overrideAccess: false,
        data: { nombre: 'Otra', slug: 'otra-don' },
      }),
    ).rejects.toThrow()
  })

  it('un evento puede asociar tipos de donación y artículos solicitados', async () => {
    const payload = await obtenerPayload()
    const tipo = await payload.create({
      collection: 'donation-types',
      user: comoActor(regional),
      overrideAccess: false,
      data: { nombre: 'Alimentos', slug: 'alimentos' },
    })
    const evento = await payload.create({
      collection: 'events',
      user: comoActor(adminA),
      overrideAccess: false,
      data: {
        nombre: 'Evento con donaciones',
        slug: 'evento-don',
        oficinaResponsable: oficinaA.id,
        sinFechaInicio: true,
        sinFechaFin: true,
        tiposDonacion: [tipo.id],
        articulosSolicitados: [
          { donationType: tipo.id, descripcion: 'Latas', objetivoCantidad: 10 },
        ],
      },
    })
    expect((evento.tiposDonacion as any[]).map((x: any) => x?.id ?? x)).toContain(tipo.id)
  })
})
