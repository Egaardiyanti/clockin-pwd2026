<?php

namespace App\Models;

use App\Models\Concerns\IsiIdManual;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class AttendanceSession extends Model
{
    use IsiIdManual;

    protected $fillable = [
        'class_id',
        'schedule_id',
        'lecturer_id',
        'location_id',
        'start_time',
        'end_time',
        'tutup_otomatis_pada',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'start_time' => 'datetime',
            'end_time' => 'datetime',
            'tutup_otomatis_pada' => 'datetime',
        ];
    }

    // Menutup sesi yang batas waktunya sudah lewat. Waktu tutup dicatat sesuai batas tersebut.
    public static function tutupYangKedaluwarsa(): void
    {
        static::where('status', 'aktif')
            ->whereNotNull('tutup_otomatis_pada')
            ->where('tutup_otomatis_pada', '<=', now())
            ->update(['status' => 'ditutup', 'end_time' => DB::raw('tutup_otomatis_pada')]);
    }

    // Jika dosen tidak memilih, mode sesi mengikuti mode kelas
    protected static function booted(): void
    {
        static::creating(function ($session) {
            $session->mode = $session->mode ?: (ClassRoom::find($session->class_id)?->mode ?: 'offline');
        });
    }

    // Relasi ke tabel classes
    public function classRoom(): BelongsTo
    {
        return $this->belongsTo(ClassRoom::class, 'class_id');
    }

    // Relasi ke tabel schedules
    public function schedule(): BelongsTo
    {
        return $this->belongsTo(Schedule::class, 'schedule_id');
    }

    // Relasi ke tabel users sebagai dosen
    public function lecturer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'lecturer_id');
    }

    // Relasi ke tabel locations
    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class, 'location_id');
    }

    // Relasi ke tabel attendances
    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class, 'session_id');
    }
}