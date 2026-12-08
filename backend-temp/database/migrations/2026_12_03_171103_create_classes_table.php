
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
        Schema::create('classes', function (Blueprint $table) {
            $table->id();

            // Relasi ke tabel courses
            $table->foreignId('course_id')
                  ->constrained('courses')
                  ->cascadeOnDelete();

            // Relasi ke tabel users sebagai dosen
            $table->foreignId('lecturer_id')
                  ->constrained('users')
                  ->cascadeOnDelete();

            // Nama kelas
            $table->string('nama_kelas');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('classes');
    }
};
