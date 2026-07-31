import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/src/db";
import { disposisi, suratMasuk } from "@/src/db/schema";
import { writeAudit } from "@/src/lib/audit";
import { requireAdmin, requireUser } from "@/src/lib/session";
import { dispositionSchema } from "@/src/lib/validation";

export async function GET() {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const rows = await db
    .select({
      disposition: disposisi,
      letter: suratMasuk.nomorSurat,
      subject: suratMasuk.perihal,
    })
    .from(disposisi)
    .innerJoin(suratMasuk, eq(disposisi.suratMasukId, suratMasuk.id))
    .orderBy(desc(disposisi.createdAt));
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  try {
    const input = dispositionSchema.parse(await request.json());
    const [letter] = await db
      .select()
      .from(suratMasuk)
      .where(eq(suratMasuk.id, input.letterId))
      .limit(1);
    if (!letter) {
      return NextResponse.json({ message: "Surat tidak ditemukan." }, { status: 404 });
    }
    const [created] = await db
      .insert(disposisi)
      .values({
        suratMasukId: input.letterId,
        tujuanBidang: input.destination,
        instruksi: input.instruction,
        tanggal: input.date,
        status: "DALAM_PROSES",
        createdBy: auth.user.id,
      })
      .returning();
    await db
      .update(suratMasuk)
      .set({ status: "DIDISPOSISIKAN", updatedAt: new Date() })
      .where(eq(suratMasuk.id, input.letterId));
    await writeAudit({
      userId: auth.user.id,
      activity: `Membuat disposisi untuk surat ${letter.nomorSurat}`,
      module: "Disposisi",
      entityType: "disposisi",
      entityId: created.id,
      request,
    });
    return NextResponse.json(
      {
        id: created.id,
        letterId: letter.id,
        letter: letter.nomorSurat,
        subject: letter.perihal,
        destination: created.tujuanBidang,
        instruction: created.instruksi,
        date: created.tanggal,
        status: "Dalam Proses",
      },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Gagal membuat disposisi." },
      { status: 400 },
    );
  }
}
