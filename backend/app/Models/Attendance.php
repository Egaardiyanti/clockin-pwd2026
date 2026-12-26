<?php

namespace App\Models;

use App\Models\Concerns\IsiIdManual;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    use IsiIdManual;

    protected $table = 'attendances';

    protected $fillable = [
        'session_id',
        'student_id',
        'photo_path',
        'latitude',
        'longitude',
        'accuracy_meter',
        'distance_meter',
        'attendance_time',
        'status',
    ];

    // Tabel hanya memiliki created_at
    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'latitude' => 'decimal:8',
            'longitude' => 'decimal:8',
            'accuracy_meter' => 'decimal:2',
            'distance_meter' => 'decimal:2',
            'attendance_time' => 'datetime',
            'created_at' => 'datetime',
        ];
    }

    public function session(): BelongsTo
    {
        return $this->belongsTo(AttendanceSession::class, 'session_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }
}