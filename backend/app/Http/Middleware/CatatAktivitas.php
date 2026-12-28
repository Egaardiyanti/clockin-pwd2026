<?php

namespace App\Http\Middleware;

use App\Models\ActivityLog;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

// Mencatat tambah, ubah, dan hapus yang berhasil dilakukan admin.
class CatatAktivitas
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $aksi = ['POST' => 'Tambah', 'PUT' => 'Ubah', 'PATCH' => 'Ubah', 'DELETE' => 'Hapus'][$request->method()] ?? null;

        if ($aksi && $response->isSuccessful() && ! $request->is('api/activity-logs*')) {
            $segmen = $request->segment(2) ?? 'data';
            $namaData = [
                'users' => 'pengguna',
                'courses' => 'mata kuliah',
                'classes' => 'kelas',
                'class-members' => 'anggota kelas',
                'locations' => 'lokasi',
                'schedules' => 'jadwal',
                'attendance-sessions' => 'sesi presensi',
                'attendances' => 'presensi',
            ];
            $data = $namaData[$segmen] ?? str_replace('-', ' ', $segmen);

            try {
                ActivityLog::create([
                    'user_id' => auth('api')->id(),
                    'action' => "$aksi $data",
                    'description' => "Admin melakukan " . strtolower($aksi) . " pada data $data.",
                ]);
            } catch (\Throwable $e) {
                report($e); // pencatatan gagal tidak boleh menggagalkan aksi utama
            }
        }

        return $response;
    }
}
