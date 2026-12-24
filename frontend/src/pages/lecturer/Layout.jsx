import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Sidebar from "../../components/Sidebar";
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
      <Sidebar menu={menu} terbuka={terbuka} onTutup={() => setTerbuka(false)} />
      <div className="dsn-isi">
        <Navbar
          judul={menu.find((m) => m.to === pathname)?.label ?? "Dosen"}
          keterangan={`${user?.nama ?? ""}${user?.nidn ? ` · NIDN ${user.nidn}` : ""}`}
          onMenu={() => setTerbuka(true)}
          onKeluar={keluar}
        />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
