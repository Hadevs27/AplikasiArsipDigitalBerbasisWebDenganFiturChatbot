# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## SIPADU - Sistem Arsip Digital Disnaker Kabupaten Tangerang

**Instansi:** Dinas Tenaga Kerja Kabupaten Tangerang  
**Versi:** 1.1  
**Status:** Revisi sesuai implementasi proyek  
**Platform:** Web Application  

---

## 1. Ringkasan Produk

SIPADU adalah aplikasi arsip digital berbasis web yang digunakan untuk mengelola surat masuk, surat keluar, disposisi, pencarian arsip, laporan, audit trail, serta bantuan chatbot AI. Sistem dibuat untuk menggantikan proses pengarsipan manual agar data surat lebih terstruktur, mudah dicari, dan aktivitas pengguna dapat dipantau.

Sistem memiliki dua role utama:

1. **PIMPINAN**
2. **PETUGAS_ARSIP** atau pegawai surat

PIMPINAN berperan sebagai pengguna dengan hak akses admin, sedangkan PETUGAS_ARSIP berperan sebagai pengguna operasional pengelola surat.

---

## 2. Latar Belakang

Pengelolaan surat secara manual memiliki beberapa kendala, antara lain:

1. Pencarian dokumen membutuhkan waktu lama.
2. Dokumen berisiko hilang atau tidak terdokumentasi dengan baik.
3. Status surat sulit dipantau secara real time.
4. Disposisi dan tindak lanjut surat tidak selalu tercatat rapi.
5. Aktivitas pengguna sulit diaudit.
6. Pengguna membutuhkan bantuan cepat untuk mencari informasi arsip.

Berdasarkan masalah tersebut, SIPADU dikembangkan sebagai sistem arsip digital terpusat dengan fitur pengelolaan arsip, disposisi, dashboard, laporan, audit trail, dan chatbot AI.

---

## 3. Tujuan Sistem

Tujuan pengembangan SIPADU adalah:

1. Mempermudah pengelolaan surat masuk dan surat keluar secara digital.
2. Menyediakan penyimpanan lampiran dokumen secara terpusat.
3. Memudahkan pencarian arsip berdasarkan data surat.
4. Menyediakan pengelolaan disposisi digital.
5. Menyediakan pemantauan status surat dan disposisi.
6. Menyediakan laporan dan ringkasan dashboard.
7. Mencatat aktivitas penting dalam audit trail.
8. Menyediakan chatbot AI untuk bantuan penggunaan sistem dan pencarian informasi arsip.
9. Menyediakan pengelolaan konfigurasi AI provider oleh PIMPINAN.

---

## 4. Ruang Lingkup

### 4.1 Fitur yang Dicakup

Sistem mencakup fitur berikut:

1. Autentikasi email dan password.
2. Role dan hak akses PIMPINAN serta PETUGAS_ARSIP.
3. Dashboard ringkasan data.
4. CRUD surat masuk.
5. CRUD surat keluar.
6. Upload lampiran dokumen.
7. Pencarian dan tampilan arsip digital.
8. CRUD disposisi untuk PIMPINAN.
9. Tampilan disposisi untuk PETUGAS_ARSIP.
10. Perubahan status surat masuk dan surat keluar oleh PIMPINAN.
11. Perubahan status disposisi oleh PIMPINAN.
12. Laporan dan ekspor CSV.
13. Audit trail aktivitas penting.
14. Manajemen pengguna oleh PIMPINAN.
15. Chatbot AI berbasis konteks arsip.
16. Manajemen AI provider.

### 4.2 Fitur yang Tidak Dicakup

Sistem tidak mencakup:

1. Tanda tangan digital resmi bersertifikat.
2. OCR dokumen otomatis.
3. Klasifikasi dokumen otomatis lanjutan.
4. Integrasi SSO instansi.
5. Integrasi WhatsApp gateway produksi pada versi implementasi saat ini.
6. Penilaian kinerja pegawai.
7. Workflow multi-level approval di luar status surat yang tersedia.

---

## 5. Stakeholder

| Stakeholder | Kebutuhan Utama |
| --- | --- |
| PIMPINAN | Mengelola surat, disposisi, pengguna, status, laporan, audit trail, dan AI provider |
| PETUGAS_ARSIP | Mengelola surat masuk dan surat keluar, melihat disposisi, melihat laporan, dan menggunakan chatbot |
| Tim Pengembang | Memiliki acuan kebutuhan sistem yang sesuai implementasi |
| Instansi | Memiliki sistem arsip digital yang terdokumentasi dan mudah dipantau |

---

## 6. Role dan Hak Akses

### 6.1 PIMPINAN

PIMPINAN memiliki hak akses:

1. Login dan logout.
2. Melihat dashboard.
3. Menambah, melihat, mengubah, dan menghapus surat masuk.
4. Menambah, melihat, mengubah, dan menghapus surat keluar.
5. Mengubah status surat masuk.
6. Mengubah status surat keluar.
7. Menambah, melihat, mengubah, dan menghapus disposisi.
8. Mengubah status disposisi.
9. Melihat arsip digital.
10. Melihat laporan.
11. Mengelola pengguna.
12. Melihat audit trail.
13. Mengelola konfigurasi AI provider.
14. Menggunakan chatbot AI.
15. Mengakses pengaturan sistem.

### 6.2 PETUGAS_ARSIP atau Pegawai Surat

PETUGAS_ARSIP memiliki hak akses:

1. Login dan logout.
2. Melihat dashboard.
3. Menambah, melihat, mengubah, dan menghapus surat masuk.
4. Menambah, melihat, mengubah, dan menghapus surat keluar.
5. Upload lampiran dokumen.
6. Melihat arsip digital.
7. Melihat status surat.
8. Melihat disposisi.
9. Melihat laporan.
10. Menggunakan chatbot AI.

PETUGAS_ARSIP tidak memiliki akses untuk:

1. Mengelola pengguna.
2. Melihat audit trail admin.
3. Mengelola AI provider.
4. Menambah, mengubah, atau menghapus disposisi.
5. Mengubah status surat melalui kontrol approval/status admin.

---

## 7. Kebutuhan Fungsional

### 7.1 Autentikasi

Kode modul:
`app/api/auth/[...all]`, `src/lib/auth.ts`, `src/lib/session.ts`

Kebutuhan:

1. Pengguna dapat login menggunakan email dan password.
2. Sistem memvalidasi kredensial pengguna.
3. Sistem menolak login jika akun tidak aktif.
4. Sistem membuat session setelah login berhasil.
5. Sistem mengarahkan pengguna ke dashboard.
6. Pengguna dapat logout.
7. Sistem mencatat aktivitas login pada audit trail.

### 7.2 Dashboard

Kode modul:
`components/dashboard-app.tsx`

Kebutuhan:

1. Sistem menampilkan ringkasan jumlah surat masuk, surat keluar, arsip, dan status penting.
2. Sistem menampilkan grafik aktivitas surat.
3. Sistem menampilkan daftar surat terbaru.
4. Sistem menyediakan navigasi ke modul utama.

### 7.3 Manajemen Pengguna

Kode modul:
`app/api/users/route.ts`, `app/api/users/[id]/route.ts`

Kebutuhan:

1. PIMPINAN dapat menambah pengguna baru.
2. PIMPINAN dapat mengubah data pengguna.
3. PIMPINAN dapat mengubah role pengguna.
4. PIMPINAN dapat mengubah status pengguna menjadi aktif atau nonaktif.
5. Sistem menyimpan email, nama, role, dan status pengguna.

### 7.4 Surat Masuk

Kode modul:
`app/api/surat-masuk/route.ts`, `app/api/surat-masuk/[id]/route.ts`, `app/api/surat-masuk/[id]/status/route.ts`

Kebutuhan:

1. PIMPINAN dan PETUGAS_ARSIP dapat menambah surat masuk.
2. PIMPINAN dan PETUGAS_ARSIP dapat melihat daftar surat masuk.
3. PIMPINAN dan PETUGAS_ARSIP dapat mengubah data surat masuk.
4. PIMPINAN dan PETUGAS_ARSIP dapat menghapus surat masuk.
5. Sistem menyimpan nomor surat, tanggal surat, tanggal diterima, pengirim, perihal, kategori, prioritas, status, dan lampiran.
6. Sistem menyediakan pencarian surat masuk berdasarkan nomor surat, pengirim, perihal, atau kategori.
7. PIMPINAN dapat mengubah status surat masuk.

Status surat masuk:

1. Menunggu Approval
2. Disetujui
3. Revisi
4. Didisposisikan

### 7.5 Surat Keluar

Kode modul:
`app/api/surat-keluar/route.ts`, `app/api/surat-keluar/[id]/route.ts`, `app/api/surat-keluar/[id]/status/route.ts`

Kebutuhan:

1. PIMPINAN dan PETUGAS_ARSIP dapat menambah surat keluar.
2. PIMPINAN dan PETUGAS_ARSIP dapat melihat daftar surat keluar.
3. PIMPINAN dan PETUGAS_ARSIP dapat mengubah data surat keluar.
4. PIMPINAN dan PETUGAS_ARSIP dapat menghapus surat keluar.
5. Sistem menyimpan nomor surat, tanggal surat, tujuan, perihal, kategori, status, dan lampiran.
6. Sistem menyediakan pencarian surat keluar berdasarkan nomor surat, tujuan, perihal, atau kategori.
7. PIMPINAN dapat mengubah status surat keluar.

Status surat keluar:

1. Draft
2. Menunggu Approval
3. Disetujui
4. Revisi
5. Terkirim

### 7.6 Upload dan Penyimpanan Lampiran

Kode modul:
`src/lib/cloudinary.ts`

Kebutuhan:

1. Pengguna dapat mengunggah lampiran saat membuat atau mengubah surat.
2. Sistem menerima format PDF, DOC, DOCX, XLS, XLSX, JPG, JPEG, dan PNG.
3. Sistem membatasi ukuran file maksimal 10 MB.
4. Sistem menyimpan file ke Cloudinary.
5. Sistem menyimpan URL, public ID, nama file, MIME type, dan ukuran file ke database.
6. Saat lampiran diganti atau surat dihapus, sistem menghapus file lama dari Cloudinary jika public ID tersedia.

### 7.7 Arsip Digital

Kode modul:
`components/dashboard-app.tsx`

Kebutuhan:

1. Sistem menampilkan gabungan surat masuk dan surat keluar sebagai arsip digital.
2. Pengguna dapat mencari arsip berdasarkan nomor surat, perihal, pihak terkait, kategori, atau status.
3. Pengguna dapat memfilter arsip berdasarkan jenis surat.
4. Pengguna dapat membuka lampiran jika tersedia.

### 7.8 Disposisi

Kode modul:
`app/api/disposisi/route.ts`, `app/api/disposisi/[id]/route.ts`

Kebutuhan:

1. PIMPINAN dapat membuat disposisi dari surat masuk.
2. PIMPINAN dapat melihat daftar disposisi.
3. PIMPINAN dapat mengubah disposisi.
4. PIMPINAN dapat menghapus disposisi.
5. PIMPINAN dapat mengubah status disposisi.
6. PETUGAS_ARSIP dapat melihat daftar disposisi.
7. Sistem menyimpan surat terkait, tujuan bidang, instruksi, tanggal, status, dan pembuat disposisi.
8. Saat disposisi dibuat, status surat masuk terkait dapat berubah menjadi Didisposisikan.

Status disposisi:

1. Baru
2. Dalam Proses
3. Selesai

### 7.9 Chatbot AI

Kode modul:
`app/api/chat/route.ts`, `src/lib/ai`

Kebutuhan:

1. Pengguna dapat mengirim pertanyaan melalui halaman chatbot.
2. Sistem mengambil konteks dari maksimal 20 surat masuk dan 20 surat keluar terbaru.
3. Sistem membangun prompt berdasarkan pertanyaan dan konteks arsip.
4. Sistem meneruskan prompt ke AI provider aktif.
5. Jika provider utama gagal, sistem menggunakan fallback chain.
6. Jika seluruh provider gagal, sistem menggunakan fallback lokal berbasis pencocokan kata kunci.
7. Sistem menyimpan pertanyaan dan jawaban ke `chatbot_logs`.
8. Sistem menyimpan informasi provider, model, response time, token, dan error ke `ai_logs`.
9. Chatbot hanya membantu penggunaan sistem dan pencarian informasi arsip.
10. Chatbot tidak dapat menghapus data, mengubah data, atau melakukan approval langsung.

### 7.10 Manajemen AI Provider

Kode modul:
`app/api/ai-providers/route.ts`, `app/api/ai-providers/[id]/route.ts`, `app/api/ai-providers/test/route.ts`, `components/ai-provider-page.tsx`

Kebutuhan:

1. PIMPINAN dapat menambah konfigurasi AI provider.
2. PIMPINAN dapat mengubah konfigurasi AI provider.
3. PIMPINAN dapat menghapus konfigurasi AI provider.
4. PIMPINAN dapat mengaktifkan atau menonaktifkan provider.
5. PIMPINAN dapat menetapkan provider default.
6. PIMPINAN dapat menguji koneksi provider.
7. Sistem mengenkripsi API key sebelum disimpan.
8. Sistem menampilkan API key dalam bentuk tersamarkan.
9. Sistem mendukung tipe provider Gemini, OpenAI-compatible, OpenRouter, Groq, DeepSeek, Z.AI/ChatzAI, dan FAQ/local fallback.

### 7.11 Laporan

Kode modul:
`components/dashboard-app.tsx`

Kebutuhan:

1. Sistem menampilkan rekap surat masuk dan surat keluar.
2. Sistem menampilkan tingkat approval berdasarkan data surat.
3. Pengguna dapat memilih jenis laporan.
4. Pengguna dapat mencetak laporan melalui fitur print browser.
5. Pengguna dapat mengekspor rekap ke CSV.

### 7.12 Audit Trail

Kode modul:
`src/lib/audit.ts`, `app/api/audit/route.ts`

Kebutuhan:

1. Sistem mencatat aktivitas penting pengguna.
2. Aktivitas yang dicatat meliputi login, tambah data, ubah data, hapus data, dan perubahan status.
3. Log menyimpan user, aktivitas, modul, entity type, entity ID, metadata, IP address, browser, dan waktu.
4. PIMPINAN dapat melihat audit trail.

### 7.13 Pengaturan Sistem

Kode modul:
`components/dashboard-app.tsx`

Kebutuhan:

1. PIMPINAN dapat melihat halaman konfigurasi sistem.
2. Halaman pengaturan menampilkan informasi penyimpanan dokumen dan keamanan sistem.
3. Pengaturan AI provider dikelola melalui menu khusus AI Providers.

---

## 8. Kebutuhan Non-Fungsional

### 8.1 Keamanan

1. Password disimpan menggunakan mekanisme hashing dari Better Auth.
2. Akses fitur dibatasi berdasarkan role.
3. Endpoint operasional membutuhkan session aktif.
4. Input divalidasi menggunakan schema validation.
5. API key AI provider dienkripsi sebelum disimpan.
6. File upload dibatasi berdasarkan tipe dan ukuran.

### 8.2 Kinerja

1. Dashboard harus dapat memuat data utama dengan respons yang wajar.
2. Pencarian surat dan arsip dilakukan berdasarkan query teks.
3. Chatbot menggunakan konteks arsip terbatas agar request AI tetap efisien.

### 8.3 Ketersediaan

1. Sistem tersedia selama server aplikasi, database, dan layanan eksternal aktif.
2. Jika AI provider gagal, sistem tetap memberikan fallback lokal.
3. Jika upload Cloudinary gagal, sistem menolak penyimpanan lampiran dan menampilkan error.

### 8.4 Kompatibilitas

1. Sistem dapat diakses melalui browser modern.
2. Antarmuka mendukung tampilan desktop dan mobile secara responsif.

### 8.5 Kemudahan Penggunaan

1. Navigasi menggunakan sidebar berdasarkan modul.
2. Form surat dan disposisi menggunakan modal.
3. Status surat dan disposisi dapat diubah melalui dropdown oleh PIMPINAN.
4. Aksi edit dan hapus tersedia dalam baris data.

---

## 9. Data dan Entitas Utama

### 9.1 Users

Menyimpan data pengguna sistem.

Atribut utama:

1. id
2. name
3. email
4. role
5. status
6. createdAt
7. updatedAt

### 9.2 Surat Masuk

Menyimpan data surat masuk.

Atribut utama:

1. id
2. nomorSurat
3. tanggalSurat
4. tanggalDiterima
5. pengirim
6. perihal
7. kategori
8. prioritas
9. status
10. approvalCode
11. catatanRevisi
12. metadata lampiran
13. createdBy
14. approvedBy
15. approvedAt

### 9.3 Surat Keluar

Menyimpan data surat keluar.

Atribut utama:

1. id
2. nomorSurat
3. tanggalSurat
4. tujuan
5. perihal
6. kategori
7. status
8. approvalCode
9. catatanRevisi
10. metadata lampiran
11. createdBy
12. approvedBy
13. approvedAt

### 9.4 Disposisi

Menyimpan instruksi tindak lanjut atas surat masuk.

Atribut utama:

1. id
2. suratMasukId
3. tujuanBidang
4. instruksi
5. tanggal
6. status
7. createdBy
8. createdAt
9. updatedAt

### 9.5 Chatbot Logs

Menyimpan riwayat pertanyaan dan jawaban chatbot.

### 9.6 AI Providers

Menyimpan konfigurasi provider AI.

### 9.7 AI Logs

Menyimpan monitoring penggunaan AI.

### 9.8 Audit Trails

Menyimpan jejak aktivitas pengguna.

---

## 10. Alur Bisnis Utama

### 10.1 Alur Login

1. Pengguna membuka aplikasi.
2. Pengguna mengisi email dan password.
3. Sistem memvalidasi kredensial.
4. Sistem memeriksa status akun.
5. Jika valid, sistem membuat session dan menampilkan dashboard.
6. Jika tidak valid, sistem menampilkan pesan error.

### 10.2 Alur CRUD Surat Masuk

1. Pengguna membuka menu Surat Masuk.
2. Pengguna menambah, mengubah, atau menghapus data surat masuk.
3. Jika ada lampiran, sistem mengunggah file ke Cloudinary.
4. Sistem menyimpan data ke database.
5. Sistem mencatat audit trail.
6. PIMPINAN dapat mengubah status surat masuk.

### 10.3 Alur CRUD Surat Keluar

1. Pengguna membuka menu Surat Keluar.
2. Pengguna menambah, mengubah, atau menghapus data surat keluar.
3. Jika ada lampiran, sistem mengunggah file ke Cloudinary.
4. Sistem menyimpan data ke database.
5. Sistem mencatat audit trail.
6. PIMPINAN dapat mengubah status surat keluar.

### 10.4 Alur Disposisi

1. PIMPINAN membuka menu Disposisi.
2. PIMPINAN membuat disposisi berdasarkan surat masuk.
3. Sistem menyimpan tujuan bidang, instruksi, tanggal, dan status.
4. Sistem mencatat audit trail.
5. PIMPINAN dapat mengubah atau menghapus disposisi.
6. PETUGAS_ARSIP dapat melihat disposisi.

### 10.5 Alur Chatbot AI

1. Pengguna membuka menu Chatbot AI.
2. Pengguna mengirim pertanyaan.
3. Sistem mengambil konteks arsip terbaru.
4. Sistem mengirim prompt ke AI provider.
5. Sistem menerima jawaban dari provider atau fallback lokal.
6. Sistem menyimpan log percakapan.
7. Sistem menampilkan jawaban kepada pengguna.

### 10.6 Alur Laporan

1. Pengguna membuka menu Laporan.
2. Sistem menampilkan rekap data surat.
3. Pengguna memilih jenis laporan.
4. Pengguna dapat mencetak atau mengekspor CSV.

---

## 11. Endpoint Utama

| Endpoint | Fungsi |
| --- | --- |
| `/api/auth/[...all]` | Autentikasi |
| `/api/surat-masuk` | List dan tambah surat masuk |
| `/api/surat-masuk/[id]` | Ubah dan hapus surat masuk |
| `/api/surat-masuk/[id]/status` | Ubah status surat masuk |
| `/api/surat-keluar` | List dan tambah surat keluar |
| `/api/surat-keluar/[id]` | Ubah dan hapus surat keluar |
| `/api/surat-keluar/[id]/status` | Ubah status surat keluar |
| `/api/disposisi` | List dan tambah disposisi |
| `/api/disposisi/[id]` | Ubah dan hapus disposisi |
| `/api/users` | List dan tambah pengguna |
| `/api/users/[id]` | Ubah pengguna |
| `/api/audit` | List audit trail |
| `/api/chat` | Chatbot AI |
| `/api/ai-providers` | List dan tambah AI provider |
| `/api/ai-providers/[id]` | Ubah dan hapus AI provider |
| `/api/ai-providers/test` | Uji koneksi AI provider |

---

## 12. Teknologi yang Digunakan

1. **Frontend dan Backend:** Next.js 16
2. **Bahasa:** TypeScript
3. **UI:** React 19, Tailwind CSS, komponen custom
4. **Database:** PostgreSQL Neon
5. **ORM:** Drizzle ORM
6. **Autentikasi:** Better Auth
7. **Storage Dokumen:** Cloudinary
8. **Chatbot AI:** AI provider berbasis fallback chain
9. **Validasi:** Zod
10. **Icon:** Lucide React
11. **Chart:** Recharts

---

## 13. Data Awal

Sistem memiliki seed data untuk pengujian.

### 13.1 Pengguna Awal

| Role | Email | Password |
| --- | --- | --- |
| PIMPINAN | `pimpinan@disnaker.go.id` | `Admin123!` |
| PETUGAS_ARSIP | `petugas@disnaker.go.id` | `Petugas123!` |

### 13.2 Data Arsip Awal

Seed data mencakup:

1. Surat masuk contoh.
2. Surat keluar contoh.
3. Disposisi contoh.

---

## 14. Diagram Sistem

Diagram sistem disimpan pada file `DIAGRAM.md` dalam format PlantUML.

Diagram yang tersedia:

1. Use Case Diagram.
2. Activity Diagram.
3. Sequence Diagram Login.
4. Sequence Diagram CRUD Arsip.
5. Sequence Diagram Disposisi dan Chatbot.
6. Flowchart Sistem Berjalan.

---

## 15. Kriteria Keberhasilan

Sistem dianggap berhasil apabila:

1. Pengguna dapat login dan logout sesuai role.
2. PIMPINAN dapat mengelola surat masuk, surat keluar, disposisi, pengguna, audit trail, dan AI provider.
3. PETUGAS_ARSIP dapat mengelola surat masuk dan surat keluar.
4. PETUGAS_ARSIP dapat melihat disposisi.
5. Surat masuk dan surat keluar dapat dibuat, diubah, dihapus, dicari, dan diberi lampiran.
6. PIMPINAN dapat mengubah status surat dan disposisi.
7. Lampiran dapat disimpan ke Cloudinary.
8. Arsip dapat dicari dan ditampilkan.
9. Laporan dapat ditampilkan, dicetak, dan diekspor ke CSV.
10. Chatbot dapat menjawab pertanyaan dengan konteks arsip.
11. Aktivitas penting tersimpan dalam audit trail.
12. Build aplikasi berhasil tanpa error.

---

## 16. Batasan dan Catatan Implementasi

1. Integrasi WhatsApp gateway belum menjadi fitur aktif pada implementasi saat ini.
2. Approval surat dilakukan melalui kontrol status di dashboard oleh PIMPINAN.
3. Chatbot tidak melakukan perubahan data.
4. Fallback lokal chatbot digunakan jika AI provider gagal.
5. File `.env.local` menyimpan konfigurasi lokal dan tidak boleh dipublikasikan.
6. API key eksternal harus diganti atau diregenerasi sebelum deployment publik.
7. Data seed hanya digunakan untuk pengujian dan demo.

---

## 17. Penutup

PRD ini merupakan revisi kebutuhan produk yang disesuaikan dengan implementasi aktual SIPADU. Dokumen ini menjadi acuan fitur, hak akses, alur sistem, teknologi, dan kriteria keberhasilan aplikasi arsip digital Disnaker Kabupaten Tangerang.
