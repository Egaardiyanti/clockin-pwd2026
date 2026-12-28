<?php

namespace App\Models;

use App\Models\Concerns\IsiIdManual;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Location extends Model
{
    use IsiIdManual;

    protected $fillable = [
        'nama_lokasi',
        'latitude',
        'longitude',
        'radius',
    ];

    // Relasi ke tabel schedules
    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class, 'location_id');
    }

    // Relasi ke tabel attendance_sessions
    public function attendanceSessions(): HasMany
    {
        return $this->hasMany(AttendanceSession::class, 'location_id');
    }
}