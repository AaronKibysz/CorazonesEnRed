import type { Payload, PayloadRequest } from 'payload'

import { actorDe, relacionId, type Actor } from '../../access/actor'
import { conflicto, prohibido, solicitudInvalida } from '../../lib/errores'
import type { DatosAceptarInvitacion, DatosCrearInvitacion } from './esquemas'
import { generarToken, hashToken } from './token'

export const DIAS_VIGENCIA_INVITACION = 7

type RolInvitado = DatosCrearInvitacion['rol']

function resolverOficina(actor: Actor, oficinaSolicitada: number | undefined): number {
  if (actor.rol === 'admin_oficina') {
    if (actor.oficinaId === null) throw prohibido()
    if (oficinaSolicitada !== undefined && oficinaSolicitada !== actor.oficinaId) {
      throw prohibido('Solo podés invitar personas a tu propia oficina.')
    }
    return actor.oficinaId
  }
  if (actor.rol === 'admin_regional') {
    if (oficinaSolicitada === undefined) throw solicitudInvalida('Indicá la oficina de destino.')
    return oficinaSolicitada
  }
  throw prohibido()
}

function resolverRol(actor: Actor, rol: RolInvitado): RolInvitado {
  if (actor.rol === 'admin_oficina' && rol !== 'empleado') {
    throw prohibido('Los administradores de oficina solo pueden invitar empleados.')
  }
  return rol
}

/**
 * Crea una invitación pendiente y devuelve el token en claro una única vez.
 * Las reglas de quién puede invitar a qué oficina se aplican aquí, porque la
 * colección no permite creación por la API genérica.
 */
export async function crearInvitacion(
  req: PayloadRequest,
  datos: DatosCrearInvitacion,
  ahora: Date = new Date(),
) {
  const actor = actorDe(req)
  if (!actor) throw prohibido()

  const oficinaId = resolverOficina(actor, datos.oficinaId)
  const rol = resolverRol(actor, datos.rol)

  const cuentaExistente = await req.payload.find({
    collection: 'users',
    where: { email: { equals: datos.email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  if (cuentaExistente.totalDocs > 0) {
    throw conflicto('Ya existe una cuenta con ese correo electrónico.')
  }

  const pendiente = await req.payload.find({
    collection: 'invitations',
    where: {
      and: [
        { email: { equals: datos.email } },
        { oficina: { equals: oficinaId } },
        { estado: { equals: 'pendiente' } },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  })
  if (pendiente.totalDocs > 0) {
    throw conflicto('Ya hay una invitación pendiente para ese correo en esta oficina.')
  }

  const token = generarToken()
  const vencimiento = new Date(ahora.getTime() + DIAS_VIGENCIA_INVITACION * 24 * 60 * 60 * 1000)

  const invitacion = await req.payload.create({
    collection: 'invitations',
    overrideAccess: true,
    req,
    depth: 0,
    data: {
      email: datos.email,
      oficina: oficinaId,
      rol,
      estado: 'pendiente',
      vencimiento: vencimiento.toISOString(),
      invitadaPor: actor.id,
      tokenHash: hashToken(token),
    },
  })

  return {
    invitacion: {
      id: invitacion.id,
      email: invitacion.email,
      oficina: oficinaId,
      rol: invitacion.rol,
      estado: invitacion.estado,
      vencimiento: invitacion.vencimiento,
    },
    token,
  }
}

/**
 * Acepta una invitación con su token. Se marca la invitación como aceptada antes de
 * crear la cuenta y se revierte si la creación falla, para que dos aceptaciones
 * simultáneas no generen dos cuentas.
 */
export async function aceptarInvitacion(
  payload: Payload,
  token: string,
  datos: Omit<DatosAceptarInvitacion, 'token'>,
  ahora: Date = new Date(),
) {
  const { docs } = await payload.find({
    collection: 'invitations',
    where: { tokenHash: { equals: hashToken(token) } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const invitacion = docs[0]
  if (!invitacion) throw solicitudInvalida('La invitación no es válida.')
  if (invitacion.estado !== 'pendiente') {
    throw solicitudInvalida('La invitación ya no está disponible.')
  }
  if (new Date(invitacion.vencimiento).getTime() < ahora.getTime()) {
    await payload.update({
      collection: 'invitations',
      id: invitacion.id,
      overrideAccess: true,
      data: { estado: 'vencida' },
    })
    throw solicitudInvalida('La invitación venció. Pedí una nueva a tu administrador de oficina.')
  }

  const reclamada = await payload.update({
    collection: 'invitations',
    where: {
      and: [{ id: { equals: invitacion.id } }, { estado: { equals: 'pendiente' } }],
    },
    overrideAccess: true,
    data: { estado: 'aceptada', usadaEn: ahora.toISOString() },
  })
  if (reclamada.docs.length === 0) {
    throw solicitudInvalida('La invitación ya no está disponible.')
  }

  try {
    const usuario = await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: {
        email: invitacion.email,
        password: datos.password,
        nombre: datos.nombre,
        apellido: datos.apellido,
        rol: invitacion.rol,
        oficina: relacionId(invitacion.oficina) ?? undefined,
        activo: true,
      },
    })
    return { id: usuario.id, email: usuario.email, rol: usuario.rol }
  } catch (error) {
    await payload.update({
      collection: 'invitations',
      id: invitacion.id,
      overrideAccess: true,
      data: { estado: 'pendiente', usadaEn: null },
    })
    throw error
  }
}
