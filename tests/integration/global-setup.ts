import { CONFIG_PRUEBAS } from './config-pruebas'

/** Recrea el esquema de la base de pruebas aplicando las migraciones del proyecto. */
export default async function prepararBaseDePruebas(): Promise<void> {
  process.env.DATABASE_URL = CONFIG_PRUEBAS.databaseUrl
  process.env.PAYLOAD_SECRET = CONFIG_PRUEBAS.secret
  process.env.NEXT_PUBLIC_SITE_URL = CONFIG_PRUEBAS.siteUrl

  const { getPayload } = await import('payload')
  const { default: config } = await import('../../src/payload.config')

  const payload = await getPayload({ config })
  await payload.db.migrateFresh({ forceAcceptWarning: true })
}
