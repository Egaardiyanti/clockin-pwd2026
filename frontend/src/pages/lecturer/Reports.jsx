import { useState } from "react";
import { unduhCsv } from "./csv";
import { namaKelas, persen, tanggal } from "./format";
import { Isian, Kartu, Pilihan, Status, Tabel } from "./ui";
import useData from "./useData";

export default function Reports() {
  const kelas = useData("/classes");
  const [pilihanKelas, setPilihanKelas] = useState("");
  const [mahasiswaId, setMahasiswaId] = useState("");
  const [status, setStatus] = useState("");
  const [dari, setDari] = useState("");
  const [sampai, setSampai] = useState("");

  const classId = pilihanKelas || String(kelas.data?.[0]?.id ?? "");
  const rekap = useData(classId ? "/reports/attendance" : null, {
    class_id: classId,
    dari: dari || undefined,
    sampai: sampai || undefined,
  });

  const semua = rekap.data?.mahasiswa ?? [];
  const sesi = rekap.data?.sesi ?? [];
  const teks = (m, s) => (m.kehadiran[s.id] ? "Hadir" : "Belum hadir");

  // Filter status: mahasiswa yang punya minimal satu sesi berstatus tersebut
  const tampil = semua.filter(
    (m) =>
      (!mahasiswaId || String(m.id) === mahasiswaId) &&
      (!status || sesi.some((s) => Boolean(m.kehadiran[s.id]) === (status === "hadir")))
  );

  // Nama file memakai mata kuliah dan kelas, bukan ID database
  const kelasDipilih = kelas.data?.find((k) => String(k.id) === classId);
  const namaFile = kelasDipilih
    ? namaKelas(kelasDipilih).toLowerCase().replace(/[^a-z0-9]+/g, "-")
    : classId;

  // Judul kolom diawali "Sesi" agar Excel membacanya sebagai teks, bukan tanggal (########)
  const ekspor = () =>
    unduhCsv(`rekap-presensi-${namaFile}.csv`, [
      ["Nama", "NIM", ...sesi.map((s) => `Sesi ${tanggal(s.tanggal)}`), "Persentase"],
      ...tampil.map((m) => [m.nama, m.nim, ...sesi.map((s) => teks(m, s)), persen(m.persentase)]),
    ]);

  return (
    <Status sumber={kelas}>
      {(daftar) =>
        daftar.length === 0 ? (
          <Kartu><p className="dsn-redup">Belum ada kelas yang diampu.</p></Kartu>
        ) : (
          <>
            <Kartu judul="Filter">
              <div className="dsn-filter">
                <Pilihan label="Kelas" value={classId} onChange={(v) => { setPilihanKelas(v); setMahasiswaId(""); }}>
                  {daftar.map((k) => <option key={k.id} value={k.id}>{namaKelas(k)}</option>)}
                </Pilihan>
                <Pilihan label="Mahasiswa" value={mahasiswaId} onChange={setMahasiswaId}>
                  <option value="">Semua</option>
                  {semua.map((m) => <option key={m.id} value={m.id}>{m.nama}</option>)}
                </Pilihan>
                <Isian label="Dari tanggal" type="date" value={dari} max={sampai} onChange={(e) => setDari(e.target.value)} />
                <Isian label="Sampai tanggal" type="date" value={sampai} min={dari} onChange={(e) => setSampai(e.target.value)} />
                <Pilihan label="Status" value={status} onChange={setStatus}>
                  <option value="">Semua</option>
                  <option value="hadir">Pernah hadir</option>
                  <option value="belum_hadir">Pernah belum hadir</option>
                </Pilihan>
              </div>
              <p className="dsn-redup">Persentase dihitung dari sesi tertutup pada rentang tanggal yang dipilih.</p>
              <button type="button" className="dsn-btn" disabled={!tampil.length} onClick={ekspor}>Ekspor CSV</button>
            </Kartu>

            <Kartu judul="Rekap kelas">
              <Status sumber={rekap}>
                {() => (
                  <Tabel
                    baris={tampil}
                    kosong="Tidak ada data untuk filter ini."
                    kolom={[
                      { judul: "Nama", isi: (m) => m.nama },
                      { judul: "NIM", isi: (m) => m.nim },
                      ...sesi.map((s) => ({
                        judul: tanggal(s.tanggal),
                        isi: (m) => <span className={m.kehadiran[s.id] ? "dsn-hadir" : "dsn-belum"}>{teks(m, s)}</span>,
                      })),
                      { judul: "Persentase", isi: (m) => persen(m.persentase) },
                    ]}
                  />
                )}
              </Status>
            </Kartu>
          </>
        )
      }
    </Status>
  );
}
