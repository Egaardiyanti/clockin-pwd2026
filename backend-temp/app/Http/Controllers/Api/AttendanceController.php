<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AttendanceController extends Controller
{
    // Menampilkan seluruh data presensi
    public function index()
    {
        $attendances = Attendance::with(['session', 'student'])->get();

        return response()->json([
            'success' => true,
            'message' => 'Data presensi berhasil ditampilkan.',
            'data' => $attendances
        ], 200);
    }

    // Menambahkan data presensi
    public function store(Request $request)
    {
        $validated = $request->validate([
            'session_id' => 'required|exists:attendance_sessions,id',
            'student_id' => [
                'required',
                Rule::exists('users', 'id')->where('role', 'mahasiswa'),
                Rule::unique('attendances', 'student_id')
                    ->where('session_id', $request->session_id),
            ],
            'photo_path' => 'required|string|max:255',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'accuracy_meter' => 'required|numeric|min:0',
            'distance_meter' => 'required|numeric|min:0',
            'attendance_time' => 'required|date',
            'status' => 'sometimes|in:hadir',
        ]);

        $attendance = Attendance::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Data presensi berhasil ditambahkan.',
            'data' => $attendance->load(['session', 'student'])
        ], 201);
    }

    // Menampilkan detail presensi
    public function show(Attendance $attendance)
    {
        return response()->json([
            'success' => true,
            'message' => 'Detail presensi berhasil ditampilkan.',
            'data' => $attendance->load(['session', 'student'])
        ], 200);
    }

    // Memperbarui data presensi
    public function update(Request $request, Attendance $attendance)
    {
        $validated = $request->validate([
            'session_id' => 'required|exists:attendance_sessions,id',
            'student_id' => [
                'required',
                Rule::exists('users', 'id')->where('role', 'mahasiswa'),
                Rule::unique('attendances', 'student_id')
                    ->where('session_id', $request->session_id)
                    ->ignore($attendance->id),
            ],
            'photo_path' => 'required|string|max:255',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'accuracy_meter' => 'required|numeric|min:0',
            'distance_meter' => 'required|numeric|min:0',
            'attendance_time' => 'required|date',
            'status' => 'required|in:hadir',
        ]);

        $attendance->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Data presensi berhasil diperbarui.',
            'data' => $attendance->load(['session', 'student'])
        ], 200);
    }

    // Menghapus data presensi
    public function destroy(Attendance $attendance)
    {
        $attendance->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data presensi berhasil dihapus.'
        ], 200);
    }
}