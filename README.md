# ClockIn - Sistem Presensi Perkuliahan UAD

ClockIn adalah aplikasi presensi perkuliahan dengan peran admin, dosen, dan mahasiswa. Backend menggunakan Laravel 12 dan JWT; frontend menggunakan React dan Vite. Presensi dapat menyimpan foto serta lokasi untuk kelas luring, dan mendukung kelas daring.

## Struktur repository

```text
clockin-pwd2026/
|-- backend/                         Laravel API, migrations, seeders, tests
|-- frontend/                        React/Vite application
|-- docs/system-design.md            Architecture overview and ERD
|-- ClockIn - Milestone 2.postman_collection.json
|-- README.md
`-- .gitignore
```

Folder `backend` dan `frontend` mempunyai dependency serta perintah masing-masing. Jalankan command di terminal yang sesuai; repository root tidak memiliki `package.json`.

## Prasyarat

- PHP 8.2 atau lebih baru, Composer, dan ekstensi `pdo_sqlite` untuk database lokal.
- Node.js dan npm yang memenuhi versi engine pada `frontend/package.json`.
- Untuk TiDB Cloud: ekstensi PHP `pdo_mysql`, endpoint dan kredensial database, serta CA certificate resmi dari TiDB Cloud.

## Menjalankan secara lokal

Jalankan command berikut dari PowerShell. Ganti path dengan lokasi hasil clone di komputer masing-masing.

### Terminal 1 - backend

```powershell
Set-Location "C:\path\to\clockin-pwd2026\backend"
composer install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
php artisan key:generate
if (!(Test-Path database\database.sqlite)) { New-Item database\database.sqlite -ItemType File | Out-Null }
php artisan migrate
php artisan serve --host 0.0.0.0 --port 8000
```

Konfigurasi `.env.example` memakai SQLite lokal. Setiap anggota mendapat database lokal sendiri; perubahan data tidak otomatis dibagikan ke anggota lain.

### Terminal 2 - frontend

```powershell
Set-Location "C:\path\to\clockin-pwd2026\frontend"
npm ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm run dev -- --host 0.0.0.0 --port 5173
```

Buka `http://localhost:5173`. Saat development, Vite meneruskan `/api` dan `/storage` ke backend di `http://localhost:8000`. Biarkan kedua terminal tetap berjalan.

### Menggunakan database tim di TiDB Cloud

Gunakan database bersama hanya bila tim memang sudah menyiapkan cluster dan menyepakati penggunaannya. Jangan menaruh kredensial di source code, Postman collection, chat, atau commit.

1. Di TiDB Cloud, siapkan cluster, database, user aplikasi, akses jaringan untuk IP anggota tim, dan detail koneksi. Starter/Essential mewajibkan koneksi TLS.
2. Salin `backend/.env.example` menjadi `backend/.env` secara lokal. Jangan mengubah file contoh untuk memasukkan nilai rahasia.
3. Isi nilai berikut di `backend/.env` dari detail koneksi cluster:

   ```dotenv
   DB_CONNECTION=mysql
   DB_HOST=<host dari TiDB Cloud>
   DB_PORT=<port dari TiDB Cloud>
   DB_DATABASE=<nama database>
   DB_USERNAME=<user aplikasi>
   DB_PASSWORD=<password database>
   MYSQL_ATTR_SSL_CA="<path lokal ke CA certificate resmi TiDB Cloud>"
   ```

4. Pastikan PHP mengaktifkan `pdo_mysql`, lalu jalankan `php artisan migrate` dari folder `backend`.
5. Untuk perubahan schema, koordinasikan migrasi sebelum setiap anggota menjalankan command. Jangan memakai `migrate:fresh` pada database bersama karena command itu menghapus tabel dan data.

Ambil CA certificate dan connection parameters melalui TiDB Cloud Console, bukan dari file contoh lain. Panduan resmi: [connect to TiDB Cloud Starter/Essential](https://docs.pingcap.com/tidbcloud/connect-to-tidb-cluster-serverless/) dan [secure connections](https://docs.pingcap.com/tidbcloud/secure-connections-to-serverless-clusters/). TiDB kompatibel dengan protokol MySQL; konfigurasi Laravel ada di `backend/config/database.php`.

## Environment dan kredensial

- File lokal `backend/.env` dan `frontend/.env.local` tidak boleh di-commit.
- `backend/.env.example` dan `frontend/.env.example` hanya berisi nilai aman untuk dicopy; jangan mengisinya dengan key, password, token, atau endpoint privat.
- `VITE_API_URL` default `/api` untuk proxy development. Untuk frontend production, isi dengan URL API publik yang menyertakan prefix `/api` (contoh bentuk: `https://api.example.com/api`).
- Jangan menaruh secret backend di variable `VITE_*`; nilainya masuk ke bundle browser.
- Jangan menjalankan seeder demo pada database TiDB bersama/production tanpa meninjau isi dan efeknya terlebih dahulu.

## Pengujian

Jalankan dari folder masing-masing:

```powershell
# backend
Set-Location backend
php artisan test

# frontend
Set-Location ..\frontend
npm run lint
npm run build
```

Koleksi API untuk Postman tersedia di [ClockIn - Milestone 2.postman_collection.json](./ClockIn%20-%20Milestone%202.postman_collection.json). URL default menunjuk ke backend lokal `http://127.0.0.1:8000`.

Folder **11 - Milestone 2 Error Scenarios** berisi hanya enam skenario error yang diminta. Jalankan terhadap backend dan database lokal yang terisolasi; jangan gunakan database online atau database bersama. Jangan jalankan seluruh collection untuk pengujian ini karena folder lain berisi request CRUD, termasuk DELETE.

1. Buat dan pilih environment lokal di Postman. Isi `email` dan `password` dengan akun lokal; jangan masukkan kredensial ke collection atau commit.
2. Jalankan request **Login** dengan akun admin, lalu jalankan lagi dengan akun mahasiswa. Script Login menyimpan token menurut role ke `admin_token` atau `mahasiswa_token`.
3. Jalankan folder **11 - Milestone 2 Error Scenarios**. Request 401 memakai **No Auth**; 403 memakai token mahasiswa; 404 dan 422 memakai token admin. Body 422 adalah JSON kosong `{}`.
4. Untuk 429, tunggu setidaknya 60 detik sejak pemanggilan `forgot-password` sebelumnya, lalu jalankan subfolder **429 Too Many Requests** secara berurutan. Lima request pertama diharapkan 200, request keenam 429. Email memakai domain `.test` dan sebaiknya tidak terdaftar pada database lokal.
5. Skenario 500 adalah manual dan harus dijalankan paling akhir. Hanya gunakan backend dengan database MySQL/MariaDB lokal yang terisolasi; SQLite tidak memakai `DB_HOST`. Simpan salinan `.env` secara privat, set `APP_DEBUG=false` dan `DB_HOST` ke host lokal yang tidak valid, jalankan `php artisan config:clear`, lalu restart backend dan kirim request **500 Internal Server Error - Local DB Unavailable** sekali. Setelah itu pulihkan `.env`, jalankan `php artisan config:clear`, lalu restart backend. Jangan lakukan pada database bersama/online. Jika tidak ada MySQL/MariaDB lokal terisolasi, tandai 500 belum diuji.

Hasil test otomatis backend tidak membuktikan request Postman sudah dijalankan. Catat PASS/FAIL hanya setelah melihat status aktual di Postman.

Collection memeriksa status HTTP, payload sukses, dan bentuk respons error 4xx/5xx. Request dengan input SQL/XSS adalah smoke test, bukan pengganti audit keamanan atau pengujian XSS di browser.

## Rancangan sistem

Arsitektur dan ERD berdasarkan migration Laravel ada di [docs/system-design.md](./docs/system-design.md). Periksa dokumen tersebut sebelum mengubah relasi tabel atau menambah endpoint.

## Deployment readiness

Deployment publik belum dilakukan: provider masih belum dipilih dan URL backend belum tersedia. Frontend build siap untuk Vercel maupun Netlify dengan pengaturan berikut:

- Root/base directory: `frontend`
- Install command: `npm ci`
- Build command: `npm run build`
- Output/publish directory: `dist`
- Environment variable saat build: `VITE_API_URL=https://<domain-backend>/api`

React Router membutuhkan fallback ke `index.html` untuk route aplikasi yang dibuka langsung. Setelah provider dipilih, tambahkan aturan SPA provider tersebut:

- **Vercel:** rewrite `/(.*)` ke `/index.html` pada `vercel.json`.
- **Netlify:** tambahkan `/* /index.html 200` pada file `frontend/public/_redirects`.

Backend harus dideploy terpisah ke hosting yang mendukung PHP 8.2+, Composer, queue/storage yang diperlukan, dan koneksi TiDB Cloud. Pada environment backend production, set `APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY`, `JWT_SECRET`, variabel koneksi DB/TLS, dan `FRONTEND_URL` ke origin frontend yang tepat. `FRONTEND_URL` boleh berisi beberapa origin dipisahkan koma; jangan gunakan wildcard untuk production. Nilai rahasia hanya di secret/environment settings hosting, bukan GitHub atau variable `VITE_*`.

Setelah URL frontend dan backend tersedia, uji login, route refresh, presensi, upload foto, CORS, serta akses role sebelum membagikan URL. URL publik dan demo/video presentasi belum dapat dibuat tanpa akun hosting, backend publik, dan keputusan provider.
