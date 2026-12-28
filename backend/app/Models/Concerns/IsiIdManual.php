<?php

namespace App\Models\Concerns;

use Illuminate\Support\Facades\DB;

// Sementara: sebagian tabel di database tim tidak punya AUTO_INCREMENT.
// id hanya diisi manual kalau kolomnya memang tidak auto increment.
trait IsiIdManual
{
    protected static function bootIsiIdManual(): void
    {
        static::creating(function ($model) {
            if ($model->getKey() || DB::connection($model->getConnectionName())->getDriverName() !== 'mysql') {
                return;
            }

            $kolom = DB::connection($model->getConnectionName())
                ->selectOne("SHOW COLUMNS FROM `{$model->getTable()}` WHERE Field = 'id'");

            if ($kolom && ! str_contains($kolom->Extra, 'auto_increment')) {
                $model->{$model->getKeyName()} = (int) static::query()->max('id') + 1;
            }
        });
    }
}
