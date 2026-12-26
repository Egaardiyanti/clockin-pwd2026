import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/Dashboard/Dashboard";
import LecturerDashboard from "./pages/lecturer/Dashboard";
import StudentDashboard from "./pages/student/Dashboard";
import Schedule from "./pages/student/Schedule";
import AttendanceView from "./pages/student/AttendanceView";
import HistoryView from "./pages/student/HistoryView";
import Courses from "./pages/student/Courses";
import CourseDetail from "./pages/student/CourseDetail";
import Profile from "./pages/student/Profile";
import ProtectedRoute from "./components/ProtectedRoute";
import Sidebar from "./components/Sidebar";
import LecturerLayout from "./pages/lecturer/Layout";
import LecturerSchedules from "./pages/lecturer/Schedules";
import LecturerClasses from "./pages/lecturer/Classes";
import LecturerSessions from "./pages/lecturer/AttendanceSessions";
import LecturerReports from "./pages/lecturer/Reports";
import LecturerInformation from "./pages/lecturer/Information";

function StudentLayout() {
  return (
    <div className="student-layout">
      <Sidebar />
      <Outlet />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
            <Route path="/lecturer" element={<ProtectedRoute role="dosen"><LecturerLayout /></ProtectedRoute>}>
        <Route index element={<LecturerDashboard />} />
        <Route path="jadwal" element={<LecturerSchedules />} />
        <Route path="kelas" element={<LecturerClasses />} />
        <Route path="sesi" element={<LecturerSessions />} />
        <Route path="rekap" element={<LecturerReports />} />
        <Route path="informasi" element={<LecturerInformation />} />
      </Route>
      <Route path="/student" element={<ProtectedRoute role="mahasiswa"><StudentLayout /></ProtectedRoute>}>
        <Route index element={<StudentDashboard />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="attendance" element={<AttendanceView />} />
        <Route path="history" element={<HistoryView />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/detail" element={<CourseDetail />} />
        <Route path="profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
