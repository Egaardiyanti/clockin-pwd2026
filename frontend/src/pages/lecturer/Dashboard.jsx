import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { bukaSesi, pesanError, tutupSesi } from "../../services/dosenService";
import { jam, persen, tanggal } from "./format";
import { Kartu, Status, Tabel } from "./ui";
import useData from "./useData";

export default function Dashboard() {
  const navigate = useNavigate();
  const sumber = useData("/dashboard");
  const [proses, setProses] = useState(false);
  const [error, setError] = useState("");

  const lihatSesi = (id) => navigate(`/lecturer/sesi?sesi=${id}`);

  const jalankan = async (aksi, lanjut) => {
    setProses(true);
    setError("");
    try {
      lanjut(await aksi());
    } catch (e) {
      setError(pesanError(e));
    } finally {
      setProses(false);
    }
  };

  const tutup = (id) => {
    if (window.confirm("Tutup sesi ini? Mahasiswa tidak bisa presensi lagi.")) {
      jalankan(() => tutupSesi(id), sumber.muatUlang);
    }
  };

  return (
    <Status sumber={sumber}>
      {(d) => (
        <>
          {error && <p className="dsn-error" role="alert">{error}</p>}

          <Kartu judul="Hari ini">
            {d.sesi_aktif.map((s) => (
              <div key={s.id} className="dsn-aktif">
                <div>
                  <strong>{s.kelas}</strong>
                  <p>
                    Sesi aktif sejak {tanggal(s.mulai)}, {jam(s.mulai)}. {s.hadir} dari {s.total} hadir.
                  </p>
                </div>
                <div className="dsn-aksi">
                  <button type="button" className="dsn-btn sekunder" onClick={() => lihatSesi(s.id)}>
                    Lihat daftar hadir
                  </button>
                  <button type="button" className="dsn-btn" disabled={proses} onClick={() => tutup(s.id)}>
                    Tutup Sesi
                  </button>
                </div>
              </div>
            ))}
            {/* Jadwal yang sesinya aktif sudah tampil di atas */}
            {(d.sesi_aktif.length === 0 || d.jadwal_hari_ini.some((j) => j.status_sesi !== "aktif")) && (
              <Tabel
                baris={d.jadwal_hari_ini.filter((j) => j.status_sesi !== "aktif")}
                kosong="Tidak ada jadwal hari ini."
                kolom={[
                  { judul: "Kelas", isi: (j) => j.kelas },
                  { judul: "Jam", isi: (j) => `${j.jam_mulai} - ${j.jam_selesai}` },
                  { judul: "Ruangan", isi: (j) => j.ruangan },
                  {
                    judul: "Aksi",
                    isi: (j) =>
                      j.status_sesi ? (
                        <span className="dsn-redup">Sesi {j.status_sesi}</span>
                      ) : (
                        <button
                          type="button"
                          className="dsn-btn"
                          disabled={proses}
                          onClick={() => jalankan(() => bukaSesi(j.id), (sesi) => lihatSesi(sesi.id))}
                        >
                          Buka Sesi
                        </button>
                      ),
                  },
                ]}
              />
            )}
          </Kartu>

          <dl className="dsn-statistik">
            {[
              ["Mahasiswa", d.statistik.jumlah_mahasiswa],
              ["Sesi terlaksana", d.statistik.sesi_terlaksana],
              ["Rata-rata kehadiran", persen(d.statistik.rata_kehadiran)],
            ].map(([label, nilai]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{nilai}</dd>
              </div>
            ))}
          </dl>

          <Kartu judul="Kehadiran di bawah 75%">
            <Tabel
              baris={d.perlu_perhatian}
              kunci={(m) => `${m.nim}-${m.kelas}`}
              kosong="Tidak ada mahasiswa di bawah 75%."
              kolom={[
                { judul: "Nama", isi: (m) => m.nama },
                { judul: "NIM", isi: (m) => m.nim },
                { judul: "Kelas", isi: (m) => m.kelas },
                { judul: "Hadir", isi: (m) => `${m.hadir}/${m.total}` },
                { judul: "Persentase", isi: (m) => persen(m.persentase) },
              ]}
            />
          </Kartu>
        </>
      )}
    </Status>
  );
}
