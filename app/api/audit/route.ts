import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/src/db";
import { auditTrails, users } from "@/src/db/schema";
import { mapAudit } from "@/src/lib/formatters";
import { requireAdmin } from "@/src/lib/session";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const rows = await db
    .select({ audit: auditTrails, userName: users.name })
    .from(auditTrails)
    .leftJoin(users, eq(auditTrails.userId, users.id))
    .orderBy(desc(auditTrails.createdAt))
    .limit(500);
  return NextResponse.json(
    rows.map(({ audit, userName }) => mapAudit(audit, userName)),
  );
}
