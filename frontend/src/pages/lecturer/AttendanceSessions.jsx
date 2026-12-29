import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { aturWaktuSesi, pesanError, tutupSesi } from "../../services/dosenService";
import { jam, namaKelas, tanggal } from "./format";
import { Isian, Kartu, Pilihan, Status, Tabel } from "./ui";
import useData from "./useData";
import api from "../../services/api";

const meter = (n) => (n === null || n === undefined ? "-" : `${Math.round(n)} m`);

function DetailSesi({ id, onDitutup }) {
  const sumber = useData(`/attendance-sessions/${id}`);
  const [proses, setProses] = useState(false);
  const [error, setError] = useState("");
  const [menit, setMenit] = useState("10");
  const aktif = sumber.data?.status === "aktif";
  const { muatUlang } = sumber;

  // Daftar hadir sesi aktif diperbarui tiap 15 detik
  useEffect(() => {
    if (!aktif) return;
    const t = setInterval(muatUlang, 15000);
    return () => clearInterval(t);
  }, [aktif, muatUlang]);

  const tutup = async () => {
    if (!window.confirm("Tutup sesi ini? Mahasiswa tidak bisa presensi lagi.")) return;
    setProses(true);
    setError("");
    try {
      await tutupSesi(id);
      muatUlang();
      onDitutup();
    } catch (e) {
      setError(pesanError(e));
    } finally {
      setProses(false);
    }
  };

  const aturWaktu = async (durasi) => {
    setProses(true);
    setError("");
    try {
      await aturWaktuSesi(id, durasi);
      muatUlang();
      onDitutup();
    } catch (e) {
      setError(pesanError(e));
    } finally {
      setProses(false);
    }
  };

  const koreksi = async (m) => {
    const aksi = m.hadir ? "Batalkan kehadiran" : "Tandai hadir";
    const alasan = window.prompt(`${aksi} untuk ${m.nama}. Tulis alasannya:`)?.trim();
    if (!alasan) return;
    setProses(true);
    setError("");
    try {
      await api.put(`/dosen/attendance-sessions/${id}/students/${m.id}`, { hadir: !m.hadir, alasan });
      muatUlang();
      onDitutup();
    } catch (e) {
      setError(pesanError(e));
    } finally {
      setProses(false);
    }
  };

  return (
    <Status sumber={sumber}>
      {(s) => (
        <Kartu judul={`${s.status === "aktif" ? "Sesi aktif" : `Sesi ${tanggal(s.mulai)}`}: ${s.kelas}`}>
          <p>
            {s.ruangan && `${s.ruangan} · `}
            {s.mahasiswa.filter((m) => m.hadir).length} dari {s.mahasiswa.length} hadir
          </p>
          <Tabel
            baris={s.mahasiswa}
            kosong="Belum ada mahasiswa di kelas ini."
            kolom={[
              { judul: "Nama", isi: (m) => m.nama },
              { judul: "Status", isi: (m) => <span className={m.hadir ? "dsn-hadir" : "dsn-belum"}>{m.hadir ? "Hadir" : "Belum hadir"}</span> },
              { judul: "Foto", isi: (m) => (m.foto_url ? <a href={m.foto_url} target="_blank" rel="noreferrer">Lihat foto</a> : m.manual ? "Diinput dosen" : "-") },
              { judul: "Waktu", isi: (m) => jam(m.waktu) },
              { judul: "Jarak", isi: (m) => meter(m.jarak) },
              { judul: "Akurasi GPS", isi: (m) => meter(m.akurasi) },
              { judul: "Koreksi", isi: (m) => (
                <button type="button" className="dsn-btn sekunder" disabled={proses} onClick={() => koreksi(m)}>
                  {m.hadir ? "Batalkan" : "Tandai hadir"}
                </button>
              ) },
            ]}
          />
          {error && <p className="dsn-error" role="alert">{error}</p>}
          {s.status === "aktif" && (
            <>
              <p>{s.tutup_otomatis ? `Ditutup otomatis pada ${tanggal(s.tutup_otomatis)} pukul ${jam(s.tutup_otomatis)}.` : "Sesi ini ditutup manual."}</p>
              <div className="dsn-filter">
                <Isian label="Tutup otomatis dalam (menit)" type="number" min="1" max="1440" value={menit} onChange={(e) => setMenit(e.target.value)} />
              </div>
              <div className="dsn-aksi">
                <button
                  type="button"
                  className="dsn-btn sekunder"
                  disabled={proses || !Number.isInteger(Number(menit)) || Number(menit) < 1 || Number(menit) > 1440}
                  onClick={() => aturWaktu(Number(menit))}
                >
                  Atur waktu
                </button>
                {s.tutup_otomatis && (
                  <button type="button" className="dsn-btn sekunder" disabled={proses} onClick={() => aturWaktu(null)}>
                    Ubah ke manual
                  </button>
                )}
                <button type="button" className="dsn-btn" disabled={proses} onClick={tutup}>Tutup Sekarang</button>
              </div>
            </>
          )}
        </Kartu>
      )}
    </Status>
  );
}

// Bagian presensi di Dashboard: daftar hadir sesi yang dipilih dan riwayat sesi
export default function SesiPresensi({ sesiAktif, onBerubah }) {
  const [classId, setClassId] = useState("");
  const [tgl, setTgl] = useState("");
  const [params, setParams] = useSearchParams();
  const dipilih = Number(params.get("sesi")) || null;
  const setDipilih = (id) => setParams({ sesi: id }, { replace: true });

  const kelas = useData("/classes");
  const riwayat = useData("/attendance-sessions", {
    class_id: classId || undefined,
    tanggal: tgl || undefined,
  });

  const idDetail = dipilih ?? sesiAktif[0]?.id;
  const aktif = sesiAktif.some((s) => s.id === idDetail);

  // Riwayat dimuat ulang saat ada sesi dibuka atau ditutup
  const tanda = sesiAktif.map((s) => s.id).join();
  const { muatUlang } = riwayat;
  useEffect(() => {
    muatUlang();
  }, [tanda, muatUlang]);

  const setelahBerubah = () => {
    setDipilih(idDetail);
    onBerubah();
    muatUlang();
  };

  return (
    <>
      {idDetail && <DetailSesi key={`${idDetail}-${aktif}`} id={idDetail} onDitutup={setelahBerubah} />}

      <Kartu judul="Riwayat sesi">
        <div className="dsn-filter">
          <Pilihan label="Kelas" value={classId} onChange={setClassId}>
            <option value="">Semua kelas</option>
            {kelas.data?.map((k) => <option key={k.id} value={k.id}>{namaKelas(k)}</option>)}
          </Pilihan>
          <Isian label="Tanggal" type="date" value={tgl} onChange={(e) => setTgl(e.target.value)} />
        </div>
        <Status sumber={riwayat}>
          {(sesi) => (
            <Tabel
              baris={sesi}
              kosong="Tidak ada sesi untuk filter ini."
              kolom={[
                { judul: "Tanggal", isi: (s) => tanggal(s.mulai) },
                { judul: "Kelas", isi: (s) => s.kelas },
                { judul: "Hadir", isi: (s) => `${s.hadir}/${s.total}` },
                { judul: "Aksi", isi: (s) => <button type="button" className="dsn-btn sekunder" onClick={() => setDipilih(s.id)}>Lihat detail</button> },
              ]}
            />
          )}
        </Status>
      </Kartu>
    </>
  );
}
