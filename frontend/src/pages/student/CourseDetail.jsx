import { Navigate, useLocation } from 'react-router-dom'
import Page, { Card, Rows } from './Page'

export default function CourseDetail() {
  const { state: m } = useLocation()
  if (!m) return <Navigate to="/student/courses" replace />

  return (
    <Page judul={`Detail: ${m.nama}`}>
      <Card judul="Informasi" icon="cap">
        <Rows data={[['Kode', m.kode], ['SKS', m.sks], ['Kelas', m.kelas], ['Dosen', m.dosen], ['Metode', m.mode],
          ...m.jadwal.map((j) => [j.hari, `${j.jam}, ${j.ruangan}`])]} />
      </Card>
    </Page>
  )
}
