import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import RoleWelcomeBanner from '../../components/RoleWelcomeBanner'
import Topbar from './Topbar'
import Icon from './Icons'
import { Card } from './Page'
import gedung from './assets/gedung.png'

const Lihat = ({ to, teks = 'Lihat Semua' }) => (
  <Link className="sd-more" to={to}>{teks} <Icon name="arrow" size={17} /></Link>
)

const Kosong = () => <p className="sd-empty">Belum ada data</p>

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let batal = false

    async function muatDashboard() {
      try {
        const response = await api.get('/mahasiswa/dashboard')
        if (!batal) setData(response.data.data)
      } catch (requestError) {
        if (!batal) {
          setError(
            requestError.response?.data?.message
              || 'Tidak dapat memuat dashboard. Periksa koneksi backend lalu coba lagi.',
          )
        }
      }
    }

    muatDashboard()
    return () => { batal = true }
  }, [])

  if (error) return <div className="sd"><Topbar judul="Dashboard" /><p className="sd-empty">{error}</p></div>
  if (!data) return <div className="sd"><Topbar judul="Dashboard" /><p className="sd-empty">Memuat...</p></div>

  const { mahasiswa: mhs, statistik, jadwal_hari_ini: jadwal, rekap_kelas: rekap } = data

  const now = new Date()
  const jam = now.getHours()
  const sapaan =
    jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam'
  const tanggal = now.toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
  const pukul = `${String(jam).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const kuliah = jadwal.find((j) => j.jam_selesai > pukul)

  return (
    <div className="sd">
      <Topbar judul="Dashboard" nama={mhs.nama} />

      <RoleWelcomeBanner
        title={<>{sapaan}, <span>{mhs.nama.split(' ')[0]}</span>! 👋</>}
        description="Semangat menjalani perkuliahan hari ini!"
        details={<><Icon name="calendar" size={19} /> {tanggal} <span>•</span> {jadwal.length} kelas hari ini</>}
      />

      <div className="sd-grid sd-dash">
        <Card judul="Rekap Kehadiran" icon="clipboard" className="sd-announce">
          <p>
            Total: {statistik.total_hadir} dari {statistik.total_sesi} sesi
            {statistik.persentase !== null && ` (${statistik.persentase}%)`}
          </p>
          {rekap.length === 0 && <Kosong />}
          {rekap.map((r) => (
            <div className="sd-tugas" key={r.kelas}>
              <span className="sd-tile biru"><Icon name="book" size={17} /></span>
              <div>
                <strong>{r.kelas}</strong>
                <small>Hadir {r.hadir} dari {r.total} sesi</small>
              </div>
              <span className={`sd-pill ${r.persentase !== null && r.persentase < 75 ? 'merah' : 'biru'}`}>
                {r.persentase === null ? '-' : `${r.persentase}%`}
              </span>
            </div>
          ))}
        </Card>

        <div className="sd-col">
          <Card judul="Status Perkuliahan" icon="cap" className="sd-status">
            <img src={gedung} alt="" />
            {kuliah ? (
              <div className="sd-live">
                <Icon name="signal" size={58} />
                <div>
                  <h3>{kuliah.jam_mulai <= pukul ? 'Sedang berlangsung' : 'Kuliah berikutnya'}</h3>
                  <p>{kuliah.kelas}</p>
                  <p><Icon name="clock" size={16} /> {kuliah.jam_mulai} – {kuliah.jam_selesai} • {kuliah.ruangan}</p>
                </div>
              </div>
            ) : <Kosong />}
          </Card>
        </div>

        <Card judul="Jadwal Kuliah Hari Ini" icon="calendar" aksi={<Lihat to="/student/schedule" teks="Lihat Jadwal" />}>
          {jadwal.length === 0 && <Kosong />}
          {jadwal.map((j) => (
            <div className="sd-kelas" key={j.id}>
              <i />
              <b>{j.kelas}</b>
              <span>{j.jam_mulai} – {j.jam_selesai}</span>
              <span>{j.ruangan}</span>
              <span className={`sd-pill ${j.sudah_absen ? 'hijau' : 'biru'}`}>
                {j.sudah_absen ? 'Sudah absen' : 'Belum absen'}
              </span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}
