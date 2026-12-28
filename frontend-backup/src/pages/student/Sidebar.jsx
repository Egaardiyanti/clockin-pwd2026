import { NavLink } from 'react-router-dom'
import Icon from './Icons'
import kampus from './assets/kampus.png'
import './Dashboard.css'

// Sesuaikan "to" dengan path route di App.jsx kamu.
const menu = [
  { to: '/student/dashboard', label: 'Dashboard', icon: 'home' },
  { to: '/student/schedule', label: 'Jadwal Kuliah', icon: 'calendar' },
  { to: '/student/attendance', label: 'Presensi', icon: 'clipboard' },
  { to: '/student/history', label: 'Riwayat Presensi', icon: 'clock' },
  { to: '/student/courses', label: 'Mata Kuliah Saya', icon: 'book' },
  { to: '/student/profile', label: 'Profil Saya', icon: 'user' },
  { to: '/login', label: 'Logout', icon: 'logout' },
]

export default function Sidebar() {
  return (
    <aside className="sd-side">
      <div className="sd-logo">
        <svg viewBox="0 0 80 42" aria-hidden="true"><path d="M5 40a35 35 0 0170 0M40 14v24l17-10" /></svg>
        <span>Clock<em>In</em></span>
      </div>
      <nav>
        {menu.map((m) => (
          <NavLink key={m.to} to={m.to}>
            <Icon name={m.icon} size={22} />
            {m.label}
          </NavLink>
        ))}
      </nav>
      <img className="sd-kampus" src={kampus} alt="" />
      <div className="sd-uad"><b>UAD</b><span>Universitas<br />Ahmad Dahlan</span></div>
    </aside>
  )
}
