<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    // Menampilkan seluruh aktivitas
    public function index()
    {
        $logs = ActivityLog::with('user')->get();

        return response()->json([
            'success' => true,
            'message' => 'Data aktivitas berhasil ditampilkan.',
            'data' => $logs
        ], 200);
    }

    // Menambahkan aktivitas
    public function store(Request $request)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'action' => 'required|string|max:255',
            'description' => 'required|string',
        ]);

        $log = ActivityLog::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Data aktivitas berhasil ditambahkan.',
            'data' => $log->load('user')
        ], 201);
    }

    // Menampilkan detail aktivitas
    public function show(ActivityLog $activityLog)
    {
        return response()->json([
            'success' => true,
            'message' => 'Detail aktivitas berhasil ditampilkan.',
            'data' => $activityLog->load('user')
        ], 200);
    }

    // Memperbarui aktivitas
    public function update(Request $request, ActivityLog $activityLog)
    {
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'action' => 'required|string|max:255',
            'description' => 'required|string',
        ]);

        $activityLog->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Data aktivitas berhasil diperbarui.',
            'data' => $activityLog->load('user')
        ], 200);
    }

    // Menghapus aktivitas
    public function destroy(ActivityLog $activityLog)
    {
        $activityLog->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data aktivitas berhasil dihapus.'
        ], 200);
    }
}