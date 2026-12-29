<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Throwable;

class MahasiswaProfileController extends Controller
{
    public function show()
    {
        $user = auth('api')->user();

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $user->id,
                'nama' => $user->nama,
                'nim' => $user->nim,
                'email' => $user->email,
                'nomor_hp' => $user->nomor_hp,
                'foto_url' => $user->foto_path ? Storage::disk('public')->url($user->foto_path) : null,
                'status' => $user->status,
            ],
        ]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'nama' => 'required|string|max:255',
            'nomor_hp' => 'nullable|string|max:30',
        ]);

        $user = auth('api')->user();
        $user->update($data);

        return response()->json([
            'success' => true,
            'message' => 'Profil berhasil diperbarui.',
            'data' => [
                'nama' => $user->nama,
                'nomor_hp' => $user->nomor_hp,
            ],
        ]);
    }

    public function updatePhoto(Request $request)
    {
        $data = $request->validate([
            'foto' => 'required|image|mimes:jpeg,jpg,png,webp|max:5120',
        ]);

        $user = auth('api')->user();
        $oldPhotoPath = $user->foto_path;
        $newPhotoPath = $data['foto']->store('profile-photos', 'public');

        if (!$newPhotoPath) {
            throw new \RuntimeException('Foto profil gagal disimpan.');
        }

        try {
            $user->update(['foto_path' => $newPhotoPath]);
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($newPhotoPath);
            throw $exception;
        }

        if ($oldPhotoPath) {
            Storage::disk('public')->delete($oldPhotoPath);
        }

        return response()->json([
            'success' => true,
            'message' => 'Foto profil berhasil diperbarui.',
            'data' => [
                'foto_url' => Storage::disk('public')->url($newPhotoPath),
            ],
        ]);
    }

    public function updatePassword(Request $request)
    {
        $data = $request->validate([
            'password_lama' => 'required|string',
            'password_baru' => 'required|string|min:8|confirmed',
        ]);

        $user = auth('api')->user();
        if (!Hash::check($data['password_lama'], $user->password)) {
            throw ValidationException::withMessages([
                'password_lama' => 'Password lama tidak sesuai.',
            ]);
        }

        $user->update(['password' => $data['password_baru']]);

        return response()->json([
            'success' => true,
            'message' => 'Password berhasil diubah.',
        ]);
    }
}
