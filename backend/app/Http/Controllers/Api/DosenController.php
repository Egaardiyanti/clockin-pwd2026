<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AttendanceSession;
use App\Models\ClassMember;
use App\Models\ClassRoom;
use App\Models\Location;
use App\Models\Schedule;
use Illuminate\Http\Request;

// Jadwal, kelas, dan rekap. Semua data dibatasi pada dosen pemilik token.
class DosenController extends Controller
{
    private const URUTAN_HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

    public function schedules()
    {
        $data = Schedule::with(['classRoom.course', 'location'])
            ->whereIn('class_id', $this->kelasSaya()->pluck('id'))
            ->get()
            ->sortBy(fn ($j) => array_search($j->hari, self::URUTAN_HARI) . $j->jam_mulai)
            ->map(fn ($j) => [
                'id' => $j->id,
                'hari' => $j->hari,
                'jam_mulai' => substr($j->jam_mulai, 0, 5),
                'jam_selesai' => substr($j->jam_selesai, 0, 5),
                'mata_kuliah' => $j->classRoom->course->nama_mata_kuliah,
                'kelas' => $j->classRoom->nama_kelas,
                'ruangan' => $j->ruangan,
                'lokasi' => $j->location->nama_lokasi,
            ])
            ->values();

        return $this->sukses($data);
    }

    public function classes()
    {
        $kelas = $this->kelasSaya()->with('course')->orderBy('nama_kelas')->get();
        $jumlah = ClassMember::whereIn('class_id', $kelas->pluck('id'))->get()->countBy('class_id');

        return $this->sukses($kelas->map(fn ($k) => [
            'id' => $k->id,
            'mata_kuliah' => $k->course->nama_mata_kuliah,
            'nama_kelas' => $k->nama_kelas,
            'jumlah_mahasiswa' => $jumlah[$k->id] ?? 0,
        ]));
    }

    public function locations()
    {
        return $this->sukses(Location::query()->orderBy('nama_lokasi')->get(['id', 'nama_lokasi']));
    }

    public function classDetail(int $id)
    {
        // Kelas milik dosen lain dianggap tidak ada (404)
        $kelas = $this->kelasSaya()->with('course')->findOrFail($id);
        $sesi = $this->sesiDitutup($kelas->id)->get();

        return $this->sukses([
            'id' => $kelas->id,
            'mata_kuliah' => $kelas->course->nama_mata_kuliah,
            'nama_kelas' => $kelas->nama_kelas,
            'mode' => $kelas->mode,
            'link_pertemuan' => $kelas->link_pertemuan,
            'mahasiswa' => $this->rekapMahasiswa($kelas->id, $sesi),
        ]);
    }

    public function attendanceReport(Request $request)
    {
        $filter = $request->validate([
            'class_id' => 'required|integer',
            'dari' => 'nullable|date_format:Y-m-d',
            'sampai' => 'nullable|date_format:Y-m-d',
        ]);

        $kelas = $this->kelasSaya()->findOrFail($filter['class_id']);

        $sesi = $this->sesiDitutup($kelas->id)
            ->when($filter['dari'] ?? null, fn ($q, $t) => $q->whereDate('start_time', '>=', $t))
            ->when($filter['sampai'] ?? null, fn ($q, $t) => $q->whereDate('start_time', '<=', $t))
            ->get();

        return $this->sukses([
            'sesi' => $sesi->map(fn ($s) => ['id' => $s->id, 'tanggal' => $s->start_time->format('Y-m-d')]),
            'mahasiswa' => $this->rekapMahasiswa($kelas->id, $sesi),
        ]);
    }

    private function kelasSaya()
    {
        return ClassRoom::where('lecturer_id', auth('api')->id());
    }

    private function sesiDitutup(int $classId)
    {
        return AttendanceSession::with('attendances')
            ->where('class_id', $classId)
            ->where('status', 'ditutup')
            ->orderBy('start_time');
    }

    // Persentase = hadir pada sesi ditutup / jumlah sesi ditutup x 100
    private function rekapMahasiswa(int $classId, $sesi)
    {
        return ClassMember::with('student')->where('class_id', $classId)->get()
            ->sortBy(fn ($m) => $m->student->nim)
            ->map(function ($m) use ($sesi) {
                $kehadiran = $sesi->mapWithKeys(fn ($s) => [
                    $s->id => $s->attendances->contains('student_id', $m->student_id),
                ]);

                return [
                    'id' => $m->student_id,
                    'nama' => $m->student->nama,
                    'nim' => $m->student->nim,
                    'persentase' => $sesi->count()
                        ? round($kehadiran->filter()->count() / $sesi->count() * 100, 1) : null,
                    'kehadiran' => (object) $kehadiran->all(),
                ];
            })
            ->values();
    }

    private function sukses($data)
    {
        return response()->json(['success' => true, 'data' => $data]);
    }
}
