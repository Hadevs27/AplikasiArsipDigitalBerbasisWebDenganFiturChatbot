import { desc, ilike, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/src/db";
import { suratKeluar } from "@/src/db/schema";
import { createApprovalCode } from "@/src/lib/approval-code";
import { writeAudit } from "@/src/lib/audit";
import { deleteDocument, uploadDocument } from "@/src/lib/cloudinary";
import { mapOutgoing } from "@/src/lib/formatters";

import { requireUser } from "@/src/lib/session";
import {
  formDataToObject,
  outgoingLetterSchema,
} from "@/src/lib/validation";

export async function GET(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const query = new URL(request.url).searchParams.get("q")?.trim();
  const rows = await db
    .select()
    .from(suratKeluar)
    .where(
      query
        ? or(
            ilike(suratKeluar.nomorSurat, `%${query}%`),
            ilike(suratKeluar.tujuan, `%${query}%`),
            ilike(suratKeluar.perihal, `%${query}%`),
            ilike(suratKeluar.kategori, `%${query}%`),
          )
        : undefined,
    )
    .orderBy(desc(suratKeluar.createdAt));
  return NextResponse.json(rows.map(mapOutgoing));
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  let upload = null;
  try {
    const formData = await request.formData();
    const input = outgoingLetterSchema.parse(formDataToObject(formData));
    upload = await uploadDocument(formData.get("file") as File | null);

    const [letter] = await db
      .insert(suratKeluar)
      .values({
        nomorSurat: input.number,
        tanggalSurat: input.date,
        tujuan: input.destination,
        perihal: input.subject,
        kategori: input.category,
        status: "MENUNGGU_APPROVAL",
        approvalCode: createApprovalCode("SK"),
        lampiranUrl: upload?.url,
        lampiranPublicId: upload?.publicId,
        lampiranName: upload?.name,
        lampiranMime: upload?.mime,
        lampiranSize: upload?.size,
        createdBy: auth.user.id,
      })
      .returning();

    await writeAudit({
      userId: auth.user.id,
      activity: `Menambahkan surat keluar ${letter.nomorSurat}`,
      module: "Surat Keluar",
      entityType: "surat_keluar",
      entityId: letter.id,
      request,
    });

    const notificationWarning: string | null = null;

    return NextResponse.json(
      { letter: mapOutgoing(letter), notificationWarning },
      { status: 201 },
    );
  } catch (error) {
    if (upload) await deleteDocument(upload.publicId).catch(() => undefined);
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Gagal menyimpan surat.",
      },
      { status: 400 },
    );
  }
}
