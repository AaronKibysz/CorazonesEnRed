import { sql } from '@payloadcms/db-postgres'
import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "site_settings_redes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_titulo" varchar DEFAULT 'Corazones en RED',
  	"hero_subtitulo" varchar DEFAULT 'Iniciativas solidarias de RED RE/MAX Mendoza Solidaria.',
  	"hero_imagen_id" integer,
  	"hero_texto_boton" varchar DEFAULT 'Ver eventos',
  	"hero_enlace_boton" varchar DEFAULT '/eventos',
  	"mensaje_cierre" varchar,
  	"contacto_email" varchar,
  	"contacto_telefono" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "site_settings_redes" ADD CONSTRAINT "site_settings_redes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_hero_imagen_id_media_id_fk" FOREIGN KEY ("hero_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "site_settings_redes_order_idx" ON "site_settings_redes" USING btree ("_order");
  CREATE INDEX "site_settings_redes_parent_id_idx" ON "site_settings_redes" USING btree ("_parent_id");
  CREATE INDEX "site_settings_hero_hero_imagen_idx" ON "site_settings" USING btree ("hero_imagen_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_settings_redes" CASCADE;
  DROP TABLE "site_settings" CASCADE;`)
}
