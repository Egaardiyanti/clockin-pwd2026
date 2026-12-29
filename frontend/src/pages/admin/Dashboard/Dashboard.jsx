import StatCard from './components/StatCard'
import Icon from './components/Icon'
import { Halaman } from '../ui'
import { useData } from '../data'
import { jam, waktu } from '../waktu'
import { getUser } from '../../../services/authService'
import RoleWelcomeBanner from '../../../components/RoleWelcomeBanner'

export default function Dashboard() {
  const { data, error } = useData(['users', 'courses', 'classes', 'class-members', 'locations', 'schedules', 'attendance-sessions', 'attendances', 'activity-logs'])
  return (
    <>
      <RoleWelcomeBanner
        title={<>Selamat Datang, <span>{getUser()?.nama || 'Admin'}</span> 👋</>}
        description="Berikut ringkasan aktivitas presensi pada sistem ClockIn."
      />
      <Halaman error={error} memuat={!data}>
        {data && <Isi data={data} />}
      </Halaman>
    </>
  )
}

function Panel({ icon, title, subtitle, extra, children }) {
  return (
    <section className="panel">
      <header>
        <span className="panel-icon"><Icon name={icon} size={26} /></span>
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        {extra}
      </header>
      {children}
    </section>
  )
}

function Isi({ data }) {
  const { users, courses, classes, locations, schedules, attendances } = data
  const members = data['class-members']
  const sessions = data['attendance-sessions']
  const aktif = sessions.filter((s) => s.status === 'aktif')
  const hari = new Date().toLocaleDateString('id-ID', { weekday: 'long' })
  const namaKelas = (id) => {
    const k = classes.find((c) => c.id === id)
    return k ? `${k.course?.nama_mata_kuliah} (${k.nama_kelas})` : '-'
  }

  // Persentase = jumlah hadir dibagi jumlah mahasiswa yang seharusnya hadir
  const persen = (daftar) => {
    const harus = daftar.reduce((n, s) => n + members.filter((m) => m.class_id === s.class_id).length, 0)
    const hadir = attendances.filter((a) => daftar.some((s) => s.id === a.session_id)).length
    return harus ? Math.min(100, Math.round((hadir / harus) * 1000) / 10) : null
  }
  const trend = [6, 5, 4, 3, 2, 1, 0].map((mundur) => {
    const t = new Date()
    t.setDate(t.getDate() - mundur)
    const sesiHari = sessions.filter((s) => new Date(s.start_time).toDateString() === t.toDateString())
    return [t.toLocaleDateString('id-ID', { weekday: 'short' }), persen(sesiHari)]
  })
  const rata = persen(sessions)

  const stats = [
    ['Total Mahasiswa', users.filter((u) => u.role === 'mahasiswa').length, 'users', 'blue'],
    ['Total Dosen', users.filter((u) => u.role === 'dosen').length, 'cap', 'purple'],
    ['Mata Kuliah', courses.length, 'book', 'orange'],
    ['Total Kelas', classes.length, 'layers', 'green'],
    ['Sesi Presensi', sessions.length, 'calendar', 'pink'],
    ['Lokasi Presensi', locations.length, 'pin', 'cyan'],
  ]
  const logs = [...data['activity-logs']].reverse().slice(0, 4)
  const jadwal = schedules.filter((s) => s.hari === hari).sort((a, b) => a.jam_mulai.localeCompare(b.jam_mulai))

  return (
    <>
      <div className="stats">
        {stats.map(([title, value, icon, color]) => <StatCard key={title} {...{ title, value, icon, color }} />)}
      </div>

      <div className="charts">
        <Panel icon="chart" title="Tren Kehadiran Mahasiswa" subtitle="Persentase kehadiran selama 7 hari terakhir">
          <div className="bars">
            <div className="axis">{[100, 80, 60, 40, 20, 0].map((n) => <span key={n}>{n}%</span>)}</div>
            {trend.map(([day, value], i) => (
              <div className="bar-col" key={i}>
                {value !== null && <div className="bar" style={{ height: `${value}%` }}><b>{value}%</b></div>}
                <span>{day}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel icon="clock" title="Tingkat Kehadiran" subtitle="Persentase kehadiran mahasiswa">
          {rata === null ? <p className="ad-kosong">Belum ada data presensi</p> : (
            <div className="rate">
              <div className="donut" style={{ background: `conic-gradient(#1764e9 0% ${rata}%, #f05a78 ${rata}% 100%)` }}>
                <div><strong>{rata.toLocaleString('id-ID')}%</strong>Kehadiran</div>
              </div>
              <ul>
                <li><i />Hadir<b>{rata.toLocaleString('id-ID')}%</b></li>
                <li><i className="absent" />Tidak Hadir<b>{(Math.round((100 - rata) * 10) / 10).toLocaleString('id-ID')}%</b></li>
              </ul>
            </div>
          )}
        </Panel>
      </div>

      <div className="bottom">
        <Panel icon="play" title="Sesi Presensi Berlangsung" subtitle="Sesi perkuliahan yang sedang aktif" extra={aktif.length > 0 && <span className="badge">Aktif</span>}>
          {aktif.length === 0 && <p className="ad-kosong">Tidak ada sesi aktif</p>}
          {aktif.map((s) => (
            <div className="row" key={s.id}>
              <span className="session-icon"><Icon name="laptop" size={34} /></span>
              <div>
                <strong>{namaKelas(s.class_id)}</strong>
                <p>{s.lecturer?.nama}</p>
                <p>Dibuka {waktu(s.start_time)}</p>
              </div>
            </div>
          ))}
        </Panel>

        <Panel icon="pulse" title="Aktivitas Terbaru" subtitle="Aktivitas yang tercatat di sistem">
          {logs.length === 0 && <p className="ad-kosong">Belum ada aktivitas</p>}
          {logs.map((l) => (
            <div className="row" key={l.id}>
              <span className="check"><Icon name="check" size={16} /></span>
              <div>
                <strong>{l.action}</strong>
                <p>{l.description}</p>
              </div>
              <time>{waktu(l.created_at)}</time>
            </div>
          ))}
        </Panel>

        <Panel icon="calendar" title="Jadwal Hari Ini" subtitle="Jadwal perkuliahan">
          {jadwal.length === 0 && <p className="ad-kosong">Tidak ada jadwal hari ini</p>}
          {jadwal.map((s) => (
            <div className="row" key={s.id}>
              <span className="time">{jam(s.jam_mulai)} - {jam(s.jam_selesai)}</span>
              <div>
                <strong>{namaKelas(s.class_id)}</strong>
                <p>{s.ruangan}</p>
              </div>
            </div>
          ))}
        </Panel>
      </div>
    </>
  )
}
