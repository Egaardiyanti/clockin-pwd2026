<?php

namespace Database\Seeders;

use App\Models\Agenda;
use App\Models\Announcement;
use App\Models\Attendance;
use App\Models\AttendanceSession;
use App\Models\ClassMember;
use App\Models\ClassRoom;
use App\Models\Course;
use App\Models\Location;
use App\Models\Schedule;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class ClockInDemoSeeder extends Seeder
{
    private const PASSWORD = 'ClockIn123!';

    private const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];

    private const TIME_SLOTS = [
        ['08:00', '09:40'],
        ['10:00', '11:40'],
        ['13:00', '14:40'],
        ['15:00', '16:40'],
        ['17:00', '18:40'],
    ];

    private const ROOMS = [
        'Ruang 101',
        'Ruang 102',
        'Ruang 201',
        'Laboratorium Komputer 1',
        'Laboratorium Jaringan 1',
    ];

    private const COURSES = [
        ['SIM-IF-301', 'Basis Data'],
        ['SIM-IF-302', 'Pemrograman Web Dinamis'],
        ['SIM-IF-303', 'Jaringan Komputer'],
        ['SIM-IF-304', 'Struktur Data'],
        ['SIM-IF-305', 'Sistem Operasi'],
        ['SIM-IF-306', 'Rekayasa Perangkat Lunak'],
        ['SIM-IF-307', 'Interaksi Manusia dan Komputer'],
        ['SIM-IF-308', 'Kecerdasan Buatan'],
        ['SIM-IF-309', 'Statistika'],
        ['SIM-IF-310', 'Matematika Diskrit'],
        ['SIM-IF-311', 'Algoritma Pemrograman'],
    ];

    private const LECTURERS = [
        'Arif Nugraha',
        'Nadia Puspitasari',
        'Bagus Wicaksono',
        'Ratih Purnamasari',
        'Dimas Pranata',
        'Citra Maharani',
        'Fajar Nugroho',
        'Sinta Wulandari',
        'Rendra Saputra',
        'Maya Lestari',
        'Yoga Kurniawan',
    ];

    private const STUDENTS = [
        'Aditya Mahardika',
        'Aisyah Nuraini',
        'Bagas Pratama',
        'Bella Permatasari',
        'Cahyo Ramadhan',
        'Citra Lestari',
        'Dimas Arya Putra',
        'Dinda Maharani',
        'Fajar Hidayat',
        'Farah Nabila',
        'Galih Wicaksono',
        'Gita Puspitasari',
        'Hafiz Firmansyah',
        'Hana Safitri',
        'Ilham Maulana',
        'Indah Permatasari',
        'Krisna Aditya',
        'Kirana Putri',
        'Lukman Hakim',
        'Laras Ayuningtyas',
        'Maulana Rizky',
        'Maya Anggraini',
        'Nanda Saputra',
        'Nabila Khairunnisa',
        'Rizky Firmansyah',
        'Rani Oktaviani',
        'Satria Wibowo',
        'Salsa Amelia',
        'Wahyu Setiawan',
        'Wulan Sari',
    ];

    public function run(): void
    {
        if (app()->environment('production')) {
            throw new RuntimeException('ClockIn demo seeders must not be run in production.');
        }

        DB::transaction(function (): void {
            $passwordHash = Hash::make(self::PASSWORD);
            $admin = $this->seedAdmin($passwordHash);
            $lecturers = $this->seedLecturers($passwordHash);
            $students = $this->seedStudents($passwordHash);
            $locations = $this->seedLocations();

            $slot = 0;
            foreach (self::COURSES as $index => [$code, $name]) {
                $course = Course::updateOrCreate(
                    ['kode_mata_kuliah' => $code],
                    ['nama_mata_kuliah' => $name, 'sks' => 3],
                );

                foreach (['A', 'B'] as $cohort) {
                    $className = "Informatika Semester 3 Kelas {$cohort}";
                    $class = ClassRoom::updateOrCreate(
                        ['course_id' => $course->id, 'nama_kelas' => $className],
                        ['lecturer_id' => $lecturers[$index]->id],
                    );

                    $class->forceFill(['mode' => 'offline', 'link_pertemuan' => null])->save();

                    foreach ($students[$cohort] as $student) {
                        ClassMember::firstOrCreate([
                            'class_id' => $class->id,
                            'student_id' => $student->id,
                        ]);
                    }

                    $schedule = $this->seedSchedule($class, $locations, $slot++);
                    $this->seedClassInformation($class);
                    $this->seedHistory($class, $schedule, $students[$cohort], $locations);
                }
            }

            $this->command?->info(sprintf(
                'ClockIn simulation data seeded. Admin: %s; password: %s',
                $admin->email,
                self::PASSWORD,
            ));
        });
    }

    private function seedAdmin(string $passwordHash): User
    {
        return User::updateOrCreate(
            ['email' => 'admin@demo.clockin.test'],
            [
                'nama' => 'Nadira Putri Wibowo',
                'nim' => null,
                'nidn' => null,
                'password' => $passwordHash,
                'role' => 'admin',
                'status' => true,
            ],
        );
    }

    /**
     * @return list<User>
     */
    private function seedLecturers(string $passwordHash): array
    {
        $lecturers = [];

        foreach (self::LECTURERS as $index => $name) {
            $number = $index + 1;
            $lecturers[] = User::updateOrCreate(
                ['email' => sprintf('dosen%02d@demo.clockin.test', $number)],
                [
                    'nama' => $name,
                    'nim' => null,
                    'nidn' => sprintf('SIM-DOS-2026-%03d', $number),
                    'password' => $passwordHash,
                    'role' => 'dosen',
                    'status' => true,
                ],
            );
        }

        return $lecturers;
    }

    /**
     * @return array<string, list<User>>
     */
    private function seedStudents(string $passwordHash): array
    {
        $students = ['A' => [], 'B' => []];

        foreach (self::STUDENTS as $index => $name) {
            $number = $index + 1;
            $cohort = $index < 15 ? 'A' : 'B';
            $students[$cohort][] = User::updateOrCreate(
                ['email' => sprintf('mahasiswa%02d@demo.clockin.test', $number)],
                [
                    'nama' => $name,
                    'nim' => sprintf('SIM-MHS-2026-%03d', $number),
                    'nidn' => null,
                    'password' => $passwordHash,
                    'role' => 'mahasiswa',
                    'status' => true,
                ],
            );
        }

        return $students;
    }

    /**
     * @return list<Location>
     */
    private function seedLocations(): array
    {
        return [
            Location::updateOrCreate(
                ['nama_lokasi' => 'Gedung Simulasi A'],
                ['latitude' => -7.8332, 'longitude' => 110.3831, 'radius' => 100],
            ),
            Location::updateOrCreate(
                ['nama_lokasi' => 'Gedung Simulasi B'],
                ['latitude' => -7.8336, 'longitude' => 110.3836, 'radius' => 100],
            ),
        ];
    }

    /**
     * @param  list<Location>  $locations
     */
    private function seedSchedule(ClassRoom $class, array $locations, int $slot): Schedule
    {
        $dayIndex = intdiv($slot, count(self::TIME_SLOTS));
        $timeIndex = $slot % count(self::TIME_SLOTS);

        if (!isset(self::DAYS[$dayIndex])) {
            throw new RuntimeException('The demo schedule has more slots than weekdays.');
        }

        [$start, $end] = self::TIME_SLOTS[$timeIndex];

        return Schedule::firstOrCreate(
            ['class_id' => $class->id],
            [
                'location_id' => $locations[$slot % count($locations)]->id,
                'hari' => self::DAYS[$dayIndex],
                'jam_mulai' => $start,
                'jam_selesai' => $end,
                'ruangan' => self::ROOMS[$timeIndex],
            ],
        );
    }

    private function seedClassInformation(ClassRoom $class): void
    {
        Announcement::firstOrCreate(
            [
                'class_id' => $class->id,
                'jenis' => 'pengumuman',
                'isi' => 'Informasi perkuliahan ini merupakan data simulasi ClockIn.',
            ],
            ['tanggal' => '2026-11-03'],
        );

        Agenda::firstOrCreate(
            [
                'class_id' => $class->id,
                'judul' => 'Pengumpulan latihan perkuliahan simulasi',
            ],
            ['tenggat' => '2027-01-15'],
        );
    }

    /**
     * @param  list<User>  $students
     * @param  list<Location>  $locations
     */
    private function seedHistory(ClassRoom $class, Schedule $schedule, array $students, array $locations): void
    {
        $weekday = array_search($schedule->hari, self::DAYS, true);
        if ($weekday === false) {
            throw new RuntimeException("Unsupported demo schedule day: {$schedule->hari}");
        }

        $location = Location::findOrFail($schedule->location_id);
        $anchorMonday = CarbonImmutable::parse('2026-10-05');

        for ($week = 0; $week < 8; $week++) {
            $start = $anchorMonday
                ->addWeeks($week)
                ->addDays($weekday)
                ->setTimeFromTimeString((string) $schedule->jam_mulai);
            $end = $start->setTimeFromTimeString((string) $schedule->jam_selesai);

            $session = AttendanceSession::firstOrCreate(
                [
                    'class_id' => $class->id,
                    'schedule_id' => $schedule->id,
                    'start_time' => $start->toDateTimeString(),
                ],
                [
                    'lecturer_id' => $class->lecturer_id,
                    'location_id' => $location->id,
                    'end_time' => $end->toDateTimeString(),
                    'tutup_otomatis_pada' => null,
                    'status' => 'ditutup',
                ],
            );

            if ($session->wasRecentlyCreated) {
                $session->mode = 'offline';
                $session->save();
            }

            foreach ($students as $studentIndex => $student) {
                $regularlyAbsent = $studentIndex % 10 === 0;
                $rotatingAbsence = ($studentIndex + $week) % 5 === 0;

                if ($regularlyAbsent || $rotatingAbsence) {
                    continue;
                }

                Attendance::firstOrCreate(
                    ['session_id' => $session->id, 'student_id' => $student->id],
                    [
                        'photo_path' => '',
                        'latitude' => $location->latitude,
                        'longitude' => $location->longitude,
                        'accuracy_meter' => 12,
                        'distance_meter' => 25,
                        'attendance_time' => $start->addMinutes(10)->toDateTimeString(),
                        'status' => 'hadir',
                    ],
                );
            }
        }
    }
}
