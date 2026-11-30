# Plan de fases, riesgos y decisiones pendientes

## 1. Estado actual (Fase 1 en local)

- Node 24.22.3 instalado en `%LOCALAPPDATA%\nodejs-24.22.3` (sin cambiar la instalación previa 24.10.0). Para comandos en esta máquina: añadir esa carpeta al `PATH`.
- Next.js 16.4.6, Payload 3.94.2 (y plugins), PostgreSQL 16 en Docker (puerto 5434), TypeScript 5.9.3, Vitest 5.1.2, Zod 4.6.7.
- Fase 1 implementada: colecciones `oficinas`, `users`, `invitations`, `audit-logs`; access control por rol y oficina; invitaciones con token de un solo uso; auditoría de solo inserción; datos ficticios de desarrollo.
- Fase 2 implementada: colecciones `events`, `event-participations`, `event-categories`, `beneficiaries`, `event-beneficiaries`, `donation-types`. Flujo completo de invitación, aceptación, rechazo, retiro y finalización. Access control por oficina responsable/participante. Validación de fechas confirmadas.
- Fase 3 implementada: colección `media` con almacenamiento en disco local (carpeta `media/`), variantes de imagen, visibilidad público/privado y papelera; colecciones `event-updates`, `news` y `galleries` con estados de publicación, programación y auditoría. El plugin S3 queda preparado pero inactivo hasta confirmar Cloudflare R2.
- Fase 5 implementada: portal público con inicio, eventos (listado y detalle), novedades, noticias, galerías, oficinas, dónde colaborar, identidad visual con el logo original (sin modificar), sitemap, robots y Open Graph básico. Global `site-settings` para textos del hero.
- Fase 6 implementada: colección `notifications`, módulo de correo (Resend si hay clave, consola si no), headers de seguridad reforzados. Auditoría completa por colección.
- Fase 7 en progreso: pruebas E2E smoke (Playwright), documentación actualizada, backups/restauración documentados (pendiente de prueba real).
- Verificación: `typecheck` sin errores, 11 pruebas unitarias y 115 de integración en verde, `next build` correcto.
- Pendiente de Fase 1: el linter, la ruta de recuperación de contraseña (requiere `RESEND_API_KEY`, Fase 6) y la política de denegaciones en auditoría.
- Pendiente de Fase 2: formulario modular por pestañas en el panel (se completa con las vistas de Payload), ubicaciones y multimedia (Fases 3 y 4), portal público (Fase 5).
- Sin despliegue. Autorizado por el responsable: trabajar solo en local.

## 2. Bloqueos y decisiones que requieren confirmación

| # | Tema | Situación | Propuesta | Bloquea |
|---|---|---|---|---|
| B-1 | Node.js | Resuelto: Node 24.22.3 instalado en local (ver ADR-0006) | — | — |
| B-2 | Logo original | No está en el repositorio. El brief exige usarlo sin modificar | Entregar el archivo original en `public/logos/` (SVG o PNG de máxima resolución) | Identidad visual pública (Fase 5). No bloquea Fase 1 |
| B-3 | Proveedor de almacenamiento | Propuesto R2 (ADR-0002) | Confirmar cuenta y región; validar tarifas vigentes | Fase 3 |
| B-4 | Proveedor de teselas de mapa | OSM sin garantía de uso intensivo (ADR-0003) | Elegir proveedor con plan explícito | Fase 4 |
| B-5 | Dominio y hosting | No definidos | Definir dominio institucional y plataforma (p. ej. Vercel, VPS con Docker) | Despliegue (Fase 7) |
| B-6 | Dominio de correo y Resend | No configurado | Acceso DNS y cuenta de Resend | Fase 6 |
| B-7 | Convención de nombres | Dominio en español, técnico en inglés (ADR-0001) | Confirmar | Fase 1 (nombres de colecciones) |
| B-8 | Políticas de retención | Papelera y purga sin plazo definido | Definir plazos con el responsable (propuesta: 30 días en papelera, auditoría 5 años) | Fase 3 |
| B-9 | Asesoramiento legal | Datos personales (Ley 25.326) e imágenes de menores (Ley 26.061, art. 31 de la Ley 11.723) | Revisión por asesoría legal antes de publicar datos de beneficiarios | Fase 5 |
| B-10 | Categorías iniciales del portal | No especificadas | Lista inicial a cargar desde el CMS | Fase 2 |

Ninguno de los bloqueos B-2 a B-10 impide iniciar la Fase 1, salvo B-1 (entorno) y B-7 (nombres de colecciones).

## 3. Plan de fases

### Fase 0 — Inspección y planificación (en curso)
Entregables: repositorio inspeccionado, documentación de arquitectura, permisos y datos, ADR, `README.md`, `AGENTS.md`, `.gitignore`, `.env.example`, `.nvmrc`.
Criterio: el responsable valida ADR y resuelve B-1 y B-7.

### Fase 1 — Fundamentos
Proyecto Next.js 16 + Payload 3.94.2 + PostgreSQL (Docker Compose). Configuración de entornos con validación Zod. Colecciones `users`, `oficinas`, `invitations`, `audit-logs`. Roles y access control base (`src/access/`). Hook de auditoría. Seeds de desarrollo ficticios claramente marcados. Tests de autenticación, desactivación y **aislamiento entre oficinas**.
Criterio de salida: suite de aislamiento en verde. Sin ello no se avanza.

### Fase 2 — Sistema de eventos
Colecciones `events`, `event-participations`, `event-categories`, `beneficiaries`, `event-beneficiaries`, `donation-types`. Formulario modular por pestañas. Flujo completo de invitación, aceptación, rechazo, retiro. Pruebas de cada regla de §8.4 y §22 del brief.

### Fase 3 — Contenidos y multimedia
`event-updates`, `news`, `galleries`, `media`. Política de publicación por oficina, estados, programación. Almacenamiento público/privado. Validación de archivos (MIME + firma). Papelera y verificación de referencias.

### Fase 4 — Ubicaciones
`locations`, `reception-points`, `event-reception-points`. Mapa administrativo y público. Filtros y sincronización listado/mapa.

### Fase 5 — Portal público
Inicio, eventos, detalle, novedades, noticias, galerías, oficinas, dónde colaborar, nuestra red. Identidad visual. SEO, sitemap, robots, Open Graph. Accesibilidad WCAG 2.2 AA.

### Fase 6 — Notificaciones y auditoría completa
Correo con Resend, notificaciones internas, recordatorios y tareas programadas, historial completo y consultas administrativas.

### Fase 7 — Calidad y lanzamiento
Pruebas E2E, responsive, accesibilidad, rendimiento, SEO, backups y restauración probados, configuración de producción, documentación final.

## 4. Riesgos

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Incompatibilidad de Node con Payload | Alta (confirmada) | Alto | B-1 antes de Fase 1 |
| Fuga de datos entre oficinas por listados o relaciones | Media | Crítico | Helpers de acceso + suite de aislamiento obligatoria |
| Cambios de API entre versiones de Payload o Next | Media | Medio | Versiones fijadas; actualizar en bloque con tests |
| Costos de almacenamiento o tráfico de medios | Media | Medio | R2 sin egreso; límites de tamaño; variantes optimizadas |
| Publicación de datos de menores o personas | Media | Crítico | Campos internos, autorización registrada, revisión antes de publicar |
| Dependencia de servicios de mapas con límites | Media | Medio | B-4; cuota documentada; carga diferida |
| Pérdida de datos por error operativo | Baja | Crítico | Desactivación en lugar de borrado; papelera; backups probados |
| Carga de archivos maliciosos | Media | Alto | Validación MIME y firma; límites; almacenamiento sin ejecución |
| Complejidad del formulario de eventos | Alta | Medio | Pestañas, validaciones claras, borrador guardado |
| Correos a spam o no entregados | Media | Medio | SPF/DKIM/DMARC; envío asíncrono; reintentos |

## 5. Criterios de aceptación de Fase 0

- [x] Repositorio inspeccionado y estado documentado.
- [x] Versiones verificadas en el registro npm, con incompatibilidad identificada.
- [x] Arquitectura, modelo de datos y matriz de permisos documentados.
- [x] ADR 0001–0006 redactados.
- [x] `AGENTS.md` y `README.md` creados.
- [ ] Validación del responsable de ADR y de B-1 / B-7.
- [x] Archivos de configuración de desarrollo (`.gitignore`, `.env.example`, `.nvmrc`).
