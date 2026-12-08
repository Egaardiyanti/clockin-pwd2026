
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
        Schema::table('users', function (Blueprint $table) {
            // Mengubah nama kolom name menjadi nama
            $table->renameColumn('name', 'nama');

            // Menambahkan NIM/NIDN pengguna
            $table->string('nim_nidn', 30)
                  ->nullable()
                  ->unique()
                  ->after('nama');

            // Menambahkan role pengguna
            $table->enum('role', ['admin', 'dosen', 'mahasiswa'])
                  ->default('mahasiswa')
                  ->after('password');

            // Menambahkan status aktif pengguna
            $table->boolean('status')
                  ->default(true)
                  ->after('role');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // Menghapus kolom tambahan
            $table->dropColumn([
                'nim_nidn',
                'role',
                'status'
            ]);

            // Mengembalikan nama kolom
            $table->renameColumn('nama', 'name');
        });
    }
};
