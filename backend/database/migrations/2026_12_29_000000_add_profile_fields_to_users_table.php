<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasColumn('users', 'nomor_hp') || !Schema::hasColumn('users', 'foto_path')) {
            Schema::table('users', function (Blueprint $table) {
                if (!Schema::hasColumn('users', 'nomor_hp')) {
                    $table->string('nomor_hp', 30)->nullable();
                }

                if (!Schema::hasColumn('users', 'foto_path')) {
                    $table->string('foto_path')->nullable();
                }
            });
        }
    }

    public function down(): void
    {
        $columns = array_filter(['nomor_hp', 'foto_path'], fn (string $column) => Schema::hasColumn('users', $column));

        if ($columns) {
            Schema::table('users', function (Blueprint $table) use ($columns) {
                $table->dropColumn($columns);
            });
        }
    }
};
