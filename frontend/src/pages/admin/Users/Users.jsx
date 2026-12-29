import { useState } from 'react'
import { getUser } from '../../../services/authService'
import { Crud, Halaman } from '../ui'
import { useData } from '../data'

const kosong = { nama: '', email: '', password: '', role: '', nim: '', nidn: '', status: '1' }
const filterPeran = [
  { nilai: 'semua', label: 'Semua' },
  { nilai: 'admin', label: 'Admin' },
  { nilai: 'dosen', label: 'Dosen' },
  { nilai: 'mahasiswa', label: 'Mahasiswa' },
]

const fields = [
  { name: 'nama', label: 'Nama' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'password', label: 'Kata sandi (min. 8 karakter)', type: 'password', minLength: 8, autoComplete: 'new-password', tampil: (f, editId) => !editId },
  { name: 'role', label: 'Peran', options: [['mahasiswa', 'Mahasiswa'], ['dosen', 'Dosen'], ['admin', 'Admin']] },
  { name: 'nim', label: 'NIM', tampil: (f) => f.role === 'mahasiswa' },
  { name: 'nidn', label: 'NIDN', tampil: (f) => f.role === 'dosen' },
  { name: 'status', label: 'Status', options: [['1', 'Aktif'], ['0', 'Nonaktif']] },
]

const kolom = [
  ['Nama', (u) => u.nama],
  ['Email', (u) => u.email],
  ['Peran', (u) => u.role],
  ['NIM / NIDN', (u) => u.nim || u.nidn],
  ['Status', (u) => (u.status ? 'Aktif' : 'Nonaktif')],
]

export default function Users() {
  const { data, error, muat } = useData(['users'])
  const [peran, setPeran] = useState('semua')

  return (
    <Halaman judul="Pengguna" keterangan="Buat akun mahasiswa dan dosen." error={error} memuat={!data}>
      {data && (
        <Crud
          endpoint="users"
          nama="Pengguna"
          baris={data.users.filter((user) => peran === 'semua' || user.role === peran)}
          muat={muat}
          kolom={kolom}
          fields={fields}
          kosong={kosong}
          listHeader={
            <div className="ad-user-filter" role="group" aria-label="Filter pengguna berdasarkan peran">
              {filterPeran.map((filter) => {
                const jumlah = filter.nilai === 'semua'
                  ? data.users.length
                  : data.users.filter((user) => user.role === filter.nilai).length

                return (
                  <button
                    key={filter.nilai}
                    type="button"
                    className={`ad-btn${peran === filter.nilai ? '' : ' ad-abu'}`}
                    aria-pressed={peran === filter.nilai}
                    onClick={() => setPeran(filter.nilai)}
                  >
                    {filter.label} ({jumlah})
                  </button>
                )
              })}
            </div>
          }
          keForm={(u) => ({ ...kosong, nama: u.nama, email: u.email, role: u.role, nim: u.nim || '', nidn: u.nidn || '', status: u.status ? '1' : '0' })}
          keKirim={(f) => ({
            ...f,
            password: f.password || undefined,
            nim: f.role === 'mahasiswa' ? f.nim : null,
            nidn: f.role === 'dosen' ? f.nidn : null,
            status: f.status === '1',
          })}
          bolehHapus={(u) => u.id !== getUser()?.id}
          peringatan="Kelas, anggota kelas, dan presensi milik akun ini bisa ikut terhapus."
        />
      )}
    </Halaman>
  )
}
