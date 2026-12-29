import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { bukaSesi, bukaSesiManual, pesanError, tutupSesi } from "../../services/dosenService";
import { jam, persen, tanggal } from "./format";
import RoleWelcomeBanner from "../../components/RoleWelcomeBanner";
import Icon from "../student/Icons";
import { Isian, Kartu, Pilihan, Status, Tabel } from "./ui";
import useData from "./useData";
import SesiPresensi from "./AttendanceSessions";

export default function Dashboard() {
  const [, setParams] = useSearchParams();
  const sumber = useData("/dashboard");
  const daftarKelas = useData("/classes");
  const daftarLokasi = useData("/locations");
  const [proses, setProses] = useState(false);
  const [error, setError] = useState("");
  const [kelasDipilih, setKelasDipilih] = useState("");
  const [lokasiDipilih, setLokasiDipilih] = useState("");

  const [caraTutup, setCaraTutup] = useState("manual");
  const [menit, setMenit] = useState("15");
  const durasi = caraTutup === "otomatis" ? Number(menit) : null;
  const durasiValid = durasi === null || (Number.isInteger(durasi) && durasi >= 1 && durasi <= 1440);

  // Selama ada sesi berwaktu, muat ulang berkala agar sesi yang habis waktunya hilang dari daftar
  const adaTimer = sumber.data?.sesi_aktif.some((s) => s.tutup_otomatis);
  const { muatUlang } = sumber;
  useEffect(() => {
    if (!adaTimer) return;
    const t = setInterval(muatUlang, 15000);
    return () => clearInterval(t);
  }, [adaTimer, muatUlang]);

  // Daftar hadir tampil di halaman ini, sesi yang dipilih disimpan di URL (?sesi=ID)
  const lihatSesi = (id) => setParams({ sesi: id }, { replace: true });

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

  const bukaSesiTanpaJadwal = () =>
    jalankan(
      () => bukaSesiManual(kelasDipilih, lokasiDipilih, durasi),
      (sesi) => {
        sumber.muatUlang();
        lihatSesi(sesi.id);
      },
    );

  const sekarang = new Date();
  const jamSekarang = sekarang.getHours();
  const sapaan =
    jamSekarang < 11 ? "pagi" : jamSekarang < 15 ? "siang" : jamSekarang < 18 ? "sore" : "malam";
  const tanggalHariIni = sekarang.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <Status sumber={sumber}>
      {(d) => (
        <>
          {error && <p className="dsn-error" role="alert">{error}</p>}

          <RoleWelcomeBanner
            title={<>Selamat {sapaan}, <span>{d.dosen.nama.split(" ")[0]}</span>! 👋</>}
            description="Pantau kegiatan mengajar dan presensi Anda hari ini."
            details={<><Icon name="calendar" size={18} /> {tanggalHariIni} <span>•</span> {d.jadwal_hari_ini.length} kelas hari ini</>}
          />

          <Kartu judul="Buka sesi presensi">
            <p className="dsn-redup">Pilih kelas dan lokasi untuk membuka sesi tanpa jadwal yang dibuat admin.</p>
            <div className="dsn-filter">
              <Status sumber={daftarKelas}>
                {(kelas) => (
                  <Pilihan label="Kelas" value={kelasDipilih} onChange={setKelasDipilih}>
                    <option value="">Pilih kelas</option>
                    {kelas.map((k) => (
                      <option key={k.id} value={k.id}>{k.mata_kuliah} - {k.nama_kelas}</option>
                    ))}
                  </Pilihan>
                )}
              </Status>
              <Status sumber={daftarLokasi}>
                {(lokasi) => (
                  <Pilihan label="Lokasi presensi" value={lokasiDipilih} onChange={setLokasiDipilih}>
                    <option value="">Pilih lokasi</option>
                    <option value="online">Online</option>
                    {lokasi.map((l) => <option key={l.id} value={l.id}>{l.nama_lokasi}</option>)}
                  </Pilihan>
                )}
              </Status>
              <Pilihan label="Penutupan presensi" value={caraTutup} onChange={setCaraTutup}>
                <option value="manual">Manual</option>
                <option value="otomatis">Otomatis</option>
              </Pilihan>
              {caraTutup === "otomatis" && (
                <Isian label="Durasi (menit)" type="number" min="1" max="1440" value={menit} onChange={(e) => setMenit(e.target.value)} />
              )}
            </div>
            <p className="dsn-redup">Pengaturan penutupan juga berlaku untuk tombol Buka Sesi pada jadwal hari ini.</p>
            <button
              type="button"
              className="dsn-btn"
              disabled={proses || !durasiValid || !kelasDipilih || !lokasiDipilih}
              onClick={bukaSesiTanpaJadwal}
            >
              Buka Sesi
            </button>
          </Kartu>

          <Kartu judul="Hari ini">
            {d.sesi_aktif.map((s) => (
              <div key={s.id} className="dsn-aktif">
                <div>
                  <strong>{s.kelas}</strong>
                  <p>
                    Sesi aktif sejak {tanggal(s.mulai)}, {jam(s.mulai)}. {s.hadir} dari {s.total} hadir.
                    {s.tutup_otomatis ? ` Ditutup otomatis pukul ${jam(s.tutup_otomatis)}.` : " Ditutup manual."}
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
                          disabled={proses || !durasiValid}
                          onClick={() => jalankan(() => bukaSesi(j.id, durasi), (sesi) => {
                            sumber.muatUlang();
                            lihatSesi(sesi.id);
                          })}
                        >
                          Buka Sesi
                        </button>
                      ),
                  },
                ]}
              />
            )}
          </Kartu>

          <SesiPresensi sesiAktif={d.sesi_aktif} onBerubah={sumber.muatUlang} />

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
