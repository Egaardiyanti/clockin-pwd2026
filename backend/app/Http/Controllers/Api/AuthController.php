<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;

class AuthController extends Controller
{
    // LOGIN
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if (!$token = JWTAuth::attempt($credentials)) {
            return response()->json([
                'success' => false,
                'message' => 'Email atau password salah.'
            ], 401);
        }

        $user = JWTAuth::user();

        if (!$user->status) {
            JWTAuth::invalidate($token);

            return response()->json([
                'success' => false,
                'message' => 'Akun tidak aktif.'
            ], 403);
        }

        return response()->json([
            'success' => true,
            'message' => 'Login berhasil.',
            'data' => [
                'user' => $user,
                'access_token' => $token,
                'token_type' => 'bearer',
                'expires_in' => JWTAuth::factory()->getTTL() * 60,
            ]
        ], 200);
    }

    // LOGOUT
    public function logout()
    {
        JWTAuth::invalidate(JWTAuth::getToken());

        return response()->json([
            'success' => true,
            'message' => 'Logout berhasil.'
        ], 200);
    }

    // GANTI PASSWORD (semua peran)
    public function changePassword(Request $request)
    {
        $data = $request->validate([
            'password_lama' => 'required|current_password:api',
            'password_baru' => 'required|string|min:8|max:72|different:password_lama|confirmed',
        ], [
            'password_lama.current_password' => 'Password lama salah.',
            'password_baru.min' => 'Password baru minimal 8 karakter.',
            'password_baru.max' => 'Password baru maksimal 72 karakter.',
            'password_baru.different' => 'Password baru harus berbeda dari yang lama.',
            'password_baru.confirmed' => 'Konfirmasi password tidak sama.',
        ]);

        // otomatis di-hash oleh cast 'hashed' pada model User
        JWTAuth::user()->update(['password' => $data['password_baru']]);

        return response()->json(['success' => true, 'message' => 'Password berhasil diganti.']);
    }

    // PROFILE / ME
    public function me()
    {
        return response()->json([
            'success' => true,
            'data' => JWTAuth::user()
        ], 200);
    }
}