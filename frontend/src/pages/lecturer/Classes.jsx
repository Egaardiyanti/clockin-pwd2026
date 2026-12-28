import { useState } from "react";
import { persen } from "./format";
import { Kartu, Status, Tabel } from "./ui";
import useData from "./useData";

export default function Classes() {
  const daftar = useData("/classes");
  const [dipilih, setDipilih] = useState(null);
  const detail = useData(dipilih ? `/classes/${dipilih}` : null);

  return (
    <>
      <Kartu judul="Daftar kelas">
        <Status sumber={daftar}>
          {(kelas) => (
            <Tabel
              baris={kelas}
              kosong="Belum ada kelas yang diampu."
              kolom={[
                { judul: "Mata kuliah", isi: (k) => k.mata_kuliah },
                { judul: "Kelas", isi: (k) => k.nama_kelas },
                { judul: "Mahasiswa", isi: (k) => k.jumlah_mahasiswa },
                {
                  judul: "Aksi",
                  isi: (k) => (
                    <button type="button" className="dsn-btn" aria-pressed={dipilih === k.id} onClick={() => setDipilih(k.id)}>
                      Lihat detail
                    </button>
                  ),
                },
              ]}
            />
          )}
        </Status>
      </Kartu>

      {dipilih && (
        <Kartu judul="Detail kelas">
          <Status sumber={detail}>
            {(k) => (
              <>
                <p>{k.mata_kuliah} - {k.nama_kelas}</p>
                <Tabel
                  baris={k.mahasiswa}
                  kosong="Belum ada mahasiswa di kelas ini."
                  kolom={[
                    { judul: "Nama", isi: (m) => m.nama },
                    { judul: "NIM", isi: (m) => m.nim },
                    { judul: "Kehadiran", isi: (m) => persen(m.persentase) },
                  ]}
                />
              </>
            )}
          </Status>
        </Kartu>
      )}
    </>
  );
}
