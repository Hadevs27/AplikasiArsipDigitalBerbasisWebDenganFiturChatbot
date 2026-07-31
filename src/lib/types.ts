export type LetterStatus =
  | "Menunggu Approval"
  | "Disetujui"
  | "Revisi"
  | "Draft"
  | "Didisposisikan"
  | "Terkirim";

export type IncomingLetter = {
  id: string;
  number: string;
  date: string;
  receivedDate: string;
  sender: string;
  subject: string;
  category: string;
  priority: "Biasa" | "Penting" | "Segera";
  status: LetterStatus;
  file: string;
  fileUrl?: string | null;
  approvalCode: string;
};

export type OutgoingLetter = {
  id: string;
  number: string;
  date: string;
  destination: string;
  subject: string;
  category: string;
  status: LetterStatus;
  file: string;
  fileUrl?: string | null;
  approvalCode: string;
};

export type DispositionItem = {
  id: string;
  letterId: string;
  letter: string;
  subject: string;
  destination: string;
  instruction: string;
  date: string;
  status: string;
};

export type UserItem = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
};

export type AuditItem = {
  id: string;
  user: string;
  action: string;
  module: string;
  time: string;
  ip: string;
};

export type DashboardData = {
  incoming: IncomingLetter[];
  outgoing: OutgoingLetter[];
  dispositions: DispositionItem[];
  users: UserItem[];
  auditLogs: AuditItem[];
};
