# SOFTWARE DESIGN DESCRIPTION (SDD)

## Aplikasi Arsip Digital Berbasis Web dengan Integrasi WhatsApp dan Chatbot AI

**Instansi:** Disnaker Kabupaten Tangerang
**Versi:** 1.0
**Status:** Draft Desain Sistem

---

## 1. Pendahuluan

### 1.1 Tujuan Dokumen

Dokumen ini menjelaskan rancangan perangkat lunak untuk aplikasi arsip digital berbasis web yang mendukung pengelolaan surat masuk, surat keluar, disposisi digital, approval melalui WhatsApp, dan chatbot AI. Dokumen ini menjadi acuan teknis bagi pengembangan, pengujian, dan implementasi sistem.

### 1.2 Ruang Lingkup Sistem

Sistem mencakup:

* Autentikasi pengguna
* Manajemen role dan pengguna
* Pengelolaan surat masuk
* Pengelolaan surat keluar
* Disposisi digital
* Approval dan notifikasi WhatsApp
* Chatbot AI untuk bantuan sistem dan pencarian informasi
* Dashboard ringkasan
* Laporan
* Audit trail

### 1.3 Sasaran Pengguna

* **Pimpinan (Admin)**
* **Petugas Arsip (User)**

### 1.4 Definisi Singkat

* **Arsip digital:** dokumen yang disimpan dalam bentuk elektronik.
* **Approval WhatsApp:** konfirmasi persetujuan atau revisi melalui pesan WhatsApp.
* **Chatbot AI:** asisten percakapan yang membantu pengguna memahami sistem dan mencari informasi.

---

## 2. Gambaran Umum Produk

### 2.1 Karakter Produk

Sistem ini dirancang sebagai aplikasi administrasi pemerintahan yang modern, elegan, dan profesional. Fokus utamanya adalah kemudahan pengelolaan arsip, kecepatan temu balik dokumen, dan kejelasan alur approval.

### 2.2 Prinsip Desain

* Minimalis
* Resmi
* Responsif
* Mudah dipahami
* Konsisten antar halaman
* Mengutamakan keterbacaan dan efisiensi kerja

### 2.3 Identitas Visual

Identitas visual mengikuti nuansa Kabupaten Tangerang dengan aksen warna ungu-magenta sebagai warna utama, dipadukan dengan hijau dan merah sebagai warna pendukung status sistem.

---

## 3. Arsitektur Sistem

### 3.1 Arsitektur Tingkat Tinggi

```text
Pengguna
  ↓
Next.js Frontend
  ↓
API / Server Actions
  ↓
PostgreSQL Database
  ↓
Layanan Eksternal:
- Gemini API (Chatbot AI)
- Fonnte / WhatsApp Gateway
- Cloudinary (Storage File)
```

### 3.2 Komponen Utama

1. **Frontend:** antarmuka pengguna berbasis web.
2. **Backend:** logika bisnis, validasi, dan integrasi layanan.
3. **Database:** penyimpanan data arsip, pengguna, log, dan status surat.
4. **Service Integrasi:** WhatsApp Gateway dan AI API.
5. **Storage Dokumen:** penyimpanan file lampiran.

---

## 4. Teknologi yang Digunakan

### 4.1 Stack Utama

* **Framework:** Next.js
* **Bahasa:** TypeScript
* **Styling:** Tailwind CSS
* **Komponen UI:** Shadcn UI
* **Database:** PostgreSQL
* **ORM:** Drizzle ORM
* **Autentikasi:** Better Auth
* **AI:** Gemini API
* **WhatsApp Gateway:** Fonnte
* **Storage File:** Cloudinary
* **Deployment:** Vercel

### 4.2 Alasan Pemilihan

* Satu codebase untuk frontend dan backend.
* Cocok untuk aplikasi administratif modern.
* Mudah integrasi API eksternal.
* UI cepat dibangun dan konsisten.
* Dokumentasi dan ekosistem kuat.

---

## 5. Desain Antarmuka Pengguna (UI/UX)

### 5.1 Arah Desain

Tampilan dibuat elegan, profesional, dan modern, dengan fokus pada keterbacaan, hierarki visual yang jelas, dan akses cepat ke fitur penting.

### 5.2 Palet Warna

#### Warna Utama

* **Ungu Magenta:** `#7B1FA2`
* **Magenta Aksen:** `#D81B60`

#### Warna Pendukung

* **Hijau Sukses:** `#2E7D32`
* **Merah Revisi/Error:** `#C62828`
* **Kuning Peringatan:** `#F59E0B`

#### Warna Netral

* **Putih:** `#FFFFFF`
* **Latar Halus:** `#FAFAFA`
* **Border:** `#E5E7EB`
* **Teks Utama:** `#111827`

### 5.3 Tipografi

Rekomendasi font:

* **Plus Jakarta Sans** untuk tampilan modern dan formal
* Alternatif: **Inter**

### 5.4 Prinsip Layout

* Menggunakan grid dan spacing konsisten.
* Komponen utama berbentuk kartu dengan radius lembut.
* Navigasi ditempatkan pada sidebar untuk akses cepat.
* Status data diberi badge warna yang konsisten.

---

## 6. Desain Halaman Login

### 6.1 Konsep Layout

Halaman login dibagi menjadi dua panel:

* **Panel kiri:** background foto Disnaker dengan overlay warna identitas daerah.
* **Panel kanan:** form login dengan latar putih bersih.

### 6.2 Rasio Layout

* **65% kiri / 35% kanan** atau **70% kiri / 30% kanan**

### 6.3 Panel Kiri

Fungsi panel kiri:

* Menampilkan foto gedung Disnaker sebagai identitas instansi.
* Menampilkan judul sistem.
* Menampilkan pesan singkat yang memperkuat branding.

#### Efek Visual

Gunakan overlay gradasi ungu-magenta semi transparan agar foto tetap terlihat, namun tetap menyatu dengan identitas visual sistem.

Contoh efek:

* Gradasi ungu-magenta transparan
* Tekstur ringan
* Aksen motif lembut yang tidak mengganggu foto utama

### 6.4 Panel Kanan

Fungsi panel kanan:

* Menampilkan form login.
* Menyajikan input email dan password.
* Menampilkan tombol login yang menonjol.
* Menjaga tampilan tetap bersih dan profesional.

### 6.5 Elemen Login

* Logo instansi
* Judul aplikasi
* Subjudul singkat
* Input email
* Input password
* Tombol login
* Pesan error jika login gagal

---

## 7. Desain Navigasi dan Struktur Halaman

### 7.1 Sidebar Menu

Menu utama:

* Dashboard
* Surat Masuk
* Surat Keluar
* Arsip Digital
* Disposisi
* Chatbot AI
* Laporan
* Pengguna
* Audit Trail
* Konfigurasi Sistem

### 7.2 Header

Berisi:

* Nama pengguna
* Role pengguna
* Tombol logout
* Notifikasi singkat jika ada aktivitas baru

### 7.3 Pola Navigasi

* Sidebar tetap pada desktop.
* Sidebar dapat collapse untuk ruang kerja lebih lega.
* Pada mobile, sidebar berubah menjadi drawer.

---

## 8. Desain Modul Fungsional

### 8.1 Modul Autentikasi

Fitur:

* Login
* Logout
* Validasi role
* Redirect ke dashboard sesuai role

### 8.2 Modul Pengguna

Fitur:

* Tambah pengguna
* Ubah pengguna
* Nonaktifkan pengguna
* Lihat daftar pengguna

### 8.3 Modul Surat Masuk

Fitur:

* Tambah data surat masuk
* Edit data surat masuk
* Hapus data surat masuk
* Upload lampiran
* Lihat detail surat masuk
* Status surat

### 8.4 Modul Surat Keluar

Fitur:

* Tambah data surat keluar
* Edit data surat keluar
* Hapus data surat keluar
* Upload lampiran
* Lihat detail surat keluar
* Status surat

### 8.5 Modul Disposisi Digital

Fitur:

* Buat disposisi
* Tentukan tujuan bidang
* Tulis instruksi
* Lihat status disposisi

### 8.6 Modul Approval WhatsApp

Fitur:

* Kirim notifikasi ke pimpinan saat ada surat baru
* Pimpinan membalas ACC atau REVISI
* Sistem memproses balasan otomatis
* Sistem mengirim status balik ke petugas arsip

### 8.7 Modul Chatbot AI

Fitur:

* Tanya jawab penggunaan sistem
* Bantuan pencarian arsip
* Penjelasan fitur aplikasi
* Riwayat percakapan dasar

### 8.8 Modul Dashboard

Menampilkan:

* Total surat masuk
* Total surat keluar
* Surat menunggu approval
* Surat revisi
* Surat disetujui
* Arsip tersimpan

### 8.9 Modul Laporan

Menampilkan dan mengekspor:

* Surat masuk
* Surat keluar
* Disposisi
* Rekap arsip

### 8.10 Modul Audit Trail

Mencatat:

* Aktivitas pengguna
* Waktu aktivitas
* IP address
* Browser
* Aksi yang dilakukan

---

## 9. Desain Data

### 9.1 Entitas Utama

* Users
* SuratMasuk
* SuratKeluar
* Disposisi
* ChatbotLog
* AuditTrail
* NotificationLog

### 9.2 Relasi Utama

* Satu user dapat membuat banyak surat masuk.
* Satu user dapat membuat banyak surat keluar.
* Satu surat masuk dapat memiliki satu atau lebih disposisi.
* Satu user dapat memiliki banyak log chatbot.
* Satu user dapat memiliki banyak audit trail.

### 9.3 Prinsip Penyimpanan Data

* Data arsip disimpan terstruktur.
* File lampiran disimpan di storage eksternal.
* Metadata file disimpan di database.
* Riwayat perubahan status dicatat.

---

## 10. Desain UML

### 10.1 Use Case Diagram

```mermaid
flowchart LR
    A[Pimpinan (Admin)] --> UC1[Login]
    A --> UC2[Kelola Pengguna]
    A --> UC3[Lihat Arsip]
    A --> UC4[Approval Surat]
    A --> UC5[Revisi Surat]
    A --> UC6[Buat Disposisi]
    A --> UC7[Lihat Dashboard]
    A --> UC8[Lihat Laporan]
    A --> UC9[Lihat Audit Trail]
    A --> UC10[Kelola Konfigurasi]

    B[Petugas Arsip (User)] --> UC1
    B --> UC11[Input Surat Masuk]
    B --> UC12[Input Surat Keluar]
    B --> UC13[Upload Dokumen]
    B --> UC14[Kelola Arsip]
    B --> UC15[Cari Arsip]
    B --> UC16[Lihat Status Approval]
    B --> UC17[Gunakan Chatbot AI]
    B --> UC8

    UC4 --> UC18[Kirim Notifikasi WhatsApp]
    UC5 --> UC18
    UC18 --> UC19[Balasan ke Petugas Arsip]
```

### 10.2 Activity Diagram Login

```mermaid
flowchart TD
    A([Start]) --> B[Masukkan email dan password]
    B --> C{Validasi berhasil?}
    C -- Tidak --> D[Tampilkan pesan error]
    D --> B
    C -- Ya --> E[Identifikasi role pengguna]
    E --> F[Redirect ke dashboard sesuai role]
    F --> G([End])
```

### 10.3 Activity Diagram Approval WhatsApp

```mermaid
flowchart TD
    A([Start]) --> B[Petugas input surat]
    B --> C[Upload dokumen]
    C --> D[Simpan data ke database]
    D --> E[Status: Menunggu Approval]
    E --> F[Kirim WhatsApp ke pimpinan]
    F --> G[Pimpinan membalas ACC atau REVISI]
    G --> H{Balasan apa?}
    H -- ACC --> I[Status: Disetujui]
    H -- REVISI --> J[Status: Revisi]
    I --> K[Kirim notifikasi ke petugas arsip]
    J --> K
    K --> L([End])
```

### 10.4 Activity Diagram Chatbot

```mermaid
flowchart TD
    A([Start]) --> B[Pengguna membuka chatbot]
    B --> C[Mengetik pertanyaan]
    C --> D[Kirim pertanyaan ke AI]
    D --> E[AI memproses jawaban]
    E --> F[Tampilkan jawaban]
    F --> G([End])
```

### 10.5 Sequence Diagram Login

```mermaid
sequenceDiagram
    actor Pengguna
    participant UI as Sistem/Web UI
    participant Auth as Auth Service
    participant DB as Database

    Pengguna->>UI: Input email & password
    UI->>Auth: Request login
    Auth->>DB: Validasi data user
    DB-->>Auth: Data user / tidak ditemukan
    Auth-->>UI: Token / error
    UI-->>Pengguna: Dashboard / pesan gagal
```

### 10.6 Sequence Diagram Approval WhatsApp

```mermaid
sequenceDiagram
    actor Petugas
    actor Pimpinan
    participant Sistem
    participant WA as WhatsApp Gateway
    participant DB as Database

    Petugas->>Sistem: Input surat + upload dokumen
    Sistem->>DB: Simpan data surat
    Sistem->>WA: Kirim notifikasi ke pimpinan
    WA-->>Pimpinan: Pesan approval
    Pimpinan->>WA: Balas ACC / REVISI
    WA->>Sistem: Callback / webhook balasan
    Sistem->>DB: Update status surat
    Sistem->>WA: Kirim notifikasi ke petugas
    WA-->>Petugas: Status surat diperbarui
```

### 10.7 Sequence Diagram Chatbot

```mermaid
sequenceDiagram
    actor Pengguna
    participant UI as Sistem/Web UI
    participant Bot as Chatbot Service
    participant AI as AI Provider
    participant DB as Database

    Pengguna->>UI: Kirim pertanyaan
    UI->>Bot: Request jawaban
    Bot->>AI: Proses pertanyaan
    AI-->>Bot: Jawaban AI
    Bot->>DB: Simpan log percakapan
    Bot-->>UI: Tampilkan jawaban
    UI-->>Pengguna: Jawaban muncul
```

### 10.8 Class Diagram

```mermaid
classDiagram
    class User {
      +id: bigint
      +nama: string
      +email: string
      +whatsapp: string
      +password: string
      +role: enum
      +status: enum
      +created_at: datetime
      +updated_at: datetime
    }

    class SuratMasuk {
      +id: bigint
      +nomor_surat: string
      +tanggal_surat: date
      +tanggal_diterima: date
      +pengirim: string
      +perihal: string
      +kategori: string
      +prioritas: string
      +lampiran: string
      +status: enum
      +created_by: bigint
    }

    class SuratKeluar {
      +id: bigint
      +nomor_surat: string
      +tanggal_surat: date
      +tujuan: string
      +perihal: string
      +kategori: string
      +lampiran: string
      +status: enum
      +created_by: bigint
    }

    class Disposisi {
      +id: bigint
      +surat_masuk_id: bigint
      +tujuan_bidang: string
      +instruksi: string
      +status: enum
      +created_at: datetime
    }

    class ChatbotLog {
      +id: bigint
      +user_id: bigint
      +question: text
      +answer: text
      +created_at: datetime
    }

    class AuditTrail {
      +id: bigint
      +user_id: bigint
      +aktivitas: text
      +ip_address: string
      +browser: string
      +created_at: datetime
    }

    class NotificationLog {
      +id: bigint
      +user_id: bigint
      +recipient_whatsapp: string
      +message: text
      +status: string
      +sent_at: datetime
    }

    User "1" --> "many" SuratMasuk : membuat
    User "1" --> "many" SuratKeluar : membuat
    User "1" --> "many" ChatbotLog : menghasilkan
    User "1" --> "many" AuditTrail : mencatat
    User "1" --> "many" NotificationLog : mengirim
    SuratMasuk "1" --> "0..1" Disposisi : memiliki
```

---

## 11. Desain Keamanan

### 11.1 Kontrol Akses

* Role-based access control (RBAC)
* Hak akses dipisahkan berdasarkan role
* Menu ditampilkan sesuai kewenangan

### 11.2 Validasi Input

* Email harus valid
* Password minimal memenuhi aturan keamanan
* File upload dibatasi pada format tertentu
* Data surat divalidasi sebelum disimpan

### 11.3 Perlindungan Data

* Password disimpan dalam bentuk hash
* Data sensitif dibatasi aksesnya
* Aktivitas penting dicatat pada audit trail

---

## 12. Desain Notifikasi WhatsApp

### 12.1 Alur Notifikasi

1. Petugas menyimpan surat baru.
2. Sistem mengirim notifikasi ke nomor pimpinan.
3. Pimpinan membalas dengan ACC atau REVISI.
4. Sistem memproses balasan.
5. Sistem mengirim status ke nomor petugas arsip.

### 12.2 Format Pesan

* Nomor surat
* Perihal
* Status sementara
* Instruksi balasan singkat

### 12.3 Status Notifikasi

* Terkirim
* Dibaca
* Diproses
* Gagal

---

## 13. Desain Chatbot AI

### 13.1 Fungsi Chatbot

* Menjelaskan cara penggunaan aplikasi
* Membantu pencarian arsip
* Menjawab pertanyaan umum terkait sistem

### 13.2 Batasan Chatbot

* Tidak dapat menghapus data
* Tidak dapat melakukan approval
* Tidak dapat mengubah konfigurasi sistem

### 13.3 Gaya Percakapan

* Ringkas
* Formal
* Informatif
* Menghindari jawaban yang ambigu

---

## 14. Pengujian Sistem

### 14.1 Jenis Pengujian

* Black box testing
* Uji integrasi WhatsApp
* Uji fitur chatbot
* Uji validasi input
* Uji role akses

### 14.2 Kriteria Lulus

* Fungsi utama berjalan sesuai desain
* Status surat berubah dengan benar
* Notifikasi WhatsApp terkirim dan diterima
* Chatbot memberikan respons yang sesuai
* Data tersimpan dan dapat ditelusuri kembali

---

## 15. Deployment dan Operasional

### 15.1 Lingkungan Deploy

* Frontend dan backend di-host pada Vercel
* Database pada PostgreSQL managed service
* File pada Cloudinary
* API eksternal dihubungkan melalui environment variable

### 15.2 Konfigurasi Operasional

* Environment variable untuk API key
* Nomor WhatsApp gateway
* Database connection string
* URL callback/webhook

---

## 16. Kesimpulan Desain

SDD ini menetapkan rancangan sistem yang modern, profesional, dan konsisten dengan kebutuhan tugas akhir. Fokus desain terletak pada efisiensi pengelolaan arsip, integrasi notifikasi WhatsApp, dukungan chatbot AI, dan antarmuka yang elegan dengan identitas visual Kabupaten Tangerang.
