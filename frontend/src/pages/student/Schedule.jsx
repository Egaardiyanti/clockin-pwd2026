import Page, { Card } from './Page'
import useData from './useData'

export default function Schedule() {
  const { data, error, memuat } = useData('/mahasiswa/classes')
  return (
    <Page judul="Jadwal Kuliah">
      {error && <p role="alert">{error}</p>}
      {memuat && <p className="sd-empty" role="status">Memuat jadwal...</p>}
      {data && (
        <div className="sd-grid sd-three">
          {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'].map((hari) => {
            const isi = data.flatMap((k) => k.jadwal.filter((j) => j.hari === hari).map((j) => ({ ...k, ...j })))
              .sort((a, b) => a.jam.localeCompare(b.jam))
            return (
              <Card key={hari} judul={hari} icon="calendar">
                {isi.length === 0 && <p className="sd-empty">Tidak ada kuliah</p>}
                {isi.map((k) => (
                  <div className="sd-slot" key={k.id + k.jam}>
                    <strong>{k.nama} - {k.kelas}</strong>
                    <small>{k.jam}, {k.mode === 'online' ? 'Online' : k.ruangan}</small>
                    <small>{k.dosen}</small>
                  </div>
                ))}
              </Card>
            )
          })}
        </div>
      )}
    </Page>
  )
}
