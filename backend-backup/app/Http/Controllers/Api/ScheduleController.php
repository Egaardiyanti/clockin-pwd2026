<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ScheduleController extends Controller
{
    // Menampilkan semua jadwal
    public function index()
    {
        $schedules = Schedule::with(['classRoom', 'location'])->get();

        return response()->json([
            'success' => true,
            'data' => $schedules
        ], 200);
    }

    // Menambahkan jadwal
    public function store(Request $request)
    {
        $validated = $request->validate([
            'class_id' => 'required|exists:classes,id',
            'location_id' => 'required|exists:locations,id',
            'hari' => [
                'required',
                Rule::in([
                    'Senin', 'Selasa', 'Rabu',
                    'Kamis', 'Jumat', 'Sabtu', 'Minggu'
                ])
            ],
            'jam_mulai' => 'required|date_format:H:i',
            'jam_selesai' => 'required|date_format:H:i|after:jam_mulai',
            'ruangan' => 'required|string|max:255'
        ]);

        $schedule = Schedule::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Jadwal berhasil ditambahkan.',
            'data' => $schedule->load(['classRoom', 'location'])
        ], 201);
    }

    // Menampilkan detail jadwal
    public function show(Schedule $schedule)
    {
        return response()->json([
            'success' => true,
            'data' => $schedule->load(['classRoom', 'location'])
        ], 200);
    }

    // Memperbarui jadwal
    public function update(Request $request, Schedule $schedule)
    {
        $validated = $request->validate([
            'class_id' => 'required|exists:classes,id',
            'location_id' => 'required|exists:locations,id',
            'hari' => [
                'required',
                Rule::in([
                    'Senin', 'Selasa', 'Rabu',
                    'Kamis', 'Jumat', 'Sabtu', 'Minggu'
                ])
            ],
            'jam_mulai' => 'required|date_format:H:i',
            'jam_selesai' => 'required|date_format:H:i|after:jam_mulai',
            'ruangan' => 'required|string|max:255'
        ]);

        $schedule->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Jadwal berhasil diperbarui.',
            'data' => $schedule->load(['classRoom', 'location'])
        ], 200);
    }

    // Menghapus jadwal
    public function destroy(Schedule $schedule)
    {
        $schedule->delete();

        return response()->json([
            'success' => true,
            'message' => 'Jadwal berhasil dihapus.'
        ], 200);
    }
}
