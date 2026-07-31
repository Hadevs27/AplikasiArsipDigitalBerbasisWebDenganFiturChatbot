CREATE TYPE "public"."disposition_status" AS ENUM('BARU', 'DALAM_PROSES', 'SELESAI');--> statement-breakpoint
CREATE TYPE "public"."letter_status" AS ENUM('DRAFT', 'MENUNGGU_APPROVAL', 'DISETUJUI', 'REVISI', 'DIDISPOSISIKAN', 'TERKIRIM');--> statement-breakpoint
CREATE TYPE "public"."letter_type" AS ENUM('SURAT_MASUK', 'SURAT_KELUAR');--> statement-breakpoint
CREATE TYPE "public"."notification_status" AS ENUM('PENDING', 'TERKIRIM', 'GAGAL', 'DIPROSES');--> statement-breakpoint
CREATE TYPE "public"."notification_type" AS ENUM('PERMINTAAN_APPROVAL', 'HASIL_APPROVAL', 'SISTEM');--> statement-breakpoint
CREATE TYPE "public"."priority" AS ENUM('BIASA', 'PENTING', 'SEGERA');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('PIMPINAN', 'PETUGAS_ARSIP');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('AKTIF', 'NONAKTIF');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"account_id" varchar(255) NOT NULL,
	"provider_id" varchar(255) NOT NULL,
	"user_id" uuid NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_trails" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"aktivitas" text NOT NULL,
	"modul" varchar(128) NOT NULL,
	"entity_type" varchar(128),
	"entity_id" uuid,
	"metadata" jsonb,
	"ip_address" varchar(64),
	"browser" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "chatbot_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"model" varchar(128) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "disposisi" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"surat_masuk_id" uuid NOT NULL,
	"tujuan_bidang" varchar(255) NOT NULL,
	"instruksi" text NOT NULL,
	"tanggal" date NOT NULL,
	"status" "disposition_status" DEFAULT 'BARU' NOT NULL,
	"created_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notification_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"surat_masuk_id" uuid,
	"surat_keluar_id" uuid,
	"type" "notification_type" NOT NULL,
	"recipient_whatsapp" varchar(32) NOT NULL,
	"message" text NOT NULL,
	"status" "notification_status" DEFAULT 'PENDING' NOT NULL,
	"provider_response" jsonb,
	"sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"token" varchar(255) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ip_address" varchar(64),
	"user_agent" text,
	"user_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "surat_keluar" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nomor_surat" varchar(255) NOT NULL,
	"tanggal_surat" date NOT NULL,
	"tujuan" varchar(255) NOT NULL,
	"perihal" text NOT NULL,
	"kategori" varchar(128) NOT NULL,
	"status" "letter_status" DEFAULT 'DRAFT' NOT NULL,
	"approval_code" varchar(24) NOT NULL,
	"catatan_revisi" text,
	"lampiran_url" text,
	"lampiran_public_id" text,
	"lampiran_name" varchar(255),
	"lampiran_mime" varchar(128),
	"lampiran_size" integer,
	"created_by" uuid NOT NULL,
	"approved_by" uuid,
	"approved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "surat_masuk" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nomor_surat" varchar(255) NOT NULL,
	"tanggal_surat" date NOT NULL,
	"tanggal_diterima" date NOT NULL,
	"pengirim" varchar(255) NOT NULL,
	"perihal" text NOT NULL,
	"kategori" varchar(128) NOT NULL,
	"prioritas" "priority" DEFAULT 'BIASA' NOT NULL,
	"status" "letter_status" DEFAULT 'MENUNGGU_APPROVAL' NOT NULL,
	"approval_code" varchar(24) NOT NULL,
	"catatan_revisi" text,
	"lampiran_url" text,
	"lampiran_public_id" text,
	"lampiran_name" varchar(255),
	"lampiran_mime" varchar(128),
	"lampiran_size" integer,
	"created_by" uuid NOT NULL,
	"approved_by" uuid,
	"approved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"whatsapp" varchar(32),
	"role" "user_role" DEFAULT 'PETUGAS_ARSIP' NOT NULL,
	"status" "user_status" DEFAULT 'AKTIF' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"identifier" varchar(255) NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_trails" ADD CONSTRAINT "audit_trails_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chatbot_logs" ADD CONSTRAINT "chatbot_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "disposisi" ADD CONSTRAINT "disposisi_surat_masuk_id_surat_masuk_id_fk" FOREIGN KEY ("surat_masuk_id") REFERENCES "public"."surat_masuk"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "disposisi" ADD CONSTRAINT "disposisi_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_logs" ADD CONSTRAINT "notification_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_logs" ADD CONSTRAINT "notification_logs_surat_masuk_id_surat_masuk_id_fk" FOREIGN KEY ("surat_masuk_id") REFERENCES "public"."surat_masuk"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_logs" ADD CONSTRAINT "notification_logs_surat_keluar_id_surat_keluar_id_fk" FOREIGN KEY ("surat_keluar_id") REFERENCES "public"."surat_keluar"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "surat_keluar" ADD CONSTRAINT "surat_keluar_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "surat_keluar" ADD CONSTRAINT "surat_keluar_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "surat_masuk" ADD CONSTRAINT "surat_masuk_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "surat_masuk" ADD CONSTRAINT "surat_masuk_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "accounts_user_id_idx" ON "accounts" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "accounts_provider_account_unique" ON "accounts" USING btree ("provider_id","account_id");--> statement-breakpoint
CREATE INDEX "audit_trails_user_id_idx" ON "audit_trails" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "audit_trails_created_at_idx" ON "audit_trails" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "chatbot_logs_user_id_idx" ON "chatbot_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "disposisi_surat_masuk_idx" ON "disposisi" USING btree ("surat_masuk_id");--> statement-breakpoint
CREATE INDEX "disposisi_status_idx" ON "disposisi" USING btree ("status");--> statement-breakpoint
CREATE INDEX "notification_logs_status_idx" ON "notification_logs" USING btree ("status");--> statement-breakpoint
CREATE INDEX "notification_logs_created_at_idx" ON "notification_logs" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "sessions_token_unique" ON "sessions" USING btree ("token");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "surat_keluar_nomor_unique" ON "surat_keluar" USING btree ("nomor_surat");--> statement-breakpoint
CREATE UNIQUE INDEX "surat_keluar_approval_code_unique" ON "surat_keluar" USING btree ("approval_code");--> statement-breakpoint
CREATE INDEX "surat_keluar_status_idx" ON "surat_keluar" USING btree ("status");--> statement-breakpoint
CREATE INDEX "surat_keluar_tanggal_idx" ON "surat_keluar" USING btree ("tanggal_surat");--> statement-breakpoint
CREATE INDEX "surat_keluar_created_by_idx" ON "surat_keluar" USING btree ("created_by");--> statement-breakpoint
CREATE UNIQUE INDEX "surat_masuk_nomor_unique" ON "surat_masuk" USING btree ("nomor_surat");--> statement-breakpoint
CREATE UNIQUE INDEX "surat_masuk_approval_code_unique" ON "surat_masuk" USING btree ("approval_code");--> statement-breakpoint
CREATE INDEX "surat_masuk_status_idx" ON "surat_masuk" USING btree ("status");--> statement-breakpoint
CREATE INDEX "surat_masuk_tanggal_idx" ON "surat_masuk" USING btree ("tanggal_surat");--> statement-breakpoint
CREATE INDEX "surat_masuk_created_by_idx" ON "surat_masuk" USING btree ("created_by");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_unique" ON "users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "users_role_idx" ON "users" USING btree ("role");--> statement-breakpoint
CREATE INDEX "verifications_identifier_idx" ON "verifications" USING btree ("identifier");