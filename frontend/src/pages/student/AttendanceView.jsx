import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import api from '../../services/api'
import Page, { Card } from './Page'
import Icon from './Icons'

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

export default function AttendanceView() {
  const [sessions, setSessions] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [loading, setLoading] = useState(true)
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraLoading, setCameraLoading] = useState(false)
  const [locationLoading, setLocationLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [position, setPosition] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)

  const selected = sessions.find((session) => String(session.id) === selectedId)
  const previewUrl = useMemo(() => (photo ? URL.createObjectURL(photo) : ''), [photo])
  const distance = selected && position
    ? jarakMeter(position.latitude, position.longitude, selected.lokasi.latitude, selected.lokasi.longitude)
    : null
  const withinRange = distance !== null && distance <= selected?.lokasi.radius

  const fetchSessions = useCallback(async () => {
    const response = await api.get('/mahasiswa/attendance-sessions', { timeout: 15000 })
    return response.data.data
  }, [])

  const updateSessions = useCallback((data) => {
    setSessions(data)
    setSelectedId((current) => (
      current && data.some((session) => String(session.id) === current)
        ? current
        : data[0] ? String(data[0].id) : ''
    ))
  }, [])

  const loadSessions = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      updateSessions(await fetchSessions())
    } catch (requestError) {
      setError(pesanError(requestError))
    } finally {
      setLoading(false)
    }
  }, [fetchSessions, updateSessions])

  useEffect(() => {
    let active = true
    fetchSessions()
      .then((data) => {
        if (active) updateSessions(data)
      })
      .catch((requestError) => {
        if (active) setError(pesanError(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [fetchSessions, updateSessions])

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
    }
  }, [cameraActive])

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
  }, [])

  useEffect(() => {
    if (!previewUrl) return undefined
    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const hentikanKamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setCameraActive(false)
  }

  const pilihSesi = (id) => {
    if (String(id) === selectedId) return
    hentikanKamera()
    setPhoto(null)
    setPosition(null)
    setError('')
    setSuccess('')
    setSelectedId(String(id))
  }

  const bukaKamera = async () => {
    setError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Kamera memerlukan browser yang mendukung akses kamera dan koneksi HTTPS atau localhost.')
      return
    }

    setCameraLoading(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'user' } },
        audio: false,
      })
      streamRef.current = stream
      setCameraActive(true)
    } catch (cameraError) {
      setError(pesanKamera(cameraError))
    } finally {
      setCameraLoading(false)
    }
  }

  const ambilFoto = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video?.videoWidth || !canvas) {
      setError('Kamera belum siap. Tunggu sampai pratinjau muncul, lalu coba lagi.')
      return
    }

    const scale = Math.min(1, 1280 / video.videoWidth)
    canvas.width = Math.round(video.videoWidth * scale)
    canvas.height = Math.round(video.videoHeight * scale)
    const context = canvas.getContext('2d')
    if (!context) {
      setError('Foto tidak dapat diproses oleh browser ini.')
      return
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    canvas.toBlob((blob) => {
      if (!blob) {
        setError('Foto gagal diambil. Silakan coba lagi.')
        return
      }
      setPhoto(new File([blob], `presensi-${Date.now()}.jpg`, { type: 'image/jpeg' }))
      setError('')
      hentikanKamera()
    }, 'image/jpeg', 0.86)
  }

  const ambilLokasi = () => {
    setError('')
    setPosition(null)
    if (!navigator.geolocation) {
      setError('Browser ini tidak mendukung layanan lokasi.')
      return
    }

    setLocationLoading(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
        })
        setLocationLoading(false)
      },
      (locationError) => {
        setError(pesanLokasi(locationError))
        setLocationLoading(false)
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    )
  }

  const kirimPresensi = async () => {
    if (!selected || !photo || !position || !withinRange || selected.sudah_presensi) return

    setSubmitting(true)
    setError('')
    setSuccess('')
    const form = new FormData()
    form.append('foto', photo)
    form.append('latitude', String(position.latitude))
    form.append('longitude', String(position.longitude))
    form.append('accuracy_meter', String(position.accuracy))

    try {
      const response = await api.post(
        `/mahasiswa/attendance-sessions/${selected.id}/presensi`,
        form,
        { timeout: 30000 },
      )
      setSuccess(response.data.message || 'Presensi berhasil dicatat.')
      await loadSessions()
    } catch (requestError) {
      setError(pesanError(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Page judul="Presensi">
      <p className="sd-presensi-intro">Pilih sesi aktif, ambil foto diri, dan pastikan lokasi Anda berada dalam radius presensi.</p>

      {error && <p className="sd-presensi-message error" role="alert">{error}</p>}
      {success && <p className="sd-presensi-message success" role="status">{success}</p>}

      <Card judul="1. Pilih sesi presensi" icon="clipboard">
        {loading ? (
          <p className="sd-attendance-empty">Memuat sesi presensi...</p>
        ) : sessions.length === 0 ? (
          <div className="sd-attendance-empty">
            <p>Belum ada sesi presensi aktif untuk kelas Anda.</p>
            <p>Minta dosen membuka sesi, lalu muat ulang daftar ini.</p>
            <button type="button" className="sd-btn sd-btn-secondary" onClick={loadSessions}>Muat ulang sesi</button>
          </div>
        ) : (
          <>
            <div className="sd-attendance-sessions">
              {sessions.map((session) => (
                <button
                  key={session.id}
                  type="button"
                  className={`sd-session-option${String(session.id) === selectedId ? ' selected' : ''}`}
                  aria-pressed={String(session.id) === selectedId}
                  onClick={() => pilihSesi(session.id)}
                >
                  <strong>{session.kelas}</strong>
                  <span>{session.dosen}</span>
                  <span>{session.lokasi.nama}{session.ruangan ? ` · ${session.ruangan}` : ''}</span>
                  <small>Dibuka {formatWaktu(session.mulai)}</small>
                  <em className={session.sudah_presensi ? 'done' : ''}>
                    {session.sudah_presensi ? `Sudah presensi${session.waktu_presensi ? ` · ${formatWaktu(session.waktu_presensi)}` : ''}` : 'Sesi aktif'}
                  </em>
                </button>
              ))}
            </div>
            <button type="button" className="sd-btn sd-btn-secondary sd-refresh-sessions" disabled={loading} onClick={loadSessions}>
              Muat ulang sesi
            </button>
          </>
        )}
      </Card>

      <div className="sd-grid sd-three sd-attendance-steps">
        <Card judul="2. Ambil foto diri" icon="camera">
          <div className="sd-attendance-camera">
            {previewUrl ? (
              <img src={previewUrl} alt="Pratinjau foto presensi" />
            ) : cameraActive ? (
              <video ref={videoRef} autoPlay muted playsInline aria-label="Pratinjau kamera" />
            ) : (
              <div className="sd-attendance-placeholder">
                <Icon name="camera" size={40} />
                <span>{selected ? 'Aktifkan kamera untuk mengambil foto' : 'Pilih sesi presensi terlebih dahulu'}</span>
              </div>
            )}
          </div>
          <canvas ref={canvasRef} className="sd-attendance-canvas" aria-hidden="true" />
          <div className="sd-attendance-actions">
            {cameraActive ? (
              <>
                <button type="button" className="sd-btn" disabled={cameraLoading} onClick={ambilFoto}>Ambil foto</button>
                <button type="button" className="sd-btn sd-btn-secondary" onClick={hentikanKamera}>Tutup kamera</button>
              </>
            ) : (
              <button
                type="button"
                className="sd-btn"
                disabled={!selected || selected.sudah_presensi || cameraLoading}
                onClick={bukaKamera}
              >
                {cameraLoading ? 'Membuka kamera...' : previewUrl ? 'Ambil ulang foto' : 'Aktifkan kamera'}
              </button>
            )}
          </div>
        </Card>

        <Card judul="3. Verifikasi lokasi" icon="signal">
          <div className="sd-location-panel">
            {selected ? (
              <>
                <strong>{selected.lokasi.nama}</strong>
                <span>Radius presensi: {selected.lokasi.radius} m</span>
                {position ? (
                  <>
                    <span>Akurasi GPS: ±{Math.round(position.accuracy)} m</span>
                    <span className={withinRange ? 'inside' : 'outside'}>
                      Jarak Anda: {Math.round(distance)} m · {withinRange ? 'Di dalam area' : 'Di luar area'}
                    </span>
                  </>
                ) : <span>Lokasi belum diambil</span>}
              </>
            ) : <span>Pilih sesi untuk melihat lokasi presensi.</span>}
          </div>
          <button
            type="button"
            className="sd-btn"
            disabled={!selected || selected.sudah_presensi || locationLoading}
            onClick={ambilLokasi}
          >
            {locationLoading ? 'Mengambil lokasi...' : position ? 'Perbarui lokasi' : 'Ambil lokasi GPS'}
          </button>
        </Card>

        <Card judul="4. Kirim presensi" icon="check">
          {selected ? (
            <div className="sd-attendance-summary">
              <strong>{selected.kelas}</strong>
              <span>Dosen: {selected.dosen}</span>
              <span>Lokasi: {selected.lokasi.nama}</span>
              {selected.sudah_presensi ? (
                <p className="sd-attendance-complete">Anda sudah tercatat hadir pada sesi ini.</p>
              ) : (
                <p>Pastikan foto sudah diambil dan lokasi berada dalam radius sebelum mengirim.</p>
              )}
            </div>
          ) : <p className="sd-attendance-empty">Pilih sesi presensi terlebih dahulu.</p>}
          <button
            type="button"
            className="sd-btn"
            disabled={!selected || !photo || !withinRange || selected.sudah_presensi || submitting}
            onClick={kirimPresensi}
          >
            {submitting ? 'Mengirim presensi...' : selected?.sudah_presensi ? 'Presensi sudah tercatat' : 'Kirim presensi'}
          </button>
        </Card>
      </div>
    </Page>
  )
}
