import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/src/db";
import { disposisi } from "@/src/db/schema";
import { writeAudit } from "@/src/lib/audit";
import { requireAdmin } from "@/src/lib/session";

const patchSchema = z.object({
  destination: z.string().min(2).max(255).optional(),
  instruction: z.string().min(3).max(3000).optional(),
  date: z.string().date().optional(),
  status: z.enum(["BARU", "DALAM_PROSES", "SELESAI"]).optional(),
});

const statusLabels = {
  BARU: "Baru",
  DALAM_PROSES: "Dalam Proses",
  SELESAI: "Selesai",
} as const;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  const input = patchSchema.parse(await request.json());
  const updateData = {
    ...(input.destination ? { tujuanBidang: input.destination } : {}),
    ...(input.instruction ? { instruksi: input.instruction } : {}),
    ...(input.date ? { tanggal: input.date } : {}),
    ...(input.status ? { status: input.status } : {}),
    updatedAt: new Date(),
  };

  const [updated] = await db
    .update(disposisi)
    .set(updateData)
    .where(eq(disposisi.id, id))
    .returning();
  if (!updated) {
    return NextResponse.json({ message: "Disposisi tidak ditemukan." }, { status: 404 });
  }
  await writeAudit({
    userId: auth.user.id,
    activity: `Memperbarui disposisi ${updated.id}`,
    module: "Disposisi",
    entityType: "disposisi",
    entityId: updated.id,
    metadata: { status: input.status },
    request,
  });
  return NextResponse.json({
    id: updated.id,
    letterId: updated.suratMasukId,
    destination: updated.tujuanBidang,
    instruction: updated.instruksi,
    date: updated.tanggal,
    status: statusLabels[updated.status],
  });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  const [deleted] = await db
    .delete(disposisi)
    .where(eq(disposisi.id, id))
    .returning();
  if (!deleted) {
    return NextResponse.json({ message: "Disposisi tidak ditemukan." }, { status: 404 });
  }
  await writeAudit({
    userId: auth.user.id,
    activity: `Menghapus disposisi ${deleted.id}`,
    module: "Disposisi",
    entityType: "disposisi",
    entityId: deleted.id,
    request,
  });
  return NextResponse.json({ success: true });
}
