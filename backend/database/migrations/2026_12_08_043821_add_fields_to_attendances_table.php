<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('attendances', function (Blueprint $table) {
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

            $table->unique(['session_id', 'student_id']);
        });
    }

    public function down(): void
    {
        Schema::table('attendances', function (Blueprint $table) {
            $table->dropUnique('attendances_session_id_student_id_unique');

            $table->dropForeign(['session_id']);
            $table->dropForeign(['student_id']);

            $table->dropColumn([
                'session_id',
                'student_id',
                'photo_path',
                'latitude',
                'longitude',
                'accuracy_meter',
                'distance_meter',
                'attendance_time',
                'status',
            ]);
        });
    }
};