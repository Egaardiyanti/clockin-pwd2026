import { NavLink, useNavigate } from "react-router-dom";
import { logout } from "../../../../services/authService";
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
      { label: "Activity Logs", path: "/admin/activity-logs", icon: "clock" },
    ],
  },
];

export default function AdminSidebar() {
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
      </div>

      {/* DASHBOARD */}
      <nav className="admin-navigation">
        <NavLink
          to="/admin"
          end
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
        <div className="campus-illustration">
          <svg viewBox="0 0 240 130" fill="none">
            <g
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 112H225" />
              <path d="M28 105V58H83V105" />
              <path d="M157 105V58H212V105" />
              <path d="M85 105V43H155V105" />
              <path d="M76 43L120 17L164 43H76Z" />
              <path d="M103 43V31H137V43" />
              <path d="M111 105V81H129V105" />
              <path d="M96 55H108V68H96Z" />
              <path d="M132 55H144V68H132Z" />
              <path d="M39 69H51V82H39Z" />
              <path d="M60 69H72V82H60Z" />
              <path d="M168 69H180V82H168Z" />
              <path d="M189 69H201V82H189Z" />
              <path d="M35 91H47V105H35Z" />
              <path d="M64 91H76V105H64Z" />
              <path d="M164 91H176V105H164Z" />
              <path d="M193 91H205V105H193Z" />
              <path d="M120 17V8" />
              <path d="M14 45C20 36 32 36 38 45C45 36 56 38 60 46" />
              <path d="M184 43C190 34 202 34 208 43C215 34 226 37 230 45" />
            </g>
          </svg>
        </div>

        <div className="campus-information">
          <strong>Universitas Ahmad Dahlan</strong>
          <span>ClockIn v1.0.0</span>
        </div>

        <button className="admin-logout" onClick={handleLogout}>
          <Icon name="logout" />
          Logout
        </button>
      </div>
    </aside>
  );
}
