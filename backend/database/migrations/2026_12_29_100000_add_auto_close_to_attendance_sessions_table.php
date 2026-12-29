<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Kosong = sesi hanya ditutup manual
        Schema::table('attendance_sessions', fn (Blueprint $t) => $t->dateTime('tutup_otomatis_pada')->nullable());
    }

    public function down(): void
    {
        Schema::table('attendance_sessions', fn (Blueprint $t) => $t->dropColumn('tutup_otomatis_pada'));
    }
};
