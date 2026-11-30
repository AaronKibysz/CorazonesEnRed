// Empaqueta una herramienta TypeScript con esbuild (dependencias externas) y la ejecuta con Node.
// Uso: node scripts/ejecutar-herramienta.mjs <comando> [argumento]
import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { build } from 'esbuild'

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const entrada = path.join(raiz, 'scripts', 'payload-herramientas.ts')
const carpetaSalida = path.join(raiz, '.tmp')
const salida = path.join(carpetaSalida, 'payload-herramientas.mjs')

mkdirSync(carpetaSalida, { recursive: true })

await build({
  entryPoints: [entrada],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'external',
  outfile: salida,
  logLevel: 'warning',
})

const archivoEnv = path.join(raiz, '.env')
const argumentosEnv = ['--env-file-if-exists', archivoEnv]

const resultado = spawnSync(process.execPath, [...argumentosEnv, salida, ...process.argv.slice(2)], {
  cwd: raiz,
  stdio: 'inherit',
})

process.exit(resultado.status ?? 1)
