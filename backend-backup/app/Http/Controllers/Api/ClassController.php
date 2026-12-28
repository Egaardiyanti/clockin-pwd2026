<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClassRoom;
use Illuminate\Http\Request;

class ClassController extends Controller
{
    // Menampilkan semua kelas
    public function index()
    {
        $classes = ClassRoom::with(['course', 'lecturer'])->get();

        return response()->json([
            'success' => true,
            'data' => $classes
        ], 200);
    }

    // Menambahkan kelas
    public function store(Request $request)
    {
        $validated = $request->validate([
            'course_id' => 'required|exists:courses,id',
            'lecturer_id' => 'required|exists:users,id',
            'nama_kelas' => 'required|string|max:255'
        ]);

        $class = ClassRoom::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Kelas berhasil ditambahkan.',
            'data' => $class->load(['course', 'lecturer'])
        ], 201);
    }

    // Menampilkan detail kelas
    public function show(ClassRoom $class)
    {
        return response()->json([
            'success' => true,
            'data' => $class->load(['course', 'lecturer'])
        ], 200);
    }

    // Memperbarui kelas
    public function update(Request $request, ClassRoom $class)
    {
        $validated = $request->validate([
            'course_id' => 'required|exists:courses,id',
            'lecturer_id' => 'required|exists:users,id',
            'nama_kelas' => 'required|string|max:255'
        ]);

        $class->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Kelas berhasil diperbarui.',
            'data' => $class->load(['course', 'lecturer'])
        ], 200);
    }

    // Menghapus kelas
    public function destroy(ClassRoom $class)
    {
        $class->delete();

        return response()->json([
            'success' => true,
            'message' => 'Kelas berhasil dihapus.'
        ], 200);
    }
}