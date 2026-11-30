import { APIError } from 'payload'

export const prohibido = (mensaje = 'No tenés permisos para realizar esta acción.') =>
  new APIError(mensaje, 403, null, true)

export const noEncontrado = (mensaje = 'No se encontró el recurso solicitado.') =>
  new APIError(mensaje, 404, null, true)

export const conflicto = (mensaje: string) => new APIError(mensaje, 409, null, true)

export const solicitudInvalida = (mensaje: string) => new APIError(mensaje, 400, null, true)
