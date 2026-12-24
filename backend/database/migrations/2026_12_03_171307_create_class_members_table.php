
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
        Schema::create('class_members', function (Blueprint $table) {
            $table->id();

            // Relasi ke tabel classes
            $table->foreignId('class_id')
                  ->constrained('classes')
                  ->cascadeOnDelete();

            // Relasi ke tabel users sebagai mahasiswa
            $table->foreignId('student_id')
                  ->constrained('users')
                  ->cascadeOnDelete();

            $table->timestamp('created_at')->useCurrent();

            // Mencegah mahasiswa terdaftar dua kali di kelas yang sama
            $table->unique(['class_id', 'student_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('class_members');
    }
};
