<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Attendance;
use App\Models\AttendanceSession;
use App\Models\ClassMember;
use App\Models\ClassRoom;
use App\Models\Schedule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

// Sesi presensi milik dosen pemilik token
class DosenSessionController extends Controller
{
    private const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

    public function index(Request $request)
    {
        $filter = $request->validate([
            'class_id' => 'nullable|integer',
            'tanggal' => 'nullable|date_format:Y-m-d',
        ]);

        $sesi = AttendanceSession::with(['classRoom.course', 'attendances'])
            ->whereIn('class_id', $this->idKelasSaya())
            ->when($filter['class_id'] ?? null, fn ($q, $id) => $q->where('class_id', $id))
            ->when($filter['tanggal'] ?? null, fn ($q, $t) => $q->whereDate('start_time', $t))
            ->orderByDesc('start_time')
            ->get();

        $total = ClassMember::whereIn('class_id', $sesi->pluck('class_id'))->get()->countBy('class_id');

        return response()->json([
            'success' => true,
            'data' => $sesi->map(fn ($s) => [
                'id' => $s->id,
                'kelas' => $this->namaKelas($s->classRoom),
                'mulai' => $s->start_time->format('Y-m-d H:i'),
                'status' => $s->status,
                'hadir' => $s->attendances->count(),
                'total' => $total[$s->class_id] ?? 0,
            ]),
        ]);
    }

    public function show(int $id)
    {
        $sesi = $this->sesiSaya($id);
        $hadir = $sesi->attendances->keyBy('student_id');

        $mahasiswa = ClassMember::with('student')->where('class_id', $sesi->class_id)->get()
            ->sortBy(fn ($m) => $m->student->nim)
            ->map(function ($m) use ($hadir) {
                $p = $hadir->get($m->student_id);

                return [
                    'id' => $m->student_id,
                    'nama' => $m->student->nama,
                    'nim' => $m->student->nim,
                    'hadir' => (bool) $p,
                    'manual' => $p && $p->photo_path === '',
                    'foto_url' => $p && $p->photo_path && Storage::disk('public')->exists($p->photo_path)
                        ? asset('storage/' . $p->photo_path) : null,
                    'waktu' => $p?->attendance_time->format('Y-m-d H:i'),
                    'jarak' => $p?->distance_meter === null ? null : (float) $p->distance_meter,
                    'akurasi' => $p?->accuracy_meter === null ? null : (float) $p->accuracy_meter,
                ];
            })
            ->values();

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $sesi->id,
                'kelas' => $this->namaKelas($sesi->classRoom),
                'ruangan' => $sesi->mode === 'online' ? 'Online' : $sesi->schedule?->ruangan,
                'mulai' => $sesi->start_time->format('Y-m-d H:i'),
                'status' => $sesi->status,
                'tutup_otomatis' => $sesi->tutup_otomatis_pada?->format('Y-m-d H:i'),
                'mahasiswa' => $mahasiswa,
            ],
        ]);
    }

    // Hanya pada hari jadwalnya, dan sekali per jadwal per hari
    public function store(Request $request)
    {
        $data = $request->validate([
            'schedule_id' => 'required|integer',
            'durasi_menit' => 'nullable|integer|between:1,1440',
        ]);

        $sesi = DB::transaction(function () use ($data) {
            $jadwal = Schedule::whereIn('class_id', $this->idKelasSaya())
                ->lockForUpdate()
                ->findOrFail($data['schedule_id']);

            if ($jadwal->hari !== self::HARI[now()->dayOfWeek]) {
                throw ValidationException::withMessages([
                    'schedule_id' => "Sesi hanya bisa dibuka pada hari {$jadwal->hari}.",
                ]);
            }

            $sudahAda = AttendanceSession::where('schedule_id', $jadwal->id)
                ->whereDate('start_time', today())
                ->exists();

            if ($sudahAda) {
                throw ValidationException::withMessages([
                    'schedule_id' => 'Sesi untuk jadwal ini sudah dibuka hari ini.',
                ]);
            }

            return AttendanceSession::create([
                'class_id' => $jadwal->class_id,
                'schedule_id' => $jadwal->id,
                'lecturer_id' => auth('api')->id(),
                'location_id' => $jadwal->location_id,
                'start_time' => now(),
                'tutup_otomatis_pada' => isset($data['durasi_menit']) ? now()->addMinutes((int) $data['durasi_menit']) : null,
                'status' => 'aktif',
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Sesi presensi dibuka.',
            'data' => ['id' => $sesi->id, 'status' => $sesi->status],
        ], 201);
    }

    public function close(int $id)
    {
        $sesi = $this->sesiSaya($id);

        if ($sesi->status !== 'aktif') {
            throw ValidationException::withMessages(['status' => 'Sesi ini sudah ditutup.']);
        }

        $sesi->update(['status' => 'ditutup', 'end_time' => now()]);

        return response()->json([
            'success' => true,
            'message' => 'Sesi presensi ditutup.',
            'data' => ['id' => $sesi->id, 'status' => $sesi->status],
        ]);
    }

    // durasi_menit dihitung dari sekarang; null = kembali ke tutup manual
    public function aturWaktu(Request $request, int $id)
    {
        $data = $request->validate(['durasi_menit' => 'present|nullable|integer|between:1,1440']);
        $sesi = $this->sesiSaya($id);

        if ($sesi->status !== 'aktif') {
            throw ValidationException::withMessages(['status' => 'Sesi ini sudah ditutup.']);
        }

        $sesi->update([
            'tutup_otomatis_pada' => $data['durasi_menit'] === null ? null : now()->addMinutes((int) $data['durasi_menit']),
        ]);

        return response()->json(['success' => true, 'message' => 'Waktu penutupan diperbarui.', 'data' => ['id' => $sesi->id]]);
    }

    private function idKelasSaya()
    {
        return ClassRoom::where('lecturer_id', auth('api')->id())->pluck('id');
    }

    // Koreksi oleh dosen: tandai hadir atau batalkan, alasannya masuk log aktivitas
    public function koreksi(Request $request, int $id, int $studentId)
    {
        $data = $request->validate([
            'hadir' => 'required|boolean',
            'alasan' => 'required|string|max:255',
        ]);
        $sesi = $this->sesiSaya($id);
        $anggota = ClassMember::with('student')->where('class_id', $sesi->class_id)
            ->where('student_id', $studentId)->firstOrFail();

        DB::transaction(function () use ($sesi, $anggota, $data) {
            $kunci = ['session_id' => $sesi->id, 'student_id' => $anggota->student_id];

            if ($data['hadir']) {
                // photo_path kosong menandai presensi yang diinput dosen
                $berubah = Attendance::firstOrCreate($kunci, [
                    'photo_path' => '',
                    'attendance_time' => $sesi->status === 'aktif' ? now() : $sesi->start_time,
                    'status' => 'hadir',
                ])->wasRecentlyCreated;
            } else {
                $berubah = Attendance::where($kunci)->delete() > 0;
            }

            if ($berubah) {
                ActivityLog::create([
                    'user_id' => auth('api')->id(),
                    'action' => 'koreksi_presensi',
                    'description' => ($data['hadir'] ? 'Menandai hadir ' : 'Membatalkan kehadiran ')
                        . "{$anggota->student->nama} ({$anggota->student->nim}), sesi #{$sesi->id}. Alasan: {$data['alasan']}",
                ]);
            }
        });

        return response()->json(['success' => true, 'message' => 'Presensi diperbarui.']);
    }

    private function sesiSaya(int $id): AttendanceSession
    {
        return AttendanceSession::with(['classRoom.course', 'schedule', 'attendances'])
            ->whereIn('class_id', $this->idKelasSaya())
            ->findOrFail($id);
    }

    private function namaKelas(ClassRoom $k): string
    {
        return $k->course->nama_mata_kuliah . ' - ' . $k->nama_kelas;
    }
}
