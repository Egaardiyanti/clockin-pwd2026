import { Link } from 'react-router-dom'
import Page, { Card, Rows } from './Page'
import useData from './useData'

export default function Courses() {
  const { data, error, memuat } = useData('/mahasiswa/classes')
  return (
    <Page judul="Mata Kuliah Saya">
      {error && <p role="alert">{error}</p>}
      {memuat && <p className="sd-empty" role="status">Memuat mata kuliah...</p>}
      {data?.length === 0 && <p className="sd-empty">Belum ada mata kuliah. Admin belum mendaftarkan Anda ke kelas.</p>}
      <div className="sd-grid">
        {data?.map((m) => (
          <Card key={m.id} judul={m.nama} icon="book">
            <Rows data={[['Kode', m.kode], ['SKS', m.sks], ['Kelas', m.kelas], ['Dosen', m.dosen]]} />
            <Link className="sd-btn" to="/student/courses/detail" state={m}>Lihat detail</Link>
          </Card>
        ))}
      </div>
    </Page>
  )
}
