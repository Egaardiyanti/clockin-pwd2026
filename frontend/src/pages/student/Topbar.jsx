import { Link } from 'react-router-dom'
import Icon from './Icons'
import { getUser } from '../../services/authService'

export default function Topbar({ judul, nama, notifikasi = 0 }) {
  const pengguna = getUser()
  const namaTampil = nama || pengguna?.nama || 'Mahasiswa'
  const toggle = () => document.body.classList.toggle('sd-side-toggle')

  return (
    <header className="sd-top">
      <div className="sd-top-title">
        <button type="button" className="sd-menu-toggle" onClick={toggle} aria-label="Buka atau tutup menu">
          <Icon name="menu" size={22} />
        </button>
        <div>
          <h1>{judul}</h1>
          <p>Pantau aktivitas kuliah dan presensi Anda.</p>
        </div>
      </div>
      <div className="sd-top-actions">
        <Link to="/student/history" className="sd-notification" aria-label={`${notifikasi} notifikasi`}>
          <Icon name="bell" size={28} />
          {notifikasi > 0 && <i>{notifikasi}</i>}
        </Link>
        <Link to="/student/profile" className="sd-profile">
          <span className="sd-profile-avatar">{namaTampil.charAt(0).toUpperCase()}</span>
          <span className="sd-profile-info">
            <strong>{namaTampil}</strong>
            <small>Mahasiswa</small>
          </span>
        </Link>
      </div>
    </header>
  )
}

