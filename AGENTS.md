# AGENTS.md — Instrucciones para agentes de programación

Este archivo es la referencia obligatoria para cualquier agente (OpenCode u otro) que trabaje en **Corazones en RED**, el portal institucional de RED RE/MAX Mendoza Solidaria.

Antes de tocar código, leer:

1. `README.md`
2. `docs/architecture/arquitectura.md`
3. `docs/architecture/permisos.md`
4. `docs/architecture/modelo-de-datos.md`
5. `docs/decisions/` (ADR vigentes)

Si una tarea contradice alguno de estos documentos, **detenerse y consultar** antes de implementar.

---

## 1. Principios no negociables

1. **Los permisos se validan en el backend.** Nunca solo en el frontend. Ocultar un botón no es control de acceso.
2. **Nunca confiar en identificadores enviados por el cliente** (`office`, `role`, `author`, `event`, etc.). Derivar oficina, rol y autor desde el usuario autenticado en el servidor.
3. **Aislamiento entre oficinas real**: cada lectura, escritura y relación se filtra por oficina en el *access control* de Payload, no en la UI.
4. **Auditoría**: toda acción administrativa relevante genera un registro en `audit-logs`. Ese registro no puede editarse ni borrarse por ninguna vía de usuario.
5. **No eliminar historial**: oficinas, usuarios, eventos y publicaciones se desactivan/archivan/retiran; no se borran físicamente salvo flujo explícito y verificado (papelera).
6. **Sin datos falsos en producción.** Datos ficticios solo en seeds de desarrollo y tests, claramente marcados.
7. **Sin estadísticas inventadas.** Cantidades y resultados solo si fueron cargados manualmente y se indica si están confirmados o pendientes de verificación.
8. **Sin donaciones monetarias, sin pagos, sin integración automática de Instagram** en la primera versión.
9. **Sin secretos en el repositorio ni en el cliente.** Solo `.env.example` con placeholders.
10. **No hardcodear contenido que deba administrarse desde el CMS** (hero, textos institucionales, categorías, opciones de sitio).

## 2. Stack (ver ADR para justificaciones)

- Next.js (versión estable 16.x) + React 19 + TypeScript (estricto).
- Payload CMS 3.x (paquetes `payload`, `@payloadcms/next`, `@payloadcms/db-postgres`, `@payloadcms/storage-s3`, `@payloadcms/email-resend`), versión fijada con exactitud.
- PostgreSQL 16+ (en local vía Docker).
- Tailwind CSS 4.x + componentes accesibles estilo shadcn/ui.
- Almacenamiento compatible S3 (Cloudflare R2 propuesto, ver ADR-0002).
- MapLibre GL JS + OpenStreetMap (ver ADR-0003).
- Resend para correo transaccional (ver ADR-0004).
- Pruebas: Vitest (unitarias/integración), Playwright (E2E).

**Requisito de runtime:** Node `^22.23.5 || ^24.22.3 || >=26.13.1` (exigido por Payload 3.94). Definido en `.nvmrc` y `engines`.

Antes de añadir o actualizar una dependencia: comprobar la versión estable con `npm view <paquete> version` y la compatibilidad de `peerDependencies` y `engines`. Documentar en el ADR correspondiente si es una decisión relevante.

## 3. Convenciones

### Estructura
- Código de aplicación en `src/`. Módulos de negocio en `src/modules/<dominio>/`.
- Colecciones de Payload en `src/collections/`, una por archivo.
- Reglas de acceso reutilizables en `src/access/` (no repetir lógica de permisos en cada colección).
- Componentes: `src/components/public`, `src/components/admin`, `src/components/shared`.
- Tests: `tests/unit`, `tests/integration`, `tests/e2e`.
- Documentación: `docs/` (ver sección 7).

### Código
- TypeScript estricto. Sin `any` salvo justificación comentada.
- Nombres de dominio en **español** para colecciones y campos de negocio (`eventos`, `oficinas`, `participaciones`), en **inglés** para nombres técnicos genéricos (`access`, `hooks`, `utils`). Decidir una convención única en el ADR-0001 y mantenerla. *(Pendiente de confirmación: ver `docs/architecture/plan-y-riesgos.md`.)*
- Sin código duplicado: si una regla de permisos aparece dos veces, se extrae.
- No añadir dependencias sin justificación escrita en el PR/commit o en un ADR.
- Comentarios solo donde el comportamiento no sea evidente (regla de negocio, workaround de versión).

### Idioma
- Interfaz pública y administrativa en **español rioplatense neutro** (es-AR). Textos de UI, mensajes de error y correos en español.
- Commits y documentación en español.

## 4. Reglas de negocio clave (resumen)

Lista completa en `README.md` §Reglas de negocio. Las más críticas para programar:

- Cada evento tiene **una única oficina responsable**. Solo ella (o un administrador general) modifica su información principal.
- Una oficina participante **no figura** como tal hasta aceptar la invitación. Invitación pendiente = **cero permisos**.
- Rechazar una invitación no genera participación. Retirarse conserva el historial (estado `retirada`, no borrado).
- Empleados: no crean ni modifican estructura de eventos; sí contenido de su oficina según su política de publicación.
- Publicaciones: conservan autor y oficina de origen. Los administradores de oficina no requieren aprobación propia.
- Archivos multimedia: no se borran si tienen referencias. Eliminación pasa por papelera temporal.
- Fechas de inicio/fin: ausencia confirmada explícitamente (casilla "sin fecha"). Nunca inventar fechas.
- Portal público: solo contenido con estado `publicado` y visibilidad pública. Nunca `borrador`, `pendiente`, `retirado`, ni datos internos de beneficiarios.
- Menores: no publicar imágenes identificables de menores sin autorización registrada.

## 5. Seguridad

- Autenticación con Payload Auth. Contraseñas hasheadas por Payload (no implementar hashing propio).
- Invitaciones: token de un solo uso, con vencimiento, almacenado hasheado.
- Usuarios desactivados no pueden iniciar sesión; sus sesiones se revocan.
- Variables de entorno validadas al arranque (esquema con Zod). Nunca exponer `NEXT_PUBLIC_*` con secretos.
- Archivos privados (documentos internos, datos de beneficiarios) en bucket/prefijo privado con URLs firmadas de vida corta. Archivos públicos separados.
- Validar tipo MIME **y** firma de archivo (magic bytes), tamaño máximo por tipo.
- Límite de tamaño de cuerpo en endpoints y rate limiting en login y recuperación.
- Headers de seguridad (CSP, HSTS, X-Frame-Options, Referrer-Policy) en `next.config`.
- Sin `dangerouslySetInnerHTML` con contenido de usuario. El rich text pasa por el renderer de Lexical de Payload.

## 6. Pruebas

- Cada regla de negocio de la sección 4 tiene al menos una prueba.
- **Suite obligatoria de aislamiento entre oficinas** (`tests/integration/access/`): cada colección se prueba con usuario de oficina A contra registros de oficina B, en lectura, escritura, borrado y relaciones. Debe pasar en CI antes de avanzar de fase.
- Pruebas de permisos llaman a la API local de Payload (`payload.find`/`create` con `user` explícito) y a los endpoints REST/GraphQL reales.
- No avanzar de fase con tests en rojo.

## 7. Documentación

Mantener actualizados, en la misma tarea que el cambio:

- `README.md`: instalación, variables, ejecución, pruebas, despliegue.
- `docs/architecture/`: arquitectura, modelo de datos, permisos, plan y riesgos.
- `docs/specifications/`: funcional (usuarios, oficinas, eventos, participaciones, contenidos, ubicaciones, donaciones, multimedia, notificaciones, auditoría).
- `docs/decisions/`: un ADR por decisión estructural. Formato: `NNNN-titulo.md` con Contexto, Decisión, Alternativas, Consecuencias, Estado.
- `docs/security/`: modelo de amenazas, política de datos personales y de imágenes de menores.
- `docs/deployment/`: despliegue, backups y restauración.

## 8. Restricciones

- No sobrescribir archivos existentes sin entender su función.
- No ejecutar migraciones destructivas sobre bases con datos reales sin confirmación.
- No modificar reglas de negocio ni eliminar funcionalidades sin autorización del responsable del proyecto. Las mejoras se proponen, no se aplican en silencio.
- No dejar botones ni formularios sin conexión al backend.
- No implementar fases posteriores antes de cerrar los criterios de aceptación de la fase actual.
- No usar `git push --force`, `git reset --hard` ni borrar ramas sin confirmación explícita.

## 9. Flujo de trabajo por fase

1. Leer el plan de fases (`docs/architecture/plan-y-riesgos.md`).
2. Implementar en cambios pequeños y verificables.
3. Ejecutar `lint`, `typecheck`, tests unitarios e integración.
4. Actualizar documentación afectada.
5. Verificar criterios de aceptación de la fase antes de avanzar.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
