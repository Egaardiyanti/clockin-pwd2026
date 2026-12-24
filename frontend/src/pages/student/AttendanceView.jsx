import Page, { Card } from './Page'
import Icon from './Icons'

// Tampilan saja: kamera, lokasi, dan API belum tersambung.
export default function AttendanceView() {
  return (
    <Page judul="Presensi">
      <div className="sd-grid sd-three">
        <Card judul="1. Tekan presensi" icon="clipboard">
          <div className="sd-slot">
            <strong>Basis Data</strong>
            <small>09.00–10.40 · Ruang 4.2</small>
            <small>Lokasi: [status lokasi]</small>
          </div>
          <button className="sd-btn">Presensi</button>
        </Card>
        <Card judul="2. Ambil selfie" icon="camera">
          <div className="sd-photo sd-camera"><Icon name="camera" size={44} />Preview kamera</div>
          <button className="sd-btn">Ambil foto</button>
        </Card>
        <Card judul="3. Keterangan" icon="check">
          <div className="sd-success"><Icon name="check" size={52} /><b>HADIR</b><span>Contoh tampilan berhasil · 09.02</span></div>
          <button className="sd-btn">Selesai</button>
        </Card>
      </div>
      <Card judul="Jika di luar kampus" icon="signal" className="sd-danger">
        <p>Presensi tidak valid: Anda berada di luar area kampus.</p>
        <button className="sd-btn" disabled>Presensi tidak tersedia</button>
      </Card>
    </Page>
  )
}
