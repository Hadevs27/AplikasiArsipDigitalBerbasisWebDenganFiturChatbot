"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/src/lib/auth-client";

const demoAccounts = [
  {
    email: "pimpinan@disnaker.go.id",
    password: "Admin123!",
  },
  {
    email: "petugas@disnaker.go.id",
    password: "Petugas123!",
  },
];

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
        rememberMe: false,
      });

      if (signInError) {
        setError(
          signInError.message || "Email atau password tidak sesuai.",
        );
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemoAccount(index: number) {
    setEmail(demoAccounts[index].email);
    setPassword(demoAccounts[index].password);
    setError("");
  }

  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="login-visual__glow" />
        <div className="login-brand">
          <div className="brand-mark brand-mark--glass">
            <Archive size={26} strokeWidth={2.2} />
          </div>
          <div>
            <span className="login-brand__overline">DISNAKER KABUPATEN TANGERANG</span>
            <strong>SIPADU</strong>
          </div>
        </div>

        <div className="login-copy">
          <div className="login-pill">
            <ShieldCheck size={15} />
            Sistem arsip terintegrasi
          </div>
          <h1>Arsip lebih tertata, pelayanan lebih cepat.</h1>
          <p>
            Kelola surat, disposisi, dan persetujuan dalam satu ruang kerja
            digital yang aman dan efisien.
          </p>
          <div className="login-benefits">
            <span>
              <CheckCircle2 size={17} /> Arsip terpusat
            </span>
            <span>
              <CheckCircle2 size={17} /> Approval WhatsApp
            </span>
            <span>
              <CheckCircle2 size={17} /> Asisten AI
            </span>
          </div>
        </div>

        <p className="login-visual__footer">
          © 2026 Dinas Tenaga Kerja Kabupaten Tangerang
        </p>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="mobile-brand">
            <div className="brand-mark">
              <Archive size={23} />
            </div>
            <strong>SIPADU</strong>
          </div>

          <div className="login-card__heading">
            <span>Selamat datang kembali</span>
            <h2>Masuk ke akun Anda</h2>
            <p>Gunakan akun resmi Disnaker untuk melanjutkan.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <label className="form-label" htmlFor="email">
              Alamat email
            </label>
            <div className="input-shell">
              <Mail size={19} />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nama@disnaker.go.id"
                autoComplete="email"
                required
              />
            </div>

            <div className="password-label">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <button type="button">Lupa password?</button>
            </div>
            <div className="input-shell">
              <LockKeyhole size={19} />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Masukkan password"
                autoComplete="current-password"
                required
              />
              <button
                className="icon-button"
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {error && <div className="form-error">{error}</div>}

            <button className="login-button" type="submit" disabled={loading}>
              {loading ? "Memverifikasi..." : "Masuk ke SIPADU"}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="demo-box">
            <div>
              <strong>Akun demo</strong>
              <span>Pilih role untuk mengisi form otomatis</span>
            </div>
            <div className="demo-actions">
              <button type="button" onClick={() => fillDemoAccount(0)}>
                Pimpinan
              </button>
              <button type="button" onClick={() => fillDemoAccount(1)}>
                Petugas Arsip
              </button>
            </div>
          </div>

          {/* <p className="login-help">
            Kendala akses? Hubungi <strong>Administrator Sistem</strong>
          </p> */}
        </div>
      </section>
    </main>
  );
}
