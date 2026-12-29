<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\ClassMember;
use App\Models\ClassRoom;
use App\Models\Schedule;
use Illuminate\Support\Facades\Storage;

// Data milik mahasiswa yang sedang login
class MahasiswaDataController extends Controller
{
    public function classes()
    {
        $ids = ClassMember::where('student_id', auth('api')->id())->pluck('class_id');
        $jadwal = Schedule::whereIn('class_id', $ids)->orderBy('jam_mulai')->get()->groupBy('class_id');

        return response()->json(['data' => ClassRoom::with(['course', 'lecturer'])->whereIn('id', $ids)->get()
            ->map(fn ($k) => [
                'id' => $k->id,
                'nama' => $k->course->nama_mata_kuliah,
                'kode' => $k->course->kode_mata_kuliah,
                'sks' => $k->course->sks,
                'kelas' => $k->nama_kelas,
                'dosen' => $k->lecturer->nama,
                'mode' => $k->mode ?: 'offline',
                'jadwal' => $jadwal->get($k->id, collect())->map(fn ($j) => [
                    'hari' => $j->hari,
                    'jam' => substr($j->jam_mulai, 0, 5).'-'.substr($j->jam_selesai, 0, 5),
                    'ruangan' => $j->ruangan,
                ])->values(),
            ])]);
    }

    public function history()
    {
        return response()->json(['data' => Attendance::with('session.classRoom.course')
            ->where('student_id', auth('api')->id())->orderByDesc('attendance_time')->get()
            ->map(fn ($a) => [
                'id' => $a->id,
                'matkul' => $a->session->classRoom->course->nama_mata_kuliah.' - '.$a->session->classRoom->nama_kelas,
                'waktu' => $a->attendance_time->format('d-m-Y H:i'),
                'online' => $a->session->mode === 'online',
                'latitude' => $a->latitude,
                'longitude' => $a->longitude,
                'jarak' => $a->distance_meter,
                'foto' => $a->photo_path && Storage::disk('public')->exists($a->photo_path)
                    ? '/storage/'.$a->photo_path
                    : null,
            ])]);
    }
}
