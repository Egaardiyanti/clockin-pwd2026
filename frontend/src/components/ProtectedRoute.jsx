import { Navigate } from "react-router-dom";
import { getUser } from "../services/authService";

const homeByRole = {
  admin: "/admin",
  dosen: "/lecturer",
  mahasiswa: "/student",
};

export default function ProtectedRoute({ role, children }) {
  const user = getUser();
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) {
    return <Navigate to={homeByRole[user.role] || "/login"} replace />;
  }
  return children;
}

export { homeByRole };