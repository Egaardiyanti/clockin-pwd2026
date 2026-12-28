import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./Dashboard/components/AdminSidebar";
import AdminNavbar from "./Dashboard/components/AdminNavbar";
import "./Dashboard/Dashboard.css";
import "./admin.css";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const openSidebar = () => setSidebarOpen(true);
  const closeSidebar = () => setSidebarOpen(false);

  // Mengatur class pada body agar CSS drawer dapat bekerja
  useEffect(() => {
    document.body.classList.toggle("admin-sidebar-open", sidebarOpen);

    return () => {
      document.body.classList.remove("admin-sidebar-open");
    };
  }, [sidebarOpen]);

  // Menutup sidebar menggunakan tombol Escape
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeSidebar();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div className="admin-layout">
      <AdminSidebar onClose={closeSidebar} />

      {/* Overlay untuk menutup sidebar */}
      <button
        type="button"
        className="admin-sidebar-overlay"
        aria-label="Tutup menu navigasi"
        onClick={closeSidebar}
        tabIndex={sidebarOpen ? 0 : -1}
      />

      <main className="admin-main">
        <AdminNavbar onMenuClick={openSidebar} />

        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
