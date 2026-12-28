import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const menu = [
  ['/student', 'Dashboard', 'M3 11l9-8 9 8v10H3z'],
  ['/student/schedule', 'Jadwal Kuliah', 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4'],
  ['/student/attendance', 'Presensi', 'M3 7h4l2-3h6l2 3h4v13H3zM9 13a3 3 0 106 0 3 3 0 10-6 0'],
  ['/student/history', 'Riwayat Presensi', 'M3 12a9 9 0 1018 0 9 9 0 10-18 0M12 7v5l3 2'],
  ['/student/courses', 'Mata Kuliah Saya', 'M3 5c4-2 6-1 9 1 3-2 5-3 9-1v14c-4-2-6-1-9 1-3-2-5-3-9-1z'],
  ['/student/profile', 'Profil Saya', 'M8 8a4 4 0 108 0 4 4 0 10-8 0M4 21c1-5 4-7 8-7s7 2 8 7'],
]

function Ikon({ d }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
}

export default function Sidebar() {
  // Menganggap data login disimpan di localStorage.
  function logout() {
    localStorage.clear()
    window.location.href = '/login'
  }

  return (
    <aside className="sb">
      <div className="sb-logo">Clock<i>In</i></div>
      <nav>
        {menu.map(([to, label, d]) => (
          <NavLink key={to} to={to} end={to === '/student'} className="sb-link">
            <Ikon d={d} />{label}
          </NavLink>
        ))}
        <button type="button" className="sb-link" onClick={logout}>
          <Ikon d="M10 4H4v16h6M9 12h12M17 8l4 4-4 4" />Logout
        </button>
      </nav>
    </aside>
  )
}
