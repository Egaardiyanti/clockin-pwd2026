<?php

namespace App\Models;

use App\Models\Concerns\IsiIdManual;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ActivityLog extends Model
{
    use IsiIdManual;

    // Nama tabel di database
    protected $table = 'activity_logs';

    // Kolom yang boleh diisi
    protected $fillable = [
        'user_id',
        'action',
        'description',
    ];

    // Tabel hanya memiliki created_at
    public $timestamps = false;

    // Relasi ke tabel users
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}