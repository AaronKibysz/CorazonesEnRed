import { APIError, type PayloadRequest } from 'payload'
import { ZodError, type ZodType } from 'zod'

import { aceptarInvitacion, crearInvitacion } from './servicio'
import { esquemaAceptarInvitacion, esquemaCrearInvitacion } from './esquemas'

function respuestaDeError(error: unknown): Response {
  if (error instanceof APIError) {
    return Response.json({ errors: [{ message: error.message }] }, { status: error.status })
  }
  if (error instanceof ZodError) {
    const mensaje = error.issues.map((issue) => issue.message).join(' ')
    return Response.json({ errors: [{ message: mensaje }] }, { status: 400 })
  }
  throw error
}

async function leerCuerpo<T>(req: PayloadRequest, esquema: ZodType<T>): Promise<T> {
  const cuerpo = (await req.json?.()) ?? {}
  return esquema.parse(cuerpo)
}

export async function endpointCrearInvitacion(req: PayloadRequest): Promise<Response> {
  try {
    const datos = await leerCuerpo(req, esquemaCrearInvitacion)
    const { invitacion, token } = await crearInvitacion(req, datos)
    return Response.json(
      {
        id: invitacion.id,
        email: invitacion.email,
        rol: invitacion.rol,
        estado: invitacion.estado,
        vencimiento: invitacion.vencimiento,
        token,
      },
      { status: 201 },
    )
  } catch (error) {
    return respuestaDeError(error)
  }
}

export async function endpointAceptarInvitacion(req: PayloadRequest): Promise<Response> {
  try {
    const { token, ...datos } = await leerCuerpo(req, esquemaAceptarInvitacion)
    const usuario = await aceptarInvitacion(req.payload, token, datos)
    return Response.json(usuario, { status: 201 })
  } catch (error) {
    return respuestaDeError(error)
  }
}
