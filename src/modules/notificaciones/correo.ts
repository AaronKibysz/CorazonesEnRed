import { leerEntorno } from '../../lib/env'

/**
 * Envía un correo transaccional si RESEND_API_KEY está configurado.
 * En desarrollo sin clave, registra el mensaje en consola (no falla).
 */
export async function enviarCorreo(opciones: {
  para: string
  asunto: string
  texto: string
}): Promise<void> {
  const entorno = leerEntorno()
  if (!entorno.RESEND_API_KEY) {
    // eslint-disable-next-line no-console
    console.info('[correo] Sin RESEND_API_KEY; correo no enviado:', opciones.asunto, '→', opciones.para)
    return
  }
  const respuesta = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${entorno.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: entorno.EMAIL_FROM,
      to: [opciones.para],
      subject: opciones.asunto,
      text: opciones.texto,
    }),
  })
  if (!respuesta.ok) {
    throw new Error(`Resend respondió ${respuesta.status}: ${await respuesta.text()}`)
  }
}