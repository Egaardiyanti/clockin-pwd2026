<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Agenda;
use App\Models\Announcement;
use App\Models\ClassRoom;
use App\Models\Material;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

// Informasi kuliah. Data hanya bisa diakses oleh dosen pemilik kelas.
class DosenInformationController extends Controller
{
    public function announcements(Request $request)
    {
        $data = Announcement::where('class_id', $this->kelasDari($request)->id)->latest('id')->get();

        return $this->sukses($data->map(fn ($p) => $this->bentukPengumuman($p)));
    }

    public function storeAnnouncement(Request $request)
    {
        $kelas = $this->kelasDari($request);
        $p = Announcement::create($this->validasiPengumuman($request) + ['class_id' => $kelas->id]);

        return $this->sukses($this->bentukPengumuman($p), 201);
    }

    public function updateAnnouncement(Request $request, int $id)
    {
        $p = $this->milikSaya(Announcement::class, $id);
        $p->update($this->validasiPengumuman($request));

        return $this->sukses($this->bentukPengumuman($p));
    }

    public function destroyAnnouncement(int $id)
    {
        $this->milikSaya(Announcement::class, $id)->delete();

        return $this->sukses(null);
    }

    public function materials(Request $request)
    {
        $data = Material::where('class_id', $this->kelasDari($request)->id)->latest('id')->get();

        return $this->sukses($data->map(fn ($m) => $this->bentukMateri($m)));
    }

    public function storeMaterial(Request $request)
    {
        $kelas = $this->kelasDari($request);
        $data = $this->validasiMateri($request, 'required');

        $m = Material::create([
            'class_id' => $kelas->id,
            'judul' => $data['judul'],
            'file_path' => $request->file('file')->store('materials', 'public'),
        ]);

        return $this->sukses($this->bentukMateri($m), 201);
    }

    public function updateMaterial(Request $request, int $id)
    {
        $m = $this->milikSaya(Material::class, $id);
        $data = $this->validasiMateri($request, 'nullable');
        $lama = null;

        if ($request->hasFile('file')) {
            $lama = $m->file_path;
            $m->file_path = $request->file('file')->store('materials', 'public');
        }

        $m->judul = $data['judul'];
        $m->save();

        if ($lama) {
            Storage::disk('public')->delete($lama);
        }

        return $this->sukses($this->bentukMateri($m));
    }

    public function agendas(Request $request)
    {
        $data = Agenda::where('class_id', $this->kelasDari($request)->id)->orderBy('tenggat')->get();

        return $this->sukses($data->map->only(['id', 'judul', 'tenggat']));
    }

    public function storeAgenda(Request $request)
    {
        $kelas = $this->kelasDari($request);
        $a = Agenda::create($this->validasiAgenda($request) + ['class_id' => $kelas->id]);

        return $this->sukses($a->only(['id', 'judul', 'tenggat']), 201);
    }

    public function updateAgenda(Request $request, int $id)
    {
        $a = $this->milikSaya(Agenda::class, $id);
        $a->update($this->validasiAgenda($request));

        return $this->sukses($a->only(['id', 'judul', 'tenggat']));
    }

    public function updateMeeting(Request $request, int $id)
    {
        $kelas = $this->kelasSaya()->findOrFail($id);
        $data = $request->validate([
            'mode' => 'required|in:offline,online',
            'link' => 'nullable|required_if:mode,online|url:http,https|max:500',
        ]);

        $kelas->forceFill(['mode' => $data['mode'], 'link_pertemuan' => $data['link'] ?? null])->save();

        return $this->sukses(null);
    }

    private function kelasSaya()
    {
        return ClassRoom::where('lecturer_id', auth('api')->id());
    }

    // Kelas milik dosen lain dianggap tidak ada (404)
    private function kelasDari(Request $request): ClassRoom
    {
        $data = $request->validate(['class_id' => 'required|integer']);

        return $this->kelasSaya()->findOrFail($data['class_id']);
    }

    private function milikSaya(string $model, int $id)
    {
        return $model::whereIn('class_id', $this->kelasSaya()->select('id'))->findOrFail($id);
    }

    private function validasiPengumuman(Request $request): array
    {
        $data = $request->validate([
            'jenis' => 'required|in:pengumuman,perubahan_jam',
            'isi' => 'nullable|required_if:jenis,pengumuman|string|max:2000',
            'tanggal' => 'nullable|required_if:jenis,perubahan_jam|date_format:Y-m-d',
            'tanggal_baru' => 'nullable|required_if:jenis,perubahan_jam|date_format:Y-m-d',
            'jam_mulai' => 'nullable|required_if:jenis,perubahan_jam|date_format:H:i',
            'jam_selesai' => 'nullable|required_if:jenis,perubahan_jam|date_format:H:i|after:jam_mulai',
        ]);

        $kosong = array_fill_keys(['tanggal', 'tanggal_baru', 'jam_mulai', 'jam_selesai'], null);

        return $data['jenis'] === 'pengumuman'
            ? array_merge(['isi' => null], $data, $kosong)
            : array_merge(['isi' => null], $data);
    }

    private function validasiMateri(Request $request, string $wajib): array
    {
        return $request->validate([
            'judul' => 'required|string|max:255',
            'file' => "$wajib|file|mimes:pdf,doc,docx,ppt,pptx|max:10240",
        ]);
    }

    private function validasiAgenda(Request $request): array
    {
        return $request->validate([
            'judul' => 'required|string|max:255',
            'tenggat' => 'required|date_format:Y-m-d',
        ]);
    }

    private function bentukPengumuman(Announcement $p): array
    {
        return [
            'id' => $p->id,
            'jenis' => $p->jenis,
            'isi' => $p->isi,
            'tanggal' => $p->tanggal,
            'tanggal_baru' => $p->tanggal_baru,
            'jam_mulai' => $p->jam_mulai ? substr($p->jam_mulai, 0, 5) : null,
            'jam_selesai' => $p->jam_selesai ? substr($p->jam_selesai, 0, 5) : null,
        ];
    }

    private function bentukMateri(Material $m): array
    {
        return ['id' => $m->id, 'judul' => $m->judul, 'file_url' => asset('storage/' . $m->file_path)];
    }

    private function sukses($data, int $status = 200)
    {
        return response()->json(['success' => true, 'data' => $data], $status);
    }
}
