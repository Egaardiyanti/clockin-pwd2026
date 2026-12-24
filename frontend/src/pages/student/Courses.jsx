import { useState } from 'react'
import { Link } from 'react-router-dom'
import Page, { Card, Rows } from './Page'

const matkul = [
  { nama: 'Pemrograman Web', dosen: 'Dosen A', jadwal: 'Senin 07.00' },
  { nama: 'Basis Data', dosen: 'Dosen B', jadwal: 'Selasa 09.00' },
  { nama: 'RPL', dosen: 'Dosen C', jadwal: 'Kamis 13.00' },
]

export default function Courses() {
  const [cari, setCari] = useState('')
  const hasil = matkul.filter((m) => m.nama.toLowerCase().includes(cari.toLowerCase()))

  return (
    <Page judul="Mata Kuliah Saya">
      <div className="sd-tools">
        <input className="sd-input" placeholder="Cari mata kuliah" value={cari} onChange={(e) => setCari(e.target.value)} />
        <select className="sd-input"><option>Filter kelas</option></select>
        <select className="sd-input"><option>Filter semester</option></select>
      </div>
      <div className="sd-grid">
        {hasil.map((m) => (
          <Card key={m.nama} judul={m.nama} icon="book" className={m.nama === 'RPL' ? 'sd-full' : ''}>
            <Rows data={[['Kode · SKS', '[Kode] · [SKS]'], ['Dosen', m.dosen], ['Kelas', '[Kelas]'], ['Jadwal', m.jadwal]]} />
            <Link className="sd-btn" to="/student/courses/detail" state={m}>Lihat detail</Link>
          </Card>
        ))}
      </div>
    </Page>
  )
}
