<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;

class PasswordResetController extends Controller
{
    // Admin sengaja tidak termasuk
    private const PERAN = ['dosen', 'mahasiswa'];

    public function sendLink(Request $request)
    {
        $data = $request->validate(['email' => 'required|email']);

        // Dikirim setelah respons, supaya waktu respons tidak membocorkan email terdaftar
        defer(fn () => Password::sendResetLink($this->kredensial($data['email'])));

        // Pesan selalu sama, terdaftar atau tidak
        return response()->json([
            'success' => true,
            'message' => 'Jika email terdaftar sebagai dosen atau mahasiswa, tautan reset password akan dikirim.',
        ]);
    }

    public function reset(Request $request)
    {
        $data = $request->validate([
            'token' => 'required|string',
            'email' => 'required|email',
            'password' => 'required|string|min:8|max:72|confirmed',
        ], [
            'password.min' => 'Password baru minimal 8 karakter.',
            'password.max' => 'Password baru maksimal 72 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak sama.',
        ]);

        $status = Password::reset(
            $this->kredensial($data['email']) + [
                'token' => $data['token'],
                'password' => $data['password'],
            ],
            // otomatis di-hash oleh cast 'hashed' pada model User
            fn ($user, $password) => $user->forceFill(['password' => $password])->save()
        );

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json([
                'success' => false,
                'message' => 'Tautan tidak valid atau sudah kedaluwarsa. Silakan minta tautan baru.',
            ], 422);
        }

        return response()->json(['success' => true, 'message' => 'Password berhasil diubah. Silakan login.']);
    }

    private function kredensial(string $email): array
    {
        return [
            'email' => $email,
            'status' => true,
            fn ($query) => $query->whereIn('role', self::PERAN),
        ];
    }
}
