# ClockIn - Rancangan Sistem

## Tujuan dan pengguna

ClockIn membantu pengelolaan kelas dan presensi perkuliahan. Aplikasi memiliki tiga peran:

- **Admin** mengelola pengguna, mata kuliah, kelas, lokasi, jadwal, sesi presensi, data presensi, dan log aktivitas.
- **Dosen** mengelola sesi presensi, informasi kelas, dan laporan kelas yang diampu.
- **Mahasiswa** melihat kelas, jadwal, informasi, profil, dan riwayat; mahasiswa mengirim foto presensi dan lokasi untuk sesi luring.

## Arsitektur

```text
Browser
  React 19 + React Router + Vite
  Fetch API requests with async/await and bearer JWT
        |
        | JSON / multipart HTTP
        v
Laravel 12 API
  Authentication: JWT
  Authorization: role middleware (admin / dosen / mahasiswa)
  Validation and Eloquent ORM
        |
        v
Database
  SQLite for isolated local development
  Optional local MySQL/MariaDB only when required by the course
```

Frontend dan backend berada di folder terpisah. Vite development server mem-proxy `/api` dan `/storage` ke Laravel lokal; proxy tersebut hanya untuk development. File konfigurasi utama adalah `frontend/vite.config.js`, `backend/routes/api.php`, dan `backend/config/database.php`.

## Alur autentikasi dan akses

1. Frontend mengirim email dan password ke `POST /api/login`.
2. Backend memvalidasi kredensial dan mengembalikan bearer JWT serta data pengguna.
3. Frontend menyimpan token untuk request berikutnya dan mengirim header `Authorization: Bearer ...`.
4. Route privat melewati `auth:api`; route berdasarkan peran menggunakan middleware `role`.
5. Logout menginvalidasi token di backend.

Validasi input berada di controller Laravel. Query data domain memakai Eloquent. Frontend React merender data sebagai teks normal; jangan menambahkan rendering HTML mentah untuk konten pengguna.

## ERD

ERD berikut merangkum tabel domain dan foreign key yang dibuat oleh migration. Tabel bawaan Laravel untuk cache, queue, session, password reset, dan token tidak ditampilkan.

```mermaid
erDiagram
    USERS {
        bigint id PK
        string nama
        string email
        string role
        string nim
        string nidn
    }

    COURSES {
        bigint id PK
        string kode_mata_kuliah
        string nama_mata_kuliah
        int sks
    }

    CLASSES {
        bigint id PK
        bigint course_id FK
        bigint lecturer_id FK
        string nama_kelas
        string mode
        string link_pertemuan
    }

    CLASS_MEMBERS {
        bigint id PK
        bigint class_id FK
        bigint student_id FK
    }

    LOCATIONS {
        bigint id PK
        string nama_lokasi
    }

    SCHEDULES {
        bigint id PK
        bigint class_id FK
        bigint location_id FK
    }

    ATTENDANCE_SESSIONS {
        bigint id PK
        bigint class_id FK
        bigint schedule_id FK
        bigint lecturer_id FK
        bigint location_id FK
        string mode
    }

    ATTENDANCES {
        bigint id PK
        bigint session_id FK
        bigint student_id FK
        string photo_path
        decimal latitude
        decimal longitude
    }

    ACTIVITY_LOGS {
        bigint id PK
        bigint user_id FK
        string action
    }

    ANNOUNCEMENTS {
        bigint id PK
        bigint class_id FK
        string jenis
    }

    MATERIALS {
        bigint id PK
        bigint class_id FK
        string judul
        string file_path
    }

    AGENDAS {
        bigint id PK
        bigint class_id FK
        string judul
        date tenggat
    }

    COURSES ||--o{ CLASSES : contains
    USERS ||--o{ CLASSES : teaches
    CLASSES ||--o{ CLASS_MEMBERS : enrolls
    USERS ||--o{ CLASS_MEMBERS : attends_class
    CLASSES ||--o{ SCHEDULES : scheduled_as
    LOCATIONS ||--o{ SCHEDULES : hosts
    CLASSES ||--o{ ATTENDANCE_SESSIONS : has
    SCHEDULES ||--o{ ATTENDANCE_SESSIONS : opens_from
    USERS ||--o{ ATTENDANCE_SESSIONS : leads
    LOCATIONS ||--o{ ATTENDANCE_SESSIONS : held_at
    ATTENDANCE_SESSIONS ||--o{ ATTENDANCES : records
    USERS ||--o{ ATTENDANCES : submits
    USERS ||--o{ ACTIVITY_LOGS : generates
    CLASSES ||--o{ ANNOUNCEMENTS : publishes
    CLASSES ||--o{ MATERIALS : provides
    CLASSES ||--o{ AGENDAS : schedules
```

Relasi kelas-mahasiswa menggunakan tabel `class_members`; kombinasi `class_id` dan `student_id` unik. Kombinasi `session_id` dan `student_id` di `attendances` juga unik agar satu mahasiswa hanya memiliki satu record presensi per sesi.

## Batasan deployment

- Database lokal SQLite menjadi konfigurasi standar. MySQL/MariaDB hanya dipakai jika diwajibkan dan dijalankan secara lokal.
- `VITE_API_URL` adalah konfigurasi publik frontend, bukan tempat menyimpan secret.
- Frontend/backend dijalankan lokal sesuai aturan proyek; jangan sambungkan ke database online atau bersama tanpa izin.
- Jika deployment publik kelak diizinkan, backend API harus dapat dijangkau browser, origin/CORS harus diizinkan backend, dan provider perlu fallback SPA. CORS dibatasi melalui `FRONTEND_URL` pada `backend/config/cors.php`.
