import { useNavigate } from "react-router-dom";
import { getUser, logout } from "../../services/authService";

export default function Dashboard() {
  const navigate = useNavigate();
  const user = getUser();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="page">
      <header>
        <h2>Halo, {user?.nama} (Dosen)</h2>
        <button onClick={handleLogout}>Keluar</button>
      </header>
      <p>Dashboard dosen, fitur menyusul.</p>
    </div>
  );
}