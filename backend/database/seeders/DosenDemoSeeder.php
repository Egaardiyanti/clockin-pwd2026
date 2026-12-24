<?php

namespace Database\Seeders;

use App\Models\Attendance;
use App\Models\AttendanceSession;
use App\Models\ClassMember;
use App\Models\ClassRoom;
use App\Models\Course;
use App\Models\Location;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Database\Seeder;

// Data contoh untuk uji coba dashboard dosen (khusus lokal)
class DosenDemoSeeder extends Seeder
{
    public function run(): void
    {
        // Password otomatis di-hash oleh model User
        $dosen = User::firstOrCreate(['email' => 'dosen@clockin.com'], [
            'nama' => 'Dosen Contoh', 'nidn' => 'DEMO-D01',
            'password' => 'password_dosen', 'role' => 'dosen', 'status' => true,
        ]);

        $students = collect(range(1, 5))->map(fn ($i) => User::firstOrCreate(
            ['email' => "mhs$i@clockin.com"],
            [
                'nama' => "Mahasiswa Contoh $i", 'nim' => "DEMO-M0$i",
                'password' => 'password_mhs', 'role' => 'mahasiswa', 'status' => true,
            ]
        ));

        $course = Course::firstOrCreate(['kode_mata_kuliah' => 'DEMO-PWD'], [
            'nama_mata_kuliah' => 'Pemrograman Web Dinamis', 'sks' => 3,
        ]);

        $location = Location::firstOrCreate(['nama_lokasi' => 'Lokasi Contoh'], [
            'latitude' => -7.8332, 'longitude' => 110.3831, 'radius' => 100,
        ]);

        $class = ClassRoom::firstOrCreate(
            ['course_id' => $course->id, 'lecturer_id' => $dosen->id, 'nama_kelas' => 'A']
        );

        foreach ($students as $student) {
            ClassMember::firstOrCreate(['class_id' => $class->id, 'student_id' => $student->id]);
        }

        // Jadwal dibuat untuk hari saat seeder dijalankan
        $hari = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][now()->dayOfWeek];
        $schedule = Schedule::firstOrCreate(['class_id' => $class->id], [
            'location_id' => $location->id, 'hari' => $hari,
            'jam_mulai' => '08:00', 'jam_selesai' => '10:30', 'ruangan' => 'Lab 1',
        ]);

        // 4 pertemuan yang sudah ditutup: hadir 5, 4, 4, dan 3 orang
        if (AttendanceSession::where('class_id', $class->id)->exists()) {
            return;
        }

        foreach ([5, 4, 4, 3] as $index => $jumlahHadir) {
            $start = now()->subWeeks(4 - $index)->setTime(8, 0);
            $session = AttendanceSession::create([
                'class_id' => $class->id, 'schedule_id' => $schedule->id,
                'lecturer_id' => $dosen->id, 'location_id' => $location->id,
                'start_time' => $start, 'end_time' => $start->copy()->addMinutes(150),
                'status' => 'ditutup',
            ]);

            foreach ($students->take($jumlahHadir) as $student) {
                Attendance::create([
                    'session_id' => $session->id, 'student_id' => $student->id,
                    'photo_path' => 'demo/tanpa-foto.jpg',
                    'latitude' => $location->latitude, 'longitude' => $location->longitude,
                    'accuracy_meter' => 10, 'distance_meter' => 5,
                    'attendance_time' => $start->copy()->addMinutes(5), 'status' => 'hadir',
                ]);
            }
        }
    }
}
