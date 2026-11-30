# Registro de decisiones de arquitectura (ADR)

Cada decisión estructural se documenta aquí. Formato: `NNNN-titulo.md` con **Contexto**, **Decisión**, **Alternativas**, **Consecuencias** y **Estado** (`Propuesta`, `Aceptada`, `Reemplazada por NNNN`).

| ADR | Título | Estado |
|---|---|---|
| [0001](0001-stack-nextjs-payload.md) | Next.js + Payload CMS + PostgreSQL en una sola aplicación | Aceptada |
| [0002](0002-almacenamiento-s3-compatible.md) | Almacenamiento de multimedia S3-compatible (Cloudflare R2 propuesto) | Aceptada (proveedor se confirma en Fase 3) |
| [0003](0003-mapas-maplibre-osm.md) | Mapas con MapLibre GL JS y OpenStreetMap | Aceptada (proveedor de teselas se confirma en Fase 4) |
| [0004](0004-correo-resend.md) | Correo transaccional con Resend | Aceptada (se implementa en Fase 6) |
| [0005](0005-aislamiento-oficinas.md) | Aislamiento entre oficinas mediante access control en backend | Aceptada (implementada en Fase 1) |
| [0006](0006-requisito-node.md) | Versión de Node.js requerida por Payload 3.94 | Aceptada (Node 24.22.3 instalado en local) |
| [0007](0007-herramientas-payload-local.md) | Herramientas locales de Payload: esbuild en lugar del CLI con tsx, y puerto 5434 | Aceptada |
