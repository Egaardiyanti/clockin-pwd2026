<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    // MENAMPILKAN SEMUA PENGGUNA
    public function index()
    {
        $users = User::select(
            'id',
            'nama',
            'nim',
            'nidn',
            'email',
            'role',
            'status'
        )->get();

        return response()->json([
            'success' => true,
            'data' => $users
        ], 200);
    }

    // MENAMBAHKAN PENGGUNA
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'nim' => 'nullable|string|max:30|unique:users,nim',
            'nidn' => 'nullable|string|max:30|unique:users,nidn',
            'email' => 'required|email|max:255|unique:users,email',
            'password' => 'required|string|min:8',
            'role' => 'required|in:admin,dosen,mahasiswa',
            'status' => 'sometimes|boolean',
        ]);

        $user = User::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Pengguna berhasil ditambahkan.',
            'data' => [
                'id' => $user->id,
                'nama' => $user->nama,
                'nim' => $user->nim,
                'nidn' => $user->nidn,
                'email' => $user->email,
                'role' => $user->role,
                'status' => $user->status,
            ]
        ], 201);
    }

    // MENAMPILKAN DETAIL PENGGUNA
    public function show(User $user)
    {
        return response()->json([
            'success' => true,
            'data' => $user->only([
                'id',
                'nama',
                'nim',
                'nidn',
                'email',
                'role',
                'status'
            ])
        ], 200);
    }

    // MENGUBAH DATA PENGGUNA
    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'nama' => 'required|string|max:255',
            'nim' => [
                'nullable',
                'string',
                'max:30',
                Rule::unique('users', 'nim')->ignore($user->id),
            ],
            'nidn' => [
                'nullable',
                'string',
                'max:30',
                Rule::unique('users', 'nidn')->ignore($user->id),
            ],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'role' => 'required|in:admin,dosen,mahasiswa',
            'status' => 'required|boolean',
        ]);

        $user->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Data pengguna berhasil diperbarui.',
            'data' => $user->only([
                'id',
                'nama',
                'nim',
                'nidn',
                'email',
                'role',
                'status'
            ])
        ], 200);
    }

    // MENGHAPUS PENGGUNA
    public function destroy(User $user)
    {
        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'Pengguna berhasil dihapus.'
        ], 200);
    }
}