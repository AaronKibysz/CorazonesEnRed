# ADR-0007 — Herramientas locales de Payload: esbuild en lugar del CLI con tsx, y puerto 5434

**Estado:** Aceptada

## Contexto

Durante la Fase 1 aparecieron tres problemas del entorno local (Windows, Node 24.22.3, Payload 3.94.2):

1. El CLI de Payload (`payload migrate:create`, `generate:types`, `generate:importmap`) falla al cargar la configuración a través de `tsx`: el transformador CJS de tsx entra en conflicto con `undici` y con `payload/dist/bin/loadEnv.js`. Probé `--import tsx`, `--disable-transpile`, `--use-swc` y un override de `undici` 8.x; ninguno funcionó sin romper otra cosa.
2. Las migraciones generadas por Payload importan tipos sin `import type`. Node no puede eliminarlos al ejecutar TypeScript nativo.
3. El puerto 5432 del host lo ocupa el contenedor `automovilismo-db` y el 5433 lo usa PostgreSQL 18 de Windows.

## Decisión

- **Herramientas propias** en `scripts/payload-herramientas.ts`, empaquetadas con **esbuild** (`packages: external`) por `scripts/ejecutar-herramienta.mjs` y ejecutadas con Node. Las llamadas usan la API de Payload (`payload.db.createMigration`, `payload.db.migrate`, `payload.db.migrateFresh`) y las funciones internas `generateTypes` y `generateImportMap`, importadas por ruta de archivo porque el `exports` de Payload no las expone.
- La herramienta corrige el import de tipos de las migraciones generadas (`corregirImportsDeTipos`).
- Las rutas de `payload.config.ts` se resuelven desde `process.cwd()`, porque el código empaquetado ya no conserva `import.meta.url` apuntando a `src/`.
- **Puerto de PostgreSQL en el host: 5434.** Migraciones con `push: false`; el esquema se versiona en `src/migrations`.
- Se elimina `tsx` como dependencia. Vitest ejecuta TypeScript por sí solo.
- **Gestor de paquetes: npm** (en lugar de pnpm, que no estaba instalado). Versiones fijadas con `--save-exact`.

## Alternativas

| Alternativa | Motivo de descarte |
|---|---|
| Usar `payload` CLI con tsx | Falla en este entorno, ver problema 1 |
| Forzar `undici` 8.x mediante `overrides` | No resolvió el fallo y cambia una dependencia interna de Payload |
| Cambiar el CLI por `--use-swc` | Falla con importaciones sin extensión |
| Reescribir migraciones a mano | Se pierde la generación automática por diferencias de esquema |

## Consecuencias

- Hay un paso extra de empaquetado (segundos). Los comandos están en `package.json` con prefijo `payload:`.
- Si Payload cambia la ruta interna de `generateTypes` o `generateImportMap`, la herramienta dejará de funcionar y habrá que actualizarla. Se verifica al actualizar Payload.
- Las rutas dependen del directorio de trabajo. Todos los comandos se ejecutan desde la raíz del proyecto.
