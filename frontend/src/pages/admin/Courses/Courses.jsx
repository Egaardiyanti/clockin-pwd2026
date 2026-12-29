import { Crud, Halaman } from '../ui'
import { useData } from '../data'

const kosong = { kode_mata_kuliah: '', nama_mata_kuliah: '', sks: '' }

const fields = [
  { name: 'kode_mata_kuliah', label: 'Kode' },
  { name: 'nama_mata_kuliah', label: 'Nama mata kuliah' },
  { name: 'sks', label: 'SKS', type: 'number', min: 1, max: 6 },
]

const kolom = [
  ['Kode', (c) => c.kode_mata_kuliah],
  ['Mata Kuliah', (c) => c.nama_mata_kuliah],
  ['SKS', (c) => c.sks],
]

export default function Courses() {
  const { data, error, muat } = useData(['courses'])
  return (
    <Halaman judul="Mata Kuliah" keterangan="Daftar mata kuliah yang diajarkan." error={error} memuat={!data}>
      {data && (
        <Crud
          endpoint="courses"
          nama="Mata Kuliah"
          baris={data.courses}
          muat={muat}
          kolom={kolom}
          fields={fields}
          kosong={kosong}
          keForm={(c) => ({ kode_mata_kuliah: c.kode_mata_kuliah, nama_mata_kuliah: c.nama_mata_kuliah, sks: c.sks })}
          peringatan="Semua kelas, jadwal, dan presensi mata kuliah ini bisa ikut terhapus."
        />
      )}
    </Halaman>
  )
}
