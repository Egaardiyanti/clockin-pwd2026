import AdminSidebar from "./components/AdminSidebar";
import AdminNavbar from "./components/AdminNavbar";
import StatCard from "./components/StatCard";
import Icon from "./components/Icon";
import "./Dashboard.css";

// Data contoh. Ganti dengan data dari API.
const stats = [
  ["Total Mahasiswa", "1.240", "users", "blue", 3.2],
  ["Total Dosen", "78", "cap", "purple", 1.3],
  ["Mata Kuliah", "42", "book", "orange", 0],
  ["Total Kelas", "87", "layers", "green", 2.4],
  ["Sesi Presensi", "12", "calendar", "pink", 9.1],
  ["Lokasi Presensi", "8", "pin", "cyan", 0],
];
const trend = [
  ["Sen", 78],
  ["Sel", 85],
  ["Rab", 72],
  ["Kam", 88],
  ["Jum", 81],
  ["Sab", 86],
  ["Min", 92],
];
const activities = [
  [
    "Penambahan pengguna baru",
    "Admin menambahkan akun mahasiswa.",
    "10 menit lalu",
  ],
  ["Perubahan data kelas", "Data kelas berhasil diperbarui.", "30 menit lalu"],
];
const schedules = [
  ["07.00 - 08.30", "Struktur Data", "Lab R.301"],
  ["10.00 - 11.40", "Pemrograman Web", "Lab R.201"],
];

function Panel({ icon, title, subtitle, extra, className = "", children }) {
  return (
    <section className={`panel ${className}`}>
      <header>
        <span className="panel-icon">
          <Icon name={icon} size={26} />
        </span>
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
        {extra}
      </header>
      {children}
    </section>
  );
}

export default function Dashboard() {
  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <AdminNavbar />
        <div className="admin-content">
          <section className="admin-hero">
            <h2>
              Selamat Datang, <span>Administrator</span> 👋
            </h2>
            <p>Berikut ringkasan aktivitas presensi pada sistem ClockIn.</p>
          </section>

          <div className="stats">
            {stats.map(([title, value, icon, color, change]) => (
              <StatCard
                key={title}
                {...{ title, value, icon, color, change }}
              />
            ))}
          </div>

          <div className="charts">
            <Panel
              icon="chart"
              title="Tren Kehadiran Mahasiswa"
              subtitle="Persentase kehadiran selama 7 hari terakhir"
            >
              <div className="bars">
                <div className="axis">
                  {[100, 80, 60, 40, 20, 0].map((n) => (
                    <span key={n}>{n}%</span>
                  ))}
                </div>
                {trend.map(([day, value]) => (
                  <div className="bar-col" key={day}>
                    <div className="bar" style={{ height: `${value}%` }}>
                      <b>{value}%</b>
                    </div>
                    <span>{day}</span>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel
              icon="clock"
              title="Tingkat Kehadiran"
              subtitle="Persentase kehadiran mahasiswa"
            >
              <div className="rate">
                <div className="donut">
                  <div>
                    <strong>92,4%</strong>Kehadiran
                  </div>
                </div>
                <ul>
                  <li>
                    <i />
                    Hadir<b>92,4%</b>
                  </li>
                  <li>
                    <i className="absent" />
                    Tidak Hadir<b>7,6%</b>
                  </li>
                </ul>
              </div>
            </Panel>
          </div>

          <div className="bottom">
            <Panel
              icon="play"
              title="Sesi Presensi Berlangsung"
              subtitle="Sesi perkuliahan yang sedang aktif"
              extra={<span className="badge">Aktif</span>}
            >
              <div className="row">
                <span className="session-icon">
                  <Icon name="laptop" size={34} />
                </span>
                <div>
                  <strong>Pemrograman Web Dinamis</strong>
                  <p>IF-4A • Informatika</p>
                  <p>10.00 - 11.40 WIB</p>
                </div>
              </div>
            </Panel>

            <Panel
              icon="pulse"
              title="Aktivitas Terbaru"
              subtitle="Aktivitas yang tercatat di sistem"
            >
              {activities.map(([title, text, time]) => (
                <div className="row" key={title}>
                  <span className="check">
                    <Icon name="check" size={16} />
                  </span>
                  <div>
                    <strong>{title}</strong>
                    <p>{text}</p>
                  </div>
                  <time>{time}</time>
                </div>
              ))}
            </Panel>

            <Panel
              icon="calendar"
              title="Jadwal Hari Ini"
              subtitle="Jadwal perkuliahan"
            >
              {schedules.map(([time, course, room]) => (
                <div className="row" key={time}>
                  <span className="time">{time}</span>
                  <div>
                    <strong>{course}</strong>
                    <p>{room}</p>
                  </div>
                </div>
              ))}
            </Panel>
          </div>
        </div>
      </main>
    </div>
  );
}
