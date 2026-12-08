<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('attendance_sessions', function (Blueprint $table) {
            $table->foreignId('class_id')
                  ->constrained('classes')
                  ->cascadeOnDelete();

            $table->foreignId('schedule_id')
                  ->nullable()
                  ->constrained('schedules')
                  ->nullOnDelete();

            $table->foreignId('lecturer_id')
                  ->constrained('users')
                  ->cascadeOnDelete();

            $table->foreignId('location_id')
                  ->constrained('locations')
                  ->cascadeOnDelete();

            $table->dateTime('start_time');
            $table->dateTime('end_time')->nullable();

            $table->enum('status', ['aktif', 'ditutup'])
                  ->default('aktif');
        });
    }

    public function down(): void
    {
        Schema::table('attendance_sessions', function (Blueprint $table) {
            $table->dropForeign(['schedule_id']);
            $table->dropForeign(['class_id']);
            $table->dropForeign(['lecturer_id']);
            $table->dropForeign(['location_id']);

            $table->dropColumn([
                'class_id',
                'schedule_id',
                'lecturer_id',
                'location_id',
                'start_time',
                'end_time',
                'status'
            ]);
        });
    }
};