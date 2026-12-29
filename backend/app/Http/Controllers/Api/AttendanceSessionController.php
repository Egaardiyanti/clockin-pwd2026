<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AttendanceSession;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AttendanceSessionController extends Controller
{
    // Menampilkan semua sesi presensi
    public function index()
    {
        $sessions = AttendanceSession::with([
            'classRoom',
            'schedule',
            'lecturer',
            'location'
        ])->get();

        return response()->json([
            'success' => true,
            'data' => $sessions
        ], 200);
    }

    // Menambahkan sesi presensi
    public function store(Request $request)
    {
        $validated = $request->validate([
            'class_id' => 'required|exists:classes,id',
            'schedule_id' => 'nullable|exists:schedules,id',
            'lecturer_id' => [
                'required',
                'exists:users,id',
                Rule::exists('users', 'id')->where('role', 'dosen')
            ],
            'location_id' => 'required|exists:locations,id',
            'start_time' => 'required|date',
            'end_time' => 'nullable|date|after:start_time',
            'status' => ['sometimes', Rule::in(['aktif', 'ditutup'])],
        ]);

        $session = AttendanceSession::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Sesi presensi berhasil ditambahkan.',
            'data' => $session->load([
                'classRoom',
                'schedule',
                'lecturer',
                'location'
            ])
        ], 201);
    }

    // Menampilkan detail sesi presensi
    public function show(AttendanceSession $attendanceSession)
    {
        return response()->json([
            'success' => true,
            'data' => $attendanceSession->load([
                'classRoom',
                'schedule',
                'lecturer',
                'location'
            ])
        ], 200);
    }

    // Memperbarui sesi presensi
    public function update(Request $request, AttendanceSession $attendanceSession)
    {
        $validated = $request->validate([
            'class_id' => 'required|exists:classes,id',
            'schedule_id' => 'nullable|exists:schedules,id',
            'lecturer_id' => [
                'required',
                'exists:users,id',
                Rule::exists('users', 'id')->where('role', 'dosen')
            ],
            'location_id' => 'required|exists:locations,id',
            'start_time' => 'required|date',
            'end_time' => 'nullable|date|after:start_time',
            'status' => ['required', Rule::in(['aktif', 'ditutup'])],
        ]);

        $attendanceSession->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Sesi presensi berhasil diperbarui.',
            'data' => $attendanceSession->load([
                'classRoom',
                'schedule',
                'lecturer',
                'location'
            ])
        ], 200);
    }

    // Menghapus sesi presensi
    public function destroy(AttendanceSession $attendanceSession)
    {
        $attendanceSession->delete();

        return response()->json([
            'success' => true,
            'message' => 'Sesi presensi berhasil dihapus.'
        ], 200);
    }


    // Membuka sesi presensi oleh dosen
public function open(Request $request)
{
    $validated = $request->validate([
        'class_id' => 'required|exists:classes,id',
        'schedule_id' => 'nullable|exists:schedules,id',
        'location_id' => 'required_unless:mode,online|nullable|exists:locations,id',
        'mode' => 'nullable|in:offline,online',
        'durasi_menit' => 'nullable|integer|between:1,1440',
    ]);

    $mode = $validated['mode']
        ?? \App\Models\ClassRoom::find($validated['class_id'])?->mode;

    // Kolom location_id wajib diisi, tetapi tidak dipakai untuk sesi online
    $locationId = $validated['location_id']
        ?? \App\Models\Location::orderBy('id')->value('id');

    if (!$locationId) {
        return response()->json([
            'success' => false,
            'message' => 'Belum ada data lokasi. Minta admin menambahkannya.',
        ], 422);
    }

    $lecturer = auth('api')->user();

    // Sabtu dan Minggu hanya untuk kelas pengganti online
    if (now()->isWeekend() && $mode !== 'online') {
        return response()->json([
            'success' => false,
            'message' => 'Sabtu dan Minggu hanya untuk kelas pengganti online. Pilih Online pada lokasi presensi.',
        ], 422);
    }

    // Pastikan kelas merupakan kelas yang diampu dosen
    $classRoom = \App\Models\ClassRoom::findOrFail(
        $validated['class_id']
    );

    if ((int) $classRoom->lecturer_id !== (int) $lecturer->id) {
        return response()->json([
            'success' => false,
            'message' => 'Kamu tidak memiliki akses untuk membuka sesi kelas ini.'
        ], 403);
    }

    // Pastikan jadwal sesuai dengan kelas
    if (!empty($validated['schedule_id'])) {
        $schedule = \App\Models\Schedule::findOrFail(
            $validated['schedule_id']
        );

        if ((int) $schedule->class_id !== (int) $classRoom->id) {
            return response()->json([
                'success' => false,
                'message' => 'Jadwal tidak sesuai dengan kelas.'
            ], 422);
        }
    }

    // Cegah sesi aktif ganda
    $activeSession = AttendanceSession::where(
        'class_id',
        $validated['class_id']
    )
        ->where('lecturer_id', $lecturer->id)
        ->where('status', 'aktif')
        ->exists();

    if ($activeSession) {
        return response()->json([
            'success' => false,
            'message' => 'Masih terdapat sesi presensi aktif untuk kelas ini.'
        ], 409);
    }

    $session = new AttendanceSession([
        'class_id' => $validated['class_id'],
        'schedule_id' => $validated['schedule_id'] ?? null,
        'lecturer_id' => $lecturer->id,
        'location_id' => $locationId,
        'start_time' => now(),
        'end_time' => null,
        'tutup_otomatis_pada' => isset($validated['durasi_menit']) ? now()->addMinutes((int) $validated['durasi_menit']) : null,
        'status' => 'aktif',
    ]);
    $session->mode = $mode ?: 'offline';
    $session->save();

    return response()->json([
        'success' => true,
        'message' => 'Sesi presensi berhasil dibuka.',
        'data' => $session->load([
            'classRoom',
            'schedule',
            'lecturer',
            'location'
        ])
    ], 201);
}

// Menutup sesi presensi oleh dosen
public function close(AttendanceSession $attendanceSession)
{
    $lecturer = auth('api')->user();

    if ((int) $attendanceSession->lecturer_id !== (int) $lecturer->id) {
        return response()->json([
            'success' => false,
            'message' => 'Kamu tidak memiliki akses untuk menutup sesi ini.'
        ], 403);
    }

    if ($attendanceSession->status === 'ditutup') {
        return response()->json([
            'success' => false,
            'message' => 'Sesi presensi sudah ditutup.'
        ], 409);
    }

    $attendanceSession->update([
        'status' => 'ditutup',
        'end_time' => now(),
    ]);

    return response()->json([
        'success' => true,
        'message' => 'Sesi presensi berhasil ditutup.',
        'data' => $attendanceSession->load([
            'classRoom',
            'schedule',
            'lecturer',
            'location'
        ])
    ], 200);
}
}