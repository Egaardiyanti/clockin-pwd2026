import Page, { Card, Rows } from './Page'
import useData from './useData'

export default function HistoryView() {
  const { data, error } = useData('/mahasiswa/history')
  return (
    <Page judul="Riwayat Presensi">
      {error && <p role="alert">{error}</p>}
      {data?.length === 0 && <p className="sd-empty">Belum ada riwayat presensi.</p>}
      <div className="sd-grid">
        {data?.map((r) => (
          <Card key={r.id} judul={r.matkul} icon="clock">
            {r.foto && <img src={r.foto} alt={`Selfie presensi ${r.matkul}`} style={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 8 }} />}
            <Rows data={[['Waktu', r.waktu], ['Status', 'Hadir'],
              ['Lokasi', r.manual ? 'Diinput dosen' : r.online ? 'Online' : <a href={`https://www.google.com/maps?q=${r.latitude},${r.longitude}`} target="_blank" rel="noreferrer">{r.latitude}, {r.longitude}</a>],
              ...(r.online || r.manual ? [] : [['Jarak', `${Math.round(r.jarak)} m`]])]} />
          </Card>
        ))}
      </div>
    </Page>
  )
}
