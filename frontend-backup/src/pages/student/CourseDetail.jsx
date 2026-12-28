import { useLocation } from 'react-router-dom'
import Page, { Card, Rows } from './Page'

export default function CourseDetail() {
  const { state } = useLocation()
  const m = state ?? { nama: 'Basis Data', dosen: 'Dosen B', jadwal: 'Selasa 09.00' }

  return (
    <Page judul={`Detail: ${m.nama}`}>
      <div className="sd-grid">
        <Card judul="Informasi" icon="cap">
          <Rows data={[['Kode · SKS', '[Kode] · [SKS]'], ['Dosen', m.dosen], ['Kelas', '[Kelas]'], ['Jadwal', m.jadwal], ['Ruang · Metode', '4.2 · Offline']]} />
        </Card>
        <Card judul="Materi" icon="book">
          <Rows data={[['Pertemuan 11', 'Relasi tabel'], ['Pertemuan 12', 'Normalisasi']]} />
        </Card>
        <Card judul="Kehadiran" icon="clipboard" className="sd-full">
          <Rows data={[['Persentase', '[ ]%'], ['17 Des', 'Hadir'], ['10 Des', 'Hadir']]} />
        </Card>
      </div>
    </Page>
  )
}
