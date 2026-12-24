import { Kartu, Status, Tabel } from "./ui";
import useData from "./useData";

export default function Schedules() {
  const sumber = useData("/schedules");
  return (
    <Kartu judul="Jadwal mingguan">
      <Status sumber={sumber}>
        {(jadwal) => (
          <Tabel
            baris={jadwal}
            kosong="Belum ada jadwal mengajar. Hubungi admin bila ini tidak sesuai."
            kolom={[
              { judul: "Hari", isi: (j) => j.hari },
              { judul: "Jam", isi: (j) => `${j.jam_mulai} - ${j.jam_selesai}` },
              { judul: "Mata kuliah", isi: (j) => j.mata_kuliah },
              { judul: "Kelas", isi: (j) => j.kelas },
              { judul: "Ruangan", isi: (j) => j.ruangan },
              { judul: "Lokasi", isi: (j) => j.lokasi },
            ]}
          />
        )}
      </Status>
      <p className="dsn-redup">Jadwal hanya bisa diubah oleh admin.</p>
    </Kartu>
  );
}
