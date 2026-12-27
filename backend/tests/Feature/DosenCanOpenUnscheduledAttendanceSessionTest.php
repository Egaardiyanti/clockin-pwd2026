<?php

namespace Tests\Feature;

use App\Models\ClassRoom;
use App\Models\Course;
use App\Models\Location;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DosenCanOpenUnscheduledAttendanceSessionTest extends TestCase
{
    use RefreshDatabase;

    public function test_dosen_can_open_a_session_without_an_admin_schedule(): void
    {
        $dosen = User::create([
            'nama' => 'Dosen Penguji',
            'email' => 'dosen@example.test',
            'password' => 'password',
            'role' => 'dosen',
        ]);
        $course = Course::create([
            'kode_mata_kuliah' => 'TST101',
            'nama_mata_kuliah' => 'Mata Kuliah Uji',
            'sks' => 2,
        ]);
        $kelas = ClassRoom::create([
            'course_id' => $course->id,
            'lecturer_id' => $dosen->id,
            'nama_kelas' => 'A',
        ]);
        $lokasi = Location::create([
            'nama_lokasi' => 'Kampus',
            'latitude' => -7.797,
            'longitude' => 110.371,
            'radius' => 100,
        ]);

        $this->actingAs($dosen, 'api')
            ->getJson('/api/dosen/locations')
            ->assertOk()
            ->assertJsonPath('data.0.id', $lokasi->id)
            ->assertJsonPath('data.0.nama_lokasi', 'Kampus');

        $this->postJson('/api/dosen/attendance-sessions/open', [
            'class_id' => $kelas->id,
            'location_id' => $lokasi->id,
        ])
            ->assertCreated()
            ->assertJsonPath('data.class_id', $kelas->id)
            ->assertJsonPath('data.schedule_id', null)
            ->assertJsonPath('data.status', 'aktif');

        $this->assertDatabaseHas('attendance_sessions', [
            'class_id' => $kelas->id,
            'schedule_id' => null,
            'lecturer_id' => $dosen->id,
            'location_id' => $lokasi->id,
            'status' => 'aktif',
        ]);
    }

    public function test_dosen_cannot_open_a_session_for_another_dosens_class(): void
    {
        $dosen = User::create([
            'nama' => 'Dosen Penguji',
            'email' => 'dosen@example.test',
            'password' => 'password',
            'role' => 'dosen',
        ]);
        $dosenLain = User::create([
            'nama' => 'Dosen Lain',
            'email' => 'lain@example.test',
            'password' => 'password',
            'role' => 'dosen',
        ]);
        $course = Course::create([
            'kode_mata_kuliah' => 'TST101',
            'nama_mata_kuliah' => 'Mata Kuliah Uji',
            'sks' => 2,
        ]);
        $kelas = ClassRoom::create([
            'course_id' => $course->id,
            'lecturer_id' => $dosenLain->id,
            'nama_kelas' => 'A',
        ]);
        $lokasi = Location::create([
            'nama_lokasi' => 'Kampus',
            'latitude' => -7.797,
            'longitude' => 110.371,
            'radius' => 100,
        ]);

        $this->actingAs($dosen, 'api')
            ->postJson('/api/dosen/attendance-sessions/open', [
                'class_id' => $kelas->id,
                'location_id' => $lokasi->id,
            ])
            ->assertForbidden();
    }
}
