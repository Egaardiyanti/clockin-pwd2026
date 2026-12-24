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
use Illuminate\Support\Facades\DB;

// Data dummy 5 dosen beserta kelas, jadwal, dan presensi (khusus lokal)
class LimaDosenSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(fn () => $this->isi());
    }

    private function isi(): void
    {
        // email, password, nidn, nama, kode MK, nama MK, hari, mulai, selesai, ruangan,
        // tanggal pertemuan pertama, pola hadir mahasiswa 1-5 (1 = hadir)
        $data = [
            ['dosendatmin@gmail.com', 'datmin123', 'DEMO-D11', 'Dosen Data Mining',
                'DEMO-DM', 'Data Mining', 'Senin', '13:00', '15:30', 'Lab 2',
                '2026-11-30', ['1111', '1111', '1101', '1011', '1100']],
            ['dosenpwd@gmail.com', 'pwd123', 'DEMO-D12', 'Dosen Pemrograman Web Dinamis',
                'DEMO-PWD', 'Pemrograman Web Dinamis', 'Kamis', '08:00', '10:30', 'Lab 1',
                '2026-11-26', ['1111', '1111', '1111', '1110', '1000']],
            ['dosenrpl@gmail.com', 'rpl123', 'DEMO-D13', 'Dosen Rekayasa Perangkat Lunak',
                'DEMO-RPL', 'Rekayasa Perangkat Lunak', 'Selasa', '08:00', '10:30', 'Ruang 201',
                '2026-12-01', ['1111', '1110', '1111', '1111', '1010']],
            ['dosenimk@gmail.com', 'imk123', 'DEMO-D14', 'Dosen Interaksi Manusia dan Komputer',
                'DEMO-IMK', 'Interaksi Manusia dan Komputer', 'Rabu', '10:30', '13:00', 'Ruang 202',
                '2026-12-02', ['1111', '1111', '1011', '1111', '0110']],
            ['dosengrafkom@gmail.com', 'grafkom123', 'DEMO-D15', 'Dosen Grafika Komputer',
                'DEMO-GK', 'Grafika Komputer', 'Jumat', '13:30', '16:00', 'Lab 3',
                '2026-11-27', ['1111', '1101', '1111', '1111', '1001']],
        ];

        // Memakai mahasiswa demo yang sudah ada (dicari lewat NIM)
        $students = collect(range(1, 5))->map(fn ($i) => User::firstOrCreate(
            ['nim' => "DEMO-M0$i"],
            [
                'nama' => "Mahasiswa Contoh $i", 'email' => "mhs$i@clockin.com",
                'password' => 'password_mhs', 'role' => 'mahasiswa', 'status' => true,
            ]
        ));

        $location = Location::firstOrCreate(['nama_lokasi' => 'Lokasi Contoh'], [
            'latitude' => -7.8332, 'longitude' => 110.3831, 'radius' => 100,
        ]);

        foreach ($data as [$email, $password, $nidn, $nama, $kode, $mk, $hari,
            $mulai, $selesai, $ruangan, $pertama, $pola]) {
            // Password otomatis di-hash oleh model User
            $dosen = User::updateOrCreate(['email' => $email], [
                'nama' => $nama, 'nim' => null, 'nidn' => $nidn,
                'password' => $password, 'role' => 'dosen', 'status' => true,
            ]);

            $course = Course::firstOrCreate(['kode_mata_kuliah' => $kode], [
                'nama_mata_kuliah' => $mk, 'sks' => 3,
            ]);

            // Kelas PWD - A yang sudah ada dipindahkan ke dosenpwd
            $class = ClassRoom::updateOrCreate(
                ['course_id' => $course->id, 'nama_kelas' => 'A'],
                ['lecturer_id' => $dosen->id]
            );

            foreach ($students as $student) {
                ClassMember::firstOrCreate(['class_id' => $class->id, 'student_id' => $student->id]);
            }

            $schedule = Schedule::updateOrCreate(['class_id' => $class->id], [
                'location_id' => $location->id, 'hari' => $hari,
                'jam_mulai' => $mulai, 'jam_selesai' => $selesai, 'ruangan' => $ruangan,
            ]);

            if (AttendanceSession::where('class_id', $class->id)->exists()) {
                AttendanceSession::where('class_id', $class->id)->update(['lecturer_id' => $dosen->id]);
                continue;
            }

            for ($minggu = 0; $minggu < 4; $minggu++) {
                $start = now()->parse("$pertama $mulai")->addWeeks($minggu);
                $session = AttendanceSession::create([
                    'class_id' => $class->id, 'schedule_id' => $schedule->id,
                    'lecturer_id' => $dosen->id, 'location_id' => $location->id,
                    'start_time' => $start, 'end_time' => $start->copy()->addMinutes(150),
                    'status' => 'ditutup',
                ]);

                foreach ($students as $i => $student) {
                    if ($pola[$i][$minggu] !== '1') {
                        continue;
                    }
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
}
