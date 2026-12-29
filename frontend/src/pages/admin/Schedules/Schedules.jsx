import { Crud, Halaman } from '../ui'
import { useData } from '../data'

const hari = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']
const kosong = { class_id: '', location_id: '', hari: '', jam_mulai: '', jam_selesai: '', ruangan: '' }
const jam = (t) => t.slice(0, 5)

export default function Schedules() {
  const { data, error, muat } = useData(['schedules', 'classes', 'locations'])
  return (
    <Halaman judul="Jadwal Kuliah" keterangan="Atur hari, jam, ruangan, dan lokasi tiap kelas." error={error} memuat={!data}>
      {data && <Isi data={data} muat={muat} />}
    </Halaman>
  )
}

function Isi({ data, muat }) {
  const judul = (id) => {
    const k = data.classes.find((c) => c.id === id)
    return k ? `${k.course?.nama_mata_kuliah} (${k.nama_kelas})` : '-'
  }

  const fields = [
    { name: 'class_id', label: 'Kelas', options: data.classes.map((k) => [k.id, judul(k.id)]) },
    { name: 'hari', label: 'Hari', options: hari.map((h) => [h, h]) },
    { name: 'jam_mulai', label: 'Jam mulai', type: 'time' },
    { name: 'jam_selesai', label: 'Jam selesai', type: 'time' },
    { name: 'ruangan', label: 'Ruangan' },
    { name: 'location_id', label: 'Lokasi presensi', options: data.locations.map((l) => [l.id, l.nama_lokasi]) },
  ]

  const urut = [...data.schedules].sort(
    (a, b) => hari.indexOf(a.hari) - hari.indexOf(b.hari) || a.jam_mulai.localeCompare(b.jam_mulai),
  )

  return (
    <Crud
      endpoint="schedules"
      nama="Jadwal"
      baris={urut}
      muat={muat}
      kolom={[
        ['Kelas', (s) => judul(s.class_id)],
        ['Hari', (s) => s.hari],
        ['Jam', (s) => `${jam(s.jam_mulai)} – ${jam(s.jam_selesai)}`],
        ['Ruangan', (s) => s.ruangan],
        ['Lokasi', (s) => s.location?.nama_lokasi],
      ]}
      fields={fields}
      kosong={kosong}
      keForm={(s) => ({ class_id: s.class_id, location_id: s.location_id, hari: s.hari, jam_mulai: jam(s.jam_mulai), jam_selesai: jam(s.jam_selesai), ruangan: s.ruangan })}
      peringatan="Sesi presensi yang terkait bisa ikut terpengaruh."
    />
  )
}
