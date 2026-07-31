import { desc, ilike, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/src/db";
import { suratMasuk } from "@/src/db/schema";
import { createApprovalCode } from "@/src/lib/approval-code";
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

export async function GET(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  const query = new URL(request.url).searchParams.get("q")?.trim();
  const rows = await db
    .select()
    .from(suratMasuk)
    .where(
      query
        ? or(
            ilike(suratMasuk.nomorSurat, `%${query}%`),
            ilike(suratMasuk.pengirim, `%${query}%`),
            ilike(suratMasuk.perihal, `%${query}%`),
            ilike(suratMasuk.kategori, `%${query}%`),
          )
        : undefined,
    )
    .orderBy(desc(suratMasuk.createdAt));

  return NextResponse.json(rows.map(mapIncoming));
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  let upload = null;
  try {
    const formData = await request.formData();
    const input = incomingLetterSchema.parse(formDataToObject(formData));
    upload = await uploadDocument(formData.get("file") as File | null);

    const [letter] = await db
      .insert(suratMasuk)
      .values({
        nomorSurat: input.number,
        tanggalSurat: input.date,
        tanggalDiterima: input.receivedDate,
        pengirim: input.sender,
        perihal: input.subject,
        kategori: input.category,
        prioritas: priorityMap[input.priority],
        status: "MENUNGGU_APPROVAL",
        approvalCode: createApprovalCode("SM"),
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
      activity: `Menambahkan surat masuk ${letter.nomorSurat}`,
      module: "Surat Masuk",
      entityType: "surat_masuk",
      entityId: letter.id,
      request,
    });

    const notificationWarning: string | null = null;

    return NextResponse.json(
      {
        letter: mapIncoming(letter),
        notificationWarning,
      },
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
