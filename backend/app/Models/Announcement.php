<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Announcement extends Model
{
    protected $fillable = ['class_id', 'jenis', 'isi', 'tanggal', 'tanggal_baru', 'jam_mulai', 'jam_selesai'];
}
