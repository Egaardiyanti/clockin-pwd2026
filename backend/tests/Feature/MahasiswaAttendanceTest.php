<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\AttendanceSession;
use App\Models\ClassMember;
use App\Models\ClassRoom;
use App\Models\Course;
use App\Models\Location;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MahasiswaAttendanceTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_can_list_active_sessions_in_their_classes(): void
    {
        [$student, $session] = $this->makeStudentSession();
        $closedSession = $this->makeSession($session->class_id, 'ditutup');

        $this->actingAs($student, 'api')
            ->getJson('/api/mahasiswa/attendance-sessions')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $session->id)
            ->assertJsonPath('data.0.kelas', 'Mata Kuliah Uji - A')
            ->assertJsonPath('data.0.sudah_presensi', false);

        $this->assertNotSame($session->id, $closedSession->id);
    }

    public function test_student_can_submit_a_photo_from_inside_the_location_radius(): void
    {
        Storage::fake('public');
        [$student, $session, $location] = $this->makeStudentSession();

        $response = $this->actingAs($student, 'api')
            ->post("/api/mahasiswa/attendance-sessions/{$session->id}/presensi", [
                'foto' => $this->fakePhoto(),
                'latitude' => $location->latitude,
                'longitude' => $location->longitude,
                'accuracy_meter' => 12,
            ], ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonPath('data.status', 'hadir')
            ->assertJsonPath('data.distance_meter', 0);

        $attendance = Attendance::where('session_id', $session->id)
            ->where('student_id', $student->id)
            ->firstOrFail();

        Storage::disk('public')->assertExists($attendance->photo_path);
        $this->assertSame('hadir', $response->json('data.status'));
    }

    public function test_student_cannot_submit_attendance_outside_the_location_radius(): void
    {
        Storage::fake('public');
        [$student, $session] = $this->makeStudentSession();

        $this->actingAs($student, 'api')
            ->post("/api/mahasiswa/attendance-sessions/{$session->id}/presensi", [
                'foto' => $this->fakePhoto(),
                'latitude' => 0,
                'longitude' => 0,
                'accuracy_meter' => 12,
            ], ['Accept' => 'application/json'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('lokasi');

        $this->assertDatabaseCount('attendances', 0);
    }

    public function test_student_history_returns_a_viewable_url_for_uploaded_selfie(): void
    {
        Storage::fake('public');
        [$student, $session, $location] = $this->makeStudentSession();
        $photoPath = 'attendance-photos/selfie.png';
        Storage::disk('public')->put($photoPath, 'test selfie');

        Attendance::create([
            'session_id' => $session->id,
            'student_id' => $student->id,
            'photo_path' => $photoPath,
            'latitude' => $location->latitude,
            'longitude' => $location->longitude,
            'accuracy_meter' => 10,
            'distance_meter' => 0,
            'attendance_time' => now(),
            'status' => 'hadir',
        ]);

        $this->actingAs($student, 'api')
            ->getJson('/api/mahasiswa/history')
            ->assertOk()
            ->assertJsonPath('data.0.foto', '/storage/'.$photoPath);
    }

    public function test_student_history_does_not_link_to_a_missing_selfie_file(): void
    {
        Storage::fake('public');
        [$student, $session, $location] = $this->makeStudentSession();

        Attendance::create([
            'session_id' => $session->id,
            'student_id' => $student->id,
            'photo_path' => 'attendance-photos/missing.png',
            'latitude' => $location->latitude,
            'longitude' => $location->longitude,
            'accuracy_meter' => 10,
            'distance_meter' => 0,
            'attendance_time' => now(),
            'status' => 'hadir',
        ]);

        $this->actingAs($student, 'api')
            ->getJson('/api/mahasiswa/history')
            ->assertOk()
            ->assertJsonPath('data.0.foto', null);
    }

    private function makeStudentSession(): array
    {
        $student = User::create([
            'nama' => 'Mahasiswa Penguji',
            'email' => 'mahasiswa@example.test',
            'password' => 'password',
            'role' => 'mahasiswa',
        ]);
        $lecturer = User::create([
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
        $class = ClassRoom::create([
            'course_id' => $course->id,
            'lecturer_id' => $lecturer->id,
            'nama_kelas' => 'A',
        ]);
        ClassMember::create([
            'class_id' => $class->id,
            'student_id' => $student->id,
        ]);
        $location = Location::create([
            'nama_lokasi' => 'Kampus',
            'latitude' => -7.797,
            'longitude' => 110.371,
            'radius' => 100,
        ]);

        return [$student, $this->makeSession($class->id), $location];
    }

    private function makeSession(int $classId, string $status = 'aktif'): AttendanceSession
    {
        $class = ClassRoom::findOrFail($classId);
        $location = Location::firstOrFail();

        return AttendanceSession::create([
            'class_id' => $class->id,
            'schedule_id' => null,
            'lecturer_id' => $class->lecturer_id,
            'location_id' => $location->id,
            'start_time' => now(),
            'status' => $status,
        ]);
    }

    private function fakePhoto(): UploadedFile
    {
        $content = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC');

        return UploadedFile::fake()->createWithContent('selfie.png', $content);
    }
}
