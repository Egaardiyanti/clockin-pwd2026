<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Menghapus kolom lama
            $table->dropUnique(['nim_nidn']);
            $table->dropColumn('nim_nidn');

            // Membuat kolom NIM dan NIDN terpisah
            $table->string('nim', 30)->nullable()->unique();
            $table->string('nidn', 30)->nullable()->unique();
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['nim']);
            $table->dropUnique(['nidn']);
            $table->dropColumn(['nim', 'nidn']);

            $table->string('nim_nidn', 30)->nullable()->unique();
        });
    }
};