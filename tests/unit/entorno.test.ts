import { describe, expect, it } from 'vitest'

import { leerEntorno } from '../../src/lib/env'

const validas = {
  DATABASE_URL: 'postgres://usuario:clave@localhost:5434/base',
  PAYLOAD_SECRET: 'x'.repeat(32),
  NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
}

describe('leerEntorno', () => {
  it('acepta una configuración completa y aplica valores por defecto', () => {
    const entorno = leerEntorno(validas)
    expect(entorno.DATABASE_URL).toBe(validas.DATABASE_URL)
    expect(entorno.EMAIL_FROM).toContain('RED RE/MAX Mendoza Solidaria')
    expect(entorno.RESEND_API_KEY).toBeUndefined()
  })

  it('rechaza un secreto de Payload demasiado corto', () => {
    expect(() => leerEntorno({ ...validas, PAYLOAD_SECRET: 'corto' })).toThrow('PAYLOAD_SECRET')
  })

  it('rechaza la ausencia de la base de datos', () => {
    expect(() => leerEntorno({ ...validas, DATABASE_URL: '' })).toThrow('DATABASE_URL')
  })

  it('rechaza una URL pública que no sea válida', () => {
    expect(() => leerEntorno({ ...validas, NEXT_PUBLIC_SITE_URL: 'no-es-una-url' })).toThrow(
      'NEXT_PUBLIC_SITE_URL',
    )
  })
})
