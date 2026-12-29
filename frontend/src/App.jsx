import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import Login from "./pages/Login";
import LupaPassword from "./pages/LupaPassword";
import ResetPassword from "./pages/ResetPassword";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard/Dashboard";
import AdminUsers from "./pages/admin/Users/Users";
import AdminCourses from "./pages/admin/Courses/Courses";
import AdminClasses from "./pages/admin/Classes/Classes";
import AdminLocations from "./pages/admin/Locations/Locations";
import AdminSchedules from "./pages/admin/Schedules/Schedules";
import { AdminSessions, AdminAttendances, AdminLogs } from "./pages/admin/Monitoring";
import LecturerDashboard from "./pages/lecturer/Dashboard";
import StudentDashboard from "./pages/student/Dashboard";
import Schedule from "./pages/student/Schedule";
import AttendanceView from "./pages/student/AttendanceView";
import HistoryView from "./pages/student/HistoryView";
import Courses from "./pages/student/Courses";
import StudentInformation from "./pages/student/Information";
import CourseDetail from "./pages/student/CourseDetail";
import Profile from "./pages/student/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import StudentSidebar from "./pages/student/Sidebar";
import LecturerLayout from "./pages/lecturer/Layout";
import LecturerSchedules from "./pages/lecturer/Schedules";
import LecturerClasses from "./pages/lecturer/Classes";
import LecturerReports from "./pages/lecturer/Reports";
import LecturerInformation from "./pages/lecturer/Information";

import GantiPassword from "./components/GantiPassword";

function StudentLayout() {
  const closeSidebar = () => document.body.classList.remove("sd-side-toggle");

  return (
    <div className="student-layout">
      <StudentSidebar />
      <button
        type="button"
        className="sd-sidebar-overlay"
        aria-label="Tutup menu"
        onClick={closeSidebar}
      />
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/lupa-password" element={<LupaPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="courses" element={<AdminCourses />} />
        <Route path="classes" element={<AdminClasses />} />
        <Route path="locations" element={<AdminLocations />} />
        <Route path="schedules" element={<AdminSchedules />} />
        <Route path="sessions" element={<AdminSessions />} />
        <Route path="attendances" element={<AdminAttendances />} />
        <Route path="activity-logs" element={<AdminLogs />} />
        <Route path="password" element={<GantiPassword />} />
      </Route>
            <Route path="/lecturer" element={<ProtectedRoute role="dosen"><LecturerLayout /></ProtectedRoute>}>
        <Route index element={<LecturerDashboard />} />
        <Route path="jadwal" element={<LecturerSchedules />} />
        <Route path="kelas" element={<LecturerClasses />} />
        <Route path="sesi" element={<Navigate to="/lecturer" replace />} />
        <Route path="rekap" element={<LecturerReports />} />
        <Route path="informasi" element={<LecturerInformation />} />
        <Route path="password" element={<GantiPassword />} />
      </Route>
      <Route path="/student" element={<ProtectedRoute role="mahasiswa"><StudentLayout /></ProtectedRoute>}>
        <Route index element={<StudentDashboard />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="attendance" element={<AttendanceView />} />
        <Route path="history" element={<HistoryView />} />
        <Route path="courses" element={<Courses />} />
        <Route path="information" element={<StudentInformation />} />
        <Route path="courses/detail" element={<CourseDetail />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
