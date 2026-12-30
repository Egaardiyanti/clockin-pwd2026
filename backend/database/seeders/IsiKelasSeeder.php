<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * Legacy entry point retained for existing local setup instructions.
 */
class IsiKelasSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(ClockInDemoSeeder::class);
    }
}
