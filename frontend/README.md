# ClockIn frontend

React/Vite frontend untuk aplikasi ClockIn. Panduan konfigurasi environment, backend, database tim, dan deployment tersedia di [README utama](../README.md).

## Menjalankan frontend lokal

Dari PowerShell:

```powershell
Set-Location frontend
npm ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm run dev -- --host 0.0.0.0 --port 5173
```

Jalankan pemeriksaan dengan `npm run lint` dan build produksi dengan `npm run build`.
