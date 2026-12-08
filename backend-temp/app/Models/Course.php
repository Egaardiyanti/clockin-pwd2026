<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Course extends Model
{
    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'kode_mata_kuliah',
        'nama_mata_kuliah',
        'sks',
    ];

    /**
     * Relasi ke tabel classes.
     */
    public function classes(): HasMany
    {
        return $this->hasMany(ClassRoom::class, 'course_id');
    }
}