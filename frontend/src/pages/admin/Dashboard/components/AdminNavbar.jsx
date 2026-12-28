import { Link, useLocation } from "react-router-dom";
import { getUser } from "../../../../services/authService";
import Icon from "./Icon";

const judul = {
  "/admin": "Dasbor Admin",
  "/admin/users": "Manajemen Pengguna",
  "/admin/courses": "Mata Kuliah",
  "/admin/classes": "Kelas",
  "/admin/locations": "Lokasi Presensi",
  "/admin/schedules": "Jadwal Perkuliahan",
  "/admin/sessions": "Sesi Presensi",
  "/admin/attendances": "Rekapitulasi Presensi",
  "/admin/activity-logs": "Log Aktivitas",
};

export default function AdminNavbar({ onMenuClick }) {
  const { pathname } = useLocation();
  const nama = getUser()?.nama || "Admin";

  return (
    <header className="admin-navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="admin-menu-toggle"
          onClick={onMenuClick}
          aria-label="Buka menu navigasi"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className="navbar-title">
          <h1>{judul[pathname] || "Dasbor Admin"}</h1>
          <p>Pantau dan kelola seluruh aktivitas sistem ClockIn.</p>
        </div>
      </div>

      <div className="navbar-actions">
        <Link
          to="/admin/activity-logs"
          className="notification-button"
          aria-label="Aktivitas terbaru"
        >
          <Icon name="bell" size={24} />
        </Link>

        <div className="navbar-profile">
          <div className="profile-avatar">{nama.charAt(0).toUpperCase()}</div>
          <div className="profile-info">
            <h4>{nama}</h4>
            <span>Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
}
