<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('attendance_sessions', fn (Blueprint $t) => $t->string('mode')->default('offline'));
        Schema::table('attendances', function (Blueprint $t) {
            $t->decimal('latitude', 10, 8)->nullable()->change();
            $t->decimal('longitude', 11, 8)->nullable()->change();
            $t->decimal('accuracy_meter', 8, 2)->nullable()->change();
            $t->decimal('distance_meter', 8, 2)->nullable()->change();
        });
    }
};
