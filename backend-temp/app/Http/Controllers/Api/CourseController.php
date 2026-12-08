<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use Illuminate\Http\Request;

class CourseController extends Controller
{
    // MENAMPILKAN SEMUA MATA KULIAH
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => Course::all()
        ], 200);
    }

    // MENAMBAHKAN MATA KULIAH
    public function store(Request $request)
    {
        $validated = $request->validate([
            'kode_mata_kuliah' => 'required|string|max:255|unique:courses',
            'nama_mata_kuliah' => 'required|string|max:255',
            'sks' => 'required|integer|min:1|max:6',
        ]);

        $course = Course::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Mata kuliah berhasil ditambahkan.',
            'data' => $course
        ], 201);
    }

    // MENAMPILKAN SATU MATA KULIAH
    public function show(Course $course)
    {
        return response()->json([
            'success' => true,
            'data' => $course
        ], 200);
    }

    // MENGUBAH MATA KULIAH
    public function update(Request $request, Course $course)
    {
        $validated = $request->validate([
            'kode_mata_kuliah' => 'required|string|max:255|unique:courses,kode_mata_kuliah,' . $course->id,
            'nama_mata_kuliah' => 'required|string|max:255',
            'sks' => 'required|integer|min:1|max:6',
        ]);

        $course->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Mata kuliah berhasil diperbarui.',
            'data' => $course
        ], 200);
    }

    // MENGHAPUS MATA KULIAH
    public function destroy(Course $course)
    {
        $course->delete();

        return response()->json([
            'success' => true,
            'message' => 'Mata kuliah berhasil dihapus.'
        ], 200);
    }
}