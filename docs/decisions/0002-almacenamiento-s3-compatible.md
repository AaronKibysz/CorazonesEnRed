# ADR-0002 — Almacenamiento de multimedia S3-compatible

**Estado:** Propuesta (proveedor pendiente de validación de costos vigentes)

## Contexto

Imágenes, videos y documentos no deben guardarse en PostgreSQL. Se necesitan dos clases de archivos: públicos (fotos de campañas, galerías) y privados (documentos internos, autorizaciones de imagen de menores, informes con datos de beneficiarios). El proveedor debe integrarse con Payload y ser mantenible por una organización pequeña.

## Decisión

- Interfaz S3 vía `@payloadcms/storage-s3`, con dos buckets (o dos prefijos con políticas distintas): `*-public` y `*-private`.
- **Propuesta de proveedor: Cloudflare R2.** Motivos: sin cargos por egreso (*egress*), precio por almacenamiento y operaciones bajo, API compatible con S3, integración documentada con Payload.
- Archivos privados: sin acceso público; entrega con URLs firmadas de vida corta generadas por el servidor después de comprobar permisos.
- Archivos públicos: servidos mediante dominio propio (p. ej. `media.<dominio>`) con caché larga, ya que sus nombres incluyen hash de contenido.
- Variantes de imagen generadas al subir (`sharp`, `imageSizes`).
- Ningún archivo se elimina físicamente desde la UI: pasa a papelera (prefijo `_trash/`) y se purga por tarea programada tras el plazo de retención definido en `docs/security/`.

## Alternativas

| Alternativa | Ventajas | Desventajas |
|---|---|---|
| Amazon S3 | Madurez, ecosistema, regiones en Sudamérica (São Paulo) | Cargos por transferencia de salida; más costoso para galerías con tráfico público |
| Backblaze B2 | Costo bajo de almacenamiento | Egreso gratuito solo con Cloudflare como CDN; configuración más compleja |
| Supabase Storage | Integrado si se usa Supabase | Acopla infraestructura a otro proveedor de base de datos; no lo usamos |
| Disco local del servidor | Sin costo adicional | Sin redundancia, difícil de escalar y respaldar |

## Consecuencias

- Costos bajo control: validar tarifas vigentes antes de contratar.
- Requiere configurar CORS, dominio público y políticas de bucket.
- Backups del bucket: versionado habilitado; copia periódica a otro proveedor recomendada (ver `docs/deployment/`).
- Latencia para visitantes en Argentina: revisar si R2 ofrece ubicación adecuada; la caché de Cloudflare la compensa en contenido público.
