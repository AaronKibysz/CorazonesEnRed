/**
 * Herramientas de desarrollo para migraciones, tipos e importMap de Payload.
 *
 * Se ejecuta empaquetado con esbuild (ver `scripts/ejecutar-herramienta.mjs`) porque el
 * CLI de Payload no funciona con el transpilador tsx en este entorno (conflicto CJS/ESM con undici).
 */
import { readdirSync, readFileSync, writeFileSync } from 'fs'
import path from 'path'
import { pathToFileURL, fileURLToPath } from 'url'
import { getPayload } from 'payload'

import config from '../src/payload.config'
import { PASSWORD_DESARROLLO, sembrarDatosDesarrollo } from './seed/datos-desarrollo'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/**
 * Payload genera `import { MigrateUpArgs, ... }` sin `import type`. Node no puede eliminar
 * esas importaciones al ejecutar TypeScript, así que se separan los tipos.
 */
async function corregirImportsDeTipos(carpeta: string) {
  const archivos = readdirSync(carpeta).filter((nombre) => nombre.endsWith('.ts'))
  for (const archivo of archivos) {
    const ruta = path.join(carpeta, archivo)
    const original = readFileSync(ruta, 'utf8')
    const corregido = original.replace(
      /import \{ (MigrateUpArgs, MigrateDownArgs, sql|MigrateUpArgs, MigrateDownArgs) \} from '@payloadcms\/db-postgres'/g,
      (_coincidencia, lista: string) => {
        const valores = lista.split(',').map((valor) => valor.trim())
        const tipos = valores.filter((valor) => valor.startsWith('Migrate'))
        const valoresReales = valores.filter((valor) => !valor.startsWith('Migrate'))
        const lineas = []
        if (valoresReales.length) lineas.push(`import { ${valoresReales.join(', ')} } from '@payloadcms/db-postgres'`)
        lineas.push(`import type { ${tipos.join(', ')} } from '@payloadcms/db-postgres'`)
        return lineas.join('\n')
      },
    )
    if (corregido !== original) writeFileSync(ruta, corregido, 'utf8')
  }
}

const [comando, argumento] = process.argv.slice(2)

async function iniciar() {
  const payload = await getPayload({ config })

  switch (comando) {
    case 'migracion:crear': {
      if (!argumento) throw new Error('Indicá un nombre para la migración.')
      await payload.db.createMigration({
        migrationName: argumento,
        payload,
        forceAcceptWarning: true,
      })
      await corregirImportsDeTipos(path.resolve(raiz, 'src', 'migrations'))
      break
    }
    case 'migrar': {
      await payload.db.migrate()
      break
    }
    case 'migrar:reiniciar': {
      if (process.env.NODE_ENV === 'production') throw new Error('Operación no permitida en producción.')
      await payload.db.migrateFresh({ forceAcceptWarning: true })
      break
    }
    case 'tipos': {
      const modulo = await import(
        pathToFileURL(path.join(raiz, 'node_modules/payload/dist/bin/generateTypes.js')).href
      )
      await modulo.generateTypes(await config)
      break
    }
    case 'seed:dev': {
      if (process.env.NODE_ENV === 'production') throw new Error('Los datos de desarrollo no se cargan en producción.')
      await sembrarDatosDesarrollo(payload)
      console.log(`Datos ficticios cargados. Contraseña local: ${PASSWORD_DESARROLLO}`)
      break
    }
    case 'importmap': {
      const modulo = await import(
        pathToFileURL(path.join(raiz, 'node_modules/payload/dist/bin/generateImportMap/index.js')).href
      )
      await modulo.generateImportMap(await config, {})
      break
    }
    default:
      throw new Error(`Comando desconocido: ${comando ?? '(vacío)'}`)
  }

  await payload.destroy?.()
  process.exit(0)
}

iniciar().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
