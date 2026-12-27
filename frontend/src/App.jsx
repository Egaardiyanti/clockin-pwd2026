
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
      {/* Login */}
      <Route path="/login" element={<Login />} />

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Dosen */}
      <Route
        path="/lecturer"
        element={
          <ProtectedRoute role="dosen">
            <LecturerDashboard />
          </ProtectedRoute>
        }
      />

      {/* Mahasiswa */}
      <Route
        path="/student"
        element={
          <ProtectedRoute role="mahasiswa">
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<StudentDashboard />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="attendance" element={<AttendanceView />} />
        <Route path="history" element={<HistoryView />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/detail" element={<CourseDetail />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Halaman tidak ditemukan */}
      <Route
        path="*"
        element={<Navigate to="/login" replace />}
      />
    </Routes>
  );
}
