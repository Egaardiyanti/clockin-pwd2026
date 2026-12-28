import Icon from "./Icon";

export default function AdminNavbar() {
  return (
    <header className="admin-navbar">
      {/* BAGIAN KIRI */}
      <div className="navbar-title">
        <h1>Dashboard Admin</h1>
        <p>Pantau dan kelola seluruh aktivitas sistem ClockIn.</p>
      </div>

      {/* BAGIAN KANAN */}
      <div className="navbar-actions">
        {/* NOTIFIKASI */}
        <button className="notification-button" aria-label="Notifikasi">
          <Icon name="bell" size={24} />
          <span className="notification-dot"></span>
        </button>

        {/* PROFIL ADMIN */}
        <div className="navbar-profile">
          <div className="profile-avatar">A</div>

          <div className="profile-info">
            <h4>Administrator</h4>
            <span>Admin</span>
          </div>

          <span className="profile-arrow">⌄</span>
        </div>
      </div>
    </header>
  );
}
