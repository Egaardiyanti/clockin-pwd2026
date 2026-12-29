import { NavLink, useNavigate } from "react-router-dom";
import { logout } from "../../../../services/authService";
import LogoutConfirmation from "../../../../components/LogoutConfirmation";
import campus from "../../../student/assets/kampus.png";
import Icon from "./Icon";

const menuGroups = [
  {
    title: "MANAJEMEN DATA",
    items: [
      { label: "Manajemen Pengguna", path: "/admin/users", icon: "user" },
      { label: "Mata Kuliah", path: "/admin/courses", icon: "book" },
      { label: "Kelas", path: "/admin/classes", icon: "layers" },
      { label: "Lokasi Presensi", path: "/admin/locations", icon: "pin" },
      {
        label: "Jadwal Perkuliahan",
        path: "/admin/schedules",
        icon: "calendar",
      },
    ],
  },
  {
    title: "MONITORING PRESENSI",
    items: [
      { label: "Sesi Presensi", path: "/admin/sessions", icon: "clock" },
      {
        label: "Rekapitulasi Presensi",
        path: "/admin/attendances",
        icon: "chart",
      },
    ],
  },
  {
    title: "SISTEM",
    items: [
      { label: "Log Aktivitas", path: "/admin/activity-logs", icon: "clock" },
      { label: "Ganti Password", path: "/admin/password", icon: "user" },
    ],
  },
];

export default function AdminSidebar({ onClose }) {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="admin-sidebar">
      {/* LOGO */}
      <div className="admin-logo">
        <div className="logo-icon">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M5 12.5L10 17L20 7"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="admin-logo-text">
          <h2>ClockIn</h2>
          <p>Sistem Presensi Perkuliahan</p>
        </div>

        <button
          type="button"
          className="admin-sidebar-close"
          onClick={onClose}
          aria-label="Tutup menu navigasi"
        >
          &times;
        </button>
      </div>

      {/* DASHBOARD */}
      <nav className="admin-navigation">
        <NavLink
          to="/admin"
          end
          onClick={onClose}
          className={({ isActive }) =>
            `admin-nav-link ${isActive ? "active" : ""}`
          }
        >
          <span className="nav-icon">
            <Icon name="home" />
          </span>
          <span>Dashboard</span>
        </NavLink>

        {/* KELOMPOK MENU */}
        {menuGroups.map((group) => (
          <div className="admin-menu-group" key={group.title}>
            <p className="sidebar-label">{group.title}</p>

            {group.items.map((menu) => (
              <NavLink
                key={menu.path}
                to={menu.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? "active" : ""}`
                }
              >
                <span className="nav-icon">
                  <Icon name={menu.icon} />
                </span>
                <span>{menu.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* BAGIAN BAWAH */}
      <div className="admin-sidebar-bottom">
        <img className="campus-illustration" src={campus} alt="" />

        <div className="campus-information">
          <strong>Universitas Ahmad Dahlan</strong>
          <span>ClockIn v1.0.0</span>
        </div>

        <LogoutConfirmation className="admin-logout" onConfirm={handleLogout}>
          <Icon name="logout" />
          Keluar
        </LogoutConfirmation>
      </div>
    </aside>
  );
}
