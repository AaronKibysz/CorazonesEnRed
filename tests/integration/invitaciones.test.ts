import { beforeEach, describe, expect, it } from 'vitest'

import { aceptarInvitacion, crearInvitacion } from '../../src/modules/invitaciones/servicio'
import { hashToken } from '../../src/modules/invitaciones/token'
import {
  comoActor,
  crearOficina,
  crearUsuario,
  limpiarBaseDeDatos,
  obtenerPayload,
  requestComo,
} from './helpers'

describe('invitaciones de empleados', () => {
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

  it('un administrador de oficina invita empleados a su oficina y solo recibe el token una vez', async () => {
    const req = await requestComo(adminA)
    const { invitacion, token } = await crearInvitacion(req, {
      email: 'nuevo@prueba.local',
      rol: 'empleado',
    })

    expect(invitacion.oficina).toBe(oficinaA.id)
    expect(invitacion.estado).toBe('pendiente')
    expect(token.length).toBeGreaterThanOrEqual(40)

    const payload = await obtenerPayload()
    const guardada = await payload.findByID({
      collection: 'invitations',
      id: invitacion.id,
      depth: 0,
      overrideAccess: true,
    })
    expect(guardada.tokenHash).toBe(hashToken(token))
    expect(guardada.tokenHash).not.toBe(token)
  })

  it('un administrador de oficina no puede invitar a otra oficina aunque envíe su identificador', async () => {
    const req = await requestComo(adminA)
    await expect(
      crearInvitacion(req, { email: 'ajeno@prueba.local', rol: 'empleado', oficinaId: oficinaB.id }),
    ).rejects.toThrow('propia oficina')
  })

  it('un administrador de oficina no puede invitar administradores', async () => {
    const req = await requestComo(adminA)
    await expect(
      crearInvitacion(req, { email: 'admin@prueba.local', rol: 'admin_oficina' }),
    ).rejects.toThrow('solo pueden invitar empleados')
  })

  it('un empleado no puede invitar a nadie', async () => {
    const req = await requestComo(empleadoA)
    await expect(crearInvitacion(req, { email: 'x@prueba.local', rol: 'empleado' })).rejects.toThrow()
  })

  it('el administrador regional debe indicar la oficina de destino', async () => {
    const req = await requestComo(regional)
    await expect(crearInvitacion(req, { email: 'x@prueba.local', rol: 'empleado' })).rejects.toThrow(
      'Indicá la oficina',
    )
  })

  it('no se puede invitar dos veces al mismo correo en la misma oficina mientras hay una pendiente', async () => {
    const req = await requestComo(adminA)
    await crearInvitacion(req, { email: 'repetido@prueba.local', rol: 'empleado' })
    await expect(
      crearInvitacion(req, { email: 'repetido@prueba.local', rol: 'empleado' }),
    ).rejects.toThrow('pendiente')
  })

  it('no se puede invitar a un correo que ya tiene cuenta', async () => {
    const req = await requestComo(adminA)
    await expect(
      crearInvitacion(req, { email: empleadoA.email, rol: 'empleado' }),
    ).rejects.toThrow('Ya existe una cuenta')
  })

  it('la invitación no se puede crear por la API genérica de la colección', async () => {
    const payload = await obtenerPayload()
    await expect(
      payload.create({
        collection: 'invitations',
        user: comoActor(adminA),
        overrideAccess: false,
        data: {
          email: 'directo@prueba.local',
          oficina: oficinaA.id,
          rol: 'empleado',
          estado: 'pendiente',
          vencimiento: new Date(Date.now() + 86_400_000).toISOString(),
        },
      }),
    ).rejects.toThrow()
  })

  it('un administrador de oficina ve las invitaciones de su oficina pero no las de otra', async () => {
    const reqA = await requestComo(adminA)
    await crearInvitacion(reqA, { email: 'a@prueba.local', rol: 'empleado' })
    const reqB = await requestComo(adminB)
    await crearInvitacion(reqB, { email: 'b@prueba.local', rol: 'empleado' })

    const payload = await obtenerPayload()
    const { docs } = await payload.find({
      collection: 'invitations',
      user: comoActor(adminA),
      overrideAccess: false,
      depth: 0,
      pagination: false,
    })
    expect(docs.map((doc) => doc.email)).toEqual(['a@prueba.local'])
  })

  it('aceptar una invitación crea el usuario en la oficina invitante con el rol indicado', async () => {
    const req = await requestComo(adminA)
    const { invitacion, token } = await crearInvitacion(req, {
      email: 'acepta@prueba.local',
      rol: 'empleado',
    })

    const usuario = await aceptarInvitacion(await obtenerPayload(), token, {
      nombre: 'Ana',
      apellido: 'Prueba',
      password: 'Contraseña-segura-de-prueba',
    })

    expect(usuario.email).toBe('acepta@prueba.local')
    expect(usuario.rol).toBe('empleado')

    const payload = await obtenerPayload()
    const creado = await payload.findByID({ collection: 'users', id: usuario.id, depth: 0, overrideAccess: true })
    expect(creado.oficina).toBe(oficinaA.id)
    expect(creado.activo).toBe(true)

    const marcada = await payload.findByID({
      collection: 'invitations',
      id: invitacion.id,
      depth: 0,
      overrideAccess: true,
    })
    expect(marcada.estado).toBe('aceptada')
    expect(marcada.usadaEn).toBeTruthy()
  })

  it('una invitación no se puede reutilizar', async () => {
    const req = await requestComo(adminA)
    const { token } = await crearInvitacion(req, { email: 'unica@prueba.local', rol: 'empleado' })
    const payload = await obtenerPayload()
    const datos = { nombre: 'Uno', apellido: 'Prueba', password: 'Contraseña-segura-de-prueba' }

    await aceptarInvitacion(payload, token, datos)
    await expect(aceptarInvitacion(payload, token, datos)).rejects.toThrow('ya no está disponible')
  })

  it('una invitación vencida no crea cuenta y queda marcada como vencida', async () => {
    const req = await requestComo(adminA)
    const hace30Dias = new Date(Date.now() - 30 * 86_400_000)
    const { invitacion, token } = await crearInvitacion(
      req,
      { email: 'tarde@prueba.local', rol: 'empleado' },
      hace30Dias,
    )
    const payload = await obtenerPayload()

    await expect(
      aceptarInvitacion(payload, token, {
        nombre: 'Tarde',
        apellido: 'Prueba',
        password: 'Contraseña-segura-de-prueba',
      }),
    ).rejects.toThrow('venció')

    const cuentas = await payload.find({
      collection: 'users',
      where: { email: { equals: 'tarde@prueba.local' } },
      overrideAccess: true,
      depth: 0,
    })
    expect(cuentas.totalDocs).toBe(0)
    const marcada = await payload.findByID({
      collection: 'invitations',
      id: invitacion.id,
      depth: 0,
      overrideAccess: true,
    })
    expect(marcada.estado).toBe('vencida')
  })

  it('un token inválido no acepta ninguna invitación', async () => {
    await expect(
      aceptarInvitacion(await obtenerPayload(), 'token-que-no-existe-en-la-base-de-datos', {
        nombre: 'Falso',
        apellido: 'Token',
        password: 'Contraseña-segura-de-prueba',
      }),
    ).rejects.toThrow('no es válida')
  })
})
