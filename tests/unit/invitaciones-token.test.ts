import { describe, expect, it } from 'vitest'

import { esquemaAceptarInvitacion, esquemaCrearInvitacion } from '../../src/modules/invitaciones/esquemas'
import { generarToken, hashToken } from '../../src/modules/invitaciones/token'

describe('tokens de invitación', () => {
  it('genera tokens distintos con suficiente entropía', () => {
    const tokens = new Set(Array.from({ length: 50 }, () => generarToken()))
    expect(tokens.size).toBe(50)
    expect([...tokens][0].length).toBeGreaterThanOrEqual(40)
  })

  it('el hash es estable y no revela el token en claro', () => {
    const token = generarToken()
    expect(hashToken(token)).toBe(hashToken(token))
    expect(hashToken(token)).not.toContain(token)
    expect(hashToken(token)).toMatch(/^[a-f0-9]{64}$/)
  })
})

describe('esquemas de invitaciones', () => {
  it('normaliza el correo al crear la invitación', () => {
    const datos = esquemaCrearInvitacion.parse({ email: '  Ana@Ejemplo.COM ', rol: 'empleado' })
    expect(datos.email).toBe('ana@ejemplo.com')
  })

  it('no permite crear invitaciones de rol administrador regional', () => {
    expect(() =>
      esquemaCrearInvitacion.parse({ email: 'x@ejemplo.com', rol: 'admin_regional' }),
    ).toThrow()
  })

  it('exige una contraseña de al menos 12 caracteres al aceptar', () => {
    expect(() =>
      esquemaAceptarInvitacion.parse({
        token: 'a'.repeat(30),
        nombre: 'Ana',
        apellido: 'Pérez',
        password: 'corta',
      }),
    ).toThrow('12 caracteres')
  })
})
