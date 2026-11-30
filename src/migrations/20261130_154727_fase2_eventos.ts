import { sql } from '@payloadcms/db-postgres'
import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_beneficiaries_tipo" AS ENUM('persona', 'organizacion', 'institucion', 'merendero', 'barrio', 'comunidad', 'otro');
  CREATE TYPE "public"."enum_events_enlaces_tipo" AS ENUM('instagram', 'web', 'otro');
  CREATE TYPE "public"."enum_events_estado_publicacion" AS ENUM('borrador', 'programado', 'publicado', 'archivado');
  CREATE TYPE "public"."enum_events_estado_evento" AS ENUM('proximo', 'activo', 'finalizado', 'cancelado');
  CREATE TYPE "public"."enum_events_resultados_estado_verificacion" AS ENUM('pendiente', 'confirmado');
  CREATE TYPE "public"."enum_event_participations_tipo_colaboracion" AS ENUM('recoleccion', 'puntos_recepcion', 'difusion', 'actividades', 'logistica', 'recursos', 'otra');
  CREATE TYPE "public"."enum_event_participations_estado" AS ENUM('pendiente', 'aceptada', 'rechazada', 'retirada', 'finalizada');
  CREATE TABLE "event_categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"descripcion" varchar,
  	"activa" boolean DEFAULT true,
  	"orden" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "donation_types" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"descripcion" varchar,
  	"instrucciones" varchar,
  	"activa" boolean DEFAULT true,
  	"orden" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "beneficiaries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"tipo" "enum_beneficiaries_tipo" DEFAULT 'organizacion' NOT NULL,
  	"descripcion_publica" varchar,
  	"informacion_interna" varchar,
  	"contiene_personas_menores" boolean DEFAULT false,
  	"publicable" boolean DEFAULT true,
  	"activo" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "events_etiquetas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"valor" varchar NOT NULL
  );
  
  CREATE TABLE "events_destacados" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"texto" varchar NOT NULL
  );
  
  CREATE TABLE "events_hitos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"fecha" timestamp(3) with time zone NOT NULL,
  	"hora" varchar,
  	"descripcion" varchar,
  	"orden" numeric DEFAULT 0
  );
  
  CREATE TABLE "events_articulos_solicitados" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"donation_type_id" integer,
  	"descripcion" varchar,
  	"condiciones" varchar,
  	"restricciones" varchar,
  	"instrucciones" varchar,
  	"objetivo_cantidad" numeric
  );
  
  CREATE TABLE "events_preguntas_frecuentes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"pregunta" varchar NOT NULL,
  	"respuesta" varchar NOT NULL
  );
  
  CREATE TABLE "events_contactos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"cargo" varchar,
  	"email" varchar,
  	"telefono" varchar
  );
  
  CREATE TABLE "events_enlaces" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL,
  	"tipo" "enum_events_enlaces_tipo" DEFAULT 'otro'
  );
  
  CREATE TABLE "events_secciones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"contenido" jsonb
  );
  
  CREATE TABLE "events" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"resumen_breve" varchar,
  	"descripcion_completa" jsonb,
  	"objetivos" jsonb,
  	"categoria_id" integer,
  	"mensaje_principal" varchar,
  	"estado_publicacion" "enum_events_estado_publicacion" DEFAULT 'borrador',
  	"visibilidad_publica" boolean DEFAULT true,
  	"fecha_programada" timestamp(3) with time zone,
  	"sin_fecha_inicio" boolean DEFAULT false,
  	"fecha_inicio" timestamp(3) with time zone,
  	"sin_fecha_fin" boolean DEFAULT false,
  	"fecha_fin" timestamp(3) with time zone,
  	"fecha_efectiva_fin" timestamp(3) with time zone,
  	"oficina_responsable_id" integer NOT NULL,
  	"estado_evento" "enum_events_estado_evento" DEFAULT 'proximo',
  	"periodo_recepcion_inicio" timestamp(3) with time zone,
  	"periodo_recepcion_fin" timestamp(3) with time zone,
  	"aclaraciones" varchar,
  	"logistica" jsonb,
  	"resultados_resultado" jsonb,
  	"resultados_cantidad_donaciones" numeric,
  	"resultados_cantidad_articulos" numeric,
  	"resultados_beneficiarios_alcanzados" numeric,
  	"resultados_instituciones_beneficiadas" numeric,
  	"resultados_fecha_entrega" timestamp(3) with time zone,
  	"resultados_observaciones" varchar,
  	"resultados_estado_verificacion" "enum_events_resultados_estado_verificacion" DEFAULT 'pendiente',
  	"resultados_informe_cierre_publicado" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "events_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"donation_types_id" integer
  );
  
  CREATE TABLE "event_participations_tipo_colaboracion" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_event_participations_tipo_colaboracion",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "event_participations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"evento_id" integer NOT NULL,
  	"oficina_id" integer NOT NULL,
  	"oficina_responsable_id" integer,
  	"descripcion_solicitud" varchar,
  	"estado" "enum_event_participations_estado" DEFAULT 'pendiente' NOT NULL,
  	"motivo_rechazo" varchar,
  	"invitada_por_id" integer,
  	"fecha_envio" timestamp(3) with time zone,
  	"fecha_respuesta" timestamp(3) with time zone,
  	"fecha_retiro" timestamp(3) with time zone,
  	"recordatorios" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "event_participations_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "event_beneficiaries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"evento_id" integer NOT NULL,
  	"beneficiario_id" integer NOT NULL,
  	"descripcion_en_evento" varchar,
  	"publicable" boolean DEFAULT true,
  	"alcance" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "event_categories_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "donation_types_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "beneficiaries_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "events_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "event_participations_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "event_beneficiaries_id" integer;
  ALTER TABLE "events_etiquetas" ADD CONSTRAINT "events_etiquetas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_destacados" ADD CONSTRAINT "events_destacados_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_hitos" ADD CONSTRAINT "events_hitos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_articulos_solicitados" ADD CONSTRAINT "events_articulos_solicitados_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_articulos_solicitados" ADD CONSTRAINT "events_articulos_solicitados_donation_type_id_donat_d11b1e01_fk" FOREIGN KEY ("donation_type_id") REFERENCES "public"."donation_types"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_preguntas_frecuentes" ADD CONSTRAINT "events_preguntas_frecuentes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_contactos" ADD CONSTRAINT "events_contactos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_enlaces" ADD CONSTRAINT "events_enlaces_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_secciones" ADD CONSTRAINT "events_secciones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events" ADD CONSTRAINT "events_categoria_id_event_categories_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."event_categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events" ADD CONSTRAINT "events_oficina_responsable_id_oficinas_id_fk" FOREIGN KEY ("oficina_responsable_id") REFERENCES "public"."oficinas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_donation_types_fk" FOREIGN KEY ("donation_types_id") REFERENCES "public"."donation_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "event_participations_tipo_colaboracion" ADD CONSTRAINT "event_participations_tipo_colaboracion_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."event_participations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "event_participations" ADD CONSTRAINT "event_participations_evento_id_events_id_fk" FOREIGN KEY ("evento_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_participations" ADD CONSTRAINT "event_participations_oficina_id_oficinas_id_fk" FOREIGN KEY ("oficina_id") REFERENCES "public"."oficinas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_participations" ADD CONSTRAINT "event_participations_oficina_responsable_id_oficinas_id_fk" FOREIGN KEY ("oficina_responsable_id") REFERENCES "public"."oficinas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_participations" ADD CONSTRAINT "event_participations_invitada_por_id_users_id_fk" FOREIGN KEY ("invitada_por_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_participations_rels" ADD CONSTRAINT "event_participations_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."event_participations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "event_participations_rels" ADD CONSTRAINT "event_participations_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "event_beneficiaries" ADD CONSTRAINT "event_beneficiaries_evento_id_events_id_fk" FOREIGN KEY ("evento_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "event_beneficiaries" ADD CONSTRAINT "event_beneficiaries_beneficiario_id_beneficiaries_id_fk" FOREIGN KEY ("beneficiario_id") REFERENCES "public"."beneficiaries"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "event_categories_nombre_idx" ON "event_categories" USING btree ("nombre");
  CREATE UNIQUE INDEX "event_categories_slug_idx" ON "event_categories" USING btree ("slug");
  CREATE INDEX "event_categories_updated_at_idx" ON "event_categories" USING btree ("updated_at");
  CREATE INDEX "event_categories_created_at_idx" ON "event_categories" USING btree ("created_at");
  CREATE UNIQUE INDEX "donation_types_nombre_idx" ON "donation_types" USING btree ("nombre");
  CREATE UNIQUE INDEX "donation_types_slug_idx" ON "donation_types" USING btree ("slug");
  CREATE INDEX "donation_types_updated_at_idx" ON "donation_types" USING btree ("updated_at");
  CREATE INDEX "donation_types_created_at_idx" ON "donation_types" USING btree ("created_at");
  CREATE INDEX "beneficiaries_updated_at_idx" ON "beneficiaries" USING btree ("updated_at");
  CREATE INDEX "beneficiaries_created_at_idx" ON "beneficiaries" USING btree ("created_at");
  CREATE INDEX "events_etiquetas_order_idx" ON "events_etiquetas" USING btree ("_order");
  CREATE INDEX "events_etiquetas_parent_id_idx" ON "events_etiquetas" USING btree ("_parent_id");
  CREATE INDEX "events_destacados_order_idx" ON "events_destacados" USING btree ("_order");
  CREATE INDEX "events_destacados_parent_id_idx" ON "events_destacados" USING btree ("_parent_id");
  CREATE INDEX "events_hitos_order_idx" ON "events_hitos" USING btree ("_order");
  CREATE INDEX "events_hitos_parent_id_idx" ON "events_hitos" USING btree ("_parent_id");
  CREATE INDEX "events_articulos_solicitados_order_idx" ON "events_articulos_solicitados" USING btree ("_order");
  CREATE INDEX "events_articulos_solicitados_parent_id_idx" ON "events_articulos_solicitados" USING btree ("_parent_id");
  CREATE INDEX "events_articulos_solicitados_donation_type_idx" ON "events_articulos_solicitados" USING btree ("donation_type_id");
  CREATE INDEX "events_preguntas_frecuentes_order_idx" ON "events_preguntas_frecuentes" USING btree ("_order");
  CREATE INDEX "events_preguntas_frecuentes_parent_id_idx" ON "events_preguntas_frecuentes" USING btree ("_parent_id");
  CREATE INDEX "events_contactos_order_idx" ON "events_contactos" USING btree ("_order");
  CREATE INDEX "events_contactos_parent_id_idx" ON "events_contactos" USING btree ("_parent_id");
  CREATE INDEX "events_enlaces_order_idx" ON "events_enlaces" USING btree ("_order");
  CREATE INDEX "events_enlaces_parent_id_idx" ON "events_enlaces" USING btree ("_parent_id");
  CREATE INDEX "events_secciones_order_idx" ON "events_secciones" USING btree ("_order");
  CREATE INDEX "events_secciones_parent_id_idx" ON "events_secciones" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "events_slug_idx" ON "events" USING btree ("slug");
  CREATE INDEX "events_categoria_idx" ON "events" USING btree ("categoria_id");
  CREATE INDEX "events_oficina_responsable_idx" ON "events" USING btree ("oficina_responsable_id");
  CREATE INDEX "events_updated_at_idx" ON "events" USING btree ("updated_at");
  CREATE INDEX "events_created_at_idx" ON "events" USING btree ("created_at");
  CREATE INDEX "events_rels_order_idx" ON "events_rels" USING btree ("order");
  CREATE INDEX "events_rels_parent_idx" ON "events_rels" USING btree ("parent_id");
  CREATE INDEX "events_rels_path_idx" ON "events_rels" USING btree ("path");
  CREATE INDEX "events_rels_donation_types_id_idx" ON "events_rels" USING btree ("donation_types_id");
  CREATE INDEX "event_participations_tipo_colaboracion_order_idx" ON "event_participations_tipo_colaboracion" USING btree ("order");
  CREATE INDEX "event_participations_tipo_colaboracion_parent_idx" ON "event_participations_tipo_colaboracion" USING btree ("parent_id");
  CREATE INDEX "event_participations_evento_idx" ON "event_participations" USING btree ("evento_id");
  CREATE INDEX "event_participations_oficina_idx" ON "event_participations" USING btree ("oficina_id");
  CREATE INDEX "event_participations_oficina_responsable_idx" ON "event_participations" USING btree ("oficina_responsable_id");
  CREATE INDEX "event_participations_invitada_por_idx" ON "event_participations" USING btree ("invitada_por_id");
  CREATE INDEX "event_participations_updated_at_idx" ON "event_participations" USING btree ("updated_at");
  CREATE INDEX "event_participations_created_at_idx" ON "event_participations" USING btree ("created_at");
  CREATE UNIQUE INDEX "evento_oficina_idx" ON "event_participations" USING btree ("evento_id","oficina_id");
  CREATE INDEX "event_participations_rels_order_idx" ON "event_participations_rels" USING btree ("order");
  CREATE INDEX "event_participations_rels_parent_idx" ON "event_participations_rels" USING btree ("parent_id");
  CREATE INDEX "event_participations_rels_path_idx" ON "event_participations_rels" USING btree ("path");
  CREATE INDEX "event_participations_rels_users_id_idx" ON "event_participations_rels" USING btree ("users_id");
  CREATE INDEX "event_beneficiaries_evento_idx" ON "event_beneficiaries" USING btree ("evento_id");
  CREATE INDEX "event_beneficiaries_beneficiario_idx" ON "event_beneficiaries" USING btree ("beneficiario_id");
  CREATE INDEX "event_beneficiaries_updated_at_idx" ON "event_beneficiaries" USING btree ("updated_at");
  CREATE INDEX "event_beneficiaries_created_at_idx" ON "event_beneficiaries" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_event_categories_fk" FOREIGN KEY ("event_categories_id") REFERENCES "public"."event_categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_donation_types_fk" FOREIGN KEY ("donation_types_id") REFERENCES "public"."donation_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_beneficiaries_fk" FOREIGN KEY ("beneficiaries_id") REFERENCES "public"."beneficiaries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_events_fk" FOREIGN KEY ("events_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_event_participations_fk" FOREIGN KEY ("event_participations_id") REFERENCES "public"."event_participations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_event_beneficiaries_fk" FOREIGN KEY ("event_beneficiaries_id") REFERENCES "public"."event_beneficiaries"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_event_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("event_categories_id");
  CREATE INDEX "payload_locked_documents_rels_donation_types_id_idx" ON "payload_locked_documents_rels" USING btree ("donation_types_id");
  CREATE INDEX "payload_locked_documents_rels_beneficiaries_id_idx" ON "payload_locked_documents_rels" USING btree ("beneficiaries_id");
  CREATE INDEX "payload_locked_documents_rels_events_id_idx" ON "payload_locked_documents_rels" USING btree ("events_id");
  CREATE INDEX "payload_locked_documents_rels_event_participations_id_idx" ON "payload_locked_documents_rels" USING btree ("event_participations_id");
  CREATE INDEX "payload_locked_documents_rels_event_beneficiaries_id_idx" ON "payload_locked_documents_rels" USING btree ("event_beneficiaries_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "event_categories" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "donation_types" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "beneficiaries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_etiquetas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_destacados" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_hitos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_articulos_solicitados" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_preguntas_frecuentes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_contactos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_enlaces" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_secciones" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "events_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "event_participations_tipo_colaboracion" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "event_participations" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "event_participations_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "event_beneficiaries" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "event_categories" CASCADE;
  DROP TABLE "donation_types" CASCADE;
  DROP TABLE "beneficiaries" CASCADE;
  DROP TABLE "events_etiquetas" CASCADE;
  DROP TABLE "events_destacados" CASCADE;
  DROP TABLE "events_hitos" CASCADE;
  DROP TABLE "events_articulos_solicitados" CASCADE;
  DROP TABLE "events_preguntas_frecuentes" CASCADE;
  DROP TABLE "events_contactos" CASCADE;
  DROP TABLE "events_enlaces" CASCADE;
  DROP TABLE "events_secciones" CASCADE;
  DROP TABLE "events" CASCADE;
  DROP TABLE "events_rels" CASCADE;
  DROP TABLE "event_participations_tipo_colaboracion" CASCADE;
  DROP TABLE "event_participations" CASCADE;
  DROP TABLE "event_participations_rels" CASCADE;
  DROP TABLE "event_beneficiaries" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_event_categories_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_donation_types_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_beneficiaries_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_events_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_event_participations_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_event_beneficiaries_fk";
  
  DROP INDEX "payload_locked_documents_rels_event_categories_id_idx";
  DROP INDEX "payload_locked_documents_rels_donation_types_id_idx";
  DROP INDEX "payload_locked_documents_rels_beneficiaries_id_idx";
  DROP INDEX "payload_locked_documents_rels_events_id_idx";
  DROP INDEX "payload_locked_documents_rels_event_participations_id_idx";
  DROP INDEX "payload_locked_documents_rels_event_beneficiaries_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "event_categories_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "donation_types_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "beneficiaries_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "events_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "event_participations_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "event_beneficiaries_id";
  DROP TYPE "public"."enum_beneficiaries_tipo";
  DROP TYPE "public"."enum_events_enlaces_tipo";
  DROP TYPE "public"."enum_events_estado_publicacion";
  DROP TYPE "public"."enum_events_estado_evento";
  DROP TYPE "public"."enum_events_resultados_estado_verificacion";
  DROP TYPE "public"."enum_event_participations_tipo_colaboracion";
  DROP TYPE "public"."enum_event_participations_estado";`)
}
