import type { InferSelectModel } from "drizzle-orm";
import type {
  auditTrails,
  suratKeluar,
  suratMasuk,
  users,
} from "@/src/db/schema";
import type {
  AuditItem,
  IncomingLetter,
  LetterStatus,
  OutgoingLetter,
  UserItem,
} from "@/src/lib/types";


const statusLabels: Record<string, LetterStatus> = {
  MENUNGGU_APPROVAL: "Menunggu Approval",
  DISETUJUI: "Disetujui",
  REVISI: "Revisi",
  DRAFT: "Draft",
  DIDISPOSISIKAN: "Didisposisikan",
  TERKIRIM: "Terkirim",
};

export function toStatusLabel(status: string): LetterStatus {
  return statusLabels[status] || "Draft";
}

export function toDatabaseStatus(status: LetterStatus) {
  const values = {
    "Menunggu Approval": "MENUNGGU_APPROVAL",
    Disetujui: "DISETUJUI",
    Revisi: "REVISI",
    Draft: "DRAFT",
    Didisposisikan: "DIDISPOSISIKAN",
    Terkirim: "TERKIRIM",
  } as const;
  return values[status];
}

export function mapIncoming(
  item: InferSelectModel<typeof suratMasuk>,
): IncomingLetter {
  const priorities = {
    BIASA: "Biasa",
    PENTING: "Penting",
    SEGERA: "Segera",
  } as const;

  return {
    id: item.id,
    number: item.nomorSurat,
    date: item.tanggalSurat,
    receivedDate: item.tanggalDiterima,
    sender: item.pengirim,
    subject: item.perihal,
    category: item.kategori,
    priority: priorities[item.prioritas],
    status: toStatusLabel(item.status),
    file: item.lampiranName || "Tanpa lampiran",
    fileUrl: item.lampiranUrl,
    approvalCode: item.approvalCode,
  };
}

export function mapOutgoing(
  item: InferSelectModel<typeof suratKeluar>,
): OutgoingLetter {
  return {
    id: item.id,
    number: item.nomorSurat,
    date: item.tanggalSurat,
    destination: item.tujuan,
    subject: item.perihal,
    category: item.kategori,
    status: toStatusLabel(item.status),
    file: item.lampiranName || "Tanpa lampiran",
    fileUrl: item.lampiranUrl,
    approvalCode: item.approvalCode,
  };
}

export function mapUser(item: InferSelectModel<typeof users>): UserItem {
  return {
    id: item.id,
    name: item.name,
    email: item.email,
    role: item.role === "PIMPINAN" ? "Pimpinan" : "Petugas Arsip",
    status: item.status === "AKTIF" ? "Aktif" : "Nonaktif",
  };
}

export function mapAudit(
  item: InferSelectModel<typeof auditTrails>,
  userName: string | null,
): AuditItem {
  return {
    id: item.id,
    user: userName || "Sistem",
    action: item.aktivitas,
    module: item.modul,
    time: new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(item.createdAt),
    ip: item.ipAddress || "-",
  };
}
