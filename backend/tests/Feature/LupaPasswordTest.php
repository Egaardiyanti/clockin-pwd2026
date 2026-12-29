<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class LupaPasswordTest extends TestCase
{
    use RefreshDatabase;

    private function user(string $role, bool $status = true): User
    {
        return User::create([
            'nama' => 'Uji '.$role, 'email' => $role.'@uji.test',
            'password' => 'passwordlama', 'role' => $role, 'status' => $status,
        ]);
    }

    public function test_dosen_dan_mahasiswa_bisa_reset_password(): void
    {
        foreach (['dosen', 'mahasiswa'] as $role) {
            Notification::fake();
            $user = $this->user($role);
            $token = null;

            $this->postJson('/api/forgot-password', ['email' => $user->email])->assertOk();
            Notification::assertSentTo($user, ResetPassword::class, function ($n) use (&$token) {
                $token = $n->token;

                return true;
            });

            $data = [
                'email' => $user->email, 'token' => $token,
                'password' => 'passwordbaru', 'password_confirmation' => 'passwordbaru',
            ];
            $this->postJson('/api/reset-password', $data)->assertOk();
            $this->assertTrue(Hash::check('passwordbaru', $user->fresh()->password));

            // token hanya sekali pakai
            $this->postJson('/api/reset-password', $data)->assertStatus(422);
        }
    }

    public function test_admin_akun_nonaktif_dan_email_asing_tidak_dikirimi(): void
    {
        Notification::fake();
        $this->user('admin');
        $this->user('dosen', false);

        foreach (['admin@uji.test', 'dosen@uji.test', 'tidakada@uji.test'] as $email) {
            $this->postJson('/api/forgot-password', ['email' => $email])->assertOk();
        }

        Notification::assertNothingSent();
    }

    public function test_admin_tidak_bisa_reset_walau_punya_token(): void
    {
        $admin = $this->user('admin');

        $this->postJson('/api/reset-password', [
            'email' => $admin->email, 'token' => Password::createToken($admin),
            'password' => 'passwordbaru', 'password_confirmation' => 'passwordbaru',
        ])->assertStatus(422);
    }
}
