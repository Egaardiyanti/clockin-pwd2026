<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApiLoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_returns_a_bearer_token_that_authenticates_api_requests(): void
    {
        config(['jwt.secret' => str_repeat('t', 64)]);

        $user = User::create([
            'nama' => 'Mahasiswa Pengujian',
            'email' => 'login@uji.test',
            'password' => 'password-uji',
            'role' => 'mahasiswa',
            'status' => true,
        ]);

        $login = $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'password-uji',
        ]);

        $login->assertOk()
            ->assertJsonPath('data.user.role', 'mahasiswa')
            ->assertJsonPath('data.token_type', 'bearer')
            ->assertJsonStructure(['data' => ['access_token', 'expires_in']]);

        $this->withToken($login->json('data.access_token'))
            ->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('data.id', $user->id);
    }
}
