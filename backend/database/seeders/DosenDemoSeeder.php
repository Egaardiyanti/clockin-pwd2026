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
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// Data contoh bagian dosen (khusus lokal). Aman dijalankan berulang.
class DosenDemoSeeder extends Seeder
{
    // Nama, NIDN, dan koordinat di bawah hanya contoh, silakan diganti
    private const DOSEN = [
        // kunci => [email, password, nama, nidn, kode MK, nama MK]
        'pwd' => ['pwd@gmail.com', 'pwd123', 'Dosen Pemrograman Web Dinamis', 'DEMO-D01', 'DEMO-PWD', 'Pemrograman Web Dinamis'],
        'bda' => ['bda@gmail.com', 'bda123', 'Dosen Basis Data', 'DEMO-D02', 'DEMO-BDA', 'Basis Data'],
        'alpro' => ['alpro@gmail.com', 'alpro123', 'Dosen Algoritma Pemrograman', 'DEMO-D03', 'DEMO-ALPRO', 'Algoritma Pemrograman'],
        'jarkom' => ['jarkom@gmail.com', 'jarkom123', 'Dosen Jaringan Komputer', 'DEMO-D04', 'DEMO-JARKOM', 'Jaringan Komputer'],
        'rpl' => ['rpl@gmail.com', 'rpl123', 'Dosen Rekayasa Perangkat Lunak', 'DEMO-D05', 'DEMO-RPL', 'Rekayasa Perangkat Lunak'],
    ];

    private const LOKASI = [
        'Gedung A' => [-7.8332, 110.3831],
        'Gedung B' => [-7.8336, 110.3836],
    ];

    private const JADWAL = [
        // hari, mulai, selesai, matkul, kelas, ruangan, lokasi
        ['Senin', '08:00', '10:00', 'pwd', 'TI-3A', 'R.201', 'Gedung B'],
        ['Senin', '10:00', '12:00', 'bda', 'TI-3B', 'R.105', 'Gedung A'],
        ['Selasa', '08:00', '10:00', 'alpro', 'TI-3A', 'R.101', 'Gedung A'],
        ['Selasa', '10:00', '12:00', 'jarkom', 'TI-3B', 'Lab Jaringan', 'Gedung B'],
        ['Rabu', '08:00', '10:00', 'rpl', 'TI-3A', 'R.102', 'Gedung A'],
        ['Rabu', '13:00', '15:00', 'pwd', 'TI-3B', 'R.201', 'Gedung B'],
        ['Kamis', '08:00', '10:00', 'bda', 'TI-3A', 'R.105', 'Gedung A'],
        ['Kamis', '10:00', '12:00', 'alpro', 'TI-3B', 'R.101', 'Gedung A'],
        ['Jumat', '08:00', '10:00', 'jarkom', 'TI-3A', 'Lab Jaringan', 'Gedung B'],
        ['Jumat', '13:00', '15:00', 'rpl', 'TI-3B', 'R.102', 'Gedung A'],
    ];

    private const MAHASISWA = [
        'TI-3A' => ['Andi', 'Budi', 'Siti', 'Dewi', 'Eko', 'Fajar'],
        'TI-3B' => ['Gita', 'Hadi', 'Indah', 'Joko', 'Kartika', 'Lukman'],
    ];

    // Data demo versi sebelumnya yang dibersihkan
    private const EMAIL_LAMA = [
        'dosen@clockin.com', 'dosendatmin@gmail.com', 'dosenpwd@gmail.com',
        'dosenrpl@gmail.com', 'dosenimk@gmail.com', 'dosengrafkom@gmail.com',
    ];

    // Pola hadir 8 pertemuan (1 = hadir), satu baris per mahasiswa
    private const POLA = [
        '11111101', '11111111', '11010101', '11111111', '11101111', '10111011',
    ];

    private const HARI = [
        'Senin' => Carbon::MONDAY, 'Selasa' => Carbon::TUESDAY, 'Rabu' => Carbon::WEDNESDAY,
        'Kamis' => Carbon::THURSDAY, 'Jumat' => Carbon::FRIDAY,
    ];

    public function run(): void
    {
        DB::transaction(function () {
            $this->bersihkanDataLama();
            $this->isi();
        });
    }

    private function bersihkanDataLama(): void
    {
        // Kelas, jadwal, sesi, dan presensi milik akun ini ikut terhapus (cascade)
        User::whereIn('email', self::EMAIL_LAMA)->where('nidn', 'like', 'DEMO-%')->delete();

        Course::whereIn('kode_mata_kuliah', ['DEMO-DM', 'DEMO-IMK', 'DEMO-GK'])
            ->whereNotIn('id', ClassRoom::select('course_id'))
            ->delete();

        Location::where('nama_lokasi', 'Lokasi Contoh')
            ->whereNotIn('id', Schedule::select('location_id'))
            ->whereNotIn('id', AttendanceSession::select('location_id'))
            ->delete();
    }

    private function isi(): void
    {
        $dosen = [];
        $course = [];
        foreach (self::DOSEN as $kunci => [$email, $password, $nama, $nidn, $kode, $mk]) {
            // Password otomatis di-hash oleh cast 'hashed' pada model User
            $dosen[$kunci] = User::updateOrCreate(['email' => $email], [
                'nama' => $nama, 'nidn' => $nidn, 'password' => $password,
                'role' => 'dosen', 'status' => true,
            ]);
            $course[$kunci] = Course::firstOrCreate(
                ['kode_mata_kuliah' => $kode],
                ['nama_mata_kuliah' => $mk, 'sks' => 3]
            );
        }

        $lokasi = [];
        foreach (self::LOKASI as $nama => [$lat, $lng]) {
            $lokasi[$nama] = Location::firstOrCreate(
                ['nama_lokasi' => $nama],
                ['latitude' => $lat, 'longitude' => $lng, 'radius' => 100]
            );
        }

        $mahasiswa = [];
        $nomor = 0;
        foreach (self::MAHASISWA as $kelas => $daftar) {
            foreach ($daftar as $nama) {
                $nomor++;
                // mhs1@clockin.com dst. dipertahankan agar login mahasiswa lama tetap bisa
                $mahasiswa[$kelas][] = User::firstOrCreate(['email' => "mhs$nomor@clockin.com"], [
                    'nama' => $nama, 'nim' => sprintf('DEMO-M%02d', $nomor),
                    'password' => 'password_mhs', 'role' => 'mahasiswa', 'status' => true,
                ]);
            }
        }

        foreach (self::JADWAL as [$hari, $mulai, $selesai, $mk, $namaKelas, $ruangan, $gedung]) {
            $kelas = ClassRoom::firstOrCreate([
                'course_id' => $course[$mk]->id,
                'lecturer_id' => $dosen[$mk]->id,
                'nama_kelas' => $namaKelas,
            ]);

            foreach ($mahasiswa[$namaKelas] as $m) {
                ClassMember::firstOrCreate(['class_id' => $kelas->id, 'student_id' => $m->id]);
            }

            $jadwal = Schedule::updateOrCreate(['class_id' => $kelas->id, 'hari' => $hari], [
                'location_id' => $lokasi[$gedung]->id,
                'jam_mulai' => $mulai, 'jam_selesai' => $selesai, 'ruangan' => $ruangan,
            ]);

            $this->buatRiwayat($jadwal, $kelas, $mahasiswa[$namaKelas]);
        }
    }

    // 8 pertemuan sebelum hari ini. Hari ini dikosongkan supaya Buka Sesi bisa dicoba.
    private function buatRiwayat(Schedule $jadwal, ClassRoom $kelas, array $mahasiswa): void
    {
        if (AttendanceSession::where('class_id', $kelas->id)->exists()) {
            return;
        }

        $terakhir = today()->previous(self::HARI[$jadwal->hari]);
        $lokasi = Location::findOrFail($jadwal->location_id);

        for ($i = 0; $i < 8; $i++) {
            $mulai = $terakhir->copy()->subWeeks(7 - $i)->setTimeFromTimeString($jadwal->jam_mulai);
            $sesi = AttendanceSession::create([
                'class_id' => $kelas->id, 'schedule_id' => $jadwal->id,
                'lecturer_id' => $kelas->lecturer_id, 'location_id' => $lokasi->id,
                'start_time' => $mulai,
                'end_time' => $mulai->copy()->setTimeFromTimeString($jadwal->jam_selesai),
                'status' => 'ditutup',
            ]);

            foreach ($mahasiswa as $urutan => $m) {
                if (self::POLA[$urutan][$i] !== '1') {
                    continue;
                }
                Attendance::create([
                    'session_id' => $sesi->id, 'student_id' => $m->id,
                    'photo_path' => 'demo/tanpa-foto.jpg', // sengaja tidak ada berkasnya
                    'latitude' => $lokasi->latitude, 'longitude' => $lokasi->longitude,
                    'accuracy_meter' => 8, 'distance_meter' => 12,
                    'attendance_time' => $mulai->copy()->addMinutes(2 + $urutan), 'status' => 'hadir',
                ]);
            }
        }
    }
}
