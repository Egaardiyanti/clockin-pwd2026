import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import LecturerLayout from "./pages/lecturer/Layout";
import LecturerDashboard from "./pages/lecturer/Dashboard";
import LecturerSchedules from "./pages/lecturer/Schedules";
import LecturerClasses from "./pages/lecturer/Classes";
import LecturerSessions from "./pages/lecturer/AttendanceSessions";
import LecturerReports from "./pages/lecturer/Reports";
import LecturerInformation from "./pages/lecturer/Information";
import StudentDashboard from "./pages/student/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";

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
      <Route path="/student" element={<ProtectedRoute role="mahasiswa"><StudentDashboard /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}