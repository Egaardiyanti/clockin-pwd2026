import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { getUser, logout } from "../../services/authService";
import "./lecturer.css";

const menu = [
  { to: "/lecturer", label: "Dashboard", end: true },
  { to: "/lecturer/jadwal", label: "Jadwal Mengajar" },
  { to: "/lecturer/kelas", label: "Kelas Saya" },
  { to: "/lecturer/sesi", label: "Sesi Presensi" },
  { to: "/lecturer/rekap", label: "Rekap Presensi" },
  { to: "/lecturer/informasi", label: "Informasi Kuliah" },
];

export default function Layout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [terbuka, setTerbuka] = useState(false);
  const user = getUser();

  const keluar = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="dsn">
      {terbuka && (
        <button type="button" className="dsn-tirai" aria-label="Tutup menu" onClick={() => setTerbuka(false)} />
      )}
      <aside className={`dsn-sidebar${terbuka ? " buka" : ""}`}>
        <p className="dsn-merek">ClockIn</p>
        <nav>
          {menu.map((m) => (
            <NavLink key={m.to} to={m.to} end={m.end} onClick={() => setTerbuka(false)}>
              {m.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="dsn-isi">
        <header className="dsn-header">
          <button type="button" className="dsn-btn sekunder dsn-menu" onClick={() => setTerbuka(true)}>
            Menu
          </button>
          <div className="dsn-judul">
            <h1>{menu.find((m) => m.to === pathname)?.label ?? "Dosen"}</h1>
            <p>{user?.nama}{user?.nidn ? ` · NIDN ${user.nidn}` : ""}</p>
          </div>
          <button type="button" className="dsn-btn" onClick={keluar}>Keluar</button>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}