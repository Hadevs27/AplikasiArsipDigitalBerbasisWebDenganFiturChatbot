"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  Archive,
  ArrowDownToLine,
  Bell,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  ClipboardList,
  Clock3,
  Download,
  Edit2,
  FileClock,
  FileInput,
  FileOutput,
  FileSearch,
  FileText,
  Filter,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircleMore,
  MoreHorizontal,
  Paperclip,
  Plus,
  Printer,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { AiProvidersPage } from "./ai-provider-page";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SessionUser } from "@/src/lib/auth";
import { authClient } from "@/src/lib/auth-client";
import type {
  AuditItem,
  DashboardData,
  DispositionItem,
  IncomingLetter,
  LetterStatus,
  OutgoingLetter,
  UserItem,
} from "@/src/lib/types";

type Section =
  | "dashboard"
  | "incoming"
  | "outgoing"
  | "archive"
  | "disposition"
  | "chat"
  | "reports"
  | "users"
  | "audit"
  | "settings"
  | "ai-providers";

type ModalType = "incoming" | "outgoing" | "disposition" | "user" | null;
type DispositionFormData = {
  letterId: string;
  destination: string;
  instruction: string;
  date: string;
};

const sectionTitles: Record<Section, { title: string; subtitle: string }> = {
  dashboard: {
    title: "Dashboard",
    subtitle: "Ringkasan aktivitas dan kondisi arsip hari ini.",
  },
  incoming: {
    title: "Surat Masuk",
    subtitle: "Kelola surat yang diterima dan proses persetujuannya.",
  },
  outgoing: {
    title: "Surat Keluar",
    subtitle: "Kelola konsep, persetujuan, dan arsip surat keluar.",
  },
  archive: {
    title: "Arsip Digital",
    subtitle: "Temukan kembali seluruh dokumen secara cepat.",
  },
  disposition: {
    title: "Disposisi",
    subtitle: "Pantau instruksi pimpinan dan tindak lanjut surat.",
  },
  chat: {
    title: "Chatbot AI",
    subtitle: "Asisten untuk penggunaan sistem dan pencarian arsip.",
  },
  reports: {
    title: "Laporan",
    subtitle: "Rekap data surat dan arsip berdasarkan periode.",
  },
  users: {
    title: "Pengguna",
    subtitle: "Kelola akun, role, dan status pengguna sistem.",
  },
  audit: {
    title: "Audit Trail",
    subtitle: "Jejak aktivitas penting di dalam sistem.",
  },
  settings: {
    title: "Konfigurasi Sistem",
    subtitle: "Atur integrasi dan preferensi operasional aplikasi.",
  },
  "ai-providers": {
    title: "AI Provider Management",
    subtitle: "Kelola konfigurasi model AI dan uji koneksi.",
  },
};

const navigation = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "incoming", label: "Surat Masuk", icon: FileInput },
  { id: "outgoing", label: "Surat Keluar", icon: FileOutput },
  { id: "archive", label: "Arsip Digital", icon: Archive },
  { id: "disposition", label: "Disposisi", icon: ClipboardList },
  { id: "chat", label: "Chatbot AI", icon: Bot },
  { id: "reports", label: "Laporan", icon: FileText },
] as const;

const adminNavigation = [
  { id: "users", label: "Pengguna", icon: Users },
  { id: "audit", label: "Audit Trail", icon: Activity },
  { id: "settings", label: "Konfigurasi", icon: Settings },
  { id: "ai-providers", label: "AI Providers", icon: Sparkles },
] as const;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase().replaceAll(" ", "-");
  return <span className={`status-badge status-${normalized}`}>{status}</span>;
}

const incomingStatusOptions: LetterStatus[] = [
  "Menunggu Approval",
  "Disetujui",
  "Revisi",
  "Didisposisikan",
];

const outgoingStatusOptions: LetterStatus[] = [
  "Draft",
  "Menunggu Approval",
  "Disetujui",
  "Revisi",
  "Terkirim",
];

const letterStatusValues: Record<LetterStatus, string> = {
  "Menunggu Approval": "MENUNGGU_APPROVAL",
  Disetujui: "DISETUJUI",
  Revisi: "REVISI",
  Draft: "DRAFT",
  Didisposisikan: "DIDISPOSISIKAN",
  Terkirim: "TERKIRIM",
};

const dispositionStatusOptions = ["Baru", "Dalam Proses", "Selesai"] as const;
type DispositionStatus = (typeof dispositionStatusOptions)[number];

const dispositionStatusValues: Record<DispositionStatus, string> = {
  Baru: "BARU",
  "Dalam Proses": "DALAM_PROSES",
  Selesai: "SELESAI",
};

export function DashboardApp({
  user,
  initialData,
}: {
  user: SessionUser;
  initialData: DashboardData;
}) {
  const router = useRouter();
  const [section, setSection] = useState<Section>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [modal, setModal] = useState<ModalType>(null);
  const [toast, setToast] = useState("");
  const [incoming, setIncoming] = useState(initialData.incoming);
  const [outgoing, setOutgoing] = useState(initialData.outgoing);
  const [dispositions, setDispositions] = useState(initialData.dispositions);
  const [users, setUsers] = useState(initialData.users);
  const [auditLogs] = useState(initialData.auditLogs);
  const [editingIncoming, setEditingIncoming] = useState<IncomingLetter | null>(null);
  const [editingOutgoing, setEditingOutgoing] = useState<OutgoingLetter | null>(null);
  const [editingDisposition, setEditingDisposition] = useState<DispositionItem | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  function navigate(next: Section) {
    setSection(next);
    setSidebarOpen(false);
    setProfileOpen(false);
  }

  function closeModal() {
    setModal(null);
    setEditingIncoming(null);
    setEditingOutgoing(null);
    setEditingDisposition(null);
  }

  function editIncoming(item: IncomingLetter) {
    setEditingIncoming(item);
    setModal("incoming");
  }

  function editOutgoing(item: OutgoingLetter) {
    setEditingOutgoing(item);
    setModal("outgoing");
  }

  function editDisposition(item: DispositionItem) {
    setEditingDisposition(item);
    setModal("disposition");
  }

  async function logout() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  async function saveIncoming(formData: FormData) {
    const isEditing = Boolean(editingIncoming);
    const response = await fetch(
      isEditing ? `/api/surat-masuk/${editingIncoming?.id}` : "/api/surat-masuk",
      {
        method: isEditing ? "PATCH" : "POST",
        body: formData,
      },
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Gagal menyimpan surat.");
    if (isEditing) {
      setIncoming((items) =>
        items.map((item) => (item.id === editingIncoming?.id ? data : item)),
      );
      closeModal();
      setToast("Surat masuk berhasil diperbarui.");
      return;
    }

    setIncoming((items) => [data.letter, ...items]);
    closeModal();
    setToast(
      data.notificationWarning
        ? `Surat tersimpan, tetapi WhatsApp gagal: ${data.notificationWarning}`
        : "Surat masuk berhasil disimpan dan dikirim untuk approval.",
    );
  }

  async function deleteIncoming(id: string) {
    if (!window.confirm("Hapus surat masuk ini?")) return;
    const response = await fetch(`/api/surat-masuk/${id}`, {
      method: "DELETE",
    });
    const data = await response.json();
    if (!response.ok) {
      setToast(data.message || "Gagal menghapus surat masuk.");
      return;
    }
    setIncoming((items) => items.filter((item) => item.id !== id));
    setToast("Surat masuk berhasil dihapus.");
  }

  async function saveOutgoing(formData: FormData) {
    const isEditing = Boolean(editingOutgoing);
    const response = await fetch(
      isEditing ? `/api/surat-keluar/${editingOutgoing?.id}` : "/api/surat-keluar",
      {
        method: isEditing ? "PATCH" : "POST",
        body: formData,
      },
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Gagal menyimpan surat.");
    if (isEditing) {
      setOutgoing((items) =>
        items.map((item) => (item.id === editingOutgoing?.id ? data : item)),
      );
      closeModal();
      setToast("Surat keluar berhasil diperbarui.");
      return;
    }

    setOutgoing((items) => [data.letter, ...items]);
    closeModal();
    setToast(
      data.notificationWarning
        ? `Surat tersimpan, tetapi WhatsApp gagal: ${data.notificationWarning}`
        : "Surat keluar berhasil disimpan dan dikirim untuk approval.",
    );
  }

  async function deleteOutgoing(id: string) {
    if (!window.confirm("Hapus surat keluar ini?")) return;
    const response = await fetch(`/api/surat-keluar/${id}`, {
      method: "DELETE",
    });
    const data = await response.json();
    if (!response.ok) {
      setToast(data.message || "Gagal menghapus surat keluar.");
      return;
    }
    setOutgoing((items) => items.filter((item) => item.id !== id));
    setToast("Surat keluar berhasil dihapus.");
  }

  async function updateIncomingStatus(id: string, status: LetterStatus) {
    const response = await fetch(`/api/surat-masuk/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: letterStatusValues[status],
      }),
    });
    const updated = await response.json();
    if (!response.ok) {
      setToast(updated.message || "Status surat gagal diperbarui.");
      return;
    }
    setIncoming((items) =>
      items.map((item) => (item.id === id ? updated : item)),
    );
    setToast(`Status surat diperbarui menjadi ${status}.`);
  }

  async function updateOutgoingStatus(id: string, status: LetterStatus) {
    const response = await fetch(`/api/surat-keluar/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: letterStatusValues[status],
      }),
    });
    const updated = await response.json();
    if (!response.ok) {
      setToast(updated.message || "Status surat gagal diperbarui.");
      return;
    }
    setOutgoing((items) =>
      items.map((item) => (item.id === id ? updated : item)),
    );
    setToast(`Status surat diperbarui menjadi ${status}.`);
  }

  async function updateDispositionStatus(id: string, status: DispositionStatus) {
    const response = await fetch(`/api/disposisi/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: dispositionStatusValues[status],
      }),
    });
    const updated = await response.json();
    if (!response.ok) {
      setToast(updated.message || "Status disposisi gagal diperbarui.");
      return;
    }
    setDispositions((items) =>
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              destination: updated.destination,
              instruction: updated.instruction,
              date: updated.date,
              status: updated.status,
            }
          : item,
      ),
    );
    setToast(`Status disposisi diperbarui menjadi ${status}.`);
  }

  async function saveDisposition(data: DispositionFormData) {
    const isEditing = Boolean(editingDisposition);
    const response = await fetch(
      isEditing ? `/api/disposisi/${editingDisposition?.id}` : "/api/disposisi",
      {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
    );
    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Gagal menyimpan disposisi.");
    }

    if (isEditing) {
      setDispositions((items) =>
        items.map((item) =>
          item.id === editingDisposition?.id
            ? {
                ...item,
                destination: result.destination,
                instruction: result.instruction,
                date: result.date,
                status: result.status,
              }
            : item,
        ),
      );
      closeModal();
      setToast("Disposisi berhasil diperbarui.");
      return;
    }

    setDispositions((items) => [result, ...items]);
    setIncoming((items) =>
      items.map((item) =>
        item.id === data.letterId
          ? { ...item, status: "Didisposisikan" }
          : item,
      ),
    );
    closeModal();
    setToast("Disposisi berhasil diterbitkan.");
  }

  async function deleteDisposition(id: string) {
    if (!window.confirm("Hapus disposisi ini?")) return;
    const response = await fetch(`/api/disposisi/${id}`, {
      method: "DELETE",
    });
    const data = await response.json();
    if (!response.ok) {
      setToast(data.message || "Gagal menghapus disposisi.");
      return;
    }
    setDispositions((items) => items.filter((item) => item.id !== id));
    setToast("Disposisi berhasil dihapus.");
  }

  async function addUser(data: {
    name: string;
    email: string;
    role: "PIMPINAN" | "PETUGAS_ARSIP";
    password: string;
  }) {
    const response = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const created = await response.json();
    if (!response.ok) {
      throw new Error(created.message || "Gagal menambahkan pengguna.");
    }
    setUsers((items) => [created, ...items]);
    setModal(null);
    setToast("Pengguna baru berhasil ditambahkan.");
  }

  const title = sectionTitles[section];

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          aria-label="Tutup menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={[
          "sidebar",
          sidebarOpen ? "sidebar--open" : "",
          sidebarCollapsed ? "sidebar--collapsed" : "",
        ].join(" ")}
      >
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Archive size={23} />
          </div>
          <div className="sidebar-brand__copy">
            <strong>SIPADU</strong>
            <span>Disnaker Kab. Tangerang</span>
          </div>
          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <span className="nav-caption">MENU UTAMA</span>
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={section === item.id ? "nav-item active" : "nav-item"}
                onClick={() => navigate(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}

          {user.role === "admin" && (
            <>
              <span className="nav-caption nav-caption--second">ADMINISTRASI</span>
              {adminNavigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={section === item.id ? "nav-item active" : "nav-item"}
                    onClick={() => navigate(item.id)}
                    title={sidebarCollapsed ? item.label : undefined}
                  >
                    <Icon size={19} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </>
          )}
        </nav>

        <div className="sidebar-help">
          <div className="sidebar-help__icon">
            <MessageCircleMore size={19} />
          </div>
          <strong>Butuh bantuan?</strong>
          <span>Tanyakan kepada asisten AI SIPADU.</span>
          <button onClick={() => navigate("chat")}>Buka Chatbot</button>
        </div>

        <button
          className="sidebar-collapse"
          onClick={() => setSidebarCollapsed((value) => !value)}
        >
          {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          <span>Ciutkan sidebar</span>
        </button>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu"
            >
              <Menu size={22} />
            </button>
            <div>
              <h1>{title.title}</h1>
              <p>{title.subtitle}</p>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="global-search">
              <Search size={18} />
              <input
                placeholder="Cari arsip..."
                onFocus={() => section !== "archive" && setSection("archive")}
              />
              <kbd>⌘ K</kbd>
            </div>
            <div className="profile-wrap">
              <button
                className="profile-button"
                onClick={() => setProfileOpen((value) => !value)}
              >
                <div className="avatar">{user.name.slice(0, 1)}</div>
                <div>
                  <strong>{user.name}</strong>
                  <span>{user.title}</span>
                </div>
                <ChevronDown size={16} />
              </button>
              {profileOpen && (
                <div className="profile-menu">
                  <div>
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                  <button onClick={logout}>
                    <LogOut size={17} /> Keluar
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="content">
          {section === "dashboard" && (
            <DashboardHome
              user={user}
              incoming={incoming}
              outgoing={outgoing}
              auditLogs={auditLogs}
              navigate={navigate}
              openModal={setModal}
            />
          )}
          {section === "incoming" && (
            <IncomingPage
              data={incoming}
              isAdmin={user.role === "admin"}
              openModal={() => {
                setEditingIncoming(null);
                setModal("incoming");
              }}
              updateStatus={updateIncomingStatus}
              onEdit={editIncoming}
              onDelete={deleteIncoming}
            />
          )}
          {section === "outgoing" && (
            <OutgoingPage
              data={outgoing}
              isAdmin={user.role === "admin"}
              openModal={() => {
                setEditingOutgoing(null);
                setModal("outgoing");
              }}
              updateStatus={updateOutgoingStatus}
              onEdit={editOutgoing}
              onDelete={deleteOutgoing}
            />
          )}
          {section === "archive" && (
            <ArchivePage incoming={incoming} outgoing={outgoing} />
          )}
          {section === "disposition" && (
            <DispositionPage
              data={dispositions}
              isAdmin={user.role === "admin"}
              openModal={() => {
                setEditingDisposition(null);
                setModal("disposition");
              }}
              updateStatus={updateDispositionStatus}
              onEdit={editDisposition}
              onDelete={deleteDisposition}
            />
          )}
          {section === "chat" && <ChatPage />}
          {section === "reports" && (
            <ReportsPage incoming={incoming} outgoing={outgoing} />
          )}
          {section === "users" && user.role === "admin" && (
            <UsersPage data={users} openModal={() => setModal("user")} />
          )}
          {section === "audit" && user.role === "admin" && (
            <AuditPage data={auditLogs} />
          )}
          {section === "settings" && user.role === "admin" && (
            <SettingsPage notify={setToast} />
          )}
          {section === "ai-providers" && user.role === "admin" && (
            <AiProvidersPage notify={setToast} />
          )}
        </main>
      </div>

      {modal === "incoming" && (
        <IncomingModal
          close={closeModal}
          submit={saveIncoming}
          initialData={editingIncoming}
        />
      )}
      {modal === "outgoing" && (
        <OutgoingModal
          close={closeModal}
          submit={saveOutgoing}
          initialData={editingOutgoing}
        />
      )}
      {modal === "disposition" && (
        <DispositionModal
          incoming={incoming}
          close={closeModal}
          submit={saveDisposition}
          initialData={editingDisposition}
        />
      )}
      {modal === "user" && (
        <UserModal
          close={() => setModal(null)}
          submit={addUser}
        />
      )}

      {toast && (
        <div className="toast">
          <CheckCircle2 size={20} />
          {toast}
        </div>
      )}
    </div>
  );
}

function DashboardHome({
  user,
  incoming,
  outgoing,
  auditLogs,
  navigate,
  openModal,
}: {
  user: SessionUser;
  incoming: IncomingLetter[];
  outgoing: OutgoingLetter[];
  auditLogs: AuditItem[];
  navigate: (section: Section) => void;
  openModal: (modal: ModalType) => void;
}) {
  const pending = [...incoming, ...outgoing].filter(
    (item) => item.status === "Menunggu Approval",
  ).length;
  const revision = [...incoming, ...outgoing].filter(
    (item) => item.status === "Revisi",
  ).length;
  const allLetters = [...incoming, ...outgoing];
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  const incomingThisMonth = incoming.filter((item) => {
    const date = new Date(item.date);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  }).length;
  const outgoingThisMonth = outgoing.filter((item) => {
    const date = new Date(item.date);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  }).length;
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(currentYear, currentMonth - (5 - index), 1);
    const month = date.getMonth();
    const year = date.getFullYear();
    return {
      month: new Intl.DateTimeFormat("id-ID", { month: "short" }).format(date),
      masuk: incoming.filter((item) => {
        const itemDate = new Date(item.date);
        return itemDate.getMonth() === month && itemDate.getFullYear() === year;
      }).length,
      keluar: outgoing.filter((item) => {
        const itemDate = new Date(item.date);
        return itemDate.getMonth() === month && itemDate.getFullYear() === year;
      }).length,
    };
  });
  const categoryCounts = allLetters.reduce<Record<string, number>>(
    (counts, item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
      return counts;
    },
    {},
  );
  const categoryColors = ["#7B1FA2", "#D81B60", "#2E7D32", "#F59E0B"];
  const categoryData =
    allLetters.length > 0
      ? Object.entries(categoryCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([name, count], index) => ({
            name,
            value: Math.round((count / allLetters.length) * 100),
            color: categoryColors[index],
          }))
      : [{ name: "Belum ada arsip", value: 100, color: "#D8D1DB" }];

  const cards = [
    {
      label: "Surat Masuk",
      value: incoming.length,
      note: `${incomingThisMonth} bulan ini`,
      icon: FileInput,
      color: "purple",
    },
    {
      label: "Surat Keluar",
      value: outgoing.length,
      note: `${outgoingThisMonth} bulan ini`,
      icon: FileOutput,
      color: "pink",
    },
    {
      label: "Menunggu Approval",
      value: pending,
      note: "Perlu ditindaklanjuti",
      icon: FileClock,
      color: "amber",
    },
    {
      label: "Arsip Tersimpan",
      value: allLetters.length,
      note: `${Object.keys(categoryCounts).length} kategori`,
      icon: Archive,
      color: "green",
    },
  ];

  return (
    <div className="page-stack">
      <section className="welcome-banner">
        <div>
          <span>
            {new Intl.DateTimeFormat("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            }).format(currentDate)}
          </span>
          <h2>Selamat datang, {user.name.split(" ").slice(0, 2).join(" ")}.</h2>
          <p>
            Ada <strong>{pending} surat</strong> menunggu approval dan{" "}
            <strong>{revision} surat</strong> memerlukan revisi.
          </p>
        </div>
        <div className="welcome-actions">
          <button className="button button--ghost" onClick={() => navigate("archive")}>
            <Search size={17} /> Cari Arsip
          </button>
          <button className="button button--white" onClick={() => openModal("incoming")}>
            <Plus size={17} /> Tambah Surat
          </button>
        </div>
        <div className="welcome-pattern" />
      </section>

      <section className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              className="stat-card"
              key={card.label}
              onClick={() =>
                navigate(card.label === "Surat Keluar" ? "outgoing" : card.label === "Surat Masuk" ? "incoming" : "archive")
              }
            >
              <div className={`stat-icon stat-icon--${card.color}`}>
                <Icon size={21} />
              </div>
              <div className="stat-copy">
                <span>{card.label}</span>
                <strong>{card.value.toLocaleString("id-ID")}</strong>
                <small>
                  <TrendingUp size={13} /> {card.note}
                </small>
              </div>
              <ChevronRight className="stat-chevron" size={18} />
            </button>
          );
        })}
      </section>

      <section className="chart-grid">
        <div className="panel chart-panel">
          <PanelHeading
            title="Aktivitas Surat"
            subtitle={`Perbandingan surat masuk dan keluar tahun ${currentYear}`}
            action={
              <button className="select-button">
                6 bulan terakhir <ChevronDown size={14} />
              </button>
            }
          />
          <div className="chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="incomingGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7B1FA2" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#7B1FA2" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="outgoingGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D81B60" stopOpacity={0.16} />
                    <stop offset="95%" stopColor="#D81B60" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#EEEAF1" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#7A7280", fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#7A7280", fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #eee7f1" }} />
                <Legend iconType="circle" iconSize={8} />
                <Area type="monotone" dataKey="masuk" name="Surat Masuk" stroke="#7B1FA2" strokeWidth={2.5} fill="url(#incomingGradient)" />
                <Area type="monotone" dataKey="keluar" name="Surat Keluar" stroke="#D81B60" strokeWidth={2.5} fill="url(#outgoingGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel chart-panel">
          <PanelHeading title="Kategori Arsip" subtitle="Distribusi dokumen tersimpan" />
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <strong>{allLetters.length.toLocaleString("id-ID")}</strong>
              <span>Total arsip</span>
            </div>
          </div>
          <div className="category-legend">
            {categoryData.map((item) => (
              <div key={item.name}>
                <span style={{ background: item.color }} />
                <p>{item.name}</p>
                <strong>{item.value}%</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dashboard-bottom">
        <div className="panel">
          <PanelHeading
            title="Surat Terbaru"
            subtitle="Dokumen yang baru masuk ke sistem"
            action={
              <button className="text-button" onClick={() => navigate("incoming")}>
                Lihat semua <ChevronRight size={15} />
              </button>
            }
          />
          <div className="compact-list">
            {incoming.slice(0, 4).map((item) => (
              <button key={item.id} onClick={() => navigate("incoming")}>
                <div className="file-icon">
                  <FileText size={19} />
                </div>
                <div className="compact-list__copy">
                  <strong>{item.subject}</strong>
                  <span>{item.sender} · {formatDate(item.receivedDate)}</span>
                </div>
                <StatusBadge status={item.status} />
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
        </div>

        <div className="panel">
          <PanelHeading title="Aktivitas Terbaru" subtitle="Jejak pembaruan sistem" />
          <div className="timeline">
            {auditLogs.slice(0, 4).map((log, index) => (
              <div key={log.id} className="timeline-item">
                <div className={`timeline-dot timeline-dot--${index}`} />
                <div>
                  <p>{log.action}</p>
                  <span>{log.user} · {log.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function PanelHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="panel-heading">
      <div>
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function PageToolbar({
  search,
  setSearch,
  buttonLabel,
  onAdd,
}: {
  search: string;
  setSearch: (value: string) => void;
  buttonLabel: string;
  onAdd: () => void;
}) {
  return (
    <div className="page-toolbar">
      <div className="table-search">
        <Search size={18} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari nomor, perihal, atau instansi..."
        />
      </div>
      <button className="button button--outline">
        <Filter size={17} /> Filter
      </button>
      <button className="button button--primary" onClick={onAdd}>
        <Plus size={17} /> {buttonLabel}
      </button>
    </div>
  );
}

function StatusSelect<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <select
      aria-label={label}
      className="status-select"
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
}

function RowActions({
  editLabel,
  deleteLabel,
  onEdit,
  onDelete,
}: {
  editLabel: string;
  deleteLabel: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="row-actions">
      <button className="table-icon-button" onClick={onEdit} title={editLabel}>
        <Edit2 size={15} />
      </button>
      <button
        className="table-icon-button table-icon-button--danger"
        onClick={onDelete}
        title={deleteLabel}
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}

function IncomingPage({
  data,
  isAdmin,
  openModal,
  updateStatus,
  onEdit,
  onDelete,
}: {
  data: IncomingLetter[];
  isAdmin: boolean;
  openModal: () => void;
  updateStatus: (id: string, status: LetterStatus) => void;
  onEdit: (item: IncomingLetter) => void;
  onDelete: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const filtered = data.filter((item) =>
    `${item.number} ${item.sender} ${item.subject} ${item.category}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="page-stack">
      <SummaryStrip
        items={[
          ["Total Surat", String(data.length), "purple"],
          ["Menunggu Approval", String(data.filter((item) => item.status === "Menunggu Approval").length), "amber"],
          ["Disetujui", String(data.filter((item) => item.status === "Disetujui").length), "green"],
          ["Revisi", String(data.filter((item) => item.status === "Revisi").length), "red"],
        ]}
      />
      <div className="panel table-panel">
        <PageToolbar search={search} setSearch={setSearch} buttonLabel="Tambah Surat" onAdd={openModal} />
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Nomor Surat</th>
                <th>Pengirim / Perihal</th>
                <th>Tanggal Diterima</th>
                <th>Prioritas</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong className="table-primary">{item.number}</strong>
                    <span className="table-secondary">{item.category}</span>
                  </td>
                  <td>
                    <strong className="table-primary">{item.subject}</strong>
                    <span className="table-secondary">{item.sender}</span>
                  </td>
                  <td>{formatDate(item.receivedDate)}</td>
                  <td><PriorityBadge priority={item.priority} /></td>
                  <td>
                    {isAdmin ? (
                      <StatusSelect
                        label={`Ubah status surat masuk ${item.number}`}
                        value={item.status}
                        options={incomingStatusOptions}
                        onChange={(status) => updateStatus(item.id, status)}
                      />
                    ) : (
                      <StatusBadge status={item.status} />
                    )}
                  </td>
                  <td className="table-actions">
                    <RowActions
                      editLabel="Edit surat masuk"
                      deleteLabel="Hapus surat masuk"
                      onEdit={() => onEdit(item)}
                      onDelete={() => onDelete(item.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination total={filtered.length} />
      </div>
    </div>
  );
}

function OutgoingPage({
  data,
  isAdmin,
  openModal,
  updateStatus,
  onEdit,
  onDelete,
}: {
  data: OutgoingLetter[];
  isAdmin: boolean;
  openModal: () => void;
  updateStatus: (id: string, status: LetterStatus) => void;
  onEdit: (item: OutgoingLetter) => void;
  onDelete: (id: string) => void;
}) {
  const [search, setSearch] = useState("");
  const filtered = data.filter((item) =>
    `${item.number} ${item.destination} ${item.subject}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="page-stack">
      <SummaryStrip
        items={[
          ["Total Surat", String(data.length), "purple"],
          ["Draft", String(data.filter((item) => item.status === "Draft").length), "slate"],
          ["Menunggu Approval", String(data.filter((item) => item.status === "Menunggu Approval").length), "amber"],
          ["Terkirim", String(data.filter((item) => item.status === "Terkirim" || item.status === "Disetujui").length), "green"],
        ]}
      />
      <div className="panel table-panel">
        <PageToolbar search={search} setSearch={setSearch} buttonLabel="Buat Surat" onAdd={openModal} />
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Nomor Surat</th>
                <th>Tujuan / Perihal</th>
                <th>Tanggal Surat</th>
                <th>Lampiran</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong className="table-primary">{item.number}</strong>
                    <span className="table-secondary">{item.category}</span>
                  </td>
                  <td>
                    <strong className="table-primary">{item.subject}</strong>
                    <span className="table-secondary">{item.destination}</span>
                  </td>
                  <td>{formatDate(item.date)}</td>
                  <td><span className="attachment"><Paperclip size={14} /> PDF</span></td>
                  <td>
                    {isAdmin ? (
                      <StatusSelect
                        label={`Ubah status surat keluar ${item.number}`}
                        value={item.status}
                        options={outgoingStatusOptions}
                        onChange={(status) => updateStatus(item.id, status)}
                      />
                    ) : (
                      <StatusBadge status={item.status} />
                    )}
                  </td>
                  <td className="table-actions">
                    <RowActions
                      editLabel="Edit surat keluar"
                      deleteLabel="Hapus surat keluar"
                      onEdit={() => onEdit(item)}
                      onDelete={() => onDelete(item.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination total={filtered.length} />
      </div>
    </div>
  );
}

function ArchivePage({
  incoming,
  outgoing,
}: {
  incoming: IncomingLetter[];
  outgoing: OutgoingLetter[];
}) {
  const [search, setSearch] = useState("");
  const [type, setType] = useState("Semua");
  const archives = useMemo(
    () => [
      ...incoming.map((item) => ({
        id: item.id,
        number: item.number,
        subject: item.subject,
        party: item.sender,
        date: item.date,
        category: item.category,
        status: item.status,
        file: item.file,
        fileUrl: item.fileUrl,
        type: "Surat Masuk",
      })),
      ...outgoing.map((item) => ({
        id: item.id,
        number: item.number,
        subject: item.subject,
        party: item.destination,
        date: item.date,
        category: item.category,
        status: item.status,
        file: item.file,
        fileUrl: item.fileUrl,
        type: "Surat Keluar",
      })),
    ],
    [incoming, outgoing],
  );
  const filtered = archives.filter(
    (item) =>
      (type === "Semua" || item.type === type) &&
      `${item.number} ${item.subject} ${item.party} ${item.category}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  return (
    <div className="page-stack">
      <div className="archive-hero">
        <div className="archive-hero__icon"><FileSearch size={27} /></div>
        <div>
          <h2>Temukan arsip dalam hitungan detik</h2>
          <p>Cari berdasarkan nomor surat, perihal, instansi, kategori, atau status.</p>
        </div>
        <div className="archive-search">
          <Search size={21} />
          <input
            autoFocus
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Ketik kata kunci arsip..."
          />
          <button>Cari Arsip</button>
        </div>
      </div>
      <div className="archive-tabs">
        {["Semua", "Surat Masuk", "Surat Keluar"].map((item) => (
          <button
            key={item}
            className={type === item ? "active" : ""}
            onClick={() => setType(item)}
          >
            {item}
          </button>
        ))}
        <button className="archive-filter"><Filter size={16} /> Filter lanjutan</button>
      </div>
      <div className="archive-results">
        <div className="result-count">
          <strong>{filtered.length} dokumen ditemukan</strong>
          <span>Diurutkan berdasarkan terbaru</span>
        </div>
        <div className="archive-grid">
          {filtered.map((item) => (
            <article className="archive-card" key={item.id}>
              <div className="archive-card__top">
                <div className={`document-type ${item.type === "Surat Masuk" ? "incoming" : "outgoing"}`}>
                  {item.type === "Surat Masuk" ? <FileInput size={20} /> : <FileOutput size={20} />}
                </div>
                <StatusBadge status={item.status} />
                <button><MoreHorizontal size={18} /></button>
              </div>
              <span className="archive-card__type">{item.type} · {item.category}</span>
              <h3>{item.subject}</h3>
              <p>{item.party}</p>
              <div className="archive-meta">
                <span><FileText size={14} /> {item.number}</span>
                <span><Clock3 size={14} /> {formatDate(item.date)}</span>
              </div>
              <div className="archive-card__footer">
                <span><Paperclip size={14} /> {item.file}</span>
                <button
                  title="Unduh dokumen"
                  disabled={!item.fileUrl}
                  onClick={() =>
                    item.fileUrl &&
                    window.open(item.fileUrl, "_blank", "noopener,noreferrer")
                  }
                >
                  <Download size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function DispositionPage({
  data,
  isAdmin,
  openModal,
  updateStatus,
  onEdit,
  onDelete,
}: {
  data: DispositionItem[];
  isAdmin: boolean;
  openModal: () => void;
  updateStatus: (id: string, status: DispositionStatus) => void;
  onEdit: (item: DispositionItem) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="page-stack">
      <SummaryStrip
        items={[
          ["Total Disposisi", String(data.length), "purple"],
          ["Baru", String(data.filter((item) => item.status === "Baru").length), "amber"],
          ["Dalam Proses", String(data.filter((item) => item.status === "Dalam Proses").length), "blue"],
          ["Selesai", String(data.filter((item) => item.status === "Selesai").length), "green"],
        ]}
      />
      <div className="panel table-panel">
        <div className="page-toolbar page-toolbar--spread">
          <div>
            <h3>Daftar Disposisi</h3>
            <p>Instruksi dan status tindak lanjut surat masuk.</p>
          </div>
          {isAdmin && (
            <button className="button button--primary" onClick={openModal}>
              <Plus size={17} /> Buat Disposisi
            </button>
          )}
        </div>
        <div className="disposition-list">
          {data.map((item) => (
            <article key={item.id}>
              <div className="disposition-number">
                <ClipboardList size={20} />
                <span>DSP-{item.id.slice(0, 8).toUpperCase()}</span>
              </div>
              <div className="disposition-copy">
                <span>{item.letter}</span>
                <h3>{item.subject}</h3>
                <p>“{item.instruction}”</p>
                <div>
                  <span><CircleUserRound size={14} /> {item.destination}</span>
                  <span><Clock3 size={14} /> {formatDate(item.date)}</span>
                </div>
              </div>
              {isAdmin ? (
                <StatusSelect
                  label={`Ubah status disposisi ${item.letter}`}
                  value={item.status as DispositionStatus}
                  options={dispositionStatusOptions}
                  onChange={(status) => updateStatus(item.id, status)}
                />
              ) : (
                <StatusBadge status={item.status} />
              )}
              {isAdmin ? (
                <RowActions
                  editLabel="Edit disposisi"
                  deleteLabel="Hapus disposisi"
                  onEdit={() => onEdit(item)}
                  onDelete={() => onDelete(item.id)}
                />
              ) : (
                <button className="table-icon-button"><ChevronRight size={18} /></button>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function ChatPage() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Selamat datang. Saya Asisten SIPADU. Saya dapat membantu menjelaskan fitur aplikasi atau mencari informasi arsip. Apa yang ingin Anda ketahui?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text = input) {
    if (!text.trim() || loading) return;
    const question = text.trim();
    setMessages((items) => [...items, { role: "user", content: question }]);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });
      const data = await response.json();
      setMessages((items) => [
        ...items,
        {
          role: "assistant",
          content:
            data.answer ||
            data.message ||
            "Maaf, chatbot tidak dapat memproses pertanyaan.",
        },
      ]);
    } catch {
      setMessages((items) => [
        ...items,
        { role: "assistant", content: "Maaf, layanan sedang tidak dapat diakses." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chat-layout">
      <aside className="chat-sidebar panel">
        <button className="button button--primary"><Plus size={17} /> Percakapan Baru</button>
        <span className="nav-caption">PERTANYAAN CEPAT</span>
        {[
          "Cara menambah surat masuk",
          "Bagaimana proses approval?",
          "Cari surat pelatihan kerja",
          "Cara membuat laporan",
        ].map((item) => (
          <button key={item} onClick={() => sendMessage(item)}>
            <MessageCircleMore size={16} /> {item}
          </button>
        ))}
        <div className="chat-guard">
          <ShieldCheck size={20} />
          <div>
            <strong>Akses aman</strong>
            <span>Asisten tidak dapat menghapus atau menyetujui data.</span>
          </div>
        </div>
      </aside>
      <section className="chat-main panel">
        <div className="chat-header">
          <div className="chat-bot-avatar"><Sparkles size={21} /></div>
          <div>
            <strong>Asisten SIPADU</strong>
            <span><i /> Siap membantu</span>
          </div>
        </div>
        <div className="chat-messages">
          {messages.map((message, index) => (
            <div key={index} className={`chat-message chat-message--${message.role}`}>
              {message.role === "assistant" && (
                <div className="chat-bot-avatar small"><Bot size={17} /></div>
              )}
              <div>
                <p>{message.content}</p>
                <span>{message.role === "assistant" ? "Asisten SIPADU" : "Anda"} · baru saja</span>
              </div>
            </div>
          ))}
          {loading && (
            <div className="chat-message chat-message--assistant">
              <div className="chat-bot-avatar small"><Bot size={17} /></div>
              <div className="typing"><i /><i /><i /></div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        <form
          className="chat-input"
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage();
          }}
        >
          <button type="button"><Paperclip size={19} /></button>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Tanyakan sesuatu tentang arsip atau SIPADU..."
          />
          <button className="chat-send" type="submit" disabled={loading}><Send size={18} /></button>
        </form>
      </section>
    </div>
  );
}

function ReportsPage({
  incoming,
  outgoing,
}: {
  incoming: IncomingLetter[];
  outgoing: OutgoingLetter[];
}) {
  const [reportType, setReportType] = useState("Semua Surat");
  const approved = [...incoming, ...outgoing].filter(
    (item) => item.status === "Disetujui" || item.status === "Terkirim",
  ).length;
  const total = incoming.length + outgoing.length;
  const approvalRate = total ? Math.round((approved / total) * 100) : 0;
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0)
    .toISOString()
    .slice(0, 10);

  function exportCsv() {
    const rows = [
      ["Jenis", "Nomor", "Tanggal", "Perihal", "Status"],
      ...incoming.map((item) => ["Surat Masuk", item.number, item.date, item.subject, item.status]),
      ...outgoing.map((item) => ["Surat Keluar", item.number, item.date, item.subject, item.status]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `laporan-sipadu-${today.toISOString().slice(0, 7)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page-stack">
      <div className="report-filter panel">
        <div className="field">
          <label>Jenis Laporan</label>
          <select value={reportType} onChange={(event) => setReportType(event.target.value)}>
            <option>Semua Surat</option>
            <option>Surat Masuk</option>
            <option>Surat Keluar</option>
            <option>Disposisi</option>
          </select>
        </div>
        <div className="field"><label>Tanggal Mulai</label><input type="date" defaultValue={firstDay} /></div>
        <div className="field"><label>Tanggal Akhir</label><input type="date" defaultValue={lastDay} /></div>
        <button className="button button--primary"><Filter size={17} /> Terapkan</button>
      </div>
      <SummaryStrip
        items={[
          ["Total Dokumen", String(total), "purple"],
          ["Surat Masuk", String(incoming.length), "blue"],
          ["Surat Keluar", String(outgoing.length), "pink"],
          ["Tingkat Approval", `${approvalRate}%`, "green"],
        ]}
      />
      <div className="panel report-preview">
        <div className="report-header">
          <div>
            <span>LAPORAN BULANAN</span>
            <h2>Rekapitulasi Arsip Digital</h2>
            <p>Periode {formatDate(firstDay)} - {formatDate(lastDay)} · {reportType}</p>
          </div>
          <div className="report-actions">
            <button className="button button--outline" onClick={() => window.print()}><Printer size={17} /> Cetak</button>
            <button className="button button--primary" onClick={exportCsv}><ArrowDownToLine size={17} /> Ekspor CSV</button>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Jenis</th><th>Nomor Surat</th><th>Tanggal</th><th>Perihal</th><th>Status</th></tr></thead>
            <tbody>
              {incoming.slice(0, 3).map((item) => (
                <tr key={item.id}><td>Surat Masuk</td><td>{item.number}</td><td>{formatDate(item.date)}</td><td>{item.subject}</td><td><StatusBadge status={item.status} /></td></tr>
              ))}
              {outgoing.slice(0, 2).map((item) => (
                <tr key={item.id}><td>Surat Keluar</td><td>{item.number}</td><td>{formatDate(item.date)}</td><td>{item.subject}</td><td><StatusBadge status={item.status} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function UsersPage({
  data,
  openModal,
}: {
  data: UserItem[];
  openModal: () => void;
}) {
  return (
    <div className="page-stack">
      <SummaryStrip items={[["Total Pengguna", String(data.length), "purple"], ["Pimpinan", String(data.filter((item) => item.role === "Pimpinan").length), "pink"], ["Petugas Arsip", String(data.filter((item) => item.role === "Petugas Arsip").length), "blue"], ["Akun Aktif", String(data.filter((item) => item.status === "Aktif").length), "green"]]} />
      <div className="panel table-panel">
        <div className="page-toolbar page-toolbar--spread">
          <div className="table-search"><Search size={18} /><input placeholder="Cari pengguna..." /></div>
          <button className="button button--primary" onClick={openModal}><Plus size={17} /> Tambah Pengguna</button>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Pengguna</th><th>Role</th><th>Status</th><th /></tr></thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id}>
                  <td><div className="user-cell"><div className="avatar">{item.name[0]}</div><div><strong>{item.name}</strong><span>{item.email}</span></div></div></td>
                  <td><span className="role-badge"><ShieldCheck size={14} /> {item.role}</span></td>
                  <td><StatusBadge status={item.status} /></td>
                  <td className="table-actions"><button className="table-icon-button"><MoreHorizontal size={18} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AuditPage({ data }: { data: AuditItem[] }) {
  return (
    <div className="page-stack">
      <div className="audit-banner">
        <ShieldCheck size={24} />
        <div><strong>Pencatatan aktivitas aktif</strong><span>Seluruh perubahan penting disimpan untuk keamanan dan akuntabilitas.</span></div>
      </div>
      <div className="panel table-panel">
        <div className="page-toolbar">
          <div className="table-search"><Search size={18} /><input placeholder="Cari pengguna atau aktivitas..." /></div>
          <button className="button button--outline"><Filter size={17} /> Filter</button>
          <button className="button button--outline"><Download size={17} /> Unduh Log</button>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Waktu</th><th>Pengguna</th><th>Aktivitas</th><th>Modul</th><th>IP Address</th></tr></thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id}><td>{item.time}</td><td><strong className="table-primary">{item.user}</strong></td><td>{item.action}</td><td><span className="module-badge">{item.module}</span></td><td><code>{item.ip}</code></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SettingsPage({ notify }: { notify: (message: string) => void }) {
  return (
    <div className="settings-grid">
      <section className="panel settings-card" style={{ gridColumn: "1 / -1", background: "#f8fafc", border: "1px dashed #cbd5e1" }}>
        <div className="settings-heading" style={{  gap: "0.5rem" }}>
          {/* <Sparkles size={21} color="#3b82f6" /> */}
          {/* <h3 style={{ margin: 0, color: "#334155" }}>Konfigurasi AI Dipindahkan</h3> */}
        </div>
        <p style={{ color: "#64748b", marginTop: "0.5rem" }}>
          Pengaturan Chatbot dan layanan API kini memiliki menu terdedikasi. Silakan navigasi ke tab <strong>AI Providers</strong> di bilah sisi.
        </p>
      </section>
      <section className="panel settings-card">
        <div className="settings-icon cloud"><Upload size={21} /></div>
        <div className="settings-heading"><h3>Penyimpanan Dokumen</h3><span className="connection-status"><i /> Cloudinary</span></div>
        <p>Atur batas unggahan dan tipe dokumen yang diperbolehkan.</p>
        <div className="field"><label>Ukuran maksimum</label><select defaultValue="10"><option value="5">5 MB</option><option value="10">10 MB</option><option value="20">20 MB</option></select></div>
        <div className="field"><label>Format file</label><input defaultValue="PDF, DOCX, XLSX, JPG, PNG" /></div>
        <button className="button button--outline" onClick={() => notify("Pengaturan penyimpanan disimpan.")}>Simpan Pengaturan</button>
      </section>
      <section className="panel settings-card">
        <div className="settings-icon security"><ShieldCheck size={21} /></div>
        <div className="settings-heading"><h3>Keamanan Sistem</h3><span className="connection-status"><i /> Aktif</span></div>
        <p>Kebijakan sesi, password, dan pencatatan audit aplikasi.</p>
        <div className="toggle-row"><span>Audit trail</span><button className="toggle active"><i /></button></div>
        <div className="toggle-row"><span>Session timeout 8 jam</span><button className="toggle active"><i /></button></div>
        <div className="toggle-row"><span>Backup otomatis</span><button className="toggle"><i /></button></div>
        <button className="button button--outline" onClick={() => notify("Pengaturan keamanan disimpan.")}>Simpan Pengaturan</button>
      </section>
    </div>
  );
}

function SummaryStrip({ items }: { items: [string, string, string][] }) {
  return (
    <div className="summary-strip">
      {items.map(([label, value, color]) => (
        <div key={label}>
          <span className={`summary-dot summary-dot--${color}`} />
          <div><span>{label}</span><strong>{value}</strong></div>
        </div>
      ))}
    </div>
  );
}

function PriorityBadge({ priority }: { priority: IncomingLetter["priority"] }) {
  return <span className={`priority priority-${priority.toLowerCase()}`}><i /> {priority}</span>;
}

function Pagination({ total }: { total: number }) {
  return (
    <div className="pagination">
      <span>Menampilkan 1–{total} dari {total} data</span>
      <div><button disabled><ChevronLeft size={16} /></button><button className="active">1</button><button disabled><ChevronRight size={16} /></button></div>
    </div>
  );
}

function ModalShell({
  title,
  subtitle,
  close,
  children,
}: {
  title: string;
  subtitle: string;
  close: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="modal-backdrop" onMouseDown={close}>
      <section className="modal" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-heading">
          <div><h2>{title}</h2><p>{subtitle}</p></div>
          <button onClick={close}><X size={20} /></button>
        </div>
        {children}
      </section>
    </div>
  );
}

function IncomingModal({
  close,
  submit,
  initialData,
}: {
  close: () => void;
  submit: (data: FormData) => Promise<void>;
  initialData: IncomingLetter | null;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const isEditing = Boolean(initialData);
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await submit(new FormData(event.currentTarget));
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Gagal menyimpan surat.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <ModalShell
      title={isEditing ? "Edit Surat Masuk" : "Tambah Surat Masuk"}
      subtitle={isEditing ? "Perbarui metadata surat masuk." : "Lengkapi metadata surat dan lampiran dokumen."}
      close={close}
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field field--full"><label>Nomor Surat</label><input name="number" placeholder="Contoh: 560/125/VI/2026" defaultValue={initialData?.number || ""} required /></div>
          <div className="field"><label>Tanggal Surat</label><input name="date" type="date" defaultValue={initialData?.date || new Date().toISOString().slice(0, 10)} required /></div>
          <div className="field"><label>Tanggal Diterima</label><input name="receivedDate" type="date" defaultValue={initialData?.receivedDate || new Date().toISOString().slice(0, 10)} required /></div>
          <div className="field field--full"><label>Pengirim</label><input name="sender" placeholder="Nama instansi atau pengirim" defaultValue={initialData?.sender || ""} required /></div>
          <div className="field field--full"><label>Perihal</label><textarea name="subject" placeholder="Tuliskan perihal surat" defaultValue={initialData?.subject || ""} required /></div>
          <div className="field"><label>Kategori</label><select name="category" defaultValue={initialData?.category || "Undangan"}><option>Undangan</option><option>Permohonan</option><option>Pemberitahuan</option><option>Ketenagakerjaan</option><option>Lainnya</option></select></div>
          <div className="field"><label>Prioritas</label><select name="priority" defaultValue={initialData?.priority || "Biasa"}><option>Biasa</option><option>Penting</option><option>Segera</option></select></div>
          <div className="field field--full"><label>Lampiran</label><label className="upload-field"><Upload size={20} /><span id="incoming-file-name">{isEditing ? "Ganti lampiran (opsional)" : "Pilih dokumen PDF"}</span><input name="file" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" onChange={(e) => { const span = document.getElementById("incoming-file-name"); if (span) span.textContent = e.target.files?.[0]?.name || (isEditing ? "Ganti lampiran (opsional)" : "Pilih dokumen PDF"); }} /></label></div>
        </div>
        {error && <div className="form-error">{error}</div>}
        <ModalActions close={close} label={saving ? "Menyimpan..." : isEditing ? "Perbarui Surat" : "Simpan & Kirim Approval"} disabled={saving} />
      </form>
    </ModalShell>
  );
}

function OutgoingModal({
  close,
  submit,
  initialData,
}: {
  close: () => void;
  submit: (data: FormData) => Promise<void>;
  initialData: OutgoingLetter | null;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const isEditing = Boolean(initialData);
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await submit(new FormData(event.currentTarget));
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : "Gagal menyimpan surat.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <ModalShell
      title={isEditing ? "Edit Surat Keluar" : "Buat Surat Keluar"}
      subtitle={isEditing ? "Perbarui metadata surat keluar." : "Tambahkan konsep surat untuk proses persetujuan."}
      close={close}
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field field--full"><label>Nomor Surat</label><input name="number" placeholder="560/311-DISNAKER/VI/2026" defaultValue={initialData?.number || ""} required /></div>
          <div className="field"><label>Tanggal Surat</label><input name="date" type="date" defaultValue={initialData?.date || new Date().toISOString().slice(0, 10)} required /></div>
          <div className="field"><label>Kategori</label><select name="category" defaultValue={initialData?.category || "Undangan"}><option>Undangan</option><option>Permohonan</option><option>Pemberitahuan</option><option>Laporan</option></select></div>
          <div className="field field--full"><label>Tujuan</label><input name="destination" placeholder="Nama instansi tujuan" defaultValue={initialData?.destination || ""} required /></div>
          <div className="field field--full"><label>Perihal</label><textarea name="subject" defaultValue={initialData?.subject || ""} required /></div>
          <div className="field field--full"><label>Lampiran</label><label className="upload-field"><Upload size={20} /><span id="outgoing-file-name">{isEditing ? "Ganti lampiran (opsional)" : "Unggah konsep surat"}</span><input name="file" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" onChange={(e) => { const span = document.getElementById("outgoing-file-name"); if (span) span.textContent = e.target.files?.[0]?.name || (isEditing ? "Ganti lampiran (opsional)" : "Unggah konsep surat"); }} /></label></div>
        </div>
        {error && <div className="form-error">{error}</div>}
        <ModalActions close={close} label={saving ? "Menyimpan..." : isEditing ? "Perbarui Surat" : "Simpan & Kirim Approval"} disabled={saving} />
      </form>
    </ModalShell>
  );
}

function DispositionModal({
  incoming,
  close,
  submit,
  initialData,
}: {
  incoming: IncomingLetter[];
  close: () => void;
  submit: (data: DispositionFormData) => Promise<void>;
  initialData: DispositionItem | null;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const isEditing = Boolean(initialData);
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setError("");
    try {
      await submit({
        letterId: initialData?.letterId || String(form.get("letterId")),
        destination: String(form.get("destination")),
        instruction: String(form.get("instruction")),
        date: String(form.get("date")),
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Gagal membuat disposisi.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <ModalShell
      title={isEditing ? "Edit Disposisi" : "Buat Disposisi"}
      subtitle={isEditing ? "Perbarui instruksi tindak lanjut." : "Berikan instruksi tindak lanjut kepada bidang terkait."}
      close={close}
    >
      <form className="modal-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field field--full"><label>Surat Masuk</label><select name="letterId" defaultValue={initialData?.letterId || incoming[0]?.id} disabled={isEditing}>{incoming.map((item) => <option key={item.id} value={item.id}>{item.number}</option>)}</select></div>
          <div className="field"><label>Tujuan Bidang</label><select name="destination" defaultValue={initialData?.destination || "Sekretariat"}><option>Sekretariat</option><option>Bidang Hubungan Industrial</option><option>Bidang Pengawasan</option><option>Bidang Pelatihan Kerja</option></select></div>
          <div className="field"><label>Tanggal Disposisi</label><input name="date" type="date" defaultValue={initialData?.date || new Date().toISOString().slice(0, 10)} /></div>
          <div className="field field--full"><label>Instruksi</label><textarea name="instruction" placeholder="Tuliskan arahan tindak lanjut..." defaultValue={initialData?.instruction || ""} required /></div>
        </div>
        {error && <div className="form-error">{error}</div>}
        <ModalActions close={close} label={saving ? "Menyimpan..." : isEditing ? "Perbarui Disposisi" : "Terbitkan Disposisi"} disabled={saving} />
      </form>
    </ModalShell>
  );
}

function UserModal({
  close,
  submit,
}: {
  close: () => void;
  submit: (data: {
    name: string;
    email: string;
    role: "PIMPINAN" | "PETUGAS_ARSIP";
    password: string;
  }) => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setError("");
    try {
      await submit({
        name: String(form.get("name")),
        email: String(form.get("email")),
        role: String(form.get("role")) as "PIMPINAN" | "PETUGAS_ARSIP",
        password: String(form.get("password")),
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Gagal menambahkan pengguna.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <ModalShell title="Tambah Pengguna" subtitle="Buat akun baru dan tentukan hak aksesnya." close={close}>
      <form className="modal-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="field field--full"><label>Nama Lengkap</label><input name="name" required /></div>
          <div className="field"><label>Email</label><input name="email" type="email" required /></div>
          <div className="field"><label>Role</label><select name="role"><option value="PETUGAS_ARSIP">Petugas Arsip</option><option value="PIMPINAN">Pimpinan</option></select></div>
          <div className="field"><label>Password Awal</label><input name="password" type="password" minLength={8} required /></div>
        </div>
        {error && <div className="form-error">{error}</div>}
        <ModalActions close={close} label={saving ? "Menyimpan..." : "Tambah Pengguna"} disabled={saving} />
      </form>
    </ModalShell>
  );
}

function ModalActions({
  close,
  label,
  disabled = false,
}: {
  close: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <div className="modal-actions">
      <button type="button" className="button button--outline" onClick={close}>Batal</button>
      <button type="submit" className="button button--primary" disabled={disabled}><Check size={17} /> {label}</button>
    </div>
  );
}
