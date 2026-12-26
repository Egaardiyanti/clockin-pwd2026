<?php

namespace App\Models;

use App\Models\Concerns\IsiIdManual;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Schedule extends Model
{
    use IsiIdManual;

    protected $fillable = [
        'class_id',
        'location_id',
        'hari',
        'jam_mulai',
        'jam_selesai',
        'ruangan',
    ];

    // Relasi ke tabel classes
    public function classRoom(): BelongsTo
    {
        return $this->belongsTo(ClassRoom::class, 'class_id');
    }

    // Relasi ke tabel locations
    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class, 'location_id');
    }

    // Relasi ke tabel attendance_sessions
    public function attendanceSessions(): HasMany
    {
        return $this->hasMany(AttendanceSession::class, 'schedule_id');
    }
}