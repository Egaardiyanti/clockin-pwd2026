import { useState } from 'react'
import api from '../../../services/api'
import { Crud, Halaman, Tabel } from '../ui'
import { pesanError, useData } from '../data'

const kosong = { course_id: '', lecturer_id: '', nama_kelas: '' }

export default function Classes() {
  const { data, error, muat } = useData(['classes', 'courses', 'users', 'class-members'])
  const [dipilih, setDipilih] = useState(null)

  return (
    <Halaman judul="Kelas" keterangan="Tentukan dosen pengampu dan mahasiswa tiap kelas." error={error} memuat={!data}>
      {data && <Isi data={data} muat={muat} dipilih={dipilih} setDipilih={setDipilih} />}
    </Halaman>
  )
}

function Isi({ data, muat, dipilih, setDipilih }) {
  const members = data['class-members']
  const kelas = data.classes.find((k) => k.id === dipilih)
  const judul = (k) => `${k.course?.nama_mata_kuliah} (${k.nama_kelas})`

  const fields = [
    { name: 'course_id', label: 'Mata kuliah', options: data.courses.map((c) => [c.id, c.nama_mata_kuliah]) },
    { name: 'lecturer_id', label: 'Dosen pengampu', options: data.users.filter((u) => u.role === 'dosen' && u.status).map((u) => [u.id, u.nama]) },
    { name: 'nama_kelas', label: 'Nama kelas', placeholder: 'mis. TI-3A' },
  ]

  return (
    <div className="ad-stack">
      {kelas && <Anggota key={kelas.id} judul={judul(kelas)} kelas={kelas} users={data.users} members={members} muat={muat} tutup={() => setDipilih(null)} />}
      <Crud
        endpoint="classes"
        nama="Kelas"
        baris={data.classes}
        muat={muat}
        kolom={[
          ['Mata Kuliah', (k) => k.course?.nama_mata_kuliah],
          ['Kelas', (k) => k.nama_kelas],
          ['Dosen', (k) => k.lecturer?.nama],
          ['Mahasiswa', (k) => members.filter((m) => m.class_id === k.id).length],
        ]}
        fields={fields}
        kosong={kosong}
        keForm={(k) => ({ course_id: k.course_id, lecturer_id: k.lecturer_id, nama_kelas: k.nama_kelas })}
        peringatan="Jadwal, anggota, dan presensi kelas ini bisa ikut terhapus."
        aksiLain={(k) => <button type="button" className="ad-btn ad-kecil ad-abu" onClick={() => { setDipilih(k.id); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Mahasiswa</button>}
      />
    </div>
  )
}

function Anggota({ judul, kelas, users, members, muat, tutup }) {
  const [studentId, setStudentId] = useState('')
  const [error, setError] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const anggota = members.filter((m) => m.class_id === kelas.id)
  const calon = users.filter((u) => u.role === 'mahasiswa' && u.status && !anggota.some((m) => m.student_id === u.id))

  async function jalankan(aksi) {
    setSibuk(true)
    setError('')
    try {
      await aksi()
      setStudentId('')
      await muat()
    } catch (err) {
      setError(pesanError(err))
    } finally {
      setSibuk(false)
    }
  }

  return (
    <section className="panel">
      <div className="ad-head">
        <h3>Mahasiswa {judul}</h3>
        <button type="button" className="ad-btn ad-kecil ad-abu" onClick={tutup}>Tutup</button>
      </div>
      <form className="ad-form" onSubmit={(e) => { e.preventDefault(); jalankan(() => api.post('/class-members', { class_id: kelas.id, student_id: studentId })) }}>
        <label>
          Tambah mahasiswa
          <select value={studentId} required onChange={(e) => setStudentId(e.target.value)}>
            <option value="">Pilih...</option>
            {calon.map((u) => <option key={u.id} value={u.id}>{u.nama} {u.nim ? `(${u.nim})` : ''}</option>)}
          </select>
        </label>
        <div className="ad-tombol"><button className="ad-btn" disabled={sibuk}>Tambahkan</button></div>
      </form>
      {error && <p className="ad-error">{error}</p>}
      <Tabel
        kolom={[['Nama', (m) => m.student?.nama], ['NIM', (m) => m.student?.nim]]}
        baris={anggota}
        aksi={(m) => (
          <button type="button" className="ad-btn ad-kecil ad-merah" disabled={sibuk} onClick={() => window.confirm('Keluarkan mahasiswa dari kelas ini?') && jalankan(() => api.delete(`/class-members/${m.id}`))}>Keluarkan</button>
        )}
      />
    </section>
  )
}
