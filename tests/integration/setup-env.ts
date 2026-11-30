import { CONFIG_PRUEBAS } from './config-pruebas'

// Se ejecuta antes de importar la configuración de Payload en cada archivo de prueba.
process.env.DATABASE_URL = CONFIG_PRUEBAS.databaseUrl
process.env.PAYLOAD_SECRET = CONFIG_PRUEBAS.secret
process.env.NEXT_PUBLIC_SITE_URL = CONFIG_PRUEBAS.siteUrl
