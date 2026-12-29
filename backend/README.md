# ClockIn backend

Laravel API untuk aplikasi ClockIn. Persyaratan PHP, konfigurasi SQLite/TiDB Cloud, environment, dan panduan menjalankan seluruh aplikasi ada di [README utama](../README.md).

## Menjalankan backend lokal

Dari PowerShell:

```powershell
Set-Location backend
composer install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
php artisan key:generate
if (!(Test-Path database\database.sqlite)) { New-Item database\database.sqlite -ItemType File | Out-Null }
php artisan migrate
php artisan serve --host 0.0.0.0 --port 8000
```

Jalankan pengujian dengan `php artisan test`. Jangan menjalankan `migrate:fresh` pada database bersama atau production.
