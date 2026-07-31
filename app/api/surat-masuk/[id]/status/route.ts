import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/src/db";
import { suratMasuk } from "@/src/db/schema";
import { writeAudit } from "@/src/lib/audit";
import { mapIncoming } from "@/src/lib/formatters";
import { requireAdmin } from "@/src/lib/session";

const schema = z.object({
  status: z.enum(["MENUNGGU_APPROVAL", "DISETUJUI", "REVISI", "DIDISPOSISIKAN"]),
  note: z.string().max(2000).optional(),
});

const statusActivities = {
  MENUNGGU_APPROVAL: "Mengembalikan ke menunggu approval",
  DISETUJUI: "Menyetujui",
  REVISI: "Meminta revisi",
  DIDISPOSISIKAN: "Menandai didisposisikan",
} as const;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const { id } = await params;
  const input = schema.parse(await request.json());
  const [letter] = await db
    .select()
    .from(suratMasuk)
    .where(eq(suratMasuk.id, id))
    .limit(1);
  if (!letter) {
    return NextResponse.json({ message: "Surat tidak ditemukan." }, { status: 404 });
  }

  try {
    const approved = input.status === "DISETUJUI";
    const [updated] = await db
      .update(suratMasuk)
      .set({
        status: input.status,
        catatanRevisi: input.status === "REVISI" ? input.note || null : null,
        approvedBy: approved ? auth.user.id : null,
        approvedAt: approved ? new Date() : null,
        updatedAt: new Date(),
      })
      .where(eq(suratMasuk.id, letter.id))
      .returning();

    await writeAudit({
      userId: auth.user.id,
      activity: `${statusActivities[input.status]} surat masuk ${updated.nomorSurat}`,
      module: "Approval",
      entityType: "surat_masuk",
      entityId: updated.id,
      metadata: {
        previousStatus: letter.status,
        status: input.status,
        note: input.note,
      },
      request,
    });

    return NextResponse.json(mapIncoming(updated));
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Status surat gagal diperbarui." },
      { status: 400 },
    );
  }
}
