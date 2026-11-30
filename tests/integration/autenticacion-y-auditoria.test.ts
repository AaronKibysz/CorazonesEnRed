import { beforeEach, describe, expect, it } from 'vitest'

import {
  comoActor,
  crearOficina,
  crearUsuario,
  limpiarBaseDeDatos,
  obtenerPayload,
  recargarUsuario,
} from './helpers'
import { CONFIG_PRUEBAS } from './config-pruebas'

describe('autenticación', () => {
  beforeEach(async () => {
    await limpiarBaseDeDatos()
  })

  it('un usuario activo puede iniciar sesión', async () => {
    const oficina = await crearOficina()
    const usuario = await crearUsuario({ email: 'activo@prueba.local', oficina: oficina.id })
    const payload = await obtenerPayload()

    const resultado = await payload.login({
      collection: 'users',
      data: { email: usuario.email, password: CONFIG_PRUEBAS.passwordPrueba },
    })
    expect(resultado.user?.id).toBe(usuario.id)
  })

  it('un usuario desactivado no puede iniciar sesión', async () => {
    const oficina = await crearOficina()
    const usuario = await crearUsuario({
      email: 'desactivado@prueba.local',
      oficina: oficina.id,
      activo: false,
    })
    const payload = await obtenerPayload()

    await expect(
      payload.login({
        collection: 'users',
        data: { email: usuario.email, password: CONFIG_PRUEBAS.passwordPrueba },
      }),
    ).rejects.toThrow()
  })

  it('una sesión de un usuario desactivado no conserva permisos de administración', async () => {
    const oficina = await crearOficina({ nombre: 'Con datos', activa: true })
    await crearOficina({ nombre: 'Inactiva', activa: false })
    const admin = await crearUsuario({ rol: 'admin_oficina', oficina: oficina.id })
    const payload = await obtenerPayload()

    await payload.update({
      collection: 'users',
      id: admin.id,
      overrideAccess: true,
      data: { activo: false },
    })
    const desactivado = await recargarUsuario(admin.id)

    const { docs } = await payload.find({
      collection: 'oficinas',
      user: comoActor(desactivado),
      overrideAccess: false,
      depth: 0,
      pagination: false,
    })
    expect(docs.every((doc) => doc.activa === true)).toBe(true)
  })

  it('desactivar un usuario conserva su registro y su historial de auditoría', async () => {
    const oficina = await crearOficina()
    const empleado = await crearUsuario({ rol: 'empleado', oficina: oficina.id })
    const payload = await obtenerPayload()

    await payload.update({
      collection: 'users',
      id: empleado.id,
      overrideAccess: true,
      data: { activo: false },
    })

    const conservado = await payload.findByID({ collection: 'users', id: empleado.id, depth: 0, overrideAccess: true })
    expect(conservado.email).toBe(empleado.email)
    expect(conservado.activo).toBe(false)

    const auditoria = await payload.find({
      collection: 'audit-logs',
      where: { registroId: { equals: String(empleado.id) } },
      overrideAccess: true,
      depth: 0,
    })
    expect(auditoria.totalDocs).toBeGreaterThanOrEqual(2)
  })
})

describe('auditoría', () => {
  let oficinaA: Awaited<ReturnType<typeof crearOficina>>
  let oficinaB: Awaited<ReturnType<typeof crearOficina>>
  let adminA: Awaited<ReturnType<typeof crearUsuario>>
  let empleadoA: Awaited<ReturnType<typeof crearUsuario>>
  let adminB: Awaited<ReturnType<typeof crearUsuario>>
  let regional: Awaited<ReturnType<typeof crearUsuario>>

  beforeEach(async () => {
    await limpiarBaseDeDatos()
    oficinaA = await crearOficina({ nombre: 'Oficina A' })
    oficinaB = await crearOficina({ nombre: 'Oficina B' })
    adminA = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaA.id })
    empleadoA = await crearUsuario({ rol: 'empleado', oficina: oficinaA.id })
    adminB = await crearUsuario({ rol: 'admin_oficina', oficina: oficinaB.id })
    regional = await crearUsuario({ rol: 'admin_regional', oficina: null })
  })

  it('cada cambio de una oficina queda registrado con su usuario y su oficina', async () => {
    const payload = await obtenerPayload()
    await payload.update({
      collection: 'oficinas',
      id: oficinaA.id,
      user: comoActor(adminA),
      overrideAccess: false,
      data: { telefono: '261-111-1111' },
    })

    const { docs } = await payload.find({
      collection: 'audit-logs',
      where: { and: [{ entidad: { equals: 'oficinas' } }, { registroId: { equals: String(oficinaA.id) } }] },
      overrideAccess: true,
      depth: 0,
      sort: '-createdAt',
    })
    const actualizacion = docs.find((doc) => doc.accion === 'actualizar')
    expect(actualizacion).toBeDefined()
    expect(actualizacion?.usuario).toBe(adminA.id)
    expect(actualizacion?.oficina).toBe(oficinaA.id)
  })

  it('el registro de auditoría de usuarios nunca incluye contraseñas ni hashes', async () => {
    const payload = await obtenerPayload()
    await payload.update({
      collection: 'users',
      id: empleadoA.id,
      overrideAccess: true,
      data: { password: 'Nueva-contraseña-de-prueba-2026' },
    })

    const { docs } = await payload.find({
      collection: 'audit-logs',
      where: { entidad: { equals: 'usuarios' } },
      overrideAccess: true,
      depth: 0,
      pagination: false,
    })
    const texto = JSON.stringify(docs)
    expect(texto).not.toContain('Nueva-contraseña-de-prueba-2026')
    expect(texto).not.toMatch(/"hash"|"salt"/)
  })

  it('un administrador de oficina solo consulta la auditoría de su oficina', async () => {
    const payload = await obtenerPayload()
    await payload.update({
      collection: 'oficinas',
      id: oficinaB.id,
      overrideAccess: true,
      data: { telefono: '261-222-2222' },
    })
    await payload.update({
      collection: 'oficinas',
      id: oficinaA.id,
      overrideAccess: true,
      data: { telefono: '261-333-3333' },
    })

    const { docs } = await payload.find({
      collection: 'audit-logs',
      user: comoActor(adminA),
      overrideAccess: false,
      depth: 0,
      pagination: false,
    })
    expect(docs.length).toBeGreaterThan(0)
    expect(docs.every((doc) => doc.oficina === oficinaA.id)).toBe(true)

    const otra = await payload.find({
      collection: 'audit-logs',
      user: comoActor(adminB),
      overrideAccess: false,
      depth: 0,
      pagination: false,
    })
    expect(otra.docs.every((doc) => doc.oficina === oficinaB.id)).toBe(true)
  })

  it('un empleado no consulta la auditoría', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.find({
        collection: 'audit-logs',
        user: comoActor(empleadoA),
        overrideAccess: false,
        depth: 0,
        pagination: false,
      }),
    ).rejects.toThrow()
  })

  it('nadie puede crear, editar ni borrar entradas de auditoría por la API, ni el administrador regional', async () => {
    const payload = await obtenerPayload()
    const entrada = await payload.find({
      collection: 'audit-logs',
      limit: 1,
      overrideAccess: true,
      depth: 0,
    })
    const id = entrada.docs[0]?.id
    expect(id).toBeDefined()

    await expect(
      payload.create({
        collection: 'audit-logs',
        user: comoActor(regional),
        overrideAccess: false,
        data: { accion: 'falsificada', entidad: 'oficinas', resultado: 'ok' },
      }),
    ).rejects.toThrow()

    await expect(
      payload.update({
        collection: 'audit-logs',
        id: id as number,
        user: comoActor(regional),
        overrideAccess: false,
        data: { accion: 'modificada' },
      }),
    ).rejects.toThrow()

    await expect(
      payload.delete({
        collection: 'audit-logs',
        id: id as number,
        user: comoActor(regional),
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })
})
