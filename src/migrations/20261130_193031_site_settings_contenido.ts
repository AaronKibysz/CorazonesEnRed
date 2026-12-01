import { sql } from '@payloadcms/db-postgres'
import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ADD COLUMN "sobre_nosotros_titulo" varchar DEFAULT 'Sobre nosotros';
  ALTER TABLE "site_settings" ADD COLUMN "sobre_nosotros_resumen" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "sobre_nosotros_imagen_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "sobre_nosotros_contenido" jsonb;
  ALTER TABLE "site_settings" ADD COLUMN "pie_descripcion_institucional" varchar DEFAULT 'RED RE/MAX Mendoza Solidaria une a oficinas y personas para sostener iniciativas solidarias en la provincia de Mendoza.';
  ALTER TABLE "site_settings" ADD COLUMN "pie_enlace_legal" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "pie_texto_legal" varchar DEFAULT 'Todos los derechos reservados.';
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_sobre_nosotros_imagen_id_media_id_fk" FOREIGN KEY ("sobre_nosotros_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_settings_sobre_nosotros_sobre_nosotros_imagen_idx" ON "site_settings" USING btree ("sobre_nosotros_imagen_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_sobre_nosotros_imagen_id_media_id_fk";
  
  DROP INDEX "site_settings_sobre_nosotros_sobre_nosotros_imagen_idx";
  ALTER TABLE "site_settings" DROP COLUMN "sobre_nosotros_titulo";
  ALTER TABLE "site_settings" DROP COLUMN "sobre_nosotros_resumen";
  ALTER TABLE "site_settings" DROP COLUMN "sobre_nosotros_imagen_id";
  ALTER TABLE "site_settings" DROP COLUMN "sobre_nosotros_contenido";
  ALTER TABLE "site_settings" DROP COLUMN "pie_descripcion_institucional";
  ALTER TABLE "site_settings" DROP COLUMN "pie_enlace_legal";
  ALTER TABLE "site_settings" DROP COLUMN "pie_texto_legal";`)
}
