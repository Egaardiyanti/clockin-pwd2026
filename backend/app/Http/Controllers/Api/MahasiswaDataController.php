<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Agenda;
use App\Models\Announcement;
use App\Models\Material;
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

    // Pengumuman, materi, dan agenda dari kelas yang diikuti mahasiswa
    public function information()
    {
        $ids = ClassMember::where('student_id', auth('api')->id())->pluck('class_id');
        $pengumuman = Announcement::whereIn('class_id', $ids)->latest('id')->get()->groupBy('class_id');
        $materi = Material::whereIn('class_id', $ids)->latest('id')->get()->groupBy('class_id');
        $agenda = Agenda::whereIn('class_id', $ids)->orderBy('tenggat')->get()->groupBy('class_id');
        $jam = fn ($j) => $j ? substr($j, 0, 5) : null;

        return response()->json(['data' => ClassRoom::with('course')->whereIn('id', $ids)->get()
            ->map(fn ($k) => [
                'id' => $k->id,
                'kelas' => $k->course->nama_mata_kuliah.' - '.$k->nama_kelas,
                'pengumuman' => $pengumuman->get($k->id, collect())->map(fn ($p) => [
                    'id' => $p->id,
                    'jenis' => $p->jenis,
                    'isi' => $p->isi,
                    'tanggal' => $p->tanggal,
                    'tanggal_baru' => $p->tanggal_baru,
                    'jam_mulai' => $jam($p->jam_mulai),
                    'jam_selesai' => $jam($p->jam_selesai),
                ])->values(),
                'materi' => $materi->get($k->id, collect())->map(fn ($m) => [
                    'id' => $m->id,
                    'judul' => $m->judul,
                    'file_url' => asset('storage/'.$m->file_path),
                ])->values(),
                'agenda' => $agenda->get($k->id, collect())->map->only(['id', 'judul', 'tenggat'])->values(),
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
                'manual' => $a->photo_path === '',
                'foto' => $a->photo_path && Storage::disk('public')->exists($a->photo_path)
                    ? asset('storage/'.$a->photo_path)
                    : null,
            ])]);
    }
}
