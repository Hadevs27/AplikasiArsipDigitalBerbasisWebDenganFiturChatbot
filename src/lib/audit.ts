import { db } from "@/src/db";
import { auditTrails } from "@/src/db/schema";

type AuditInput = {
  userId?: string | null;
  activity: string;
  module: string;
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  request?: Request;
};

export async function writeAudit(input: AuditInput) {
  const forwarded = input.request?.headers.get("x-forwarded-for");
  const ipAddress =
    forwarded?.split(",")[0]?.trim() ||
    input.request?.headers.get("x-real-ip") ||
    null;

  await db.insert(auditTrails).values({
    userId: input.userId,
    aktivitas: input.activity,
    modul: input.module,
    entityType: input.entityType,
    entityId: input.entityId,
    metadata: input.metadata,
    ipAddress,
    browser: input.request?.headers.get("user-agent"),
  });
}
