# SIPADU Disnaker Kabupaten Tangerang

SIPADU adalah aplikasi arsip surat berbasis Next.js 16 sesuai `PRD.md` dan
`SDD.md`. UI login, dashboard, sidebar, dan halaman operasional tetap
dipertahankan. Background login menggunakan `public/bg_loginpage.png`.

## Stack

- Next.js 16, React 19, TypeScript, Tailwind CSS, dan infrastruktur Shadcn UI
- PostgreSQL Neon dengan Drizzle ORM
- Better Auth dengan credential account pada tabel `users` dan `accounts`
- Cloudinary untuk lampiran dokumen
- Gemini API untuk chatbot berbasis konteks arsip
- WhatsApp link tanpa pihak ketiga, dengan Fonnte opsional untuk gateway otomatis

## Environment

Aplikasi membaca file `.env.local` yang sudah tersedia. Jangan commit file ini.
Nama variabel yang digunakan:

```env
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.0-flash
FALLBACK_API_KEY=
FALLBACK_BASE_URL=https://api.deepseek.com
FALLBACK_MODEL=deepseek-chat
FONNTE_TOKEN=
FONNTE_ADMIN_NUMBER=081291804882
PETUGAS_WHATSAPP_NUMBER=085776210995
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Untuk production, gunakan `BETTER_AUTH_SECRET` acak minimal 32 karakter dan ubah
`BETTER_AUTH_URL` ke URL HTTPS deployment.

## Menjalankan Project

```bash
npm install
npm run dev
```
`
Buka `http://localhost:3000`.

Untuk build production:

```bash
npm run lint
npm run build
npm run start
```

## Database Neon

Schema utama:

- `users`
- `surat_masuk`
- `surat_keluar`
- `disposisi`
- `chatbot_logs`
- `audit_trails`
- `notification_logs`

Better Auth juga menggunakan `sessions`, `accounts`, dan `verifications`.

Generate migration setelah mengubah `src/db/schema.ts`:

```bash
npm run db:generate
```

Push schema langsung ke Neon yang ditunjuk oleh `DATABASE_URL`:

```bash
npm run db:push
```

Pada terminal non-interaktif/CI gunakan:

```bash
npm run db:push -- --force
```

## Seed Database

```bash
npm run db:seed
```

Seed bersifat idempotent dan membuat akun:

| Role | Email | Password |
| --- | --- | --- |
| Pimpinan | `pimpinan@disnaker.go.id` | `Admin123!` |
| Petugas Arsip | `petugas@disnaker.go.id` | `Petugas123!` |

Ganti password seed sebelum deployment publik. Nomor WhatsApp seed otomatis memakai default Pimpinan dan Petugas dari environment.

## Integrasi Eksternal

### Cloudinary

Lampiran surat diunggah ke folder `sipadu/dokumen`. Format yang diterima:
PDF, DOC, DOCX, XLS, XLSX, JPG, dan PNG, maksimum 10 MB. Metadata file dan
Cloudinary public ID disimpan di PostgreSQL.

### AI Provider / Chatbot

Endpoint `/api/chat` mengirim pertanyaan beserta maksimal 20 surat masuk dan
20 surat keluar terbaru sebagai konteks. Pertanyaan dan jawaban disimpan ke
`chatbot_logs`, sedangkan monitoring provider disimpan ke `ai_logs`.

Provider aktif dikelola melalui `/api/ai-providers`. Jika belum ada konfigurasi
database yang valid, aplikasi memakai fallback environment `FALLBACK_API_KEY`,
`FALLBACK_BASE_URL`, dan `FALLBACK_MODEL`; konfigurasi default diarahkan ke
DeepSeek OpenAI-compatible API.

### WhatsApp

Nomor default:

- Pimpinan: `081291804882`
- Petugas Arsip: `085776210995`

Jika `FONNTE_TOKEN` kosong, SIPADU tidak memakai pihak ketiga. Sistem mencatat
notifikasi ke `notification_logs` dan mengembalikan tautan `wa.me` berisi pesan
yang siap dikirim melalui WhatsApp. Ini membuat fitur tidak gagal saat gateway
belum dipasang.

Approval dari balasan WhatsApp luar tetap membutuhkan gateway/webhook yang
terautentikasi. Jika nanti memakai Fonnte, isi `FONNTE_TOKEN` lalu arahkan webhook
ke URL HTTPS berikut:

```text
https://domain-aplikasi/api/whatsapp/webhook?token=FONNTE_TOKEN
```

Webhook juga menerima token melalui header `Authorization: Bearer ...` atau
`X-Webhook-Token`. Hanya nomor `FONNTE_ADMIN_NUMBER` atau pengguna aktif dengan
role `PIMPINAN` yang dapat memproses approval. Hasil pengiriman dicatat pada
`notification_logs`.

## Endpoint Utama

- `/api/auth/[...all]`: Better Auth
- `/api/surat-masuk` dan `/api/surat-keluar`: CRUD surat dan upload lampiran
- `/api/disposisi`: CRUD disposisi
- `/api/users`: pengelolaan pengguna oleh pimpinan
- `/api/chat`: chatbot AI berbasis fallback chain provider
- `/api/ai-providers`: konfigurasi provider AI
- `/api/whatsapp/send`: membuat notifikasi WhatsApp; memakai Fonnte jika token tersedia atau link `wa.me` jika tidak
- `/api/whatsapp/webhook`: callback ACC/REVISI dari gateway terautentikasi
- `/api/audit`: audit trail

Seluruh endpoint operasional selain webhook membutuhkan session Better Auth.



