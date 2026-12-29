<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AttendanceSession;
use App\Models\ClassMember;
use App\Models\ClassRoom;
use App\Models\Schedule;

class MahasiswaDashboardController extends Controller
{
    public function index()
    {
        // ID mahasiswa diambil dari token
        $mhs = auth('api')->user();

        $classIds = ClassMember::where('student_id', $mhs->id)->pluck('class_id');
        $classes = ClassRoom::with('course')->whereIn('id', $classIds)->get()->keyBy('id');

        // Hanya presensi milik mahasiswa ini yang dimuat
        $sessions = AttendanceSession::with(['attendances' => fn ($q) => $q->where('student_id', $mhs->id)])
            ->whereIn('class_id', $classIds)
            ->get();

        $namaKelas = fn ($id) => $classes[$id]->course->nama_mata_kuliah
            . ' - ' . $classes[$id]->nama_kelas;

        $hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][now()->dayOfWeek];

        $jadwal = Schedule::whereIn('class_id', $classes->keys())
            ->where('hari', $hari)
            ->orderBy('jam_mulai')
            ->get()
            ->map(function ($j) use ($sessions, $namaKelas) {
                $sesi = $sessions->first(
                    fn ($s) => $s->schedule_id == $j->id && $s->start_time->isToday()
                );

                return [
                    'id' => $j->id,
                    'kelas' => $namaKelas($j->class_id),
                    'jam_mulai' => substr($j->jam_mulai, 0, 5),
                    'jam_selesai' => substr($j->jam_selesai, 0, 5),
                    'ruangan' => $j->ruangan,
                    'status_sesi' => $sesi?->status,
                    'sudah_absen' => (bool) $sesi?->attendances->isNotEmpty(),
                ];
            });

        $ditutup = $sessions->where('status', 'ditutup');

        $rekap = $classes->map(function ($kelas) use ($ditutup, $namaKelas) {
            $sesiKelas = $ditutup->where('class_id', $kelas->id);
            $hadir = $sesiKelas->filter(fn ($s) => $s->attendances->isNotEmpty())->count();
            $total = $sesiKelas->count();

            return [
                'kelas' => $namaKelas($kelas->id),
                'hadir' => $hadir,
                'total' => $total,
                'persentase' => $total ? round($hadir / $total * 100, 1) : null,
            ];
        })->values();

        $total = $rekap->sum('total');

        return response()->json([
            'success' => true,
            'data' => [
                'mahasiswa' => ['nama' => $mhs->nama, 'nim' => $mhs->nim],
                'statistik' => [
                    'jumlah_kelas' => $classes->count(),
                    'total_hadir' => $rekap->sum('hadir'),
                    'total_sesi' => $total,
                    'persentase' => $total ? round($rekap->sum('hadir') / $total * 100, 1) : null,
                ],
                'jadwal_hari_ini' => $jadwal,
                'rekap_kelas' => $rekap,
            ],
        ]);
    }
}
