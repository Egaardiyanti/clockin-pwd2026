import { Crud, Halaman } from '../ui'
import { useData } from '../data'

const kosong = { nama_lokasi: '', latitude: '', longitude: '', radius: '100' }

const fields = [
  { name: 'nama_lokasi', label: 'Nama lokasi', placeholder: 'mis. Gedung Utama' },
  { name: 'latitude', label: 'Garis lintang', type: 'number', step: 'any', min: -90, max: 90 },
  { name: 'longitude', label: 'Garis bujur', type: 'number', step: 'any', min: -180, max: 180 },
  { name: 'radius', label: 'Jari-jari (meter)', type: 'number', min: 1 },
]

const kolom = [
  ['Lokasi', (l) => l.nama_lokasi],
  ['Garis lintang', (l) => l.latitude],
  ['Garis bujur', (l) => l.longitude],
  ['Jari-jari (m)', (l) => l.radius],
]

export default function Locations() {
  const { data, error, muat } = useData(['locations'])
  return (
    <Halaman judul="Lokasi Presensi" keterangan="Titik dan radius tempat presensi." error={error} memuat={!data}>
      {data && (
        <Crud
          endpoint="locations"
          nama="Lokasi"
          baris={data.locations}
          muat={muat}
          kolom={kolom}
          fields={fields}
          kosong={kosong}
          keForm={(l) => ({ nama_lokasi: l.nama_lokasi, latitude: l.latitude, longitude: l.longitude, radius: l.radius })}
          peringatan="Jadwal dan presensi di lokasi ini bisa ikut terhapus."
        />
      )}
    </Halaman>
  )
}
