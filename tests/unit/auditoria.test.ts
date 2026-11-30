import { describe, expect, it } from 'vitest'

import { sanitizarParaAuditoria } from '../../src/modules/auditoria/registro'

describe('sanitizarParaAuditoria', () => {
  it('elimina credenciales y tokens del registro', () => {
    const limpio = sanitizarParaAuditoria({
      id: 1,
      email: 'a@ejemplo.com',
      password: 'secreto',
      salt: 'sal',
      hash: 'hash',
      loginAttempts: 3,
      resetPasswordToken: 'token',
      tokenHash: 'hash-de-invitacion',
    })
    expect(limpio).toEqual({ id: 1, email: 'a@ejemplo.com' })
  })

  it('devuelve null para valores que no son objetos', () => {
    expect(sanitizarParaAuditoria(null)).toBeNull()
    expect(sanitizarParaAuditoria('texto')).toBeNull()
  })
})
