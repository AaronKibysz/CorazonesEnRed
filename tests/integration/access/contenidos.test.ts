import { beforeEach, describe, expect, it } from 'vitest'

import {
  comoActor,
  crearOficina,
  crearUsuario,
  limpiarBaseDeDatos,
  obtenerPayload,
} from '../helpers'

const archivoPrueba = {
  data: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'),
  mimetype: 'image/png',
  name: 'prueba.png',
  size: 68,
}

describe('multimedia y contenidos', () => {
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

  async function subirArchivo(admin: Awaited<ReturnType<typeof crearUsuario>>, visibilidad: 'publico' | 'privado' = 'publico') {
    const payload = await obtenerPayload()
    return payload.create({
      collection: 'media',
      user: comoActor(admin),
      overrideAccess: false,
      data: { visibilidad, tipo: 'documento' },
      file: archivoPrueba,
    })
  }

  it('un empleado puede subir archivos a su oficina', async () => {
    const archivo = await subirArchivo(empleadoA)
    const payload = await obtenerPayload()
    const guardado = await payload.findByID({ collection: 'media', id: archivo.id, depth: 0, overrideAccess: true })
    expect(guardado.oficina).toBe(oficinaA.id)
    expect(guardado.creadoPor).toBe(empleadoA.id)
  })

  it('un archivo privado de otra oficina no es visible', async () => {
    const archivoB = await subirArchivo(adminB, 'privado')
    const payload = await obtenerPayload()
    const { docs } = await payload.find({
      collection: 'media',
      user: comoActor(adminA),
      overrideAccess: false,
      depth: 0,
      pagination: false,
    })
    expect(docs.map((d) => d.id)).not.toContain(archivoB.id)
  })

  it('un archivo público es visible para todos', async () => {
    const archivoA = await subirArchivo(adminA, 'publico')
    const payload = await obtenerPayload()
    const anon = await payload.find({ collection: 'media', overrideAccess: false, depth: 0, pagination: false })
    expect(anon.docs.map((d) => d.id)).toContain(archivoA.id)
  })

  it('nadie elimina archivos físicamente (solo papelera)', async () => {
    const archivo = await subirArchivo(adminA)
    const payload = await obtenerPayload()
    await expect(
      payload.delete({ collection: 'media', id: archivo.id, user: comoActor(regional), overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('un empleado puede mover su archivo a papelera', async () => {
    const archivo = await subirArchivo(empleadoA)
    const payload = await obtenerPayload()
    const actualizado = await payload.update({
      collection: 'media',
      id: archivo.id,
      user: comoActor(empleadoA),
      overrideAccess: false,
      data: { estado: 'papelera' },
    })
    expect(actualizado.estado).toBe('papelera')
  })

  async function crearEventoA() {
    const payload = await obtenerPayload()
    return payload.create({
      collection: 'events',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { nombre: 'Evento A', slug: `ea-${Math.random()}`, oficinaResponsable: oficinaA.id, sinFechaInicio: true, sinFechaFin: true },
    })
  }

  it('se puede crear una novedad vinculada a un evento de la propia oficina', async () => {
    const evento = await crearEventoA()
    const payload = await obtenerPayload()
    const novedad = await payload.create({
      collection: 'event-updates',
      user: comoActor(empleadoA),
      overrideAccess: false,
      data: { titulo: 'Novedad', evento: evento.id },
    })
    const guardada = await payload.findByID({ collection: 'event-updates', id: novedad.id, depth: 0, overrideAccess: true })
    expect(guardada.oficina).toBe(oficinaA.id)
    expect(guardada.autor).toBe(empleadoA.id)
    expect(guardada.estadoPublicacion).toBe('borrador')
  })

  it('un empleado no lee novedades borrador de otra oficina', async () => {
    const eventoB = await (async () => {
      const payload = await obtenerPayload()
      return payload.create({
        collection: 'events',
        user: comoActor(adminB),
        overrideAccess: false,
        data: { nombre: 'Evento B', slug: `eb-${Math.random()}`, oficinaResponsable: oficinaB.id, sinFechaInicio: true, sinFechaFin: true },
      })
    })()
    const payload = await obtenerPayload()
    await payload.create({
      collection: 'event-updates',
      user: comoActor(adminB),
      overrideAccess: false,
      data: { titulo: 'Novedad B', evento: eventoB.id },
    })
    const { docs } = await payload.find({
      collection: 'event-updates',
      user: comoActor(empleadoA),
      overrideAccess: false,
      depth: 0,
      pagination: false,
    })
    expect(docs).toHaveLength(0)
  })

  it('se puede crear una noticia y una galería', async () => {
    const payload = await obtenerPayload()
    const noticia = await payload.create({
      collection: 'news',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { titulo: 'Noticia', oficina: oficinaA.id },
    })
    const galeria = await payload.create({
      collection: 'galleries',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { titulo: 'Galería' },
    })
    const g = await payload.findByID({ collection: 'galleries', id: galeria.id, depth: 0, overrideAccess: true })
    expect(g.oficina).toBe(oficinaA.id)
    expect(noticia.titulo).toBe('Noticia')
  })

  it('nadie elimina contenidos ni galerías', async () => {
    const payload = await obtenerPayload()
    const noticia = await payload.create({
      collection: 'news',
      user: comoActor(adminA),
      overrideAccess: false,
      data: { titulo: 'A borrar', oficina: oficinaA.id },
    })
    await expect(
      payload.delete({ collection: 'news', id: noticia.id, user: comoActor(regional), overrideAccess: false }),
    ).rejects.toThrow()
  })
})