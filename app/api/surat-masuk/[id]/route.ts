import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/src/db";
import { suratMasuk } from "@/src/db/schema";
import { writeAudit } from "@/src/lib/audit";
import { deleteDocument, uploadDocument } from "@/src/lib/cloudinary";
import { mapIncoming } from "@/src/lib/formatters";
import { requireUser } from "@/src/lib/session";
import {
  formDataToObject,
  incomingLetterSchema,
} from "@/src/lib/validation";

const priorityMap = {
  Biasa: "BIASA",
  Penting: "PENTING",
  Segera: "SEGERA",
} as const;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const { id } = await params;
  const [existing] = await db
    .select()
    .from(suratMasuk)
    .where(eq(suratMasuk.id, id))
    .limit(1);
  if (!existing) {
    return NextResponse.json({ message: "Surat tidak ditemukan." }, { status: 404 });
  }

  let upload = null;
  try {
    const formData = await request.formData();
    const input = incomingLetterSchema.parse(formDataToObject(formData));
    upload = await uploadDocument(formData.get("file") as File | null);
    const [updated] = await db
      .update(suratMasuk)
      .set({
        nomorSurat: input.number,
        tanggalSurat: input.date,
        tanggalDiterima: input.receivedDate,
        pengirim: input.sender,
        perihal: input.subject,
        kategori: input.category,
        prioritas: priorityMap[input.priority],
        ...(upload
          ? {
              lampiranUrl: upload.url,
              lampiranPublicId: upload.publicId,
              lampiranName: upload.name,
              lampiranMime: upload.mime,
              lampiranSize: upload.size,
            }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(suratMasuk.id, id))
      .returning();

    if (upload && existing.lampiranPublicId) {
      await deleteDocument(existing.lampiranPublicId).catch(() => undefined);
    }
    await writeAudit({
      userId: auth.user.id,
      activity: `Mengubah surat masuk ${updated.nomorSurat}`,
      module: "Surat Masuk",
      entityType: "surat_masuk",
      entityId: updated.id,
      request,
    });
    return NextResponse.json(mapIncoming(updated));
  } catch (error) {
    if (upload) await deleteDocument(upload.publicId).catch(() => undefined);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal mengubah surat." },
      { status: 400 },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const { id } = await params;
  const [deleted] = await db
    .delete(suratMasuk)
    .where(eq(suratMasuk.id, id))
    .returning();
  if (!deleted) {
    return NextResponse.json({ message: "Surat tidak ditemukan." }, { status: 404 });
  }
  await deleteDocument(deleted.lampiranPublicId).catch(() => undefined);
  await writeAudit({
    userId: auth.user.id,
    activity: `Menghapus surat masuk ${deleted.nomorSurat}`,
    module: "Surat Masuk",
    entityType: "surat_masuk",
    entityId: deleted.id,
    request,
  });
  return NextResponse.json({ success: true });
}
