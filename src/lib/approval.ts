import { eq } from "drizzle-orm";
import { db } from "@/src/db";
import {
  suratKeluar,
  suratMasuk,
} from "@/src/db/schema";
import { writeAudit } from "@/src/lib/audit";

type ApprovalStatus = "DISETUJUI" | "REVISI";



export async function processApprovalByCode(input: {
  code: string;
  status: ApprovalStatus;
  note?: string | null;
  approverId?: string | null;
  request?: Request;
}) {
  const code = input.code.toUpperCase();
  const [incoming] = await db
    .select()
    .from(suratMasuk)
    .where(eq(suratMasuk.approvalCode, code))
    .limit(1);

  if (incoming) {
    const [updated] = await db
      .update(suratMasuk)
      .set({
        status: input.status,
        catatanRevisi: input.status === "REVISI" ? input.note : null,
        approvedBy: input.approverId || null,
        approvedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(suratMasuk.id, incoming.id))
      .returning();

    if (!updated) {
      throw new Error("Status surat masuk tidak dapat diperbarui.");
    }

    await writeAudit({
      userId: input.approverId,
      activity: `${input.status === "DISETUJUI" ? "Menyetujui" : "Meminta revisi"} surat masuk ${updated.nomorSurat}`,
      module: "Approval",
      entityType: "surat_masuk",
      entityId: updated.id,
      metadata: { status: input.status, note: input.note },
      request: input.request,
    });



    return { type: "SURAT_MASUK" as const, letter: updated };
  }

  const [outgoing] = await db
    .select()
    .from(suratKeluar)
    .where(eq(suratKeluar.approvalCode, code))
    .limit(1);

  if (!outgoing) {
    throw new Error("Kode approval tidak ditemukan.");
  }

  const [updated] = await db
    .update(suratKeluar)
    .set({
      status: input.status,
      catatanRevisi: input.status === "REVISI" ? input.note : null,
      approvedBy: input.approverId || null,
      approvedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(suratKeluar.id, outgoing.id))
    .returning();

  if (!updated) {
    throw new Error("Status surat keluar tidak dapat diperbarui.");
  }

  await writeAudit({
    userId: input.approverId,
    activity: `${input.status === "DISETUJUI" ? "Menyetujui" : "Meminta revisi"} surat keluar ${updated.nomorSurat}`,
    module: "Approval",
    entityType: "surat_keluar",
    entityId: updated.id,
    metadata: { status: input.status, note: input.note },
    request: input.request,
  });



  return { type: "SURAT_KELUAR" as const, letter: updated };
}
