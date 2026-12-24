import { useState } from 'react'
import { Link } from 'react-router-dom'
import Topbar from './Topbar'
import Icon from './Icons'
import { Card, Jam } from './Page'
import mahasiswa from './assets/mahasiswa.png'
import gedung from './assets/gedung.png'

// Data contoh. Nanti diganti data dari backend.
const contoh = {
  nama: 'Radit Maulana',
  jumlahNotifikasi: 2,
  pengumuman: [
    { judul: 'Perubahan ruangan Basis Data', info: 'Dosen B • Basis Data', isi: 'Ruang kelas berubah menjadi Lab 3.', tanggal: '24 Des 2026', label: 'Penting', kategori: 'Mata Kuliah' },
    { judul: 'Informasi ujian akhir', info: 'Dosen A • Cek jadwal ujian', isi: 'Ujian akhir akan dilaksanakan sesuai jadwal.', tanggal: '23 Des 2026', label: 'Umum', kategori: 'Umum' },
    { judul: 'Materi perkuliahan', info: 'Dosen C • Pemrograman Web', isi: 'Materi pertemuan 12 sudah tersedia.', tanggal: '22 Des 2026', label: 'Umum', kategori: 'Mata Kuliah' },
  ],
  status: { mode: 'Offline', matkul: 'Basis Data', waktu: '09.00 – 10.40', tempat: 'Gedung Utama, Ruang 4.2' },
  materi: [
    { judul: 'Normalisasi Database', info: 'Pertemuan 12 • Dosen B', tanggal: '23 Des 2026' },
  ],
  jadwal: [
    { matkul: 'Basis Data', waktu: '09.00 – 10.40', dosen: 'Dosen B', ruang: 'Ruang 4.2', mode: 'Offline' },
    { matkul: 'Pemrograman Web', waktu: '10.00 – 11.40', dosen: 'Dosen A', ruang: 'Lab 3', mode: 'Online' },
    { matkul: 'RPL', waktu: '13.00 – 14.40', dosen: 'Dosen C', ruang: 'Ruang C', mode: 'Online' },
  ],
  tugas: [
    { judul: 'Tugas ERD', matkul: 'Basis Data', tanggal: '28 Des 2026', warna: 'merah', icon: 'pencil' },
    { judul: 'Kuis Laravel', matkul: 'Pemrograman Web', tanggal: '30 Des 2026', warna: 'biru', icon: 'clipboard' },
    { judul: 'Ujian Akhir Semester', matkul: 'RPL', tanggal: '10 Jan 2027', warna: 'ungu', icon: 'file' },
  ],
}

const tab = ['Semua', 'Penting', 'Mata Kuliah', 'Umum']

const Lihat = ({ to, teks = 'Lihat Semua' }) => (
  <Link className="sd-more" to={to}>{teks} <Icon name="arrow" size={17} /></Link>
)

const Kosong = () => <p className="sd-empty">Belum ada data</p>

export default function Dashboard({ data = contoh }) {
  const [aktif, setAktif] = useState('Semua')
  const now = new Date()
  const jam = now.getHours()
  const sapaan =
    jam < 11 ? 'Selamat pagi' : jam < 15 ? 'Selamat siang' : jam < 18 ? 'Selamat sore' : 'Selamat malam'
  const tanggal = now.toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
  const pengumuman = data.pengumuman.filter(
    (p) => aktif === 'Semua' || p.label === aktif || p.kategori === aktif,
  )

  return (
    <div className="sd">
      <Topbar judul="Dashboard" nama={data.nama} notifikasi={data.jumlahNotifikasi} />

      <header className="sd-banner sd-hero">
        <img src={mahasiswa} alt="" />
        <div>
          <h1>{sapaan}, {data.nama.split(' ')[0]}! 👋</h1>
          <p>Semangat menjalani perkuliahan hari ini!</p>
          <p className="sd-date">
            <Icon name="calendar" size={19} /> {tanggal} <span>•</span> {data.jadwal.length} kelas hari ini
          </p>
        </div>
        <Jam />
      </header>

      <div className="sd-grid sd-dash">
        <Card judul="Pengumuman Perkuliahan" icon="megaphone" className="sd-announce" aksi={<Lihat to="/student" />}>
          <div className="sd-tabs">
            {tab.map((t) => (
              <button type="button" key={t} className={t === aktif ? 'aktif' : ''} onClick={() => setAktif(t)}>{t}</button>
            ))}
          </div>
          {pengumuman.length === 0 && <Kosong />}
          {pengumuman.map((p) => (
            <article className="sd-news" key={p.judul}>
              <span className={`sd-pill ${p.label === 'Penting' ? 'merah' : 'biru'}`}>{p.label}</span>
              <div>
                <div className="sd-news-head">
                  <strong>{p.judul}</strong>
                  <small><Icon name="clock" size={15} /> {p.tanggal}</small>
                </div>
                <small><Icon name="book" size={15} /> {p.info}</small>
                <p>{p.isi}</p>
              </div>
              <Icon name="right" size={24} />
            </article>
          ))}
        </Card>

        <div className="sd-col">
          <Card judul="Status Perkuliahan" icon="cap" className="sd-status">
            <img src={gedung} alt="" />
            {data.status ? (
              <div className="sd-live">
                <Icon name="signal" size={58} />
                <div>
                  <h3>Kuliah {data.status.mode}</h3>
                  <p>{data.status.matkul}</p>
                  <p><Icon name="clock" size={16} /> {data.status.waktu} • {data.status.tempat}</p>
                </div>
              </div>
            ) : <Kosong />}
          </Card>

          <Card judul="Materi Perkuliahan" icon="book" aksi={<Lihat to="/student/courses" />}>
            {data.materi.length === 0 && <Kosong />}
            {data.materi.map((m) => (
              <div className="sd-materi" key={m.judul}>
                <span className="sd-doc"><Icon name="file" size={34} /></span>
                <div>
                  <strong>{m.judul}</strong>
                  <p>{m.info}</p>
                  <small><Icon name="clock" size={15} /> {m.tanggal}</small>
                </div>
                <Link className="sd-small-btn" to="/student/courses/detail">Lihat Detail <Icon name="arrow" size={16} /></Link>
              </div>
            ))}
          </Card>
        </div>

        <Card judul="Jadwal Kuliah Hari Ini" icon="calendar" aksi={<Lihat to="/student/schedule" teks="Lihat Jadwal" />}>
          {data.jadwal.length === 0 && <Kosong />}
          {data.jadwal.map((j) => (
            <div className="sd-kelas" key={j.matkul}>
              <i />
              <b>{j.matkul}</b>
              <span>{j.waktu}</span>
              <span>{j.dosen}</span>
              <span>{j.ruang}</span>
              <span className={`sd-pill ${j.mode === 'Online' ? 'hijau' : 'biru'}`}>{j.mode}</span>
            </div>
          ))}
        </Card>

        <Card judul="Tugas dan Agenda" icon="clipboard" aksi={<Lihat to="/student/courses" />}>
          {data.tugas.length === 0 && <Kosong />}
          {data.tugas.map((t) => (
            <div className="sd-tugas" key={t.judul}>
              <span className={`sd-tile ${t.warna}`}><Icon name={t.icon} size={17} /></span>
              <div>
                <strong>{t.judul}</strong>
                <small>{t.matkul}</small>
              </div>
              <span className={`sd-pill ${t.warna}`}>{t.tanggal}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  )
}