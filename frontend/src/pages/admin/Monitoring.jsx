import { useState } from 'react'
import api from '../../services/api'
import { Halaman, Tabel } from './ui'
import { pesanError, useData } from './data'
import { waktu } from './waktu'

const namaKelas = (classes, id) => {
  const k = classes.find((c) => c.id === id)
  return k ? `${k.course?.nama_mata_kuliah} (${k.nama_kelas})` : '-'
}

const Kartu = ({ judul, children }) => (
  <section className="panel">
    <div className="ad-head"><h3>{judul}</h3></div>
    {children}
  </section>
)

export function AdminSessions() {
  const { data, error, muat } = useData(['attendance-sessions', 'classes'])
  const [gagal, setGagal] = useState('')

  async function tutup(s, waktuSekarang) {
    if (!window.confirm('Tutup sesi presensi ini?')) return
    setGagal('')
    // API meminta waktu dalam format lengkap saat memperbarui sesi
    const mulai = new Date(s.start_time)
    try {
      await api.put(`/attendance-sessions/${s.id}`, {
        class_id: s.class_id,
        schedule_id: s.schedule_id,
        lecturer_id: s.lecturer_id,
        location_id: s.location_id,
        start_time: mulai.toISOString(),
        end_time: new Date(Math.max(waktuSekarang, mulai.getTime() + 1000)).toISOString(),
        status: 'ditutup',
      })
      await muat()
    } catch (err) {
      setGagal(pesanError(err))
    }
  }

  return (
    <Halaman error={error || gagal} memuat={!data}>
      {data && (
        <Kartu judul="Daftar Sesi Presensi">
          <Tabel
            baris={[...data['attendance-sessions']].reverse()}
            kolom={[
              ['Kelas', (s) => namaKelas(data.classes, s.class_id)],
              ['Dosen', (s) => s.lecturer?.nama],
              ['Lokasi', (s) => s.location?.nama_lokasi],
              ['Mulai', (s) => waktu(s.start_time)],
              ['Selesai', (s) => waktu(s.end_time)],
              ['Status', (s) => s.status],
            ]}
            aksi={(s) => (s.status === 'aktif' ? <button type="button" className="ad-btn ad-kecil ad-merah" onClick={() => tutup(s, Date.now())}>Tutup</button> : '-')}
          />
        </Kartu>
      )}
    </Halaman>
  )
}

export function AdminAttendances() {
  const { data, error } = useData(['attendances', 'classes'])
  return (
    <Halaman error={error} memuat={!data}>
      {data && (
        <Kartu judul="Rekapitulasi Presensi">
          <Tabel
            baris={[...data.attendances].reverse()}
            kolom={[
              ['Mahasiswa', (a) => a.student?.nama],
              ['NIM', (a) => a.student?.nim],
              ['Kelas', (a) => namaKelas(data.classes, a.session?.class_id)],
              ['Waktu', (a) => waktu(a.attendance_time)],
              ['Jarak (m)', (a) => a.distance_meter],
              ['Status', (a) => a.status],
            ]}
          />
        </Kartu>
      )}
    </Halaman>
  )
}

export function AdminLogs() {
  const { data, error } = useData(['activity-logs'])
  return (
    <Halaman error={error} memuat={!data}>
      {data && (
        <Kartu judul="Riwayat Aktivitas">
          <Tabel
            baris={[...data['activity-logs']].reverse()}
            kolom={[
              ['Waktu', (l) => waktu(l.created_at)],
              ['Pengguna', (l) => l.user?.nama],
              ['Aktivitas', (l) => l.action],
              ['Keterangan', (l) => l.description],
            ]}
          />
        </Kartu>
      )}
    </Halaman>
  )
}
