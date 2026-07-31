DROP TABLE "notification_logs" CASCADE;--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "whatsapp";--> statement-breakpoint
DROP TYPE "public"."notification_status";--> statement-breakpoint
DROP TYPE "public"."notification_type";