# ADR-0001 — Next.js + Payload CMS + PostgreSQL en una sola aplicación

**Estado:** Propuesta

## Contexto

El proyecto necesita un portal público con SEO y buen rendimiento, y un CMS privado con permisos por oficina, auditoría, colecciones relacionadas, subida de archivos y flujos de aprobación. El brief pide explícitamente no desarrollar un CMS desde cero y usar Next.js, React, TypeScript, Payload y PostgreSQL.

## Decisión

- Una única aplicación Next.js 16 con Payload 3.x integrado (`@payloadcms/next`) en `src/app/(payload)`.
- Portal público en `src/app/(frontend)`, consumiendo Payload mediante la **Local API** en Server Components.
- Base de datos PostgreSQL mediante `@payloadcms/db-postgres` (Drizzle por debajo).
- Convención de nombres: slugs técnicos de colecciones en kebab-case; campos y colecciones de negocio en **español** (`oficinas`, `eventos`, `participaciones`); nombres técnicos genéricos en inglés (`access`, `hooks`, `utils`). Pendiente de confirmación del responsable.

## Alternativas

| Alternativa | Motivo de descarte |
|---|---|
| Next.js + API propia + CMS independiente (Strapi, Directus) | Dos despliegues, dos modelos de permisos que sincronizar. Payload integra admin y tipos TypeScript en el mismo código |
| Payload en servicio separado del frontend | Válido, pero duplica despliegues y complica la Local API. Puede reconsiderarse si la carga lo exige |
| CMS a medida | Contrario al brief y costoso de mantener |
| SQLite | No apto para producción multiusuario con relaciones complejas y backups |

## Consecuencias

- **Positivo:** tipos compartidos, una sola superficie de autorización, despliegue único.
- **Negativo:** acoplamiento a la versión de Payload; actualizaciones en bloque (paquetes `@payloadcms/*` con la misma versión exacta).
- **Riesgo:** Payload requiere Node ≥ 22.23.5 o ≥ 24.22.3 (ver ADR-0006).
- Las versiones se fijan sin `^` en `package.json`.
