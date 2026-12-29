import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { getUser, logout } from "../../services/authService";
import LogoutConfirmation from "../../components/LogoutConfirmation";
import Icon from "../student/Icons";
import kampus from "../student/assets/kampus.png";
import "./lecturer.css";

const menuGroups = [
  {
    title: "PENGAJARAN",
    items: [
      { to: "/lecturer/jadwal", label: "Jadwal Mengajar", icon: "calendar" },
      { to: "/lecturer/kelas", label: "Kelas Saya", icon: "cap" },
      { to: "/lecturer/informasi", label: "Informasi Kuliah", icon: "file" },
    ],
  },
  {
    title: "PRESENSI",
    items: [
      { to: "/lecturer/sesi", label: "Sesi Presensi", icon: "clock" },
      { to: "/lecturer/rekap", label: "Rekap Presensi", icon: "clipboard" },
      { to: "/lecturer/password", label: "Ganti Password", icon: "file" },
    ],
  },
];

export default function Layout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [terbuka, setTerbuka] = useState(false);
  const user = getUser();

  const keluar = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const judul = [
    { to: "/lecturer", label: "Dashboard" },
    ...menuGroups.flatMap((group) => group.items),
  ].find((item) => item.to === pathname)?.label ?? "Dashboard Dosen";

  return (
    <div className="dsn">
      {terbuka && (
        <button
          type="button"
          className="dsn-tirai"
          aria-label="Tutup menu"
          onClick={() => setTerbuka(false)}
        />
      )}
      <aside className={`dsn-sidebar${terbuka ? " buka" : ""}`}>
        <div className="dsn-logo">
          <span className="dsn-logo-icon" aria-hidden="true">
            <Icon name="check" size={25} />
          </span>
          <span className="dsn-logo-text">
            <strong>ClockIn</strong>
            <small>Sistem Presensi Perkuliahan</small>
          </span>
        </div>

        <nav className="dsn-navigation" aria-label="Menu dosen">
          <NavLink
            to="/lecturer"
            end
            onClick={() => setTerbuka(false)}
            className={({ isActive }) => `dsn-nav-link ${isActive ? "active" : ""}`}
          >
            <span className="dsn-nav-icon"><Icon name="home" /></span>
            <span>Dashboard</span>
          </NavLink>

          {menuGroups.map((group) => (
            <div className="dsn-menu-group" key={group.title}>
              <p className="dsn-menu-label">{group.title}</p>
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setTerbuka(false)}
                  className={({ isActive }) => `dsn-nav-link ${isActive ? "active" : ""}`}
                >
                  <span className="dsn-nav-icon"><Icon name={item.icon} /></span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="dsn-sidebar-bottom">
          <img className="dsn-kampus" src={kampus} alt="" />
          <div className="dsn-campus-information">
            <strong>Universitas Ahmad Dahlan</strong>
            <span>ClockIn v1.0.0</span>
          </div>
          <LogoutConfirmation className="dsn-logout" onConfirm={keluar}>
            <Icon name="logout" />
            Keluar
          </LogoutConfirmation>
        </div>
      </aside>

      <div className="dsn-isi">
        <header className="dsn-header">
          <div className="dsn-header-title">
            <button type="button" className="dsn-menu" onClick={() => setTerbuka(true)} aria-label="Buka menu">
              <Icon name="menu" size={22} />
            </button>
            <div>
              <h1>{judul}</h1>
              <p>Pantau aktivitas perkuliahan dan presensi.</p>
            </div>
          </div>
          <div className="dsn-header-actions">
            <Link to="/lecturer/rekap" className="dsn-notification" aria-label="Rekap presensi">
              <Icon name="bell" size={22} />
            </Link>
            <div className="dsn-profile">
              <span className="dsn-profile-avatar">{(user?.nama || "D").charAt(0).toUpperCase()}</span>
              <span className="dsn-profile-info">
                <strong>{user?.nama || "Dosen"}</strong>
                <small>{user?.nidn ? `NIDN ${user.nidn}` : "Dosen"}</small>
              </span>
            </div>
          </div>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}