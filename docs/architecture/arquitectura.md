# Arquitectura técnica

## 1. Visión general

Una sola aplicación Next.js 16 que aloja:

- Portal público en `src/app/(frontend)/`.
- Panel administrativo de Payload en `src/app/(payload)/admin`.
- API de Payload (REST y, si se necesita, GraphQL) en `src/app/(payload)/api`.
- Endpoints propios (`src/app/api/`) solo para casos que no encajan en Payload: webhooks, cron de recordatorios, descarga de archivos privados con URL firmada.

```
Visitante ──► Next.js (RSC, caché, SEO) ──► Payload Local API ──► PostgreSQL
                                                   │
Empleado ──► /admin (Payload UI) ──────────────────┤
                                                   ├──► S3-compatible (público / privado)
                                                   ├──► Resend (correo)
                                                   └──► audit-logs / notifications
```

El portal público lee datos con la **Local API de Payload** dentro de Server Components, con `overrideAccess: false` y el usuario anónimo, de modo que las mismas reglas de acceso aplican al público y a la administración. Ninguna consulta pública usa `overrideAccess: true` salvo casos justificados y documentados.

## 2. Decisiones de alto nivel

| Tema | Decisión | ADR |
|---|---|---|
| Framework | Next.js 16 + Payload 3.x en la misma app | 0001 |
| Base de datos | PostgreSQL con `@payloadcms/db-postgres` | 0001 |
| Almacenamiento | S3-compatible; Cloudflare R2 propuesto | 0002 |
| Mapas | MapLibre + OpenStreetMap, geocodificación controlada | 0003 |
| Correo | Resend vía `@payloadcms/email-resend` | 0004 |
| Aislamiento y permisos | Access control de Payload + helpers por oficina | 0005 |
| Runtime | Node ≥ 24.22.3 (o 22.23.5) por requisito de Payload | 0006 |

## 3. Compatibilidad verificada (consulta al registro npm)

| Paquete | Versión estable | Restricción relevante |
|---|---|---|
| `next` | 16.4.6 | Node ≥ 20.9 |
| `payload` / `@payloadcms/*` | 3.94.2 | Node `^22.23.5 \|\| ^24.22.3 \|\| >=26.13.1`; `@payloadcms/next` admite `next >=16.4.5 <17` |
| `@payloadcms/next` | 3.94.2 | peer `react` `^19.3.1` o `~19.x` según línea |
| `react` / `react-dom` | 19.3.1 | Compatible con Next 16 y Payload 3.94 |
| `tailwindcss` | 4.3.5 | Requiere `@tailwindcss/postcss` o plugin Vite/Next |
| `@payloadcms/storage-s3` | 3.94.2 | Peer `payload` 3.94.2 |
| `@payloadcms/email-resend` | 3.94.2 | Peer `payload` 3.94.2 |
| `@payloadcms/richtext-lexical` | 3.94.2 | Peer `react` / `payload` 3.94.2 |

**Incompatibilidad de entorno detectada:** el equipo de desarrollo tiene **Node 24.10.0**, inferior a `24.22.3`. Payload 3.94 declara `engines` no satisfechos. Ver `plan-y-riesgos.md` para la resolución propuesta.

Las versiones deben fijarse con exactitud (sin `^`) en `package.json` de Payload y sus plugins, que deben actualizarse en bloque.

## 4. Estructura de carpetas

Estructura inicial propuesta, alineada con las convenciones de Payload 3 (el scaffolding oficial genera `src/app/(frontend)` y `src/app/(payload)`):

```
corazones-en-red/
├── src/
│   ├── app/
│   │   ├── (frontend)/            # portal público
│   │   ├── (payload)/             # admin + API de Payload (generado)
│   │   └── api/                   # endpoints propios mínimos
│   ├── collections/               # una colección por archivo
│   ├── globals/                   # Site Settings, Hero, etc.
│   ├── access/                    # reglas de permisos reutilizables
│   ├── hooks/                     # hooks de Payload (auditoría, estados)
│   ├── modules/                   # lógica de dominio (eventos, participaciones, ...)
│   ├── services/                  # integraciones (correo, mapas, storage)
│   ├── components/{public,admin,shared}/
│   ├── lib/                       # utilidades puras, validación de env
│   └── payload.config.ts
├── tests/{unit,integration,e2e}/
├── docs/{architecture,specifications,decisions,security,deployment}/
├── public/{images,logos,icons}/   # solo assets estáticos no sensibles
├── .env.example
├── .nvmrc
├── AGENTS.md
├── README.md
└── package.json
```

Reglas:

- `modules/` contiene lógica de negocio pura y llamadas a Local API; las colecciones solo declaran esquema, acceso y enganche de hooks.
- No crear carpetas vacías "por si acaso". Se crean al implementar cada módulo.
- `public/logos/` recibirá el logo original **sin modificar** cuando sea entregado (ver riesgos).

## 5. Flujo de peticiones y autorización

1. La petición llega con cookie de sesión de Payload (httpOnly, sameSite).
2. Payload resuelve `req.user` (usuario, rol, oficina) desde la base.
3. Access control de la colección decide lectura/escritura por documento (`where` para filtrado, booleano para acceso directo).
4. Hooks `beforeChange` validan transiciones de estado y completan campos derivados (`office` desde el usuario, `author` desde `req.user`).
5. Hooks `afterChange` escriben en `audit-logs` y crean `notifications`.
6. Campos sensibles (`role`, `office`, `status` de aprobación) tienen `access.update` restringido y `hooks.beforeChange` que rechazan cambios no autorizados aunque lleguen por API.

## 6. Caché y rendimiento

- Páginas públicas con revalidación incremental: `revalidate = 60` en `src/app/(frontend)/layout.tsx` (y 3600 s en el sitemap). Sin esto, las páginas se prerenderizan en el build y no muestran lo publicado hasta un nuevo deploy.
- Pendiente: invalidación inmediata al publicar (`revalidateTag`/`revalidatePath` desde `afterChange`/`afterDelete` de cada colección publicable). Hoy el contenido tarda hasta 60 s en verse.
- Imágenes: el storage genera variantes con `sharp` (`imageSizes`) y se sirven con `next/image`.
- Listados paginados (límite por defecto 12).
- Consultas con `depth` explícito y campos limitados (`select`) en listados.
- Mapa: carga diferida (dynamic import) solo en páginas que lo muestran.

## 7. SEO y accesibilidad

- `generateMetadata` por página; canonical con `NEXT_PUBLIC_SITE_URL`.
- `sitemap.ts` y `robots.ts` generados desde colecciones publicadas.
- Páginas `/admin` y `/api` con `noindex` y excluidas de `robots`.
- Datos estructurados `Event` / `NewsArticle` cuando corresponda.
- WCAG 2.2 AA como objetivo: componentes accesibles (Radix/shadcn), foco visible, contraste verificado con las paletas del brief.

## 8. Observabilidad y operación

- Logs estructurados en servidor; sin datos personales en logs.
- Health check en `/api/health` (estado de DB y storage).
- Backups diarios de PostgreSQL y política de versionado del bucket de archivos.
- Cron de recordatorios de invitaciones y publicaciones programadas: mecanismo a definir en Fase 6 (opciones: cron del proveedor de hosting o tarea programada de Payload Jobs).

## 9. Integraciones futuras (fuera de alcance v1)

- Instagram: el modelo de `media` y `novedades` incluye un campo `fuenteExterna` (tipo + URL) previsto, sin conexión automática.
- Donaciones monetarias: no implementadas. No se incluye ninguna colección ni campo de pago.
