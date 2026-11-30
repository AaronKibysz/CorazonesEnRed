import { sql } from '@payloadcms/db-postgres'
import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_media_tipo" AS ENUM('imagen', 'video', 'documento');
  CREATE TYPE "public"."enum_media_visibilidad" AS ENUM('publico', 'privado');
  CREATE TYPE "public"."enum_media_estado" AS ENUM('activo', 'papelera');
  CREATE TYPE "public"."enum_event_updates_estado_publicacion" AS ENUM('borrador', 'pendiente_revision', 'cambios_solicitados', 'rechazado', 'programado', 'publicado', 'retirado');
  CREATE TYPE "public"."enum_news_estado_publicacion" AS ENUM('borrador', 'pendiente_revision', 'cambios_solicitados', 'rechazado', 'programado', 'publicado', 'retirado');
  CREATE TYPE "public"."enum_galleries_tipo" AS ENUM('fotos', 'videos', 'documentos');
  CREATE TYPE "public"."enum_galleries_estado" AS ENUM('borrador', 'publicado', 'retirado');
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar,
  	"descripcion" varchar,
  	"tipo" "enum_media_tipo" DEFAULT 'imagen',
  	"visibilidad" "enum_media_visibilidad" DEFAULT 'publico',
  	"estado" "enum_media_estado" DEFAULT 'activo',
  	"oficina_id" integer,
  	"creado_por_id" integer,
  	"autorizacion_imagen_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_miniatura_url" varchar,
  	"sizes_miniatura_width" numeric,
  	"sizes_miniatura_height" numeric,
  	"sizes_miniatura_mime_type" varchar,
  	"sizes_miniatura_filesize" numeric,
  	"sizes_miniatura_filename" varchar,
  	"sizes_mediana_url" varchar,
  	"sizes_mediana_width" numeric,
  	"sizes_mediana_height" numeric,
  	"sizes_mediana_mime_type" varchar,
  	"sizes_mediana_filesize" numeric,
  	"sizes_mediana_filename" varchar
  );
  
  CREATE TABLE "event_updates" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"descripcion_corta" varchar,
  	"contenido" jsonb,
  	"evento_id" integer NOT NULL,
  	"oficina_id" integer,
  	"autor_id" integer,
  	"fecha" timestamp(3) with time zone,
  	"estado_publicacion" "enum_event_updates_estado_publicacion" DEFAULT 'borrador',
  	"programada_para" timestamp(3) with time zone,
  	"revision_revisada_por_id" integer,
  	"revision_fecha_revision" timestamp(3) with time zone,
  	"revision_comentario" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "event_updates_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "news" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"descripcion" varchar,
  	"contenido" jsonb,
  	"imagen_principal_id" integer,
  	"galeria_id" integer,
  	"categoria_id" integer,
  	"oficina_id" integer,
  	"autor_id" integer,
  	"fecha" timestamp(3) with time zone,
  	"evento_id" integer,
  	"estado_publicacion" "enum_news_estado_publicacion" DEFAULT 'borrador',
  	"programada_para" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "galleries_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"media_id" integer NOT NULL,
  	"orden" numeric DEFAULT 0,
  	"es_portada" boolean DEFAULT false
  );
  
  CREATE TABLE "galleries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"descripcion" varchar,
  	"tipo" "enum_galleries_tipo" DEFAULT 'fotos',
  	"portada_id" integer,
  	"fecha" timestamp(3) with time zone,
  	"oficina_id" integer,
  	"autor_id" integer,
  	"estado" "enum_galleries_estado" DEFAULT 'borrador',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "galleries_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"events_id" integer,
  	"event_updates_id" integer,
  	"news_id" integer
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "event_updates_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "news_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "galleries_id" integer;
  ALTER TABLE "media" ADD CONSTRAINT "media_oficina_id_oficinas_id_fk" FOREIGN KEY ("oficina_id") REFERENCES "public"."oficinas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "media" ADD CONSTRAINT "media_creado_por_id_users_id_fk" FOREIGN KEY ("creado_por_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "media" ADD CONSTRAINT "media_autorizacion_imagen_id_media_id_fk" FOREIGN KEY ("autorizacion_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_updates" ADD CONSTRAINT "event_updates_evento_id_events_id_fk" FOREIGN KEY ("evento_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_updates" ADD CONSTRAINT "event_updates_oficina_id_oficinas_id_fk" FOREIGN KEY ("oficina_id") REFERENCES "public"."oficinas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_updates" ADD CONSTRAINT "event_updates_autor_id_users_id_fk" FOREIGN KEY ("autor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_updates" ADD CONSTRAINT "event_updates_revision_revisada_por_id_users_id_fk" FOREIGN KEY ("revision_revisada_por_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_updates_rels" ADD CONSTRAINT "event_updates_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."event_updates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "event_updates_rels" ADD CONSTRAINT "event_updates_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "news" ADD CONSTRAINT "news_imagen_principal_id_media_id_fk" FOREIGN KEY ("imagen_principal_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "news" ADD CONSTRAINT "news_galeria_id_galleries_id_fk" FOREIGN KEY ("galeria_id") REFERENCES "public"."galleries"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "news" ADD CONSTRAINT "news_categoria_id_event_categories_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."event_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "news" ADD CONSTRAINT "news_oficina_id_oficinas_id_fk" FOREIGN KEY ("oficina_id") REFERENCES "public"."oficinas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "news" ADD CONSTRAINT "news_autor_id_users_id_fk" FOREIGN KEY ("autor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "news" ADD CONSTRAINT "news_evento_id_events_id_fk" FOREIGN KEY ("evento_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "galleries_items" ADD CONSTRAINT "galleries_items_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "galleries_items" ADD CONSTRAINT "galleries_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."galleries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "galleries" ADD CONSTRAINT "galleries_portada_id_media_id_fk" FOREIGN KEY ("portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "galleries" ADD CONSTRAINT "galleries_oficina_id_oficinas_id_fk" FOREIGN KEY ("oficina_id") REFERENCES "public"."oficinas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "galleries" ADD CONSTRAINT "galleries_autor_id_users_id_fk" FOREIGN KEY ("autor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "galleries_rels" ADD CONSTRAINT "galleries_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."galleries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "galleries_rels" ADD CONSTRAINT "galleries_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "galleries_rels" ADD CONSTRAINT "galleries_rels_event_updates_fk" FOREIGN KEY ("event_updates_id") REFERENCES "public"."event_updates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "galleries_rels" ADD CONSTRAINT "galleries_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "media_oficina_idx" ON "media" USING btree ("oficina_id");
  CREATE INDEX "media_creado_por_idx" ON "media" USING btree ("creado_por_id");
  CREATE INDEX "media_autorizacion_imagen_idx" ON "media" USING btree ("autorizacion_imagen_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_miniatura_sizes_miniatura_filename_idx" ON "media" USING btree ("sizes_miniatura_filename");
  CREATE INDEX "media_sizes_mediana_sizes_mediana_filename_idx" ON "media" USING btree ("sizes_mediana_filename");
  CREATE INDEX "event_updates_evento_idx" ON "event_updates" USING btree ("evento_id");
  CREATE INDEX "event_updates_oficina_idx" ON "event_updates" USING btree ("oficina_id");
  CREATE INDEX "event_updates_autor_idx" ON "event_updates" USING btree ("autor_id");
  CREATE INDEX "event_updates_revision_revision_revisada_por_idx" ON "event_updates" USING btree ("revision_revisada_por_id");
  CREATE INDEX "event_updates_updated_at_idx" ON "event_updates" USING btree ("updated_at");
  CREATE INDEX "event_updates_created_at_idx" ON "event_updates" USING btree ("created_at");
  CREATE INDEX "event_updates_rels_order_idx" ON "event_updates_rels" USING btree ("order");
  CREATE INDEX "event_updates_rels_parent_idx" ON "event_updates_rels" USING btree ("parent_id");
  CREATE INDEX "event_updates_rels_path_idx" ON "event_updates_rels" USING btree ("path");
  CREATE INDEX "event_updates_rels_media_id_idx" ON "event_updates_rels" USING btree ("media_id");
  CREATE INDEX "news_imagen_principal_idx" ON "news" USING btree ("imagen_principal_id");
  CREATE INDEX "news_galeria_idx" ON "news" USING btree ("galeria_id");
  CREATE INDEX "news_categoria_idx" ON "news" USING btree ("categoria_id");
  CREATE INDEX "news_oficina_idx" ON "news" USING btree ("oficina_id");
  CREATE INDEX "news_autor_idx" ON "news" USING btree ("autor_id");
  CREATE INDEX "news_evento_idx" ON "news" USING btree ("evento_id");
  CREATE INDEX "news_updated_at_idx" ON "news" USING btree ("updated_at");
  CREATE INDEX "news_created_at_idx" ON "news" USING btree ("created_at");
  CREATE INDEX "galleries_items_order_idx" ON "galleries_items" USING btree ("_order");
  CREATE INDEX "galleries_items_parent_id_idx" ON "galleries_items" USING btree ("_parent_id");
  CREATE INDEX "galleries_items_media_idx" ON "galleries_items" USING btree ("media_id");
  CREATE INDEX "galleries_portada_idx" ON "galleries" USING btree ("portada_id");
  CREATE INDEX "galleries_oficina_idx" ON "galleries" USING btree ("oficina_id");
  CREATE INDEX "galleries_autor_idx" ON "galleries" USING btree ("autor_id");
  CREATE INDEX "galleries_updated_at_idx" ON "galleries" USING btree ("updated_at");
  CREATE INDEX "galleries_created_at_idx" ON "galleries" USING btree ("created_at");
  CREATE INDEX "galleries_rels_order_idx" ON "galleries_rels" USING btree ("order");
  CREATE INDEX "galleries_rels_parent_idx" ON "galleries_rels" USING btree ("parent_id");
  CREATE INDEX "galleries_rels_path_idx" ON "galleries_rels" USING btree ("path");
  CREATE INDEX "galleries_rels_events_id_idx" ON "galleries_rels" USING btree ("events_id");
  CREATE INDEX "galleries_rels_event_updates_id_idx" ON "galleries_rels" USING btree ("event_updates_id");
  CREATE INDEX "galleries_rels_news_id_idx" ON "galleries_rels" USING btree ("news_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_event_updates_fk" FOREIGN KEY ("event_updates_id") REFERENCES "public"."event_updates"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_news_fk" FOREIGN KEY ("news_id") REFERENCES "public"."news"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_galleries_fk" FOREIGN KEY ("galleries_id") REFERENCES "public"."galleries"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_event_updates_id_idx" ON "payload_locked_documents_rels" USING btree ("event_updates_id");
  CREATE INDEX "payload_locked_documents_rels_news_id_idx" ON "payload_locked_documents_rels" USING btree ("news_id");
  CREATE INDEX "payload_locked_documents_rels_galleries_id_idx" ON "payload_locked_documents_rels" USING btree ("galleries_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "event_updates" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "event_updates_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "news" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "galleries_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "galleries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "galleries_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "media" CASCADE;
  DROP TABLE "event_updates" CASCADE;
  DROP TABLE "event_updates_rels" CASCADE;
  DROP TABLE "news" CASCADE;
  DROP TABLE "galleries_items" CASCADE;
  DROP TABLE "galleries" CASCADE;
  DROP TABLE "galleries_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_media_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_event_updates_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_news_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_galleries_fk";
  
  DROP INDEX "payload_locked_documents_rels_media_id_idx";
  DROP INDEX "payload_locked_documents_rels_event_updates_id_idx";
  DROP INDEX "payload_locked_documents_rels_news_id_idx";
  DROP INDEX "payload_locked_documents_rels_galleries_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "media_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "event_updates_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "news_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "galleries_id";
  DROP TYPE "public"."enum_media_tipo";
  DROP TYPE "public"."enum_media_visibilidad";
  DROP TYPE "public"."enum_media_estado";
  DROP TYPE "public"."enum_event_updates_estado_publicacion";
  DROP TYPE "public"."enum_news_estado_publicacion";
  DROP TYPE "public"."enum_galleries_tipo";
  DROP TYPE "public"."enum_galleries_estado";`)
}
