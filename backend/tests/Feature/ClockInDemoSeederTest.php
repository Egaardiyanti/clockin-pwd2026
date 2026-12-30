<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\AttendanceSession;
use App\Models\ClassMember;
use App\Models\ClassRoom;
use App\Models\Course;
use App\Models\Location;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ClockInDemoSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_all_seeder_entry_points_are_repeatable(): void
    {
        $this->seed(\Database\Seeders\DatabaseSeeder::class);
        $this->seed(\Database\Seeders\DosenDemoSeeder::class);
        $this->seed(\Database\Seeders\PresensiSeeder::class);
        $this->seed(\Database\Seeders\IsiKelasSeeder::class);

        $this->assertSame(42, User::count());
        $this->assertSame(11, Course::count());
        $this->assertSame(22, ClassRoom::count());
        $this->assertSame(2, Location::count());
        $this->assertSame(22, Schedule::count());
        $this->assertSame(330, ClassMember::count());
        $this->assertSame(176, AttendanceSession::count());
        $this->assertSame(1848, Attendance::count());

        $this->assertSame(0, ClassRoom::whereDoesntHave('course')->count());
        $this->assertSame(0, ClassRoom::whereDoesntHave('lecturer')->count());
        $this->assertSame(0, Schedule::whereDoesntHave('classRoom')->count());
        $this->assertSame(0, Schedule::whereDoesntHave('location')->count());
        $this->assertSame(0, AttendanceSession::whereDoesntHave('classRoom')->count());
        $this->assertSame(0, AttendanceSession::whereDoesntHave('schedule')->count());
        $this->assertSame(0, Attendance::whereDoesntHave('session')->count());
        $this->assertSame(0, Attendance::whereDoesntHave('student')->count());

        $this->assertTrue(Hash::check(
            'ClockIn123!',
            User::where('email', 'admin@demo.clockin.test')->firstOrFail()->password,
        ));

        $this->assertNoScheduleConflicts();

        $this->seed(\Database\Seeders\DosenDemoSeeder::class);
        $this->assertSame(42, User::count());
        $this->assertSame(11, Course::count());
        $this->assertSame(22, ClassRoom::count());
        $this->assertSame(176, AttendanceSession::count());
        $this->assertSame(1848, Attendance::count());
    }

    public function test_seeded_admin_can_login_and_open_admin_dashboard(): void
    {
        $this->assertRoleCanLoginAndOpenDashboard(
            'admin@demo.clockin.test',
            'admin',
            '/api/admin/dashboard',
        );
    }

    public function test_seeded_lecturer_can_login_and_open_lecturer_dashboard(): void
    {
        $this->assertRoleCanLoginAndOpenDashboard(
            'dosen01@demo.clockin.test',
            'dosen',
            '/api/dosen/dashboard',
        );
    }

    public function test_seeded_student_can_login_and_open_student_dashboard(): void
    {
        $this->assertRoleCanLoginAndOpenDashboard(
            'mahasiswa01@demo.clockin.test',
            'mahasiswa',
            '/api/mahasiswa/dashboard',
        );
    }

    public function test_seeder_preserves_unrelated_existing_records(): void
    {
        $existingUser = User::create([
            'nama' => 'Pengguna Lokal yang Sudah Ada',
            'email' => 'existing@local.test',
            'password' => 'password-lokal',
            'role' => 'admin',
            'status' => true,
        ]);
        $existingCourse = Course::create([
            'kode_mata_kuliah' => 'LOCAL-COURSE-01',
            'nama_mata_kuliah' => 'Mata Kuliah Lokal',
            'sks' => 2,
        ]);
        $existingLocation = Location::create([
            'nama_lokasi' => 'Gedung Lokal yang Sudah Ada',
            'latitude' => -7.0,
            'longitude' => 110.0,
            'radius' => 50,
        ]);

        $this->seed(\Database\Seeders\ClockInDemoSeeder::class);

        $this->assertDatabaseHas('users', ['id' => $existingUser->id]);
        $this->assertDatabaseHas('courses', ['id' => $existingCourse->id]);
        $this->assertDatabaseHas('locations', ['id' => $existingLocation->id]);
    }

    private function assertNoScheduleConflicts(): void
    {
        $schedules = Schedule::with('classRoom')->get();

        foreach ($schedules as $index => $schedule) {
            foreach ($schedules->skip($index + 1) as $other) {
                if ($schedule->hari !== $other->hari) {
                    continue;
                }

                $start = $this->minutes($schedule->jam_mulai);
                $end = $this->minutes($schedule->jam_selesai);
                $otherStart = $this->minutes($other->jam_mulai);
                $otherEnd = $this->minutes($other->jam_selesai);
                $overlaps = $start < $otherEnd && $otherStart < $end;
                $sameRoom = $schedule->ruangan === $other->ruangan;
                $sameLecturer = $schedule->classRoom->lecturer_id === $other->classRoom->lecturer_id;

                $this->assertFalse(
                    $overlaps && ($sameRoom || $sameLecturer),
                    "Conflicting schedules found on {$schedule->hari}.",
                );
            }
        }
    }

    private function assertRoleCanLoginAndOpenDashboard(string $email, string $role, string $dashboard): void
    {
        config(['jwt.secret' => str_repeat('t', 64)]);
        $this->seed(\Database\Seeders\ClockInDemoSeeder::class);

        $login = $this->postJson('/api/login', [
            'email' => $email,
            'password' => 'ClockIn123!',
        ])->assertOk()->assertJsonPath('data.user.role', $role);

        $this->withToken($login->json('data.access_token'))
            ->getJson($dashboard)
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    private function minutes(string $time): int
    {
        [$hour, $minute] = array_map('intval', explode(':', $time));

        return ($hour * 60) + $minute;
    }
}
