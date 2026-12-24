<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClassMember;
use Illuminate\Http\Request;

class ClassMemberController extends Controller
{
    // Menampilkan semua anggota kelas
    public function index()
    {
        $members = ClassMember::with(['classRoom', 'student'])->get();

        return response()->json([
            'success' => true,
            'data' => $members
        ], 200);
    }

    // Menambahkan mahasiswa ke kelas
    public function store(Request $request)
    {
        $validated = $request->validate([
            'class_id' => 'required|exists:classes,id',
            'student_id' => [
                'required',
                'exists:users,id',
                'unique:class_members,student_id,NULL,id,class_id,' . $request->class_id
            ]
        ]);

        $student = \App\Models\User::find($validated['student_id']);

        if ($student->role !== 'mahasiswa') {
            return response()->json([
                'success' => false,
                'message' => 'Pengguna yang dipilih bukan mahasiswa.'
            ], 422);
        }

        $member = ClassMember::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Mahasiswa berhasil ditambahkan ke kelas.',
            'data' => $member->load(['classRoom', 'student'])
        ], 201);
    }

    // Menampilkan detail anggota kelas
    public function show(ClassMember $classMember)
    {
        return response()->json([
            'success' => true,
            'data' => $classMember->load(['classRoom', 'student'])
        ], 200);
    }

    // Memperbarui anggota kelas
    public function update(Request $request, ClassMember $classMember)
    {
        $validated = $request->validate([
            'class_id' => 'required|exists:classes,id',
            'student_id' => [
                'required',
                'exists:users,id',
                'unique:class_members,student_id,' . $classMember->id . ',id,class_id,' . $request->class_id
            ]
        ]);

        $student = \App\Models\User::find($validated['student_id']);

        if ($student->role !== 'mahasiswa') {
            return response()->json([
                'success' => false,
                'message' => 'Pengguna yang dipilih bukan mahasiswa.'
            ], 422);
        }

        $classMember->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Anggota kelas berhasil diperbarui.',
            'data' => $classMember->load(['classRoom', 'student'])
        ], 200);
    }

    // Menghapus anggota kelas
    public function destroy(ClassMember $classMember)
    {
        $classMember->delete();

        return response()->json([
            'success' => true,
            'message' => 'Anggota kelas berhasil dihapus.'
        ], 200);
    }
}