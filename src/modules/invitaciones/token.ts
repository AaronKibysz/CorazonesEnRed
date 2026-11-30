import { createHash, randomBytes } from 'crypto'

/** Token de un solo uso de 256 bits. Solo se muestra una vez, al crear la invitación. */
export function generarToken(): string {
  return randomBytes(32).toString('base64url')
}

/** Solo se guarda el hash; el token en claro nunca se persiste ni aparece en logs. */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}
