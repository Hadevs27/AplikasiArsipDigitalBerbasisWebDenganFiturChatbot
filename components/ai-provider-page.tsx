"use client";

import { useEffect, useState } from "react";
import { Plus, CheckCircle, XCircle, Trash2, Edit2, Play, Search, Star } from "lucide-react";

interface AiProvider {
  id: string;
  providerName: string;
  providerType:
    | "gemini"
    | "openai"
    | "openrouter"
    | "groq"
    | "deepseek"
    | "zai"
    | "chatzai"
    | "faq"
    | "default";
  apiKey: string;
  endpoint: string | null;
  modelName: string | null;
  isActive: boolean;
  isDefault: boolean;
}

export function AiProvidersPage({ notify }: { notify: (message: string) => void }) {
  const [providers, setProviders] = useState<AiProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<AiProvider | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);

  const fetchProviders = async () => {
    try {
      const res = await fetch("/api/ai-providers");
      const data = (await res.json()) as AiProvider[];
      setProviders(Array.isArray(data) ? data : []);
    } catch {
      notify("Gagal mengambil data provider.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    fetch("/api/ai-providers")
      .then((res) => res.json())
      .then((data: AiProvider[]) => {
        if (isMounted) setProviders(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (isMounted) notify("Gagal mengambil data provider.");
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [notify]);

  const handleTestConnection = async (provider: AiProvider) => {
    setTestingId(provider.id);
    try {
      const res = await fetch("/api/ai-providers/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: provider.id,
          providerName: provider.providerName,
          providerType: provider.providerType,
          apiKey: provider.apiKey,
          endpoint: provider.endpoint,
          modelName: provider.modelName
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(`Koneksi Sukses: ${data.response} (${data.timeMs}ms)`);
      } else {
        notify(`Koneksi Gagal: ${data.error}`);
      }
    } catch {
      notify("Terjadi kesalahan saat menguji koneksi.");
    } finally {
      setTestingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus provider ini?")) return;
    try {
      await fetch(`/api/ai-providers/${id}`, { method: "DELETE" });
      notify("Provider berhasil dihapus.");
      fetchProviders();
    } catch {
      notify("Gagal menghapus provider.");
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await fetch(`/api/ai-providers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDefault: true }),
      });
      notify("Default provider diubah.");
      fetchProviders();
    } catch {
      notify("Gagal mengubah default provider.");
    }
  };

  const handleToggleActive = async (id: string, current: boolean) => {
    try {
      await fetch(`/api/ai-providers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !current }),
      });
      notify(`Provider di${!current ? "aktif" : "nonaktif"}kan.`);
      fetchProviders();
    } catch {
      notify("Gagal merubah status provider.");
    }
  };

  const saveProvider = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      providerName: String(formData.get("providerName") || ""),
      providerType: String(formData.get("providerType") || ""),
      apiKey: String(formData.get("apiKey") || ""),
      endpoint: String(formData.get("endpoint") || ""),
      modelName: String(formData.get("modelName") || ""),
    };

    const isEditing = !!editingProvider;
    const url = isEditing ? `/api/ai-providers/${editingProvider.id}` : "/api/ai-providers";
    const method = isEditing ? "PATCH" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Gagal menyimpan");

      notify(isEditing ? "Provider diperbarui." : "Provider ditambahkan.");
      setIsModalOpen(false);
      setEditingProvider(null);
      fetchProviders();
    } catch {
      notify("Terjadi kesalahan saat menyimpan provider.");
    }
  };

  const filteredProviders = providers.filter(p => p.providerName.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="card">
      <div className="card-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2>Manajemen AI Provider</h2>
          <p>Konfigurasi layanan AI eksternal untuk chatbot dan fallback system.</p>
        </div>
        <button className="button" onClick={() => { setEditingProvider(null); setIsModalOpen(true); }}>
          <Plus size={16} /> Tambah Provider
        </button>
      </div>

      <div style={{ padding: "1.5rem" }}>
        <div className="search-bar" style={{ marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem", border: "1px solid #ddd", borderRadius: "8px" }}>
          <Search size={18} color="#666" />
          <input
            type="text"
            placeholder="Cari provider..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ border: "none", outline: "none", flex: 1, background: "transparent" }}
          />
        </div>

        {loading ? (
          <p>Memuat data...</p>
        ) : (
          <div className="table-responsive">
            <table className="table" style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #ddd", textAlign: "left" }}>
                  <th>Nama Provider</th>
                  <th>Tipe</th>
                  <th>Model</th>
                  <th>Status</th>
                  <th>Default</th>
                  <th style={{ textAlign: "right" }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredProviders.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", padding: "1rem" }}>Belum ada provider yang ditambahkan.</td>
                  </tr>
                ) : filteredProviders.map((p) => (
                  <tr key={p.id} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "1rem 0" }}><strong>{p.providerName}</strong></td>
                    <td><span className="badge" style={{ background: "#eee", padding: "2px 6px", borderRadius: "4px", fontSize: "0.8rem" }}>{p.providerType}</span></td>
                    <td>{p.modelName || "-"}</td>
                    <td>
                      <button onClick={() => handleToggleActive(p.id, p.isActive)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px" }}>
                        {p.isActive ? <CheckCircle size={16} color="green" /> : <XCircle size={16} color="red" />}
                        {p.isActive ? "Aktif" : "Nonaktif"}
                      </button>
                    </td>
                    <td>
                      {p.isDefault ? (
                        <span style={{ color: "#d97706", display: "flex", alignItems: "center", gap: "4px" }}><Star size={16} fill="currentColor" /> Default</span>
                      ) : (
                        <button onClick={() => handleSetDefault(p.id)} className="button button--outline" style={{ padding: "4px 8px", fontSize: "0.8rem" }}>Jadikan Default</button>
                      )}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                        <button onClick={() => handleTestConnection(p)} className="button button--outline" disabled={testingId === p.id} title="Uji Koneksi" style={{ padding: "4px 8px" }}>
                          <Play size={16} /> {testingId === p.id ? "Menguji..." : ""}
                        </button>
                        <button onClick={() => { setEditingProvider(p); setIsModalOpen(true); }} className="button button--outline" title="Edit" style={{ padding: "4px 8px" }}>
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="button button--danger" title="Hapus" style={{ padding: "4px 8px", background: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5", borderRadius: "6px" }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
          <div style={{ background: "white", padding: "2rem", borderRadius: "12px", width: "400px", maxWidth: "90%" }}>
            <h3 style={{ marginTop: 0, marginBottom: "1rem" }}>{editingProvider ? "Edit Provider" : "Tambah Provider"}</h3>
            <form onSubmit={saveProvider} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div className="field">
                <label>Nama Provider</label>
                <input name="providerName" defaultValue={editingProvider?.providerName || ""} required placeholder="Contoh: DeepSeek" style={{ width: "100%", padding: "0.5rem", border: "1px solid #ccc", borderRadius: "4px" }} />
              </div>
              <div className="field">
                <label>Tipe API</label>
                <select name="providerType" defaultValue={editingProvider?.providerType || "zai"} style={{ width: "100%", padding: "0.5rem", border: "1px solid #ccc", borderRadius: "4px" }}>
                  <option value="gemini">Google Gemini</option>
                  <option value="openai">OpenAI</option>
                  <option value="openrouter">OpenRouter</option>
                  <option value="groq">Groq</option>
                  <option value="deepseek">DeepSeek</option>
                  <option value="zai">Z.AI / ChatzAI</option>
                  <option value="faq">FAQ / Local Match</option>
                </select>
              </div>
              <div className="field">
                <label>API Key {editingProvider && "(Kosongkan jika tidak ingin diubah)"}</label>
                <input name="apiKey" type="password" placeholder="sk-..." defaultValue="" required={!editingProvider} style={{ width: "100%", padding: "0.5rem", border: "1px solid #ccc", borderRadius: "4px" }} />
                {editingProvider?.apiKey && <small style={{ color: "green" }}>* API Key tersimpan dengan aman.</small>}
              </div>
              <div className="field">
                <label>Endpoint URL (Opsional)</label>
                <input name="endpoint" defaultValue={editingProvider?.endpoint || "https://api.z.ai/api/paas/v4"} placeholder="https://api.z.ai/api/paas/v4" style={{ width: "100%", padding: "0.5rem", border: "1px solid #ccc", borderRadius: "4px" }} />
              </div>
              <div className="field">
                <label>Nama Model AI</label>
                <input name="modelName" defaultValue={editingProvider?.modelName || "glm-4.5-flash"} placeholder="Contoh: glm-4.5-flash" required style={{ width: "100%", padding: "0.5rem", border: "1px solid #ccc", borderRadius: "4px" }} />
              </div>
              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem", justifyContent: "flex-end" }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="button button--outline">Batal</button>
                <button type="submit" className="button">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
