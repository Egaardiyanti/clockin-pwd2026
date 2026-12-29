<?php

namespace Tests\Feature;

use App\Models\AttendanceSession;
use App\Models\ClassRoom;
use App\Models\Course;
use App\Models\Location;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TutupPresensiOtomatisTest extends TestCase
{
    use RefreshDatabase;

    public function test_dosen_mengatur_waktu_tutup_dan_sesi_tertutup_sendiri(): void
    {
        $this->travelTo('2026-12-29 08:00:00');
        $dosen = User::forceCreate(['nama' => 'Dosen', 'email' => 'd@uad.ac.id', 'password' => 'rahasia123', 'role' => 'dosen']);
        $mk = Course::create(['kode_mata_kuliah' => 'PW1', 'nama_mata_kuliah' => 'Pemrograman Web', 'sks' => 3]);
        $kelas = ClassRoom::create(['course_id' => $mk->id, 'lecturer_id' => $dosen->id, 'nama_kelas' => 'A']);
        $lokasi = Location::create(['nama_lokasi' => 'Lab', 'latitude' => -7.8, 'longitude' => 110.4, 'radius' => 100]);
        $this->actingAs($dosen, 'api');

        $id = $this->postJson('/api/dosen/attendance-sessions/open', [
            'class_id' => $kelas->id, 'location_id' => $lokasi->id, 'durasi_menit' => 15,
        ])->assertCreated()->json('data.id');
        $url = "/api/dosen/attendance-sessions/{$id}";

        $this->getJson($url)->assertJsonPath('data.tutup_otomatis', '2026-12-29 08:15');
        $this->patchJson("$url/timer", ['durasi_menit' => null])->assertOk();
        $this->travel(1)->hours();
        $this->getJson($url)->assertJsonPath('data.status', 'aktif');

        $this->patchJson("$url/timer", ['durasi_menit' => 0])->assertStatus(422);
        $this->patchJson("$url/timer", ['durasi_menit' => 10])->assertOk();
        $this->travel(11)->minutes();
        $this->getJson($url)->assertJsonPath('data.status', 'ditutup');
        $this->assertSame('09:10', AttendanceSession::find($id)->end_time->format('H:i'));
        $this->patchJson("$url/timer", ['durasi_menit' => 10])->assertStatus(422);
    }
}
