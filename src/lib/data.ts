import { desc, eq } from "drizzle-orm";
import { db } from "@/src/db";
import {
  auditTrails,
  disposisi,
  suratKeluar,
  suratMasuk,
  users,
} from "@/src/db/schema";
import {
  mapAudit,
  mapIncoming,
  mapOutgoing,
  mapUser,
} from "@/src/lib/formatters";
import type { SessionUser } from "@/src/lib/auth";
import type { DashboardData } from "@/src/lib/types";

export async function getDashboardData(
  currentUser: SessionUser,
): Promise<DashboardData> {
  const [incomingRows, outgoingRows, dispositionRows, userRows, auditRows] =
    await Promise.all([
      db.select().from(suratMasuk).orderBy(desc(suratMasuk.createdAt)),
      db.select().from(suratKeluar).orderBy(desc(suratKeluar.createdAt)),
      db
        .select({
          disposition: disposisi,
          letterId: suratMasuk.id,
          letter: suratMasuk.nomorSurat,
          subject: suratMasuk.perihal,
        })
        .from(disposisi)
        .innerJoin(suratMasuk, eq(disposisi.suratMasukId, suratMasuk.id))
        .orderBy(desc(disposisi.createdAt)),
      currentUser.role === "admin"
        ? db.select().from(users).orderBy(users.name)
        : Promise.resolve([]),
      currentUser.role === "admin"
        ? db
            .select({
              audit: auditTrails,
              userName: users.name,
            })
            .from(auditTrails)
            .leftJoin(users, eq(auditTrails.userId, users.id))
            .orderBy(desc(auditTrails.createdAt))
            .limit(100)
        : Promise.resolve([]),
    ]);

  return {
    incoming: incomingRows.map(mapIncoming),
    outgoing: outgoingRows.map(mapOutgoing),
    dispositions: dispositionRows.map(({ disposition, ...letter }) => ({
      id: disposition.id,
      letterId: letter.letterId,
      letter: letter.letter,
      subject: letter.subject,
      destination: disposition.tujuanBidang,
      instruction: disposition.instruksi,
      date: disposition.tanggal,
      status:
        disposition.status === "DALAM_PROSES"
          ? "Dalam Proses"
          : disposition.status === "SELESAI"
            ? "Selesai"
            : "Baru",
    })),
    users: userRows.map(mapUser),
    auditLogs: auditRows.map(({ audit, userName }) =>
      mapAudit(audit, userName),
    ),
  };
}
