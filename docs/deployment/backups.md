# Backups y restauración

## Base de datos (PostgreSQL)

Respaldo diario recomendado con `pg_dump`:

```bash
pg_dump -h localhost -p 5434 -U corazones -d corazones_en_red -Fc -f backup-$(date +%F).dump
```

Restauración:

```bash
pg_restore -h localhost -p 5434 -U corazones -d corazones_en_red --clean --if-exists backup-2026-01-01.dump
```

En producción, configurar backups automáticos en el proveedor (p. ej. snapshots diarios) y verificar la restauración al menos una vez por trimestre.

## Archivos multimedia

La carpeta `media/` (desarrollo) o el bucket S3/R2 (producción) debe respaldarse por separado. En R2, activar versionado del bucket o replicación.

## Variables de entorno

Guardar una copia cifrada de `.env` (sin commitear) en un gestor de secretos.

## Verificación

Antes de declarar un backup válido, restaurarlo en un entorno aislado y ejecutar `npm run test:int` contra la base restaurada.