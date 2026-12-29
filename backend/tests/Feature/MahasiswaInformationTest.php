<?php

namespace Tests\Feature;

use App\Models\Announcement;
use App\Models\ClassMember;
use App\Models\ClassRoom;
use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MahasiswaInformationTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_only_sees_information_from_their_classes(): void
    {
        $dosen = User::create(['nama' => 'dosen', 'email' => 'dosen@uji.test', 'password' => 'rahasia123', 'role' => 'dosen', 'status' => true]);
        $mahasiswa = User::create(['nama' => 'mahasiswa', 'email' => 'mahasiswa@uji.test', 'password' => 'rahasia123', 'role' => 'mahasiswa', 'status' => true]);
        $course = Course::create(['kode_mata_kuliah' => 'UJI1', 'nama_mata_kuliah' => 'Uji', 'sks' => 2]);
        [$diikuti, $lain] = collect(['A', 'B'])->map(fn ($n) => ClassRoom::create([
            'course_id' => $course->id, 'lecturer_id' => $dosen->id, 'nama_kelas' => $n,
        ]))->all();
        ClassMember::create(['class_id' => $diikuti->id, 'student_id' => $mahasiswa->id]);

        foreach ([$diikuti, $lain] as $kelas) {
            Announcement::create(['class_id' => $kelas->id, 'jenis' => 'pengumuman', 'isi' => "Halo {$kelas->nama_kelas}"]);
        }

        $this->actingAs($mahasiswa, 'api')
            ->getJson('/api/mahasiswa/information')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.pengumuman.0.isi', 'Halo A');
    }
}
