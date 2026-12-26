import { useState } from 'react'
import Page, { Card, Rows } from './Page'

const riwayat = [
  { matkul: 'Basis Data', tanggal: '17 Des', jam: '09.02', status: 'Hadir', lokasi: 'Ruang 4.2' },
  { matkul: 'Pemrograman Web', tanggal: '14 Des', jam: '07.05', status: 'Hadir', lokasi: 'Lab 3' },
  { matkul: 'RPL', tanggal: '10 Des', jam: '–', status: 'Alpa', lokasi: '–' },
]

export default function HistoryView() {
  const [cari, setCari] = useState('')
  const [status, setStatus] = useState('')
  const [pilih, setPilih] = useState(riwayat[0])
  const hasil = riwayat.filter(
    (r) => r.matkul.toLowerCase().includes(cari.toLowerCase()) && (!status || r.status === status),
  )

  return (
    <Page judul="Riwayat Presensi">
      <div className="sd-tools">
        <input className="sd-input" placeholder="Cari mata kuliah" value={cari} onChange={(e) => setCari(e.target.value)} />
        <select className="sd-input" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Semua status</option>
          <option>Hadir</option>
          <option>Alpa</option>
        </select>
      </div>
      <div className="sd-grid">
        <Card judul="Daftar presensi" icon="clock">
          <div className="sd-scroll">
            <table>
              <thead><tr><th>Mata kuliah</th><th>Tanggal</th><th>Jam</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {hasil.map((r) => (
                  <tr key={r.matkul + r.tanggal}>
                    <td>{r.matkul}</td><td>{r.tanggal}</td><td>{r.jam}</td><td><span className={`sd-pill ${r.status === 'Hadir' ? 'hijau' : 'merah'}`}>{r.status}</span></td>
                    <td><button type="button" className="sd-link" onClick={() => setPilih(r)}>Detail</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card judul="Detail" icon="user">
          <div className="sd-photo">Foto selfie</div>
          <Rows data={[['Nama', '[Mahasiswa]'], ['Mata kuliah', pilih.matkul], ['Koordinat', '[lat, long]'], ['Lokasi', pilih.lokasi], ['Status', pilih.status]]} />
        </Card>
      </div>
    </Page>
  )
}
