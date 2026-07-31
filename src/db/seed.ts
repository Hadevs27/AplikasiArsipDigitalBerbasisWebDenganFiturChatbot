import { randomUUID } from "node:crypto";
import { config } from "dotenv";
import { and, eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";

config({ path: ".env.local" });

async function main() {
const { db } = await import("./index");
const {
  accounts,
  disposisi,
  suratKeluar,
  suratMasuk,
  users,
} = await import("./schema");

const seedUsers = [
  {
    name: "H. Rudi Hartono",
    email: "pimpinan@disnaker.go.id",
    password: "Admin123!",
    role: "PIMPINAN" as const,
  },
  {
    name: "Siti Rahmawati",
    email: "petugas@disnaker.go.id",
    password: "Petugas123!",
    role: "PETUGAS_ARSIP" as const,
  },
];

async function seedUser(item: (typeof seedUsers)[number]) {
  let [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, item.email))
    .limit(1);

  if (!user) {
    [user] = await db
      .insert(users)
      .values({
        id: randomUUID(),
        name: item.name,
        email: item.email,
        emailVerified: true,
        role: item.role,
        status: "AKTIF",
      })
      .returning();
  } else {
    [user] = await db
      .update(users)
      .set({
        name: item.name,
        role: item.role,
        status: "AKTIF",
        emailVerified: true,
        updatedAt: new Date(),
      })
      .where(eq(users.id, user.id))
      .returning();
  }

  const [credential] = await db
    .select()
    .from(accounts)
    .where(
      and(
        eq(accounts.userId, user.id),
        eq(accounts.providerId, "credential"),
      ),
    )
    .limit(1);

  const password = await hashPassword(item.password);
  if (!credential) {
    await db.insert(accounts).values({
      id: randomUUID(),
      accountId: user.id,
      providerId: "credential",
      userId: user.id,
      password,
    });
  } else {
    await db
      .update(accounts)
      .set({ password, updatedAt: new Date() })
      .where(eq(accounts.id, credential.id));
  }

  return user;
}

const [pimpinan, petugas] = await Promise.all(seedUsers.map(seedUser));

const incomingSeed = [
  {
    nomorSurat: "560/124-DTKT/VI/2026",
    tanggalSurat: "2026-06-03",
    tanggalDiterima: "2026-06-04",
    pengirim: "Kementerian Ketenagakerjaan RI",
    perihal: "Undangan Rapat Koordinasi Program Pelatihan Kerja",
    kategori: "Undangan",
    prioritas: "PENTING" as const,
    status: "MENUNGGU_APPROVAL" as const,
    approvalCode: "SM-A12426",
  },
  {
    nomorSurat: "B/442/VI/2026",
    tanggalSurat: "2026-06-02",
    tanggalDiterima: "2026-06-03",
    pengirim: "BPJS Ketenagakerjaan Tangerang",
    perihal: "Permohonan Data Kepesertaan Tenaga Kerja",
    kategori: "Permohonan",
    prioritas: "BIASA" as const,
    status: "DIDISPOSISIKAN" as const,
    approvalCode: "SM-B44226",
  },
  {
    nomorSurat: "005/89-DLH/2026",
    tanggalSurat: "2026-06-01",
    tanggalDiterima: "2026-06-02",
    pengirim: "Dinas Lingkungan Hidup",
    perihal: "Koordinasi Pelaksanaan Kegiatan Jumat Bersih",
    kategori: "Pemberitahuan",
    prioritas: "BIASA" as const,
    status: "DISETUJUI" as const,
    approvalCode: "SM-DLH8926",
  },
];

for (const item of incomingSeed) {
  await db
    .insert(suratMasuk)
    .values({ ...item, createdBy: petugas.id })
    .onConflictDoNothing({ target: suratMasuk.nomorSurat });
}

const outgoingSeed = [
  {
    nomorSurat: "560/310-DISNAKER/VI/2026",
    tanggalSurat: "2026-06-04",
    tujuan: "PT Mitra Karya Nusantara",
    perihal: "Undangan Pembinaan Norma Ketenagakerjaan",
    kategori: "Undangan",
    status: "MENUNGGU_APPROVAL" as const,
    approvalCode: "SK-310626",
  },
  {
    nomorSurat: "560/304-DISNAKER/VI/2026",
    tanggalSurat: "2026-06-03",
    tujuan: "Camat Tigaraksa",
    perihal: "Permohonan Dukungan Sosialisasi Bursa Kerja",
    kategori: "Permohonan",
    status: "DISETUJUI" as const,
    approvalCode: "SK-304626",
  },
];

for (const item of outgoingSeed) {
  await db
    .insert(suratKeluar)
    .values({ ...item, createdBy: petugas.id })
    .onConflictDoNothing({ target: suratKeluar.nomorSurat });
}

const [letterForDisposition] = await db
  .select()
  .from(suratMasuk)
  .where(eq(suratMasuk.nomorSurat, "B/442/VI/2026"))
  .limit(1);

if (letterForDisposition) {
  const [existingDisposition] = await db
    .select({ id: disposisi.id })
    .from(disposisi)
    .where(eq(disposisi.suratMasukId, letterForDisposition.id))
    .limit(1);

  if (!existingDisposition) {
    await db.insert(disposisi).values({
      suratMasukId: letterForDisposition.id,
      tujuanBidang: "Bidang Hubungan Industrial",
      instruksi:
        "Siapkan data dan koordinasikan jawaban paling lambat 9 Juni 2026.",
      tanggal: "2026-06-04",
      status: "DALAM_PROSES",
      createdBy: pimpinan.id,
    });
  }
}

console.log("Seed SIPADU selesai.");
console.log("Pimpinan: pimpinan@disnaker.go.id / Admin123!");
console.log("Petugas: petugas@disnaker.go.id / Petugas123!");
}

main().catch((error) => {
  console.error("Seed SIPADU gagal:", error);
  process.exitCode = 1;
});


