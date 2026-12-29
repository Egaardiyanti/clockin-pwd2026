<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\AttendanceSession;
use App\Models\ClassMember;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class MahasiswaAttendanceController extends Controller
{
    public function index()
    {
        $studentId = auth('api')->id();
        $classIds = ClassMember::where('student_id', $studentId)->pluck('class_id');

        $sessions = AttendanceSession::with([
            'classRoom.course',
            'lecturer',
            'location',
            'schedule',
            'attendances' => fn ($query) => $query->where('student_id', $studentId),
        ])
            ->whereIn('class_id', $classIds)
            ->where('status', 'aktif')
            ->orderBy('start_time')
            ->get()
            ->map(function (AttendanceSession $session) {
                $attendance = $session->attendances->first();

                return [
                    'id' => $session->id,
                    'kelas' => $session->classRoom->course->nama_mata_kuliah . ' - ' . $session->classRoom->nama_kelas,
                    'dosen' => $session->lecturer->nama,
                    'mulai' => $session->start_time->format('Y-m-d H:i'),
                    'ruangan' => $session->schedule?->ruangan,
                    'lokasi' => [
                        'nama' => $session->location->nama_lokasi,
                        'latitude' => (float) $session->location->latitude,
                        'longitude' => (float) $session->location->longitude,
                        'radius' => (int) $session->location->radius,
                    ],
                    'mode' => $session->mode,
                    'tutup_otomatis' => $session->tutup_otomatis_pada?->format('Y-m-d H:i'),
                    'link' => $session->classRoom->link_pertemuan,
                    'sudah_presensi' => (bool) $attendance,
                    'waktu_presensi' => $attendance?->attendance_time?->format('Y-m-d H:i'),
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $sessions,
        ]);
    }

    public function store(Request $request, AttendanceSession $attendanceSession)
    {
        $online = $attendanceSession->mode === 'online';
        $gps = $online ? 'exclude' : 'required';

        $data = $request->validate([
            'foto' => 'required|image|mimes:jpeg,jpg,png,webp|max:5120',
            'latitude' => [$gps, 'numeric', 'between:-90,90'],
            'longitude' => [$gps, 'numeric', 'between:-180,180'],
            'accuracy_meter' => [$gps, 'numeric', 'min:0', 'max:999999'],
        ]);

        $studentId = auth('api')->id();
        $photoPath = null;

        try {
            $attendance = DB::transaction(function () use ($attendanceSession, $data, $studentId, &$photoPath) {
                $session = AttendanceSession::with('location')
                    ->lockForUpdate()
                    ->findOrFail($attendanceSession->id);

                abort_unless(
                    ClassMember::where('class_id', $session->class_id)
                        ->where('student_id', $studentId)
                        ->exists(),
                    403,
                    'Anda bukan anggota kelas pada sesi ini.',
                );

                if ($session->status !== 'aktif' || $session->tutup_otomatis_pada?->lte(now())) {
                    throw ValidationException::withMessages([
                        'sesi' => 'Sesi presensi ini sudah ditutup.',
                    ]);
                }

                if (Attendance::where('session_id', $session->id)->where('student_id', $studentId)->exists()) {
                    throw ValidationException::withMessages([
                        'presensi' => 'Anda sudah melakukan presensi pada sesi ini.',
                    ]);
                }

                $distance = null;
                if ($session->mode !== 'online') {
                    $distance = $this->jarakMeter(
                        (float) $data['latitude'],
                        (float) $data['longitude'],
                        (float) $session->location->latitude,
                        (float) $session->location->longitude,
                    );

                    if ($distance > (float) $session->location->radius) {
                        throw ValidationException::withMessages([
                            'lokasi' => 'Anda berada di luar radius lokasi presensi.',
                        ]);
                    }
                }

                $photoPath = $data['foto']->store('attendance-photos', 'public');
                if (!$photoPath) {
                    throw new RuntimeException('Foto presensi gagal disimpan.');
                }

                return Attendance::create([
                    'session_id' => $session->id,
                    'student_id' => $studentId,
                    'photo_path' => $photoPath,
                    'latitude' => $data['latitude'] ?? null,
                    'longitude' => $data['longitude'] ?? null,
                    'accuracy_meter' => $data['accuracy_meter'] ?? null,
                    'distance_meter' => $distance === null ? null : round($distance, 2),
                    'attendance_time' => now(),
                    'status' => 'hadir',
                ]);
            });
        } catch (QueryException $exception) {
            if ($photoPath) {
                Storage::disk('public')->delete($photoPath);
            }

            throw $exception;
        }

        return response()->json([
            'success' => true,
            'message' => 'Presensi berhasil dicatat.',
            'data' => [
                'id' => $attendance->id,
                'status' => $attendance->status,
                'attendance_time' => $attendance->attendance_time->format('Y-m-d H:i'),
                'distance_meter' => (float) $attendance->distance_meter,
            ],
        ], 201);
    }

    private function jarakMeter(float $latitude1, float $longitude1, float $latitude2, float $longitude2): float
    {
        $radianLatitude1 = deg2rad($latitude1);
        $radianLatitude2 = deg2rad($latitude2);
        $deltaLatitude = deg2rad($latitude2 - $latitude1);
        $deltaLongitude = deg2rad($longitude2 - $longitude1);

        $a = sin($deltaLatitude / 2) ** 2
            + cos($radianLatitude1) * cos($radianLatitude2) * sin($deltaLongitude / 2) ** 2;

        return 6_371_000 * 2 * asin(min(1, sqrt($a)));
    }
}
