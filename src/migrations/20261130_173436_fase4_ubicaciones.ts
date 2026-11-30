import { sql } from '@payloadcms/db-postgres'
import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_locations_tipo" AS ENUM('oficina', 'punto_recepcion', 'merendero', 'institucion', 'lugar_realizacion', 'lugar_entrega', 'barrio', 'organizacion', 'otro');
  CREATE TYPE "public"."enum_locations_geocodificacion_origen" AS ENUM('manual', 'nominatim');
  CREATE TYPE "public"."enum_reception_points_tipo" AS ENUM('oficina', 'externo');
  CREATE TYPE "public"."enum_event_reception_points_estado_recepcion" AS ENUM('programado', 'activo', 'pausado', 'finalizado');
  CREATE TABLE "locations_horarios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"dia" varchar,
  	"desde" varchar,
  	"hasta" varchar
  );
  
  CREATE TABLE "locations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"tipo" "enum_locations_tipo" DEFAULT 'otro' NOT NULL,
  	"direccion" varchar,
  	"ciudad" varchar DEFAULT 'Mendoza',
  	"provincia" varchar DEFAULT 'Mendoza',
  	"pais" varchar DEFAULT 'Argentina',
  	"coordenadas_latitud" numeric,
  	"coordenadas_longitud" numeric,
  	"geocodificacion_origen" "enum_locations_geocodificacion_origen" DEFAULT 'manual',
  	"descripcion" varchar,
  	"contacto" varchar,
  	"activa" boolean DEFAULT true,
  	"oficina_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "locations_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "reception_points_horarios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"dia" varchar,
  	"desde" varchar,
  	"hasta" varchar
  );
  
  CREATE TABLE "reception_points" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"ubicacion_id" integer NOT NULL,
  	"tipo" "enum_reception_points_tipo" DEFAULT 'externo',
  	"oficina_asociada_id" integer,
  	"responsable" varchar,
  	"contacto" varchar,
  	"instrucciones" jsonb,
  	"activo" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "event_reception_points_horarios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"dia" varchar,
  	"desde" varchar,
  	"hasta" varchar
  );
  
  CREATE TABLE "event_reception_points" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"evento_id" integer NOT NULL,
  	"punto_recepcion_id" integer NOT NULL,
  	"oficina_responsable_evento_id" integer,
  	"oficina_punto_id" integer,
  	"fecha_inicio" timestamp(3) with time zone,
  	"fecha_fin" timestamp(3) with time zone,
  	"instrucciones" jsonb,
  	"estado_recepcion" "enum_event_reception_points_estado_recepcion" DEFAULT 'programado',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "event_reception_points_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"donation_types_id" integer
  );
  
  ALTER TABLE "beneficiaries" ADD COLUMN "ubicacion_id" integer;
  ALTER TABLE "events_rels" ADD COLUMN "locations_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "locations_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "reception_points_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "event_reception_points_id" integer;
  ALTER TABLE "locations_horarios" ADD CONSTRAINT "locations_horarios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations" ADD CONSTRAINT "locations_oficina_id_oficinas_id_fk" FOREIGN KEY ("oficina_id") REFERENCES "public"."oficinas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "locations_rels" ADD CONSTRAINT "locations_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_rels" ADD CONSTRAINT "locations_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reception_points_horarios" ADD CONSTRAINT "reception_points_horarios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."reception_points"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "reception_points" ADD CONSTRAINT "reception_points_ubicacion_id_locations_id_fk" FOREIGN KEY ("ubicacion_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "reception_points" ADD CONSTRAINT "reception_points_oficina_asociada_id_oficinas_id_fk" FOREIGN KEY ("oficina_asociada_id") REFERENCES "public"."oficinas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_reception_points_horarios" ADD CONSTRAINT "event_reception_points_horarios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."event_reception_points"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "event_reception_points" ADD CONSTRAINT "event_reception_points_evento_id_events_id_fk" FOREIGN KEY ("evento_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_reception_points" ADD CONSTRAINT "event_reception_points_oficina_punto_id_oficinas_id_fk" FOREIGN KEY ("oficina_punto_id") REFERENCES "public"."oficinas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_reception_points" ADD CONSTRAINT "event_reception_points_punto_recepcion_id_reception_a772862b_fk" FOREIGN KEY ("punto_recepcion_id") REFERENCES "public"."reception_points"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_reception_points" ADD CONSTRAINT "event_reception_points_oficina_responsable_evento_i_607ab2bd_fk" FOREIGN KEY ("oficina_responsable_evento_id") REFERENCES "public"."oficinas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_reception_points_rels" ADD CONSTRAINT "event_reception_points_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."event_reception_points"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "event_reception_points_rels" ADD CONSTRAINT "event_reception_points_rels_donation_types_fk" FOREIGN KEY ("donation_types_id") REFERENCES "public"."donation_types"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "locations_horarios_order_idx" ON "locations_horarios" USING btree ("_order");
  CREATE INDEX "locations_horarios_parent_id_idx" ON "locations_horarios" USING btree ("_parent_id");
  CREATE INDEX "locations_oficina_idx" ON "locations" USING btree ("oficina_id");
  CREATE INDEX "locations_updated_at_idx" ON "locations" USING btree ("updated_at");
  CREATE INDEX "locations_created_at_idx" ON "locations" USING btree ("created_at");
  CREATE INDEX "locations_rels_order_idx" ON "locations_rels" USING btree ("order");
  CREATE INDEX "locations_rels_parent_idx" ON "locations_rels" USING btree ("parent_id");
  CREATE INDEX "locations_rels_path_idx" ON "locations_rels" USING btree ("path");
  CREATE INDEX "locations_rels_media_id_idx" ON "locations_rels" USING btree ("media_id");
  CREATE INDEX "reception_points_horarios_order_idx" ON "reception_points_horarios" USING btree ("_order");
  CREATE INDEX "reception_points_horarios_parent_id_idx" ON "reception_points_horarios" USING btree ("_parent_id");
  CREATE INDEX "reception_points_ubicacion_idx" ON "reception_points" USING btree ("ubicacion_id");
  CREATE INDEX "reception_points_oficina_asociada_idx" ON "reception_points" USING btree ("oficina_asociada_id");
  CREATE INDEX "reception_points_updated_at_idx" ON "reception_points" USING btree ("updated_at");
  CREATE INDEX "reception_points_created_at_idx" ON "reception_points" USING btree ("created_at");
  CREATE INDEX "event_reception_points_horarios_order_idx" ON "event_reception_points_horarios" USING btree ("_order");
  CREATE INDEX "event_reception_points_horarios_parent_id_idx" ON "event_reception_points_horarios" USING btree ("_parent_id");
  CREATE INDEX "event_reception_points_evento_idx" ON "event_reception_points" USING btree ("evento_id");
  CREATE INDEX "event_reception_points_punto_recepcion_idx" ON "event_reception_points" USING btree ("punto_recepcion_id");
  CREATE INDEX "event_reception_points_oficina_responsable_evento_idx" ON "event_reception_points" USING btree ("oficina_responsable_evento_id");
  CREATE INDEX "event_reception_points_oficina_punto_idx" ON "event_reception_points" USING btree ("oficina_punto_id");
  CREATE INDEX "event_reception_points_updated_at_idx" ON "event_reception_points" USING btree ("updated_at");
  CREATE INDEX "event_reception_points_created_at_idx" ON "event_reception_points" USING btree ("created_at");
  CREATE UNIQUE INDEX "evento_puntoRecepcion_idx" ON "event_reception_points" USING btree ("evento_id","punto_recepcion_id");
  CREATE INDEX "event_reception_points_rels_order_idx" ON "event_reception_points_rels" USING btree ("order");
  CREATE INDEX "event_reception_points_rels_parent_idx" ON "event_reception_points_rels" USING btree ("parent_id");
  CREATE INDEX "event_reception_points_rels_path_idx" ON "event_reception_points_rels" USING btree ("path");
  CREATE INDEX "event_reception_points_rels_donation_types_id_idx" ON "event_reception_points_rels" USING btree ("donation_types_id");
  ALTER TABLE "beneficiaries" ADD CONSTRAINT "beneficiaries_ubicacion_id_locations_id_fk" FOREIGN KEY ("ubicacion_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_locations_fk" FOREIGN KEY ("locations_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_locations_fk" FOREIGN KEY ("locations_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reception_points_fk" FOREIGN KEY ("reception_points_id") REFERENCES "public"."reception_points"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_event_reception_points_fk" FOREIGN KEY ("event_reception_points_id") REFERENCES "public"."event_reception_points"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "beneficiaries_ubicacion_idx" ON "beneficiaries" USING btree ("ubicacion_id");
  CREATE INDEX "events_rels_locations_id_idx" ON "events_rels" USING btree ("locations_id");
  CREATE INDEX "payload_locked_documents_rels_locations_id_idx" ON "payload_locked_documents_rels" USING btree ("locations_id");
  CREATE INDEX "payload_locked_documents_rels_reception_points_id_idx" ON "payload_locked_documents_rels" USING btree ("reception_points_id");
  CREATE INDEX "payload_locked_documents_rels_event_reception_points_id_idx" ON "payload_locked_documents_rels" USING btree ("event_reception_points_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "locations_horarios" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "reception_points_horarios" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "reception_points" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "event_reception_points_horarios" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "event_reception_points" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "event_reception_points_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "locations_horarios" CASCADE;
  DROP TABLE "locations" CASCADE;
  DROP TABLE "locations_rels" CASCADE;
  DROP TABLE "reception_points_horarios" CASCADE;
  DROP TABLE "reception_points" CASCADE;
  DROP TABLE "event_reception_points_horarios" CASCADE;
  DROP TABLE "event_reception_points" CASCADE;
  DROP TABLE "event_reception_points_rels" CASCADE;
  ALTER TABLE "beneficiaries" DROP CONSTRAINT "beneficiaries_ubicacion_id_locations_id_fk";
  
  ALTER TABLE "events_rels" DROP CONSTRAINT "events_rels_locations_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_locations_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_reception_points_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_event_reception_points_fk";
  
  DROP INDEX "beneficiaries_ubicacion_idx";
  DROP INDEX "events_rels_locations_id_idx";
  DROP INDEX "payload_locked_documents_rels_locations_id_idx";
  DROP INDEX "payload_locked_documents_rels_reception_points_id_idx";
  DROP INDEX "payload_locked_documents_rels_event_reception_points_id_idx";
  ALTER TABLE "beneficiaries" DROP COLUMN "ubicacion_id";
  ALTER TABLE "events_rels" DROP COLUMN "locations_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "locations_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "reception_points_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "event_reception_points_id";
  DROP TYPE "public"."enum_locations_tipo";
  DROP TYPE "public"."enum_locations_geocodificacion_origen";
  DROP TYPE "public"."enum_reception_points_tipo";
  DROP TYPE "public"."enum_event_reception_points_estado_recepcion";`)
}
