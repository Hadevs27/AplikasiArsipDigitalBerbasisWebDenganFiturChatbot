import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/src/db";
import { suratKeluar } from "@/src/db/schema";
import { writeAudit } from "@/src/lib/audit";
import { deleteDocument, uploadDocument } from "@/src/lib/cloudinary";
import { mapOutgoing } from "@/src/lib/formatters";
import { requireUser } from "@/src/lib/session";
import {
  formDataToObject,
  outgoingLetterSchema,
} from "@/src/lib/validation";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const { id } = await params;
  const [existing] = await db
    .select()
    .from(suratKeluar)
    .where(eq(suratKeluar.id, id))
    .limit(1);
  if (!existing) {
    return NextResponse.json({ message: "Surat tidak ditemukan." }, { status: 404 });
  }

  let upload = null;
  try {
    const formData = await request.formData();
    const input = outgoingLetterSchema.parse(formDataToObject(formData));
    upload = await uploadDocument(formData.get("file") as File | null);
    const [updated] = await db
      .update(suratKeluar)
      .set({
        nomorSurat: input.number,
        tanggalSurat: input.date,
        tujuan: input.destination,
        perihal: input.subject,
        kategori: input.category,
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
      .where(eq(suratKeluar.id, id))
      .returning();

    if (upload && existing.lampiranPublicId) {
      await deleteDocument(existing.lampiranPublicId).catch(() => undefined);
    }
    await writeAudit({
      userId: auth.user.id,
      activity: `Mengubah surat keluar ${updated.nomorSurat}`,
      module: "Surat Keluar",
      entityType: "surat_keluar",
      entityId: updated.id,
      request,
    });
    return NextResponse.json(mapOutgoing(updated));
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
    .delete(suratKeluar)
    .where(eq(suratKeluar.id, id))
    .returning();
  if (!deleted) {
    return NextResponse.json({ message: "Surat tidak ditemukan." }, { status: 404 });
  }
  await deleteDocument(deleted.lampiranPublicId).catch(() => undefined);
  await writeAudit({
    userId: auth.user.id,
    activity: `Menghapus surat keluar ${deleted.nomorSurat}`,
    module: "Surat Keluar",
    entityType: "surat_keluar",
    entityId: deleted.id,
    request,
  });
  return NextResponse.json({ success: true });
}
