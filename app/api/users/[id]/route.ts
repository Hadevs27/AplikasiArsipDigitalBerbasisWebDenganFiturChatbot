import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/src/db";
import { users } from "@/src/db/schema";
import { writeAudit } from "@/src/lib/audit";
import { mapUser } from "@/src/lib/formatters";
import { requireAdmin } from "@/src/lib/session";

const patchSchema = z.object({
  name: z.string().trim().min(2).max(255).optional(),
  role: z.enum(["PIMPINAN", "PETUGAS_ARSIP"]).optional(),
  status: z.enum(["AKTIF", "NONAKTIF"]).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  const input = patchSchema.parse(await request.json());
  const [updated] = await db
    .update(users)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning();
  if (!updated) {
    return NextResponse.json({ message: "Pengguna tidak ditemukan." }, { status: 404 });
  }
  await writeAudit({
    userId: auth.user.id,
    activity: `Memperbarui pengguna ${updated.email}`,
    module: "Pengguna",
    entityType: "users",
    entityId: updated.id,
    request,
  });
  return NextResponse.json(mapUser(updated));
}
