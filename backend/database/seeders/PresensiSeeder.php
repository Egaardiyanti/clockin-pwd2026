<?php

namespace Database\Seeders;

use App\Models\ClassMember;
use App\Models\ClassRoom;
use App\Models\Course;
use App\Models\Location;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// Data contoh: 10 dosen, 30 mahasiswa, 11 kelas. Aman dijalankan ulang.
class PresensiSeeder extends Seeder
{
    private const DOSEN = [
        1 => 'Andi Pratama', 'Sinta Lestari', 'Budi Santoso', 'Dewi Anggraini', 'Eko Nugroho',
        'Fitri Handayani', 'Gilang Ramadhan', 'Hesti Wulandari', 'Irfan Hakim', 'Joko Susilo',
    ];

    private const MAHASISWA = [
        'Aditya', 'Aisyah', 'Bagas', 'Bella', 'Cahyo', 'Citra', 'Dimas', 'Dinda', 'Fajar', 'Farah',
        'Galih', 'Gita', 'Hafiz', 'Hana', 'Ilham', 'Indah', 'Krisna', 'Kirana', 'Lukman', 'Laras',
        'Maulana', 'Maya', 'Nanda', 'Nabila', 'Rizky', 'Rani', 'Satria', 'Salsa', 'Wahyu', 'Wulan',
    ];

    // [dosen, kode, mata kuliah, kelas, hari, mulai, selesai, ruangan]
    private const JADWAL = [
        [1, 'IF101', 'Basis Data', 'A', 'Senin', '08:00', '09:40', 'R.101'],
        [1, 'IF101', 'Basis Data', 'B', 'Senin', '10:00', '11:40', 'R.102'],
        [2, 'IF102', 'Pemrograman Web', 'A', 'Senin', '13:00', '14:40', 'Lab 1'],
        [3, 'IF103', 'Jaringan Komputer', 'B', 'Selasa', '08:00', '09:40', 'Lab 2'],
        [4, 'IF104', 'Struktur Data', 'A', 'Selasa', '10:00', '11:40', 'R.103'],
        [5, 'IF105', 'Sistem Operasi', 'B', 'Rabu', '08:00', '09:40', 'R.104'],
        [6, 'IF106', 'Rekayasa Perangkat Lunak', 'A', 'Rabu', '10:00', '11:40', 'R.201'],
        [7, 'IF107', 'Interaksi Manusia dan Komputer', 'B', 'Kamis', '08:00', '09:40', 'R.202'],
        [8, 'IF108', 'Kecerdasan Buatan', 'A', 'Kamis', '13:00', '14:40', 'R.203'],
        [9, 'IF109', 'Statistika', 'B', 'Jumat', '08:00', '09:40', 'R.204'],
        [10, 'IF110', 'Matematika Diskrit', 'A', 'Jumat', '13:00', '14:40', 'R.205'],
    ];

    public function run(): void
    {
        DB::transaction(function () {
            // Memakai lokasi pertama yang sudah ada. Koordinat cadangan hanya perkiraan.
            $lokasi = Location::orderBy('id')->first() ?? Location::create([
                'nama_lokasi' => 'Kampus UAD', 'latitude' => -7.8332, 'longitude' => 110.3830, 'radius' => 100,
            ]);

            $dosen = [];
            foreach (self::DOSEN as $i => $nama) {
                $dosen[$i] = User::firstOrCreate(['email' => sprintf('dosen%02d@demo.clockin.test', $i)], [
                    'nama' => $nama, 'nidn' => sprintf('99000000%02d', $i),
                    'password' => 'demo12345', 'role' => 'dosen', 'status' => true,
                ]);
            }

            // 15 mahasiswa pertama kelas A, sisanya kelas B
            $mahasiswa = [];
            foreach (self::MAHASISWA as $i => $nama) {
                $no = $i + 1;
                $mahasiswa[$i < 15 ? 'A' : 'B'][] = User::firstOrCreate(['email' => sprintf('mhs%02d@demo.clockin.test', $no)], [
                    'nama' => $nama, 'nim' => sprintf('24000990%02d', $no),
                    'password' => 'demo12345', 'role' => 'mahasiswa', 'status' => true,
                ]);
            }

            foreach (self::JADWAL as [$d, $kode, $mk, $rombel, $hari, $mulai, $selesai, $ruangan]) {
                $course = Course::firstOrCreate(['kode_mata_kuliah' => $kode], ['nama_mata_kuliah' => $mk, 'sks' => 2]);
                $kelas = ClassRoom::firstOrCreate([
                    'course_id' => $course->id, 'lecturer_id' => $dosen[$d]->id, 'nama_kelas' => $rombel,
                ]);

                foreach ($mahasiswa[$rombel] as $m) {
                    ClassMember::firstOrCreate(['class_id' => $kelas->id, 'student_id' => $m->id]);
                }

                Schedule::firstOrCreate(['class_id' => $kelas->id, 'hari' => $hari], [
                    'location_id' => $lokasi->id, 'jam_mulai' => $mulai,
                    'jam_selesai' => $selesai, 'ruangan' => $ruangan,
                ]);
            }
        });
    }
}
