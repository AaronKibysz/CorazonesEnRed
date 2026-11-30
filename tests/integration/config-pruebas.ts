const databaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgres://corazones:cambiar-en-local@localhost:5434/corazones_en_red_test'

// Salvaguarda: las pruebas borran y recrean el esquema. Nunca deben apuntar a la base de desarrollo.
const nombreBase = new URL(databaseUrl).pathname.replace(/^\//, '')
if (!nombreBase.endsWith('_test')) {
  throw new Error(`La base de pruebas debe terminar en "_test" (actual: "${nombreBase}").`)
}

export const CONFIG_PRUEBAS = {
  databaseUrl,
  secret: 'secreto-solo-para-pruebas-de-integracion-0123456789',
  siteUrl: 'http://localhost:3000',
  passwordPrueba: 'Contraseña-de-prueba-2026',
} as const
