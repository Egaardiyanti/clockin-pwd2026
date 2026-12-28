import { Outlet } from 'react-router-dom'
import AdminSidebar from './Dashboard/components/AdminSidebar'
import AdminNavbar from './Dashboard/components/AdminNavbar'
import './Dashboard/Dashboard.css'
import './admin.css'

export default function AdminLayout() {
  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <AdminNavbar />
        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
