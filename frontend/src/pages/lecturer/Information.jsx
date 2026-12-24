import { useState } from "react";
import { hapusPengumuman, pesanError, simpan, simpanPertemuan } from "../../services/dosenService";
import { namaKelas, tanggal } from "./format";
import { Isian, Kartu, Pilihan, Status, Tabel } from "./ui";
import useData from "./useData";

const isiPerubahan = (p) =>
  p.jenis === "perubahan_jam"
    ? `${tanggal(p.tanggal)} pindah ke ${tanggal(p.tanggal_baru)}, ${p.jam_mulai?.slice(0, 5)} - ${p.jam_selesai?.slice(0, 5)}. ${p.isi ?? ""}`
    : p.isi;

// Tiga bagian berbentuk daftar + formulir memakai komponen yang sama
const bagian = [
  {
    resource: "announcements",
    judul: "Pengumuman dan perubahan jam",
    tombol: "Buat pengumuman",
    bisaHapus: true,
    awal: { jenis: "pengumuman", isi: "", tanggal: "", tanggal_baru: "", jam_mulai: "", jam_selesai: "" },
    kolom: [
      { judul: "Jenis", isi: (p) => (p.jenis === "perubahan_jam" ? "Perubahan jam" : "Pengumuman") },
      { judul: "Isi", isi: isiPerubahan },
    ],
    isian: (f) => [
      { nama: "jenis", label: "Jenis", opsi: [["pengumuman", "Pengumuman"], ["perubahan_jam", "Perubahan jam"]] },
      ...(f.jenis === "perubahan_jam"
        ? [
            { nama: "tanggal", label: "Pertemuan tanggal", type: "date", required: true },
            { nama: "tanggal_baru", label: "Dipindah ke tanggal", type: "date", required: true },
            { nama: "jam_mulai", label: "Jam mulai", type: "time", required: true },
            { nama: "jam_selesai", label: "Jam selesai", type: "time", required: true },
          ]
        : []),
      { nama: "isi", label: f.jenis === "perubahan_jam" ? "Catatan" : "Isi", required: f.jenis === "pengumuman" },
    ],
  },
  {
    resource: "materials",
    judul: "Materi",
    tombol: "Tambah materi",
    berkas: true,
    awal: { judul: "", file: null },
    kolom: [
      { judul: "Judul", isi: (m) => m.judul },
      { judul: "File", isi: (m) => (m.file_url ? <a href={m.file_url} target="_blank" rel="noreferrer">Buka file</a> : "-") },
    ],
    isian: (f, id) => [
      { nama: "judul", label: "Judul", required: true },
      { nama: "file", label: id ? "Ganti file (opsional)" : "File", type: "file", required: !id },
    ],
  },
  {
    resource: "agendas",
    judul: "Tugas dan agenda",
    tombol: "Tambah tugas",
    awal: { judul: "", tenggat: "" },
    kolom: [
      { judul: "Judul", isi: (a) => a.judul },
      { judul: "Tenggat", isi: (a) => tanggal(a.tenggat) },
    ],
    isian: () => [
      { nama: "judul", label: "Judul", required: true },
      { nama: "tenggat", label: "Tenggat", type: "date", required: true },
    ],
  },
];

function Bagian({ konfig, classId }) {
  const sumber = useData(`/${konfig.resource}`, { class_id: classId });
  const [form, setForm] = useState(null); // { id, nilai }
  const [proses, setProses] = useState(false);
  const [error, setError] = useState("");

  const buka = (item) => {
    const nilai = { ...konfig.awal };
    if (item) {
      for (const k of Object.keys(nilai)) if (k !== "file") nilai[k] = item[k] ?? "";
    }
    setError("");
    setForm({ id: item?.id, nilai });
  };

  const jalankan = async (aksi) => {
    setProses(true);
    setError("");
    try {
      await aksi();
      setForm(null);
      sumber.muatUlang();
    } catch (e) {
      setError(pesanError(e));
    } finally {
      setProses(false);
    }
  };

  const kirim = (e) => {
    e.preventDefault();
    let body = { ...form.nilai, class_id: classId };
    if (konfig.berkas) {
      const fd = new FormData();
      for (const [k, v] of Object.entries(body)) if (v !== null) fd.append(k, v);
      body = fd;
    }
    jalankan(() => simpan(konfig.resource, form.id, body));
  };

  const ubah = (nama, v) => setForm((f) => ({ ...f, nilai: { ...f.nilai, [nama]: v } }));

  return (
    <Kartu judul={konfig.judul}>
      <Status sumber={sumber}>
        {(daftar) => (
          <Tabel
            baris={daftar}
            kosong="Belum ada data untuk kelas ini."
            kolom={[
              ...konfig.kolom,
              {
                judul: "Aksi",
                isi: (item) => (
                  <div className="dsn-aksi">
                    <button type="button" className="dsn-btn sekunder" onClick={() => buka(item)}>Edit</button>
                    {konfig.bisaHapus && (
                      <button
                        type="button"
                        className="dsn-btn sekunder"
                        disabled={proses}
                        onClick={() => window.confirm("Hapus pengumuman ini?") && jalankan(() => hapusPengumuman(item.id))}
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                ),
              },
            ]}
          />
        )}
      </Status>

      {error && <p className="dsn-error" role="alert">{error}</p>}

      {form ? (
        <form onSubmit={kirim}>
          <div className="dsn-filter">
            {konfig.isian(form.nilai, form.id).map(({ nama, label, opsi, type, required }) =>
              opsi ? (
                <Pilihan key={nama} label={label} value={form.nilai[nama]} onChange={(v) => ubah(nama, v)}>
                  {opsi.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </Pilihan>
              ) : type === "file" ? (
                <Isian key={nama} label={label} type="file" required={required} onChange={(e) => ubah(nama, e.target.files[0] ?? null)} />
              ) : (
                <Isian key={nama} label={label} type={type ?? "text"} required={required} value={form.nilai[nama]} onChange={(e) => ubah(nama, e.target.value)} />
              )
            )}
          </div>
          <div className="dsn-aksi">
            <button type="submit" className="dsn-btn" disabled={proses}>Simpan</button>
            <button type="button" className="dsn-btn sekunder" onClick={() => setForm(null)}>Batal</button>
          </div>
        </form>
      ) : (
        <button type="button" className="dsn-btn" onClick={() => buka(null)}>{konfig.tombol}</button>
      )}
    </Kartu>
  );
}

function FormPertemuan({ classId, awal }) {
  const [mode, setMode] = useState(awal.mode ?? "offline");
  const [link, setLink] = useState(awal.link_pertemuan ?? "");
  const [pesan, setPesan] = useState(null);
  const [proses, setProses] = useState(false);

  const kirim = async (e) => {
    e.preventDefault();
    setProses(true);
    setPesan(null);
    try {
      await simpanPertemuan(classId, { mode, link: link || null });
      setPesan({ ok: true, teks: "Mode dan link tersimpan." });
    } catch (err) {
      setPesan({ teks: pesanError(err) });
    } finally {
      setProses(false);
    }
  };

  return (
    <form onSubmit={kirim}>
      <div className="dsn-filter">
        <Pilihan label="Mode" value={mode} onChange={setMode}>
          <option value="offline">Offline</option>
          <option value="online">Online</option>
        </Pilihan>
        <Isian label="Link pertemuan" type="url" placeholder="https://" required={mode === "online"} value={link} onChange={(e) => setLink(e.target.value)} />
      </div>
      {pesan && <p className={pesan.ok ? "dsn-hadir" : "dsn-error"} role="status">{pesan.teks}</p>}
      <button type="submit" className="dsn-btn" disabled={proses}>Simpan</button>
    </form>
  );
}

export default function Information() {
  const kelas = useData("/classes");
  const [pilihan, setPilihan] = useState("");
  const classId = pilihan || String(kelas.data?.[0]?.id ?? "");
  const detail = useData(classId ? `/classes/${classId}` : null);

  return (
    <Status sumber={kelas}>
      {(daftar) =>
        daftar.length === 0 ? (
          <Kartu><p className="dsn-redup">Belum ada kelas yang diampu.</p></Kartu>
        ) : (
          <>
            <div className="dsn-filter">
              <Pilihan label="Kelas" value={classId} onChange={setPilihan}>
                {daftar.map((k) => <option key={k.id} value={k.id}>{namaKelas(k)}</option>)}
              </Pilihan>
            </div>
            <Bagian key={`a${classId}`} konfig={bagian[0]} classId={classId} />
            <Kartu judul="Mode dan link pertemuan">
              <Status sumber={detail}>
                {(d) => <FormPertemuan key={classId} classId={classId} awal={d} />}
              </Status>
            </Kartu>
            <Bagian key={`m${classId}`} konfig={bagian[1]} classId={classId} />
            <Bagian key={`g${classId}`} konfig={bagian[2]} classId={classId} />
          </>
        )
      }
    </Status>
  );
}
