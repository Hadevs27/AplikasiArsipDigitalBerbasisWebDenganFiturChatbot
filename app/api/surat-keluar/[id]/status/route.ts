import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/src/db";
import { suratKeluar } from "@/src/db/schema";
import { writeAudit } from "@/src/lib/audit";
import { mapOutgoing } from "@/src/lib/formatters";
import { requireAdmin } from "@/src/lib/session";

const schema = z.object({
  status: z.enum(["DRAFT", "MENUNGGU_APPROVAL", "DISETUJUI", "REVISI", "TERKIRIM"]),
  note: z.string().max(2000).optional(),
});

const statusActivities = {
  DRAFT: "Mengembalikan ke draft",
  MENUNGGU_APPROVAL: "Mengembalikan ke menunggu approval",
  DISETUJUI: "Menyetujui",
  REVISI: "Meminta revisi",
  TERKIRIM: "Menandai terkirim",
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
    .from(suratKeluar)
    .where(eq(suratKeluar.id, id))
    .limit(1);
  if (!letter) {
    return NextResponse.json({ message: "Surat tidak ditemukan." }, { status: 404 });
  }

  try {
    const approved = input.status === "DISETUJUI" || input.status === "TERKIRIM";
    const [updated] = await db
      .update(suratKeluar)
      .set({
        status: input.status,
        catatanRevisi: input.status === "REVISI" ? input.note || null : null,
        approvedBy: approved ? auth.user.id : null,
        approvedAt: approved ? new Date() : null,
        updatedAt: new Date(),
      })
      .where(eq(suratKeluar.id, letter.id))
      .returning();

    await writeAudit({
      userId: auth.user.id,
      activity: `${statusActivities[input.status]} surat keluar ${updated.nomorSurat}`,
      module: "Approval",
      entityType: "surat_keluar",
      entityId: updated.id,
      metadata: {
        previousStatus: letter.status,
        status: input.status,
        note: input.note,
      },
      request,
    });

    return NextResponse.json(mapOutgoing(updated));
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Status surat gagal diperbarui." },
      { status: 400 },
    );
  }
}
