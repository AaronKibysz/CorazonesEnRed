# Corazones en RED

Portal institucional y CMS de **RED RE/MAX Mendoza · Solidaria**, para comunicar, organizar y documentar las iniciativas y eventos benéficos de la red RE/MAX de Mendoza.

> **Estado:** Fase 7 — Calidad y lanzamiento en progreso (notificaciones, auditoría, headers de seguridad, pruebas E2E smoke, documentación). Sin despliegue. Ver [`docs/architecture/plan-y-riesgos.md`](docs/architecture/plan-y-riesgos.md).

## Qué es

Dos entornos sobre una misma base de datos y un mismo backend:

- **Portal público** (Next.js): eventos solidarios, novedades, noticias, galerías, oficinas, puntos de recepción y mapa. No requiere registro.
- **Panel administrativo (CMS)** (Payload CMS): gestión de oficinas, usuarios, eventos, invitaciones entre oficinas, contenidos, multimedia, ubicaciones, beneficiarios, notificaciones y auditoría.

Alcance de la primera versión: Argentina, provincia de Mendoza, una organización con múltiples oficinas independientes. Arquitectura centralizada.

## Objetivos

1. Mostrar las iniciativas solidarias de la red.
2. Facilitar la participación de la comunidad (dónde donar, qué donar, cuándo).
3. Comunicar avances de forma transparente.
4. Mostrar resultados y destino de las donaciones, solo con datos registrados.
5. Permitir que cada oficina administre sus actividades.
6. Facilitar la colaboración entre oficinas sin duplicar eventos.
7. Publicar fotos, videos, documentos y noticias.
8. Mantener historial de actividad y modificaciones.

## Tecnologías

| Área | Tecnología | Referencia |
|---|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 | ADR-0001 |
| Backend / CMS | Payload CMS 3.x | ADR-0001 |
| Base de datos | PostgreSQL 16+ | ADR-0001 |
| Multimedia | Almacenamiento S3-compatible (Cloudflare R2 propuesto) | ADR-0002 |
| Mapas | MapLibre GL JS + OpenStreetMap | ADR-0003 |
| Correo | Resend | ADR-0004 |
| Pruebas | Vitest, Playwright | AGENTS.md §6 |

## Requisitos de entorno

- **Node.js** `^22.23.5 || ^24.22.3 || >=26.13.1` (requerido por Payload 3.94). Ver `.nvmrc` cuando se genere el proyecto.
- **npm** 11+ (gestor de paquetes; el proyecto usa `package-lock.json`).
- **Docker** para PostgreSQL local.

## Instalación local

```bash
cp .env.example .env            # completar PAYLOAD_SECRET (openssl rand -hex 32)
docker compose up -d db         # PostgreSQL 16 en el puerto 5434 del host
npm install
npm run payload:migrar          # aplica las migraciones de src/migrations
npm run seed:dev                # datos FICTICIOS de desarrollo (no usar en producción)
npm run dev
```

Panel: `http://localhost:3000/admin` · Portal: `http://localhost:3000`

Usuarios de desarrollo (ficticios, contraseña `DesarrolloLocal-2026!`):

| Correo | Rol | Oficina |
|---|---|---|
| `regional@dev.local` | Administrador regional | — |
| `admin.central@dev.local` | Administrador de oficina | Central |
| `empleado.central@dev.local` | Empleado editor | Central |
| `admin.norte@dev.local` | Administrador de oficina | Norte |
| `empleado.norte@dev.local` | Empleado editor | Norte |

### Puertos

El puerto 5432 del host suele estar ocupado y el 5433 lo usa a veces PostgreSQL de Windows. Por eso el contenedor se publica en **5434**. La base de pruebas (`corazones_en_red_test`) se crea sola en el mismo servidor.

### Herramientas de Payload

El CLI oficial de Payload no funciona con `tsx` en este entorno (conflicto CJS/ESM con `undici`). Las tareas de Payload se ejecutan empaquetadas con esbuild: ver [ADR-0007](docs/decisions/0007-herramientas-payload-local.md).

| Comando | Qué hace |
|---|---|
| `npm run payload:migracion:crear -- <nombre>` | Genera una migración desde las colecciones |
| `npm run payload:migrar` | Aplica migraciones pendientes |
| `npm run payload:tipos` | Regenera `src/payload-types.ts` |
| `npm run payload:importmap` | Regenera el importMap del panel |
| `npm run payload:migrar:reiniciar` | Borra y recrea el esquema (solo desarrollo) |

## Variables de entorno

Definidas en `.env.example` (sin valores reales). Principales:

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Cadena de conexión PostgreSQL |
| `PAYLOAD_SECRET` | Secreto de Payload (sesiones y tokens). Obligatorio, mínimo 32 caracteres |
| `NEXT_PUBLIC_SITE_URL` | URL pública del portal (SEO, canonical, Open Graph) |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET_PUBLIC`, `S3_BUCKET_PRIVATE` | Almacenamiento de objetos |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Credenciales de almacenamiento (solo servidor) |
| `RESEND_API_KEY`, `EMAIL_FROM` | Correo transaccional |
| `NEXT_PUBLIC_MAP_STYLE_URL` | Estilo de mapa (público, sin secretos) |

Las variables se validan al arranque. Ningún secreto puede tener prefijo `NEXT_PUBLIC_`.

## Pruebas

```bash
npm run typecheck
npm run test:unit
npm run test:int     # aislamiento entre oficinas, invitaciones, autenticación, eventos, contenidos, ubicaciones y notificaciones
npm run test:e2e     # pruebas end-to-end con Playwright (requiere navegadores instalados: npx playwright install)
```

`test:int` usa `TEST_DATABASE_URL` (por defecto `corazones_en_red_test` en el puerto 5434) y recrea su esquema en cada ejecución. Se niega a arrancar si el nombre de la base no termina en `_test`.

Ninguna fase se considera cerrada con pruebas en rojo. El linter (ESLint) todavía no está configurado.

## Despliegue

Pendiente de definir proveedor de hosting (ver plan y riesgos). Requisitos mínimos: PostgreSQL gestionado con backups automáticos, almacenamiento S3-compatible, HTTPS, variables de entorno gestionadas por la plataforma. Procedimiento de backup y restauración en `docs/deployment/`.

## Documentación

- [`AGENTS.md`](AGENTS.md): instrucciones para agentes y convenciones.
- [`docs/architecture/`](docs/architecture/): arquitectura, modelo de datos, matriz de permisos, plan y riesgos.
- [`docs/specifications/`](docs/specifications/): documentación funcional.
- [`docs/decisions/`](docs/decisions/): registro de decisiones (ADR).
- [`docs/security/`](docs/security/): seguridad, datos personales e imágenes de menores.
- [`docs/deployment/`](docs/deployment/): despliegue, backups y restauración.

## Reglas de negocio (resumen)

1. El portal es regional y pertenece a RED RE/MAX Mendoza Solidaria.
2. Los visitantes no necesitan registrarse.
3. Roles: administrador general regional, administrador de oficina, empleado editor, visitante.
4. Cada oficina administra sus propios usuarios y contenidos; no administra otras oficinas.
5. Cada evento tiene **una única oficina responsable**; puede tener múltiples oficinas participantes.
6. Una oficina no figura como participante sin aceptar expresamente la invitación.
7. La oficina responsable controla la información principal; las participantes, sus contribuciones.
8. Los empleados no crean ni modifican la estructura de eventos.
9. Cada oficina decide si sus empleados publican directamente o con aprobación.
10. Las publicaciones conservan autoría y oficina de origen.
11. Los archivos no se eliminan automáticamente al eliminar una publicación.
12. Eventos, oficinas y usuarios conservan su historial al desactivarse.
13. Fechas de inicio y fin opcionales, pero su ausencia se confirma expresamente.
14. Cronogramas con múltiples hitos.
15. Donaciones exclusivamente físicas en la primera versión.
16. Sin pagos ni donaciones monetarias.
17. Sin integración automática de Instagram en la primera versión.
18. Datos personales de beneficiarios protegidos; sin publicación automática de información sensible.
19. Resultados y estadísticas basados solo en datos registrados.
20. Permisos validados en el backend; actividad administrativa auditada.
