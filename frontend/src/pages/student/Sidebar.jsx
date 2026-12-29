import { NavLink, useNavigate } from 'react-router-dom'
import { logout } from '../../services/authService'
import LogoutConfirmation from '../../components/LogoutConfirmation'
import Icon from './Icons'
import kampus from './assets/kampus.png'
import './Dashboard.css'

const menuGroups = [
  {
    title: 'PERKULIAHAN',
    items: [
      { to: '/student/schedule', label: 'Jadwal Kuliah', icon: 'calendar' },
      { to: '/student/courses', label: 'Mata Kuliah Saya', icon: 'book' },
      { to: '/student/information', label: 'Informasi Kuliah', icon: 'megaphone' },
    ],
  },
  {
    title: 'PRESENSI',
    items: [
      { to: '/student/attendance', label: 'Presensi', icon: 'clipboard' },
      { to: '/student/history', label: 'Riwayat Presensi', icon: 'clock' },
    ],
  },
  {
    title: 'AKUN',
    items: [{ to: '/student/profile', label: 'Profil Saya', icon: 'user' }],
  },
]

export default function Sidebar() {
  const navigate = useNavigate()

  const keluar = async () => {
    await logout()
    document.body.classList.remove('sd-side-toggle')
    navigate('/login', { replace: true })
  }

  const tutupMenu = () => document.body.classList.remove('sd-side-toggle')

  return (
    <aside className="sd-side">
      <div className="sd-brand">
        <span className="sd-brand-icon" aria-hidden="true">
          <Icon name="check" size={25} />
        </span>
        <span className="sd-brand-text">
          <strong>ClockIn</strong>
          <small>Sistem Presensi Perkuliahan</small>
        </span>
      </div>

      <nav className="sd-navigation" aria-label="Menu mahasiswa">
        <NavLink
          to="/student"
          end
          onClick={tutupMenu}
          className={({ isActive }) => `sd-nav-link ${isActive ? 'active' : ''}`}
        >
          <span className="sd-nav-icon"><Icon name="home" /></span>
          <span>Dashboard</span>
        </NavLink>

        {menuGroups.map((group) => (
          <div className="sd-menu-group" key={group.title}>
            <p className="sd-menu-label">{group.title}</p>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={tutupMenu}
                className={({ isActive }) => `sd-nav-link ${isActive ? 'active' : ''}`}
              >
                <span className="sd-nav-icon"><Icon name={item.icon} /></span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sd-sidebar-bottom">
        <img className="sd-kampus" src={kampus} alt="" />
        <div className="sd-campus-information">
          <strong>Universitas Ahmad Dahlan</strong>
          <span>ClockIn v1.0.0</span>
        </div>
        <LogoutConfirmation className="sd-logout" onConfirm={keluar}>
          <Icon name="logout" />
          Keluar
        </LogoutConfirmation>
      </div>
    </aside>
  )
}
