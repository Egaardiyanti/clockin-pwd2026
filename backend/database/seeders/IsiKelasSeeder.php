<?php

namespace Database\Seeders;

use App\Models\ClassMember;
use App\Models\ClassRoom;
use App\Models\User;
use Illuminate\Database\Seeder;

// Mengisi kelas yang masih kosong dengan 15 mahasiswa contoh dari PresensiSeeder
class IsiKelasSeeder extends Seeder
{
    public function run(): void
    {
        $contoh = User::where('email', 'like', 'mhs%@demo.clockin.test')->orderBy('email')->pluck('id');

        if ($contoh->count() < 30) {
            $this->command->error('Jalankan PresensiSeeder dulu.');

            return;
        }

        $kosong = ClassRoom::whereNotIn('id', ClassMember::select('class_id'))->get();

        foreach ($kosong as $kelas) {
            // Kelas B diisi mhs16-30, selain itu mhs01-15
            $peserta = strtoupper(trim($kelas->nama_kelas)) === 'B' ? $contoh->slice(15, 15) : $contoh->take(15);

            foreach ($peserta as $id) {
                ClassMember::firstOrCreate(['class_id' => $kelas->id, 'student_id' => $id]);
            }
        }

        $this->command->info($kosong->count().' kelas kosong sudah diisi.');
    }
}
