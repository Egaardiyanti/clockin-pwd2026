<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Milestone2ErrorScenariosTest extends TestCase
{
    use RefreshDatabase;

    public function test_courses_requires_authentication(): void
    {
        $this->getJson('/api/courses')
            ->assertUnauthorized()
            ->assertJsonPath('success', false);
    }

    public function test_student_cannot_access_admin_courses(): void
    {
        $student = $this->createUser('mahasiswa');

        $this->actingAs($student, 'api')
            ->getJson('/api/courses')
            ->assertForbidden();
    }

    public function test_missing_course_returns_not_found(): void
    {
        $admin = $this->createUser('admin');

        $this->actingAs($admin, 'api')
            ->getJson('/api/courses/999999')
            ->assertNotFound();
    }

    public function test_empty_course_request_returns_validation_errors(): void
    {
        $admin = $this->createUser('admin');

        $this->actingAs($admin, 'api')
            ->call('POST', '/api/courses', [], [], [], [
                'HTTP_ACCEPT' => 'application/json',
                'CONTENT_TYPE' => 'application/json',
            ], '{}')
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'kode_mata_kuliah',
                'nama_mata_kuliah',
                'sks',
            ]);
    }

    public function test_forgot_password_is_limited_after_five_requests_per_minute(): void
    {
        $payload = ['email' => 'rate-limit-check@example.test'];

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/forgot-password', $payload)->assertOk();
        }

        $this->postJson('/api/forgot-password', $payload)->assertStatus(429);
    }

    private function createUser(string $role): User
    {
        return User::create([
            'nama' => 'Pengujian Milestone 2',
            'email' => $role.'@milestone2.test',
            'password' => 'password-uji',
            'role' => $role,
            'status' => true,
        ]);
    }
}
