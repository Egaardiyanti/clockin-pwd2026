<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MahasiswaProfileTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_can_view_and_update_profile_details(): void
    {
        $student = $this->makeStudent();

        $this->actingAs($student, 'api')
            ->getJson('/api/mahasiswa/profile')
            ->assertOk()
            ->assertJsonPath('data.nama', 'Mahasiswa Penguji')
            ->assertJsonPath('data.nim', '20260001')
            ->assertJsonPath('data.email', 'mahasiswa@example.test')
            ->assertJsonPath('data.nomor_hp', null);

        $this->actingAs($student, 'api')
            ->putJson('/api/mahasiswa/profile', [
                'nama' => 'Nama Baru',
                'nomor_hp' => '+628123456789',
            ])
            ->assertOk()
            ->assertJsonPath('data.nama', 'Nama Baru')
            ->assertJsonPath('data.nomor_hp', '+628123456789');

        $this->assertDatabaseHas('users', [
            'id' => $student->id,
            'nama' => 'Nama Baru',
            'nomor_hp' => '+628123456789',
        ]);
    }

    public function test_student_can_upload_and_replace_profile_photo(): void
    {
        Storage::fake('public');
        $student = $this->makeStudent();

        $this->actingAs($student, 'api')
            ->post('/api/mahasiswa/profile/photo', ['foto' => $this->fakePhoto()], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('success', true);
        $firstPhotoPath = $student->fresh()->foto_path;
        Storage::disk('public')->assertExists($firstPhotoPath);

        $secondResponse = $this->actingAs($student, 'api')
            ->post('/api/mahasiswa/profile/photo', ['foto' => $this->fakePhoto()], ['Accept' => 'application/json'])
            ->assertOk();

        $newPhotoPath = $student->fresh()->foto_path;
        $this->assertNotSame($firstPhotoPath, $newPhotoPath);
        $secondResponse->assertJsonPath('data.foto_url', Storage::disk('public')->url($newPhotoPath));
        Storage::disk('public')->assertMissing($firstPhotoPath);
        Storage::disk('public')->assertExists($newPhotoPath);
    }

    public function test_student_must_provide_the_correct_old_password_and_confirmation(): void
    {
        $student = $this->makeStudent();

        $this->actingAs($student, 'api')
            ->putJson('/api/mahasiswa/profile/password', [
                'password_lama' => 'wrong-password',
                'password_baru' => 'password-baru-123',
                'password_baru_confirmation' => 'password-baru-123',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('password_lama');

        $this->actingAs($student, 'api')
            ->putJson('/api/mahasiswa/profile/password', [
                'password_lama' => 'password-lama-123',
                'password_baru' => 'password-baru-123',
                'password_baru_confirmation' => 'password-baru-123',
            ])
            ->assertOk()
            ->assertJsonPath('message', 'Password berhasil diubah.');

        $this->assertTrue(Hash::check('password-baru-123', $student->fresh()->password));
    }

    private function makeStudent(): User
    {
        return User::create([
            'nama' => 'Mahasiswa Penguji',
            'nim' => '20260001',
            'email' => 'mahasiswa@example.test',
            'password' => 'password-lama-123',
            'role' => 'mahasiswa',
        ]);
    }

    private function fakePhoto(): UploadedFile
    {
        $content = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC');

        return UploadedFile::fake()->createWithContent('profile.png', $content);
    }
}
