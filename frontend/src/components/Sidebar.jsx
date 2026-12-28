import { NavLink, useNavigate } from "react-router-dom";
import { logout } from "../../services/authService";
import LogoutConfirmation from "../../components/LogoutConfirmation";
import Icon from "./Icons";
import kampus from "./assets/kampus.png";
import "./Dashboard.css";

const menuGroups = [
  {
    title: "PERKULIAHAN",
    items: [
      { to: "/student/schedule", label: "Jadwal Kuliah", icon: "calendar" },
      { to: "/student/courses", label: "Mata Kuliah Saya", icon: "book" },
    ],
  },
  {
    title: "PRESENSI",
    items: [
      { to: "/student/attendance", label: "Presensi", icon: "clipboard" },
      { to: "/student/history", label: "Riwayat Presensi", icon: "clock" },
    ],
  },
  {
    title: "AKUN",
    items: [{ to: "/student/profile", label: "Profil Saya", icon: "user" }],
  },
];

export default function Sidebar() {
  const navigate = useNavigate();

  const tutupMenu = () => {
    document.body.classList.remove("sd-side-toggle");
  };

  const keluar = async () => {
    tutupMenu();
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <>
      {/* Overlay ketika sidebar dibuka di HP */}
      <button
        type="button"
        className="sd-sidebar-overlay"
        onClick={tutupMenu}
        aria-label="Tutup menu navigasi"
      />

      <aside className="sd-side">
        {/* HEADER CLOCKIN */}
        <div className="sd-brand">
          <span className="sd-brand-icon" aria-hidden="true">
            <Icon name="check" size={25} />
          </span>

          <span className="sd-brand-text">
            <strong>ClockIn</strong>
            <small>Sistem Presensi Perkuliahan</small>
          </span>

          {/* Tombol X untuk HP */}
          <button
            type="button"
            className="sd-sidebar-close"
            onClick={tutupMenu}
            aria-label="Tutup menu"
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M18 6L6 18M6 6l12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* MENU NAVIGASI */}
        <nav className="sd-navigation" aria-label="Menu mahasiswa">
          <NavLink
            to="/student"
            end
            onClick={tutupMenu}
            className={({ isActive }) =>
              `sd-nav-link ${isActive ? "active" : ""}`
            }
          >
            <span className="sd-nav-icon">
              <Icon name="home" />
            </span>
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
                  className={({ isActive }) =>
                    `sd-nav-link ${isActive ? "active" : ""}`
                  }
                >
                  <span className="sd-nav-icon">
                    <Icon name={item.icon} />
                  </span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        {/* BAGIAN BAWAH SIDEBAR */}
        <div className="sd-sidebar-bottom">
          {/* Ilustrasi kampus */}
          <img className="sd-kampus" src={kampus} alt="Ilustrasi kampus" />

          {/* Identitas kampus */}
          <div className="sd-campus-information">
            <strong>Universitas Ahmad Dahlan</strong>
            <span>ClockIn v1.0.0</span>
          </div>

          {/* Tombol logout */}
          <LogoutConfirmation className="sd-logout" onConfirm={keluar}>
            <Icon name="logout" />
            Keluar
          </LogoutConfirmation>
        </div>
      </aside>
    </>
  );
}
