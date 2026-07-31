# Diagram Sistem SIPADU

Dokumen ini berisi rancangan diagram PlantUML untuk sistem arsip digital SIPADU Disnaker Kabupaten Tangerang. Diagram mencakup hubungan aktor, alur aktivitas sistem, interaksi antar komponen, dan diagram alir sistem berjalan.

## 1. Use Case Diagram

Use Case Diagram berikut menggambarkan hubungan antara aktor dengan fungsi utama yang tersedia dalam sistem arsip digital.

```plantuml
@startuml UseCase_SIPADU
left to right direction
skinparam packageStyle rectangle
skinparam actorStyle awesome

actor "PIMPINAN" as Pimpinan
actor "PEGAWAI SURAT\n/PETUGAS ARSIP" as Pegawai
actor "AI Provider" as AI
actor "Cloudinary" as Cloudinary

rectangle "SIPADU - Sistem Arsip Digital" {
  usecase "Login" as UC_Login
  usecase "Logout" as UC_Logout
  usecase "Melihat Dashboard" as UC_Dashboard

  usecase "CRUD Surat Masuk" as UC_SM
  usecase "CRUD Surat Keluar" as UC_SK
  usecase "Upload Lampiran" as UC_Upload
  usecase "Ubah Status Surat" as UC_Status

  usecase "CRUD Disposisi" as UC_Disposisi
  usecase "Melihat Disposisi" as UC_LihatDisposisi

  usecase "Menggunakan Chatbot AI" as UC_Chatbot
  usecase "Mencari Informasi Arsip" as UC_CariArsip

  usecase "Kelola Pengguna" as UC_User
  usecase "Melihat Audit Trail" as UC_Audit
  usecase "Kelola AI Provider" as UC_AIProvider
  usecase "Membuat Laporan" as UC_Report
}

Pimpinan --> UC_Login
Pimpinan --> UC_Logout
Pimpinan --> UC_Dashboard
Pimpinan --> UC_SM
Pimpinan --> UC_SK
Pimpinan --> UC_Status
Pimpinan --> UC_Disposisi
Pimpinan --> UC_Chatbot
Pimpinan --> UC_CariArsip
Pimpinan --> UC_User
Pimpinan --> UC_Audit
Pimpinan --> UC_AIProvider
Pimpinan --> UC_Report

Pegawai --> UC_Login
Pegawai --> UC_Logout
Pegawai --> UC_Dashboard
Pegawai --> UC_SM
Pegawai --> UC_SK
Pegawai --> UC_LihatDisposisi
Pegawai --> UC_Chatbot
Pegawai --> UC_CariArsip
Pegawai --> UC_Report

UC_SM .> UC_Upload : <<include>>
UC_SK .> UC_Upload : <<include>>
UC_Disposisi .> UC_Status : <<extend>>
UC_Chatbot .> UC_CariArsip : <<include>>

UC_Upload --> Cloudinary
UC_Chatbot --> AI
@enduml
```

## 2. Activity Diagram

Activity Diagram berikut menggambarkan alur aktivitas sistem mulai dari pengguna mengakses aplikasi, autentikasi, pengelolaan arsip, disposisi, audit, hingga interaksi chatbot.

```plantuml
@startuml Activity_SIPADU
skinparam shadowing false
skinparam activity {
  BackgroundColor #F8FAFC
  BorderColor #334155
}

start

partition "Pengguna" {
  :Membuka aplikasi SIPADU;
  :Mengisi email dan password;
}

partition "Sistem" {
  :Validasi kredensial;
}

if (Login valid?) then (Ya)
  partition "Sistem" {
    :Membuat session;
    :Mencatat audit login;
    :Mengarahkan ke dashboard sesuai role;
  }

  partition "Pengguna" {
    :Memilih menu;
  }

  if (Menu yang dipilih?) then (Surat Masuk/Keluar)
    partition "Pengguna" {
      :Tambah, lihat, edit, hapus surat;
      :Mengunggah lampiran bila ada;
    }
    partition "Sistem" {
      :Validasi data surat;
      :Simpan metadata surat;
    }
    partition "Cloudinary" {
      :Simpan file lampiran;
      :Kembalikan URL dan public ID;
    }
    partition "Database" {
      :Simpan data surat dan metadata lampiran;
      :Simpan audit aktivitas;
    }
    if (PIMPINAN mengubah status?) then (Ya)
      partition "Sistem" {
        :Update status surat;
      }
      partition "Database" {
        :Simpan status baru dan audit trail;
      }
    else (Tidak)
    endif

  elseif (Disposisi)
    if (Role PIMPINAN?) then (Ya)
      partition "Pengguna" {
        :Tambah, edit, hapus, atau ubah status disposisi;
      }
      partition "Sistem" {
        :Validasi data disposisi;
        :Update status surat menjadi Didisposisikan bila perlu;
      }
      partition "Database" {
        :Simpan disposisi dan audit trail;
      }
    else (Tidak)
      partition "Pengguna" {
        :Melihat daftar disposisi;
      }
    endif

  elseif (Chatbot AI)
    partition "Pengguna" {
      :Mengirim pertanyaan;
    }
    partition "Sistem" {
      :Mengambil konteks arsip terbaru;
      :Membangun prompt chatbot;
    }
    partition "AI Provider" {
      :Memproses pertanyaan;
      :Mengirim jawaban;
    }
    partition "Database" {
      :Menyimpan chatbot log dan AI log;
    }
    partition "Pengguna" {
      :Menerima jawaban chatbot;
    }

  elseif (Laporan/Audit/Pengguna/AI Provider)
    partition "Sistem" {
      :Memeriksa hak akses;
    }
    if (Akses diizinkan?) then (Ya)
      partition "Pengguna" {
        :Melihat atau mengelola data sesuai menu;
      }
      partition "Database" {
        :Mengambil/menyimpan data dan audit;
      }
    else (Tidak)
      partition "Sistem" {
        :Menampilkan pesan akses ditolak;
      }
    endif
  endif

  partition "Pengguna" {
    :Logout;
  }
  partition "Sistem" {
    :Menghapus session;
  }
  stop

else (Tidak)
  partition "Sistem" {
    :Menampilkan pesan login gagal;
  }
  stop
endif
@enduml
```

## 3. Sequence Diagram

Sequence Diagram berikut menggambarkan interaksi utama pada sistem, meliputi login, pengelolaan arsip, disposisi, dan chatbot.

```plantuml
@startuml Sequence_Login
actor Pengguna
participant "Halaman Login" as LoginUI
participant "Auth API" as AuthAPI
database "Database" as DB
participant "Dashboard" as Dashboard

Pengguna -> LoginUI : Input email dan password
LoginUI -> AuthAPI : POST /api/auth/sign-in/email
AuthAPI -> DB : Validasi user, password, status akun

alt Kredensial valid dan akun aktif
  DB --> AuthAPI : Data user valid
  AuthAPI -> DB : Simpan session dan audit login
  AuthAPI --> LoginUI : Login berhasil
  LoginUI -> Dashboard : Redirect ke dashboard
else Kredensial tidak valid / akun nonaktif
  DB --> AuthAPI : Data tidak valid
  AuthAPI --> LoginUI : Error login
  LoginUI --> Pengguna : Tampilkan pesan gagal
end
@enduml
```

```plantuml
@startuml Sequence_CRUD_Arsip
actor "PIMPINAN / PEGAWAI SURAT" as User
participant "Dashboard UI" as UI
participant "Surat API" as API
participant "Cloudinary" as Cloudinary
database "Database" as DB

User -> UI : Tambah/Edit/Hapus surat masuk atau keluar
UI -> API : Kirim request CRUD

alt Tambah atau edit dengan lampiran
  API -> Cloudinary : Upload/ganti lampiran
  Cloudinary --> API : URL, public ID, metadata file
end

API -> API : Validasi data dan hak akses

alt Tambah surat
  API -> DB : Insert data surat
  API -> DB : Insert audit trail
  DB --> API : Data surat baru
  API --> UI : Response surat tersimpan
elseif Edit surat
  API -> DB : Update data surat
  API -> DB : Insert audit trail
  DB --> API : Data surat terbaru
  API --> UI : Response surat diperbarui
elseif Hapus surat
  API -> DB : Delete data surat
  API -> Cloudinary : Hapus lampiran lama bila ada
  API -> DB : Insert audit trail
  API --> UI : Response hapus berhasil
end

UI --> User : Tampilkan data terbaru
@enduml
```

```plantuml
@startuml Sequence_Disposisi_Chatbot
actor Pimpinan
actor Pengguna
participant "Dashboard UI" as UI
participant "Disposisi API" as DisposisiAPI
participant "Chat API" as ChatAPI
participant "Fallback Chain AI" as Chain
participant "AI Provider" as AI
database "Database" as DB

Pimpinan -> UI : Buat/Edit/Hapus/Ubah status disposisi
UI -> DisposisiAPI : Request CRUD disposisi
DisposisiAPI -> DB : Validasi surat dan simpan perubahan
DisposisiAPI -> DB : Simpan audit trail
DB --> DisposisiAPI : Data disposisi terbaru
DisposisiAPI --> UI : Response berhasil
UI --> Pimpinan : Tampilkan disposisi terbaru

== Interaksi Chatbot ==

Pengguna -> UI : Mengirim pertanyaan chatbot
UI -> ChatAPI : POST /api/chat
ChatAPI -> DB : Ambil konteks surat masuk dan surat keluar
ChatAPI -> Chain : Eksekusi fallback provider
Chain -> AI : Kirim prompt dan konteks arsip

alt AI tersedia
  AI --> Chain : Jawaban AI
else AI gagal
  Chain -> Chain : Gunakan fallback lokal FAQ
end

Chain --> ChatAPI : Jawaban final
ChatAPI -> DB : Simpan chatbot log dan AI log
ChatAPI --> UI : Kirim jawaban chatbot
UI --> Pengguna : Tampilkan jawaban
@enduml
```

## 4. Diagram Alir (Flowchart) Sistem Berjalan

Flowchart berikut menggambarkan sistem berjalan dari awal pengguna membuka aplikasi sampai proses selesai.

```plantuml
@startuml Flowchart_Sistem_Berjalan
skinparam shadowing false

start
:Pengguna membuka aplikasi SIPADU;
:Sistem menampilkan halaman login;
:Pengguna memasukkan email dan password;
:Sistem memvalidasi kredensial;

if (Login berhasil?) then (Ya)
  :Sistem membaca role pengguna;
  if (Role PIMPINAN?) then (Ya)
    :Tampilkan dashboard PIMPINAN;
    :Akses CRUD surat masuk;
    :Akses CRUD surat keluar;
    :Akses CRUD disposisi;
    :Akses kelola pengguna, audit, dan AI provider;
    :Akses chatbot dan laporan;
  else (PEGAWAI SURAT)
    :Tampilkan dashboard PEGAWAI SURAT;
    :Akses CRUD surat masuk;
    :Akses CRUD surat keluar;
    :Akses lihat disposisi;
    :Akses chatbot dan laporan;
  endif

  :Pengguna memilih fitur;

  if (Fitur Surat Masuk/Keluar?) then (Ya)
    :Input atau ubah data surat;
    :Upload lampiran bila ada;
    :Sistem menyimpan data surat;
    :Sistem mencatat audit trail;
    if (Perlu ubah status?) then (Ya)
      :PIMPINAN mengubah status surat;
      :Sistem menyimpan status baru;
    endif

  elseif (Fitur Disposisi?)
    if (Role PIMPINAN?) then (Ya)
      :Buat, edit, hapus, atau ubah status disposisi;
      :Sistem menyimpan disposisi;
      :Sistem mencatat audit trail;
    else (Tidak)
      :Pegawai melihat daftar disposisi;
    endif

  elseif (Fitur Chatbot?)
    :Pengguna mengirim pertanyaan;
    :Sistem mengambil konteks arsip;
    :Sistem mengirim prompt ke AI provider;
    if (AI provider berhasil?) then (Ya)
      :Sistem menerima jawaban AI;
    else (Tidak)
      :Sistem memakai fallback lokal;
    endif
    :Sistem menyimpan log chatbot;
    :Jawaban ditampilkan ke pengguna;

  else (Fitur lain)
    :Sistem menjalankan fitur laporan/audit/pengaturan sesuai hak akses;
  endif

  :Pengguna logout atau kembali memilih fitur lain;
  stop

else (Tidak)
  :Sistem menampilkan pesan login gagal;
  :Pengguna mengulang login;
  stop
endif
@enduml
```
