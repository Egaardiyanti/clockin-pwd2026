import { useEffect, useRef, useState } from 'react'
import api from '../../services/api'
import Page, { Card } from './Page'
import useData from './useData'

function pesanError(error) {
  const errors = error.response?.data?.errors
  if (errors) return Object.values(errors).flat().join(' ')
  if (error.code === 'ECONNABORTED') {
    return 'Permintaan ke server melewati batas waktu. Periksa status presensi sebelum mencoba lagi.'
  }
  if (!error.response) return 'Tidak dapat terhubung ke server. Pastikan backend berjalan lalu coba lagi.'
  return error.response?.data?.message || 'Gagal menghubungi server.'
}

function jarakMeter(lat1, lon1, lat2, lon2) {
  const radianLat1 = lat1 * Math.PI / 180
  const radianLat2 = lat2 * Math.PI / 180
  const deltaLat = (lat2 - lat1) * Math.PI / 180
  const deltaLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(deltaLat / 2) ** 2
    + Math.cos(radianLat1) * Math.cos(radianLat2) * Math.sin(deltaLon / 2) ** 2
  return 6371000 * 2 * Math.asin(Math.min(1, Math.sqrt(a)))
}

function pesanKamera(error) {
  if (error.name === 'NotAllowedError' || error.name === 'SecurityError') {
    return 'Izin kamera ditolak. Izinkan akses kamera di pengaturan browser lalu coba lagi.'
  }
  if (error.name === 'NotFoundError') return 'Kamera tidak ditemukan pada perangkat ini.'
  if (error.name === 'NotReadableError') return 'Kamera sedang digunakan aplikasi lain.'
  return error.message || 'Kamera tidak dapat dibuka.'
}

function pesanLokasi(error) {
  if (error.code === 1) return 'Izin lokasi ditolak. Aktifkan akses lokasi pada browser lalu coba lagi.'
  if (error.code === 2) return 'Lokasi perangkat tidak dapat ditemukan. Pastikan GPS aktif.'
  if (error.code === 3) return 'Pengambilan lokasi terlalu lama. Coba lagi di area terbuka.'
  return 'Lokasi perangkat tidak dapat diambil.'
}

function formatWaktu(waktu) {
  if (!waktu) return '-'
  return `${waktu.slice(8, 10)}-${waktu.slice(5, 7)}-${waktu.slice(0, 4)} ${waktu.slice(-5)}`
}

function Sesi({ sesi, selesai }) {
  const [kamera, setKamera] = useState(false)
  const [foto, setFoto] = useState(null) // { blob, url }
  const [posisi, setPosisi] = useState(null)
  const [pesan, setPesan] = useState('')
  const [sibuk, setSibuk] = useState(false)
  const video = useRef(null)
  const online = sesi.mode === 'online'
  const jarak = posisi && jarakMeter(posisi.latitude, posisi.longitude, sesi.lokasi.latitude, sesi.lokasi.longitude)
  const siap = foto && (online || (posisi && jarak <= sesi.lokasi.radius))

  useEffect(() => {
    if (!kamera) return undefined
    let stream
    let batal = false
    Promise.resolve()
      .then(() => navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }))
      .then((s) => {
        if (batal) return s.getTracks().forEach((t) => t.stop())
        stream = s
        video.current.srcObject = s
      })
      .catch((e) => { setPesan(pesanKamera(e)); setKamera(false) })
    return () => { batal = true; stream?.getTracks().forEach((t) => t.stop()) }
  }, [kamera])

  const lokasi = () => {
    setPosisi(null)
    setPesan('')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setPosisi(coords),
      (e) => setPesan(pesanLokasi(e)),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    )
  }

  const jepret = () => {
    const v = video.current
    if (!v?.videoWidth) return
    const c = document.createElement('canvas')
    c.width = v.videoWidth
    c.height = v.videoHeight
    c.getContext('2d').drawImage(v, 0, 0)
    c.toBlob((blob) => { setFoto({ blob, url: URL.createObjectURL(blob) }); setKamera(false) }, 'image/jpeg', 0.86)
    if (!online) lokasi()
  }

  const kirim = async () => {
    setSibuk(true)
    setPesan('')
    const form = new FormData()
    form.append('foto', foto.blob, 'selfie.jpg')
    if (!online) {
      form.append('latitude', posisi.latitude)
      form.append('longitude', posisi.longitude)
      form.append('accuracy_meter', posisi.accuracy)
    }
    try {
      await api.post(`/mahasiswa/attendance-sessions/${sesi.id}/presensi`, form, { timeout: 30000 })
      selesai()
    } catch (e) {
      setPesan(pesanError(e))
    } finally {
      setSibuk(false)
    }
  }

  return (
    <Card judul={sesi.kelas} icon="clipboard">
      <div className="sd-attendance-summary">
        <span>Dosen: {sesi.dosen}</span>
        <span>Dibuka: {formatWaktu(sesi.mulai)}</span>
        {sesi.tutup_otomatis && <span>Ditutup otomatis: {formatWaktu(sesi.tutup_otomatis)}</span>}
        <span>{online ? 'Kelas online, tanpa GPS' : `${sesi.lokasi.nama}, radius ${sesi.lokasi.radius} m`}</span>
        {online && sesi.link && <a href={sesi.link} target="_blank" rel="noreferrer">Buka link pertemuan</a>}
      </div>
      {(kamera || foto) && (
        <div className="sd-attendance-camera">
          {kamera ? <video ref={video} autoPlay muted playsInline /> : <img src={foto.url} alt="Selfie presensi" />}
        </div>
      )}
      {foto && !online && <p>{posisi ? `Jarak Anda ${Math.round(jarak)} m${siap ? '' : ', di luar area'}` : 'Mengambil lokasi...'}</p>}
      {pesan && <p className="sd-presensi-message error" role="alert">{pesan}</p>}
      {sesi.sudah_presensi ? (
        <p className="sd-attendance-complete">Sudah presensi. Lihat di Riwayat Presensi.</p>
      ) : kamera ? (
        <button type="button" className="sd-btn" onClick={jepret}>Ambil foto</button>
      ) : !foto ? (
        <button type="button" className="sd-btn" onClick={() => { setPesan(''); setKamera(true) }}>Presensi</button>
      ) : (
        <div className="sd-attendance-actions">
          <button type="button" className="sd-btn" disabled={!siap || sibuk} onClick={kirim}>{sibuk ? 'Mengirim...' : 'Kirim presensi'}</button>
          <button type="button" className="sd-btn sd-btn-secondary" disabled={sibuk} onClick={() => { setFoto(null); setKamera(true) }}>Foto ulang</button>
          {!online && <button type="button" className="sd-btn sd-btn-secondary" disabled={sibuk} onClick={lokasi}>Ulangi GPS</button>}
        </div>
      )}
    </Card>
  )
}

export default function AttendanceView() {
  const { data, error, memuat, muat } = useData('/mahasiswa/attendance-sessions')
  return (
    <Page judul="Presensi">
      {error && <p className="sd-presensi-message error" role="alert">{error}</p>}
      {memuat && <p className="sd-empty" role="status">Memuat sesi presensi...</p>}
      {data?.length === 0 && <p className="sd-empty">Belum ada sesi presensi aktif untuk kelas Anda.</p>}
      <div className="sd-grid">
        {data?.map((s) => <Sesi key={s.id} sesi={s} selesai={muat} />)}
      </div>
      <button type="button" className="sd-btn sd-btn-secondary" onClick={muat}>Muat ulang sesi</button>
    </Page>
  )
}
