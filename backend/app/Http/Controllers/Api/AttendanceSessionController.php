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
}