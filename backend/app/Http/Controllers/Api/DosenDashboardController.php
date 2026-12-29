<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AttendanceSession;
use App\Models\ClassMember;
use App\Models\ClassRoom;
use App\Models\Schedule;

class DosenDashboardController extends Controller
{
    public function index()
    {
        // ID dosen diambil dari token, bukan dari frontend
        $dosen = auth('api')->user();

        $classes = ClassRoom::with('course')->where('lecturer_id', $dosen->id)->get()->keyBy('id');
        $members = ClassMember::with('student')->whereIn('class_id', $classes->keys())->get();
        $sessions = AttendanceSession::with('attendances')
            ->whereIn('class_id', $classes->keys())
            ->orderByDesc('start_time')
            ->get();

        $namaKelas = fn ($classId) => $classes[$classId]->course->nama_mata_kuliah
            . ' - ' . $classes[$classId]->nama_kelas;

        $ringkasSesi = fn ($s) => [
            'id' => $s->id,
            'kelas' => $namaKelas($s->class_id),
            'mulai' => $s->start_time->format('Y-m-d H:i'),
            'tutup_otomatis' => $s->tutup_otomatis_pada?->format('Y-m-d H:i'),
            'hadir' => $s->attendances->count(),
            'total' => $members->where('class_id', $s->class_id)->count(),
        ];

        $hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][now()->dayOfWeek];
        $jadwal = Schedule::whereIn('class_id', $classes->keys())
            ->where('hari', $hari)
            ->orderBy('jam_mulai')
            ->get()
            ->map(function ($j) use ($sessions, $namaKelas) {
                $sesi = $sessions->first(fn ($s) => $s->schedule_id === $j->id && $s->start_time->isToday());

                return [
                    'id' => $j->id,
                    'kelas' => $namaKelas($j->class_id),
                    'jam_mulai' => substr($j->jam_mulai, 0, 5),
                    'jam_selesai' => substr($j->jam_selesai, 0, 5),
                    'ruangan' => $j->ruangan,
                    'status_sesi' => $sesi?->status, // null = belum dibuka
                ];
            });

        // Persentase = jumlah hadir / jumlah sesi yang sudah ditutup
        $ditutup = $sessions->where('status', 'ditutup');
        $kehadiran = $members->map(function ($m) use ($ditutup, $namaKelas) {
            $sesiKelas = $ditutup->where('class_id', $m->class_id);
            $hadir = $sesiKelas->filter(
                fn ($s) => $s->attendances->contains('student_id', $m->student_id)
            )->count();

            return [
                'nama' => $m->student->nama,
                'nim' => $m->student->nim,
                'kelas' => $namaKelas($m->class_id),
                'hadir' => $hadir,
                'total' => $sesiKelas->count(),
                'persentase' => $sesiKelas->count() ? round($hadir / $sesiKelas->count() * 100, 1) : null,
            ];
        });

        $totalSeharusnya = $kehadiran->sum('total');

        return response()->json([
            'success' => true,
            'data' => [
                'dosen' => ['nama' => $dosen->nama, 'nidn' => $dosen->nidn],
                'statistik' => [
                    'jumlah_kelas' => $classes->count(),
                    'jumlah_mahasiswa' => $members->unique('student_id')->count(),
                    'sesi_terlaksana' => $ditutup->count(),
                    'rata_kehadiran' => $totalSeharusnya
                        ? round($kehadiran->sum('hadir') / $totalSeharusnya * 100, 1) : null,
                ],
                'sesi_aktif' => $sessions->where('status', 'aktif')->map($ringkasSesi)->values(),
                'jadwal_hari_ini' => $jadwal,
                'perlu_perhatian' => $kehadiran
                    ->filter(fn ($k) => $k['persentase'] !== null && $k['persentase'] < 75)
                    ->values(),
                'sesi_terakhir' => $ditutup->take(5)->map($ringkasSesi)->values(),
            ],
        ]);
    }
}