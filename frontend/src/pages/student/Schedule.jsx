import Page, { Card } from './Page'

const jadwal = {
  Senin: [['Pemrograman Web', '07.00–08.40 · Lab 3']],
  Selasa: [['Basis Data', '09.00–10.40 · Ruang 4.2']],
  Rabu: [['Jaringan Komputer', '10.00–11.40 · Ruang 2.1']],
  Kamis: [['RPL', '13.00–14.40 · Online']],
  Jumat: [],
  Sabtu: [],
  Minggu: [],
}

export default function Schedule() {
  return (
    <Page judul="Jadwal Kuliah">
      <div className="sd-grid sd-three">
        {Object.entries(jadwal).map(([hari, kelas]) => (
          <Card key={hari} judul={hari} icon="calendar" className={hari === 'Minggu' ? 'sd-full' : ''}>
            {kelas.length === 0 && <p className="sd-empty">Tidak ada kuliah</p>}
            {kelas.map(([nama, info]) => (
              <div className="sd-slot" key={nama}>
                <strong>{nama}</strong>
                <small>{info}</small>
              </div>
            ))}
          </Card>
        ))}
      </div>
    </Page>
  )
}
