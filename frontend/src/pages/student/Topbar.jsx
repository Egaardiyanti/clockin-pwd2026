import { Link } from 'react-router-dom'
import Icon from './Icons'
import avatar from './assets/avatar.png'

export default function Topbar({ judul, nama = JSON.parse(localStorage.getItem('user'))?.nama ?? 'Mahasiswa', notifikasi = 0 }) {
  // Tombol menu menyembunyikan/menampilkan sidebar
  const toggle = () => document.body.classList.toggle('sd-side-toggle')

  return (
    <div className="sd-top">
      <div className="sd-crumb">
        <button type="button" className="sd-plain" onClick={toggle} aria-label="Buka atau tutup menu">
          <Icon name="menu" size={26} />
        </button>
        <span>Beranda / {judul}</span>
      </div>
      <div className="sd-user">
        <span className="sd-bell" aria-label={`${notifikasi} notifikasi`}>
          <Icon name="bell" size={28} />
          {notifikasi > 0 && <i>{notifikasi}</i>}
        </span>
        <Link to="/student/profile">
          <img src={avatar} alt="" />
          {nama}
          <Icon name="down" size={18} />
        </Link>
      </div>
    </div>
  )
}

