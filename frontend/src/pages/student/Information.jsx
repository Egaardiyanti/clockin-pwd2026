import { useState } from 'react'
import Page, { Card } from './Page'
import useData from './useData'

const tanggal = (t) => new Date(`${t}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

function isiPengumuman(p) {
  if (p.jenis !== 'perubahan_jam') return p.isi
  const ubah = `Kuliah ${tanggal(p.tanggal)} dipindah ke ${tanggal(p.tanggal_baru)}, ${p.jam_mulai}-${p.jam_selesai}.`
  return p.isi ? `${ubah} ${p.isi}` : ubah
}

export default function Information() {
  const { data, error, muat } = useData('/mahasiswa/information')
  const [kelas, setKelas] = useState('')

  // Gabungkan isi semua kelas yang dipilih, sambil menyimpan nama kelasnya
  const ambil = (jenis) => (data ?? [])
    .filter((k) => !kelas || String(k.id) === kelas)
    .flatMap((k) => k[jenis].map((x) => ({ ...x, kelas: k.kelas })))

  const hariIni = new Date().toLocaleDateString('en-CA')
  const pengumuman = ambil('pengumuman').sort((a, b) => b.id - a.id)
  const materi = ambil('materi').sort((a, b) => b.id - a.id)
  const agenda = ambil('agenda').sort((a, b) => a.tenggat.localeCompare(b.tenggat))

  const daftar = (judul, icon, isi, kosong, baris) => (
    <Card judul={judul} icon={icon}>
      {isi.length === 0 && <p className="sd-empty">{kosong}</p>}
      {isi.map((x) => <div className="sd-materi" key={x.id}>{baris(x)}</div>)}
    </Card>
  )

  return (
    <Page judul="Informasi Kuliah">
      {error && (
        <p className="sd-presensi-message error" role="alert">
          {error} <button type="button" className="sd-btn sd-btn-secondary" onClick={muat}>Coba lagi</button>
        </p>
      )}
      {!data && !error && <p className="sd-empty">Memuat...</p>}
      {data && (
        <>
          <div className="sd-tools">
            <select className="sd-input" aria-label="Pilih kelas" value={kelas} onChange={(e) => setKelas(e.target.value)}>
              <option value="">Semua kelas</option>
              {data.map((k) => <option key={k.id} value={k.id}>{k.kelas}</option>)}
            </select>
          </div>
          <div className="sd-grid">
            {daftar('Pengumuman', 'megaphone', pengumuman, 'Belum ada pengumuman.', (p) => (
              <div>
                <strong>{p.kelas}</strong>
                <p style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{isiPengumuman(p)}</p>
              </div>
            ))}
            {daftar('Agenda', 'calendar', agenda, 'Belum ada agenda.', (a) => (
              <>
                <div>
                  <strong>{a.judul}</strong>
                  <p>{a.kelas}</p>
                  <p>Tenggat {tanggal(a.tenggat)}</p>
                </div>
                {a.tenggat < hariIni && <span className="sd-pill merah">Lewat</span>}
              </>
            ))}
            {daftar('Materi', 'file', materi, 'Belum ada materi.', (m) => (
              <>
                <div>
                  <strong>{m.judul}</strong>
                  <p>{m.kelas}</p>
                </div>
                <a className="sd-btn" href={m.file_url} target="_blank" rel="noreferrer">Unduh</a>
              </>
            ))}
          </div>
        </>
      )}
    </Page>
  )
}
