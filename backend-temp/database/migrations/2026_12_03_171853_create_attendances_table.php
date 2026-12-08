<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('attendances', function (Blueprint $table) {
            $table->id();

            // Relasi ke tabel attendance_sessions
            $table->foreignId('session_id')
                  ->constrained('attendance_sessions');

            // Relasi ke tabel users sebagai mahasiswa
            $table->foreignId('student_id')
                  ->constrained('users');

            $table->string('photo_path');

            $table->decimal('latitude', 10, 8);
            $table->decimal('longitude', 11, 8);

            $table->decimal('accuracy_meter', 8, 2);
            $table->decimal('distance_meter', 8, 2);

            $table->dateTime('attendance_time');

            $table->enum('status', ['hadir'])
                  ->default('hadir');

            $table->timestamp('created_at')->useCurrent();

            // Mencegah mahasiswa absen dua kali dalam satu sesi
            $table->unique(['session_id', 'student_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('attendances');
    }
};