
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendances', function (Blueprint $table) {
            $table->id();

            $table->foreignId('session_id')
                ->constrained('attendance_sessions')
                ->cascadeOnDelete();

            $table->foreignId('student_id')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->string('photo_path');

            $table->decimal('latitude', 10, 8);
            $table->decimal('longitude', 11, 8);

            $table->decimal('accuracy_meter', 8, 2);
            $table->decimal('distance_meter', 8, 2);

            $table->dateTime('attendance_time');

            $table->enum('status', ['hadir'])
                ->default('hadir');

            $table->timestamps();

            $table->unique(['session_id', 'student_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendances');
    }
};
