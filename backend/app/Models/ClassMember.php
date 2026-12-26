<?php

namespace App\Models;

use App\Models\Concerns\IsiIdManual;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClassMember extends Model
{
    use IsiIdManual;

    // Nama tabel di database
    protected $table = 'class_members';

    // Kolom yang boleh diisi
    protected $fillable = [
        'class_id',
        'student_id',
    ];

    // Karena tabel hanya memiliki created_at
    // dan tidak memiliki updated_at
    public $timestamps = false;

    // Relasi ke tabel classes
    public function classRoom(): BelongsTo
    {
        return $this->belongsTo(ClassRoom::class, 'class_id');
    }

    // Relasi ke tabel users sebagai mahasiswa
    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'student_id');
    }
}