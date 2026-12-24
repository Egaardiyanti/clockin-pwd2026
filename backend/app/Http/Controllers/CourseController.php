
<?php

namespace App\Http\Controllers;

use App\Models\Course;
use Illuminate\Http\Request;

class CourseController extends Controller
{
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => Course::all()
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'kode_mata_kuliah' => 'required|string|max:20|unique:courses',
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

    public function show(Course $course)
    {
        return response()->json([
            'success' => true,
            'data' => $course
        ]);
    }

    public function update(Request $request, Course $course)
    {
        $validated = $request->validate([
            'kode_mata_kuliah' => 'sometimes|required|string|max:20|unique:courses,kode_mata_kuliah,' . $course->id,
            'nama_mata_kuliah' => 'sometimes|required|string|max:255',
            'sks' => 'sometimes|required|integer|min:1|max:6',
        ]);

        $course->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Mata kuliah berhasil diperbarui.',
            'data' => $course
        ]);
    }

    public function destroy(Course $course)
    {
        $course->delete();

        return response()->json([
            'success' => true,
            'message' => 'Mata kuliah berhasil dihapus.'
        ]);
    }
}
