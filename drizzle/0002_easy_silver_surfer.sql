CREATE TYPE "public"."ai_provider_type" AS ENUM('gemini', 'openai', 'openrouter', 'groq', 'deepseek', 'faq', 'default');--> statement-breakpoint
CREATE TABLE "ai_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"provider_name" varchar(128),
	"model_name" varchar(128),
	"question" text NOT NULL,
	"answer" text,
	"response_time" integer,
	"tokens_used" integer,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ai_providers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider_name" varchar(128) NOT NULL,
	"provider_type" varchar(64) NOT NULL,
	"api_key" text,
	"endpoint" varchar(255),
	"model_name" varchar(128),
	"is_active" boolean DEFAULT true NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ai_logs" ADD CONSTRAINT "ai_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "ai_logs_user_id_idx" ON "ai_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "ai_logs_created_at_idx" ON "ai_logs" USING btree ("created_at");